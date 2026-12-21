"use client";

import Link from "next/link";
import { Coins, LayoutDashboard, LoaderCircle, LogOut, UploadCloud } from "lucide-react";

import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSignOut } from "@/hooks/useSignOut";

// Header for signed-in pages: credit balance, links between the dashboard and uploads,
// theme switch, sign out. The balance comes from the server on every navigation.
function formatCredits(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function AppHeader({
  current,
  credits,
}: {
  current: "dashboard" | "upload" | "credits";
  credits: number;
}) {
  const { signOut, isSigningOut } = useSignOut();
  const link =
    current === "dashboard"
      ? { href: "/upload", label: "Upload / 上傳影片", Icon: UploadCloud }
      : { href: "/app", label: "Dashboard / 儀表板", Icon: LayoutDashboard };

  return (
    <header className="site-header sticky top-0 z-10">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/credits"
            aria-label={`${credits} credits. Buy more / 購買點數`}
            aria-current={current === "credits" ? "page" : undefined}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold transition-colors hover:border-primary/40 sm:px-4"
          >
            <Coins className="size-4 text-primary-glow" aria-hidden="true" />
            <span className="tabular-nums">{formatCredits(credits)}</span>
            <span className="hidden text-muted-foreground lg:inline">credits · Buy more</span>
          </Link>
          <Link
            href={link.href}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <link.Icon className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">{link.label}</span>
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => void signOut()}
            disabled={isSigningOut}
            aria-label="Sign out / 登出"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-60 sm:px-4"
          >
            {isSigningOut ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <LogOut className="size-4" />
            )}
            <span className="hidden sm:inline">Sign out / 登出</span>
          </button>
        </div>
      </div>
    </header>
  );
}
