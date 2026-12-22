import { NextResponse } from "next/server";

import { summarizeTranscript, summarySchema } from "@/lib/summary";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 60;

// Returns the AI summary of a finished transcript. The first call generates and saves it;
// later calls return the saved one, so each transcript is paid for once.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // The service client bypasses RLS, so ownership is re-imposed by the user_id filter.
  const admin = createServiceClient();
  const { data: job } = await admin
    .from("jobs")
    .select("status, language, current_session_id")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!job) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  if (job.status !== "done" || !job.current_session_id) {
    return NextResponse.json({ error: "not ready" }, { status: 409 });
  }

  const { data: session, error: sessionError } = await admin
    .from("job_sessions")
    .select("subtitle_txt_content, ai_summary")
    .eq("id", job.current_session_id)
    .single();
  if (sessionError) {
    console.error(`[summary ${id}] could not read session:`, sessionError.message);
    return NextResponse.json({ error: "could not load transcript" }, { status: 500 });
  }

  const saved = summarySchema.safeParse(session.ai_summary);
  if (saved.success) {
    return NextResponse.json({ summary: saved.data });
  }

  const transcript = session.subtitle_txt_content?.trim();
  if (!transcript) {
    return NextResponse.json({ error: "transcript is empty" }, { status: 422 });
  }

  let summary;
  try {
    summary = await summarizeTranscript(transcript, job.language);
  } catch (error) {
    console.error(`[summary ${id}]`, error);
    return NextResponse.json({ error: "could not generate summary" }, { status: 502 });
  }

  // A failed save only means the next click generates it again, so still return the summary.
  const { error: saveError } = await admin
    .from("job_sessions")
    .update({ ai_summary: summary })
    .eq("id", job.current_session_id);
  if (saveError) {
    console.error(`[summary ${id}] could not save:`, saveError.message);
  }

  return NextResponse.json({ summary });
}
