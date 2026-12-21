"""
M1 worker: polls one job at a time, downloads the video, runs Whisper,
writes TXT back to job_sessions.subtitle_txt_content.

Started by distributor.py (one Popen per pending job). Reads JOB_ID from env.
Reads OPENAI_API_KEY / SUPABASE_URL / SUPABASE_SECRET_KEY from AWS Secrets
Manager — the EC2's IAM instance profile grants `secretsmanager:GetSecretValue`
on exactly those three secret names, so no credentials ever live on disk.
"""
import os
import sys
import math
import subprocess
import tempfile
from pathlib import Path
from typing import Optional

import boto3
from openai import OpenAI
from supabase import create_client


def _get_secret(client, name: str) -> str:
    """Fetch one Secrets Manager secret by name (returns the SecretString)."""
    return client.get_secret_value(SecretId=name)["SecretString"]


def _load_secrets() -> dict[str, str]:
    """Pull the three M1 secrets from AWS Secrets Manager."""
    sm = boto3.client("secretsmanager")
    return {
        "OPENAI_API_KEY": _get_secret(sm, "openai-api-key"),
        "SUPABASE_URL": _get_secret(sm, "supabase-url"),
        "SUPABASE_SECRET_KEY": _get_secret(sm, "supabase-secret-key"),
    }


_secrets = _load_secrets()
db = create_client(_secrets["SUPABASE_URL"], _secrets["SUPABASE_SECRET_KEY"])
openai_client = OpenAI(api_key=_secrets["OPENAI_API_KEY"])

# OpenAI Whisper has a 25 MB file-size limit. 10 minutes of 64 kbps mono mp3 ~= 4.8 MB,
# safely under the limit. Long videos get split into 600-second chunks.
CHUNK_SECONDS = 600


def get_job(job_id: str) -> dict:
    return db.table("jobs").select("*").eq("id", job_id).single().execute().data


def update_job(job_id: str, **fields) -> None:
    db.table("jobs").update({**fields, "updated_at": "now()"}).eq("id", job_id).execute()


def update_session(session_id: str, **fields) -> None:
    db.table("job_sessions").update(fields).eq("id", session_id).execute()


def download_video(url: str, dest_dir: Path) -> Path:
    """yt-dlp for URLs; pass through for local file paths."""
    if url.startswith(("http://", "https://")):
        out_template = str(dest_dir / "video.%(ext)s")
        subprocess.run(["yt-dlp", "-o", out_template, url], check=True)
        return next(dest_dir.glob("video.*"))
    return Path(url).expanduser().resolve()


def to_mp3(video_path: Path, dest_dir: Path) -> Path:
    """Convert any video/audio container to 64 kbps mono 16 kHz mp3 (Whisper-friendly)."""
    mp3 = dest_dir / "audio.mp3"
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(video_path),
            "-vn", "-ac", "1",
            "-ar", "16000", "-ab", "64k",
            "-acodec", "libmp3lame",
            str(mp3),
        ],
        check=True,
        capture_output=True,
    )
    return mp3


def get_duration_seconds(audio_path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(audio_path)],
        check=True,
        capture_output=True,
        text=True,
    )
    return float(out.stdout.strip())


def split_chunks(mp3_path: Path, dest_dir: Path) -> list[Path]:
    """Split into CHUNK_SECONDS-second chunks (re-encode to keep sizes predictable)."""
    duration = get_duration_seconds(mp3_path)
    n_chunks = max(1, math.ceil(duration / CHUNK_SECONDS))
    chunks = []
    for i in range(n_chunks):
        chunk = dest_dir / f"chunk_{i:03d}.mp3"
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(mp3_path),
                "-ss", str(i * CHUNK_SECONDS),
                "-t", str(CHUNK_SECONDS),
                "-acodec", "libmp3lame",
                "-ab", "64k",
                str(chunk),
            ],
            check=True,
            capture_output=True,
        )
        chunks.append(chunk)
    return chunks


