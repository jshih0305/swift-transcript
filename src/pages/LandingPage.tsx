import { Link } from "react-router";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock3,
  FileText,
  LogOut,
  Mail,
  ScanText,
  Sparkles,
  UploadCloud,
} from "lucide-react";

import { Brand } from "@/components/Brand";
import { PageMeta } from "@/components/PageMeta";
import { Reveal } from "@/components/Reveal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSession } from "@/components/SessionProvider";
import { useSignOut } from "@/hooks/useSignOut";

const features = [
  {
    icon: ScanText,
    title: "高準確度逐字稿",
    englishTitle: "High-accuracy transcripts",
    description: "Powered by OpenAI Whisper, with reliable Chinese and English recognition.",
    chineseDescription: "由 OpenAI Whisper 驅動，精準辨識中文與英文內容。",
  },
  {
    icon: Clock3,
    title: "三分鐘交付",
    englishTitle: "Three-minute turnaround",
    description: "Processed in the background. You get an email as soon as it’s ready.",
    chineseDescription: "背景自動處理，完成後立即寄送電子郵件通知你。",
  },
  {
    icon: BadgeCheck,
    title: "可商用授權",
    englishTitle: "Commercial-use ready",
    description: "You own the output. Use it however you like, including commercial projects.",
    chineseDescription: "你擁有所有產出內容，可自由用於個人或商業用途。",
  },
];

const waveform = [28, 44, 68, 38, 84, 56, 96, 48, 72, 34, 62, 88, 52, 76, 42, 64, 30, 52, 70, 36];

function HeaderAuthAction() {
  const { user, isLoading } = useSession();
  const { signOut, isSigningOut } = useSignOut();

  if (isLoading) {
    return <span className="h-10 w-28 animate-pulse rounded-xl bg-secondary" aria-hidden="true" />;
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          to="/app"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Open app / 開啟應用程式
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={() => void signOut()}
          disabled={isSigningOut}
          aria-label="Sign out / 登出"
          className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          <LogOut className="size-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <Link
      to="/auth"
      className="button-glow inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary-glow sm:px-5"
    >
      Sign in / 登入
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}

function WorkflowPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg lg:ml-auto">
      <div className="absolute -inset-12 -z-10 rounded-full bg-primary/5 blur-3xl" />
      <div className="float-slow panel-gradient overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="status-pulse size-2 rounded-full bg-chart-2" />
            <span className="text-xs font-medium text-[var(--panel-muted)]">
              Transcription workspace
            </span>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--panel-text)]">
            Auto processed
          </span>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--panel-muted)]">
                Ready in
              </p>
              <p className="figure mt-2 text-6xl font-bold leading-none sm:text-7xl">03:00</p>
            </div>
            <div className="icon-tile mb-2 size-11 rounded-2xl">
              <Sparkles className="size-5" aria-hidden="true" />
            </div>
          </div>

          <div
            className="mt-8 flex h-24 items-center gap-1.5 rounded-xl border border-white/10 bg-black/15 px-5"
            aria-hidden="true"
          >
            {waveform.map((height, index) => (
              <span
                key={`${height}-${index}`}
                className="wave-bar w-full max-w-1.5 rounded-full bg-[var(--panel-accent)]"
                style={{ height: `${height}%`, animationDelay: `${index * 70}ms` }}
              />
            ))}
          </div>

          <div className="mt-7 space-y-3">
            {[
              { icon: UploadCloud, label: "Video received", detail: "Securely queued" },
              { icon: FileText, label: "Speech transcribed", detail: "中文 + English" },
              { icon: Mail, label: "Email delivered", detail: "Right when it’s ready" },
            ].map((step) => (
              <div
                key={step.label}
                className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3.5"
              >
                <span className="icon-tile size-9 shrink-0 rounded-lg">
                  <step.icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{step.label}</p>
                  <p className="mt-0.5 text-xs text-[var(--panel-muted)]">{step.detail}</p>
                </div>
                <Check className="size-4 text-chart-2" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-5 text-center text-xs text-muted-foreground">
        A simple workflow, without the waiting around.
      </p>
    </div>
  );
}

export function LandingPage() {
  return (
    <>
      <PageMeta
        title="Video Speed Reader — Video to transcript in three minutes"
        meta={[
          {
            name: "description",
            content:
              "Upload long-form video and get an accurate Chinese or English transcript in three minutes.",
          },
          {
            property: "og:title",
            content: "Video Speed Reader — Video to transcript in three minutes",
          },
          {
            property: "og:description",
            content:
              "Accurate transcripts for creators, educators, and engineers. Delivered in three minutes.",
          },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "robots", content: "index, follow" },
        ]}
      />
      <main className="page-ambient min-h-screen overflow-hidden bg-background">
        <header className="site-header sticky top-0 z-20">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
            <Brand />
            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <HeaderAuthAction />
            </div>
          </div>
        </header>

        <section className="relative mx-auto w-full max-w-7xl px-5 pb-24 pt-16 sm:px-8 sm:pb-32 sm:pt-24 lg:pt-28">
          <div className="hero-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-full opacity-50" />
          <div className="grid items-center gap-16 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12">
            <Reveal>
              <div className="max-w-2xl">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-primary-glow">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Video Speed Reader
                </div>
                <h1 className="text-balance text-[2.65rem] font-bold leading-[1.15] tracking-[-0.03em] sm:text-6xl lg:text-[3.75rem]">
                  上傳影片，
                  <br />
                  <span className="text-heading">三分鐘內拿到逐字稿。</span>
                </h1>
                <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
                  Upload your video, get a clean transcript in three minutes.
                </p>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                  Built for creators, educators, and engineers turning long-form video into blog
                  posts, course notes, and searchable archives.
                </p>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <Link
                    to="/signup"
                    className="button-glow inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-primary-glow"
                  >
                    Get started / 立即開始
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#features"
                    className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-card/60 px-6 text-sm font-medium text-foreground transition-colors hover:bg-card"
                  >
                    Explore features / 了解功能
                  </a>
                </div>
                <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-chart-2" /> Chinese + English
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-chart-2" /> Email delivery
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-chart-2" /> Your content, yours
                  </span>
                </div>
              </div>
            </Reveal>
            <Reveal delay={140}>
              <WorkflowPreview />
            </Reveal>
          </div>
        </section>

        <section
          id="features"
          className="relative border-t border-border bg-surface-alt py-24 sm:py-28"
        >
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-glow">
                  From video to value
                </p>
                <h2 className="section-title mt-4 text-3xl sm:text-4xl">
                  Everything you need. Nothing to wait for.
                </h2>
                <p className="mt-4 text-muted-foreground">
                  把冗長影片變成可編輯、可搜尋、可再利用的內容。
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {features.map((feature, index) => (
                <Reveal key={feature.title} delay={index * 100}>
                  <article className="feature-card h-full rounded-2xl p-6 sm:p-7">
                    <div className="relative">
                      <span className="icon-tile size-11 rounded-xl">
                        <feature.icon className="size-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-6 text-xl font-semibold tracking-tight">{feature.title}</h3>
                      <p className="mt-1 text-sm font-medium text-primary-glow">
                        {feature.englishTitle}
                      </p>
                      <p className="mt-5 text-sm leading-6 text-muted-foreground">
                        {feature.description}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {feature.chineseDescription}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <footer className="border-t border-border">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <Brand />
            <p>© 2026 Video Speed Reader</p>
          </div>
        </footer>
      </main>
    </>
  );
}
