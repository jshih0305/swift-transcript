"use client";

import { LoaderCircle, Sparkles } from "lucide-react";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { TranscriptSummary } from "@/lib/summary";

// "AI summary" link for a finished job. The first open asks the server for the summary;
// reopening shows the one already loaded.
export function SummaryDialog({ jobId, videoUrl }: { jobId: string; videoUrl: string }) {
  const [summary, setSummary] = useState<TranscriptSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = async () => {
    setFailed(false);
    setIsLoading(true);
    try {
      const response = await fetch(`/api/jobs/${jobId}/summary`, { method: "POST" });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const body = (await response.json()) as { summary: TranscriptSummary };
      setSummary(body.summary);
    } catch {
      setFailed(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (open && !summary && !isLoading) void load();
  };

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm font-semibold text-primary-glow outline-offset-4 outline-ring transition-opacity hover:opacity-75">
        <Sparkles className="size-4" aria-hidden="true" />
        AI summary
      </DialogTrigger>
      <DialogContent className="flex max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-2xl sm:rounded-2xl">
        <DialogHeader className="min-w-0 shrink-0 pr-8 text-left">
          <DialogTitle>AI summary / AI 摘要</DialogTitle>
          <DialogDescription className="truncate" title={videoUrl}>
            {videoUrl}
          </DialogDescription>
        </DialogHeader>

        {/* Only the body scrolls, so the title stays put and the scrollbar sits inside the
            rounded corners. */}
        <div
          aria-live="polite"
          aria-busy={isLoading}
          tabIndex={0}
          className="-mr-3 min-h-0 overflow-y-auto pr-3 outline-none [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin]"
        >
          {isLoading && (
            <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Summarizing the transcript… / 正在產生摘要…
            </p>
          )}

          {failed && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <p>We couldn&apos;t create the summary. / 無法產生摘要。</p>
              <button
                type="button"
                onClick={() => void load()}
                className="mt-2 cursor-pointer font-semibold underline underline-offset-2"
              >
                Try again / 再試一次
              </button>
            </div>
          )}

          {summary && (
            <div className="space-y-5 text-sm leading-7">
              <p>{summary.overview}</p>
              {summary.key_points.length > 0 && (
                <div>
                  <h3 className="font-semibold">Key points / 重點</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-primary-glow">
                    {summary.key_points.map((point, index) => (
                      <li key={index}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