def probe_duration_minutes_cheap(url: str) -> Optional[int]:
    """Duration in whole minutes (rounded up) WITHOUT downloading, or None when the source
    doesn't expose it (yt-dlp prints "NA" for many direct .mp4 links)."""
    if not url.startswith(("http://", "https://")):
        return None
    try:
        out = subprocess.run(
            ["yt-dlp", "--print", "duration", "--no-warnings", "--skip-download", url],
            check=True, capture_output=True, text=True, timeout=60,
        ).stdout.strip()
        seconds = float(out.splitlines()[-1])
    except (subprocess.SubprocessError, ValueError, IndexError):
        return None
    return minutes_for(seconds)


def minutes_for(seconds: float) -> int:
    """1 credit per started minute, minimum 1 (a 61 s clip costs 2)."""
    return max(1, math.ceil(seconds / 60))


def get_balance(user_id: str) -> float:
    row = db.table("profiles").select("credits_balance").eq("id", user_id).single().execute().data
    return float(row["credits_balance"])


def block_insufficient(job: dict, minutes: int, balance: float) -> None:
    """Terminal state: stop before Whisper, charge nothing, leave a 0-credit ledger note."""
    update_job(job["id"], status="insufficient_credits")
    db.table("credit_transactions").insert({
        "user_id": job["user_id"],
        "amount": 0,
        "type": "deduction",
        "description": f"Insufficient credits: video is {minutes} min, you have {balance:g}",
        "job_id": job["id"],
    }).execute()
    print(f"[{job['id']}] insufficient credits: {minutes} min > {balance:g}", flush=True)


def deduct_credits(job: dict, minutes: int) -> float:
    """Ledger row first, then the derived balance (read-then-write; one worker per job)."""
    db.table("credit_transactions").insert({
        "user_id": job["user_id"],
        "amount": -minutes,
        "type": "deduction",
        "description": f"Transcribed {minutes} min video",
        "job_id": job["id"],
    }).execute()
    new_balance = max(0.0, get_balance(job["user_id"]) - minutes)
    db.table("profiles").update({"credits_balance": new_balance}).eq("id", job["user_id"]).execute()
    return new_balance


def transcribe_chunk(chunk_path: Path, language: str) -> str:
    with open(chunk_path, "rb") as f:
        return openai_client.audio.transcriptions.create(
            model="whisper-1",
            file=f,
            response_format="text",
            language=language,
        )


def run(job: dict) -> None:
    job_id = job["id"]
    session_id = job["current_session_id"]
    url = job["video_source_url"]

    # Credit check, cheap path: if yt-dlp knows the duration we can stop before downloading.
    balance = get_balance(job["user_id"])
    minutes = probe_duration_minutes_cheap(url)
    print(f"[{job_id}] duration probe: {minutes} min, balance {balance:g}", flush=True)
    if minutes is not None and minutes > balance:
        block_insufficient(job, minutes, balance)
        return

    print(f"[{job_id}] downloading {url}", flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        video = download_video(url, tmp_path)
        mp3 = to_mp3(video, tmp_path)

        # Precise duration from the actual file decides the charge.
        minutes = minutes_for(get_duration_seconds(mp3))
        print(f"[{job_id}] credit check: {minutes} min, balance {balance:g}", flush=True)
        if minutes > balance:
            block_insufficient(job, minutes, balance)
            return

        update_job(job_id, status="transcribe")
        chunks = split_chunks(mp3, tmp_path)
        print(f"[{job_id}] transcribing {len(chunks)} chunk(s)", flush=True)

        full_text = "\n\n".join(
            transcribe_chunk(c, job["language"]) for c in chunks
        )

        update_session(session_id, subtitle_txt_content=full_text)
        new_balance = deduct_credits(job, minutes)
        update_job(job_id, status="done")

    print(f"[{job_id}] done — {len(full_text)} chars, charged {minutes} cr, balance {new_balance:g}", flush=True)


def main() -> None:
    job_id = os.environ["JOB_ID"]
    job = get_job(job_id)

    # Claim the job first, so a crash below never leaves it 'pending' for the distributor
    # to respawn forever.
    update_job(job_id, status="downloading")
    try:
        run(job)
    except Exception as e:
        # Failed jobs cost nothing: credits are only deducted right before 'done'.
        print(f"[{job_id}] error: {e}", file=sys.stderr, flush=True)
        update_job(job_id, status="error")
        raise


if __name__ == "__main__":
    main()
