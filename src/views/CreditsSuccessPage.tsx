"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, CircleCheck, LoaderCircle } from "lucide-react";

import { AppHeader } from "@/components/AppHeader";

const POLL_MS = 2000;
const MAX_POLLS = 15;

export function CreditsSuccessPage({
  credits,
  credited,
  purchased,
}: {
  credits: number;
  credited: boolean;
  purchased: number | null;
}) {
  const router = useRouter();
  const [polls, setPolls] = useState(0);
  const waiting = !credited && polls < MAX_POLLS;

  // The webhook usually lands within a second or two; re-render from the server until it has.
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      setPolls((n) => n + 1);
      router.refresh();
    }, POLL_MS);
    return () => clearTimeout(timer);
  }, [waiting, polls, router]);

  return (
    <main className="page-ambient relative min-h-screen overflow-hidden bg-background">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-35" />
      <AppHeader current="credits" credits={credits} />

      <div className="relative z-10 mx-auto w-full max-w-2xl px-5 py-16 sm:px-8 sm:py-24">
        <section className="glass-panel rounded-2xl p-8 text-center sm:p-10" aria-live="polite">
          <div className="icon-tile mx-auto size-12 rounded-2xl">
            {credited ? (
              <CircleCheck className="size-5" aria-hidden="true" />
            ) : (
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            )}
          </div>
          <h1 className="section-title mt-6 text-2xl">
            {credited ? "Payment received / 付款成功" : "Adding your credits… / 點數入帳中…"}
          </h1>
          <p className="mt-4 text-muted-foreground">
            {credited
              ? `${purchased ? `${purchased} credits added. ` : ""}Your balance is ${credits} credits.`
              : waiting
                ? "Stripe is confirming your payment. This usually takes a few seconds."
                : "This is taking longer than usual. Your credits will appear on the credits page as soon as Stripe confirms the payment."}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/upload"
              className="button-glow inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary-glow"
            >
              Transcribe a video / 開始轉錄
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/credits"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-card px-6 text-sm font-semibold transition-colors hover:border-primary/40"
            >
              View credits / 查看點數
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
