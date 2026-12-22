"use client";

import { formatDistanceToNow } from "date-fns";
import { ArrowRight, Download, FileText, LoaderCircle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { AppHeader } from "@/components/AppHeader";
import { SummaryDialog } from "@/components/SummaryDialog";

export interface JobRow {
  id: string;
  created_at: string;
  video_source_url: string;
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "border-border bg-secondary text-muted-foreground",
  downloading: "border-border bg-secondary text-muted-foreground",
  transcribe: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  done: "border-chart-2/30 bg-chart-2/10 text-chart-2",
  error: "border-destructive/30 bg-destructive/10 text-destructive",
  insufficient_credits: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

const STATUS_LABELS: Record<string, string> = {
  insufficient_credits: "Not enough credits",
};

// Terminal states: no "in progress" pulse.
const FINAL_STATUSES = new Set(["done", "error", "insufficient_credits"]);

function truncate(text: string, max = 40) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
        STATUS_STYLES[status] ?? STATUS_STYLES["pending"]
      }`}
    >
      {!FINAL_STATUSES.has(status) && (
        <span className="status-pulse size-1.5 rounded-full bg-current" />
      )}
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

function JobsTable({ jobs }: { jobs: JobRow[] }) {
  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-12 text-center">
        <div className="icon-tile size-12 rounded-2xl">
          <FileText className="size-5" aria-hidden="true" />
        </div>
        <p className="mt-5 font-medium">No transcriptions yet. Submit your first video below.</p>
        <p className="mt-1 text-sm text-muted-foreground">還沒有逐字稿，在下方送出第一支影片吧。</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs uppercase tracking-[0.14em] text-muted-foreground">
            <th className="px-5 py-3 font-semibold sm:px-6">Created</th>
            <th className="px-5 py-3 font-semibold sm:px-6">URL</th>
            <th className="px-5 py-3 font-semibold sm:px-6">Status</th>
            <th className="px-5 py-3 font-semibold sm:px-6">Transcript</th>
            <th className="px-5 py-3 font-semibold sm:px-6">Summary</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className="border-b border-border/60 last:border-0">
              <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground sm:px-6">
                <time dateTime={job.created_at} suppressHydrationWarning>
                  {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                </time>
              </td>
              <td
                className="whitespace-nowrap px-5 py-3.5 font-medium sm:px-6"
                title={job.video_source_url}
              >
                {truncate(job.video_source_url)}
              </td>
              <td className="px-5 py-3.5 sm:px-6">
                <StatusBadge status={job.status} />
              </td>
              <td className="px-5 py-3.5 sm:px-6">
                {job.status === "done" ? (
                  <a
                    href={`/api/jobs/${job.id}/transcript`}
                    download={`transcript-${job.id.slice(0, 8)}.txt`}
                    className="inline-flex items-center gap-1.5 font-semibold text-primary-glow transition-opacity hover:opacity-75"
                  >
                    <Download className="size-4" aria-hidden="true" />
                    .txt
                  </a>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
              <td className="whitespace-nowrap px-5 py-3.5 sm:px-6">
                {job.status === "done" ? (
                  <SummaryDialog jobId={job.id} videoUrl={job.video_source_url} />
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SubmitForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState("zh");
  const [error, setError] = useState("");
  const [needsCredits, setNeedsCredits] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNeedsCredits(false);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          video_source_url: url.trim(),
          topic: topic.trim() || null,
          language,
        }),
      });
      if (response.status === 402) {
        setNeedsCredits(true);
        return;
      }
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `Request failed (${response.status})`);
      }
      setUrl("");
      setTopic("");
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 sm:p-8">
      <h2 className="section-title text-xl">New transcription / 新增轉錄</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Each minute of video uses 1 credit, rounded up. Failed jobs are free. / 每分鐘影片扣 1
        點（無條件進位），失敗不扣點。
      </p>
      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor="video-url" className="mb-2 block text-sm font-medium">
            Video URL / 影片連結
          </label>
          <input
            id="video-url"
            type="url"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="Direct mp4 / mp3 URL (e.g. CloudFront, Vimeo, Internet Archive)"
            className="auth-input h-12 px-4 text-sm"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            YouTube links aren&apos;t supported yet. / 目前尚不支援 YouTube 連結。
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
          <div>
            <label htmlFor="topic" className="mb-2 block text-sm font-medium">
              Topic / 主題 <span className="text-muted-foreground">(optional)</span>
            </label>
            <input
              id="topic"
              type="text"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="e.g. Tech podcast — useful context for the model"
              className="auth-input h-12 px-4 text-sm"
            />
          </div>
          <div>
            <label htmlFor="language" className="mb-2 block text-sm font-medium">
              Language / 語言
            </label>
            <select
              id="language"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="auth-input h-12 px-4 text-sm"
            >
              <option value="zh">zh — 中文</option>
              <option value="en">en — English</option>
              <option value="ja">ja — 日本語</option>
            </select>
          </div>
        </div>
      </div>

      {needsCredits && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm leading-5 text-amber-800 dark:text-amber-200"
        >
          You don&apos;t have enough credits. / 點數不足。{" "}
          <Link href="/credits" className="font-semibold underline underline-offset-2">
            Buy credits / 購買點數
          </Link>
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-5 text-destructive"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="button-glow mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary-glow disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <>
            Transcribe / 開始轉錄
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}

export function UploadPage({ jobs, credits }: { jobs: JobRow[]; credits: number }) {
  const router = useRouter();

  return (
    <main className="page-ambient relative min-h-screen overflow-hidden bg-background">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-35" />
      <AppHeader current="upload" credits={credits} />

      <div className="relative z-10 mx-auto w-full max-w-5xl space-y-8 px-5 py-12 sm:px-8 sm:py-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-glow">
            Transcriptions
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
            Your videos / 你的影片
          </h1>
        </div>

        <section className="glass-panel overflow-hidden rounded-2xl" aria-label="Your jobs">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
            <h2 className="text-sm font-semibold">Recent jobs / 最近的工作</h2>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Refresh / 重新整理
            </button>
          </div>
          <JobsTable jobs={jobs} />
        </section>

        <SubmitForm />
      </div>
    </main>
  );
}
