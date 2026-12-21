"use client";

import Link from "next/link";
import { ArrowRight, Sparkles, UploadCloud } from "lucide-react";

import { AppHeader } from "@/components/AppHeader";

export function DashboardPage({ email, credits }: { email: string; credits: number }) {
  return (
    <main className="page-ambient relative min-h-screen overflow-hidden bg-background">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-35" />
      <AppHeader current="dashboard" credits={credits} />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <section className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-glow">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Your workspace
          </div>
          <h1 className="break-words text-4xl font-bold tracking-[-0.03em] sm:text-5xl">
            Hi <span className="text-heading">{email}</span>
          </h1>
          <p className="mt-5 text-lg text-muted-foreground">
            歡迎來到你的 Video Speed Reader 工作區。
          </p>
        </section>

        <section
          className="glass-panel mt-12 max-w-3xl rounded-2xl p-7 sm:p-10"
          aria-labelledby="dashboard-status"
        >
          <div className="icon-tile size-12 rounded-2xl">
            <UploadCloud className="size-5" aria-hidden="true" />
          </div>
          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-primary-glow">
            Transcription is live
          </p>
          <h2 id="dashboard-status" className="section-title mt-3 text-2xl">
            Turn a video into a transcript.
          </h2>
          <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
            Paste a direct video or audio link and we&apos;ll transcribe it with OpenAI Whisper.
            Most short clips are ready in one to three minutes.
          </p>
          <p className="mt-3 leading-7 text-muted-foreground">
            貼上影片或音訊連結，我們會用 OpenAI Whisper 轉成逐字稿，短片通常一到三分鐘完成。
          </p>
          <Link
            href="/upload"
            className="button-glow mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary-glow"
          >
            Start a transcription / 開始轉錄
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}
