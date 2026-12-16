import { ArrowUpRight, LoaderCircle, LogOut, Sparkles } from "lucide-react";

import { Brand } from "@/components/Brand";
import { PageMeta } from "@/components/PageMeta";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuthenticatedUser } from "@/components/RequireAuth";
import { useSignOut } from "@/hooks/useSignOut";

export function DashboardPage() {
  const user = useAuthenticatedUser();
  const { signOut, isSigningOut } = useSignOut();

  return (
    <>
      <PageMeta
        title="Your dashboard — Video Speed Reader"
        meta={[
          {
            name: "description",
            content: "Your Video Speed Reader workspace and transcription dashboard.",
          },
          { property: "og:title", content: "Your dashboard — Video Speed Reader" },
          { property: "og:description", content: "Your Video Speed Reader workspace." },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "robots", content: "noindex, nofollow" },
        ]}
      />
      <main className="page-ambient relative min-h-screen overflow-hidden bg-background">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-35" />
        <header className="site-header sticky top-0 z-10">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
            <Brand />
            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => void signOut()}
                disabled={isSigningOut}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-60"
              >
                {isSigningOut ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <LogOut className="size-4" />
                )}
                Sign out / 登出
              </button>
            </div>
          </div>
        </header>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <section className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-glow">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Your workspace
            </div>
            <h1 className="break-words text-4xl font-bold tracking-[-0.03em] sm:text-5xl">
              Hi <span className="text-heading">{user.email}</span>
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
              <ArrowUpRight className="size-5" aria-hidden="true" />
            </div>
            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-primary-glow">
              Milestone 01 complete
            </p>
            <h2 id="dashboard-status" className="section-title mt-3 text-2xl">
              Your dashboard is coming soon.
            </h2>
            <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
              Your dashboard is coming soon. Upload functionality will be added in the next
              milestone.
            </p>
            <p className="mt-3 leading-7 text-muted-foreground">
              儀表板即將推出，影片上傳功能會在下一個里程碑加入。
            </p>
            <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full w-1/3 rounded-full bg-primary" />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Foundation ready · Authentication ready · Uploads next
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
