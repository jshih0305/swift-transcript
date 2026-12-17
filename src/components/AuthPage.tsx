"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MailCheck,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { supabase } from "@/integrations/supabase/client";

interface AuthPageProps {
  mode: "sign-in" | "sign-up";
}

function friendlyAuthError(message: string) {
  if (message.includes("Invalid login credentials")) {
    return "Email or password is incorrect. / 電子郵件或密碼錯誤。";
  }
  if (message.includes("Email not confirmed")) {
    return "Please confirm your email before signing in. / 請先確認電子郵件，再登入帳戶。";
  }
  if (message.includes("User already registered")) {
    return "An account already exists for this email. / 此電子郵件已註冊。";
  }
  return message;
}

export function AuthPage({ mode }: AuthPageProps) {
  const router = useRouter();
  const isSignUp = mode === "sign-up";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          router.replace("/app");
          router.refresh();
        } else {
          setConfirmationEmail(email);
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        router.replace("/app");
        router.refresh();
      }
    } catch (caughtError) {
      setError(
        friendlyAuthError(
          caughtError instanceof Error
            ? caughtError.message
            : "Something went wrong. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-ambient relative min-h-screen overflow-hidden bg-background">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-40" />
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Brand />
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Home / 首頁
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-14 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:pb-24 lg:pt-16">
        <section className="mx-auto w-full max-w-md">
          {confirmationEmail ? (
            <div className="glass-panel rounded-2xl p-7 text-center sm:p-9" role="status">
              <div className="icon-tile mx-auto size-14 rounded-2xl">
                <MailCheck className="size-6" aria-hidden="true" />
              </div>
              <h1 className="mt-6 text-2xl font-semibold tracking-tight">Check your inbox</h1>
              <p className="mt-2 text-lg font-medium text-primary-glow">查看你的電子郵件</p>
              <p className="mt-5 text-sm leading-6 text-muted-foreground">
                We sent a confirmation link to{" "}
                <span className="text-foreground">{confirmationEmail}</span>. Confirm your email,
                then sign in to open your dashboard.
              </p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                請點擊信件中的確認連結，完成後即可登入。
              </p>
              <Link
                href="/sign-in"
                className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Back to sign in / 返回登入
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary-glow">
                  {isSignUp ? "Start reading faster" : "Welcome back"}
                </p>
                <h1 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                  {isSignUp ? "Create your account" : "Sign in to your account"}
                </h1>
                <p className="mt-3 text-muted-foreground">
                  {isSignUp
                    ? "建立帳戶，開始使用 Video Speed Reader。"
                    : "登入以繼續前往你的儀表板。"}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 sm:p-8">
                <div className="space-y-5">
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-medium">
                      Email / 電子郵件
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        className="auth-input h-12 pl-10 pr-4 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="mb-2 block text-sm font-medium">
                      Password / 密碼
                    </label>
                    <div className="relative">
                      <LockKeyhole
                        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <input
                        id="password"
                        type="password"
                        autoComplete={isSignUp ? "new-password" : "current-password"}
                        required
                        minLength={6}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="At least 6 characters"
                        className="auth-input h-12 pl-10 pr-4 text-sm"
                      />
                    </div>
                  </div>
                </div>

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
                  className="button-glow mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary-glow disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <>
                      {isSignUp ? "Create account / 註冊" : "Sign in / 登入"}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </>
                  )}
                </button>

                <p className="mt-6 text-center text-sm text-muted-foreground">
                  {isSignUp ? "Already have an account?" : "New to Video Speed Reader?"}{" "}
                  <Link
                    href={isSignUp ? "/sign-in" : "/sign-up"}
                    className="font-medium text-primary-glow transition-opacity hover:opacity-75"
                  >
                    {isSignUp ? "Sign in / 登入" : "Create account / 註冊"}
                  </Link>
                </p>
              </form>
            </>
          )}
        </section>

        <aside className="hidden lg:block" aria-label="Product benefits">
          <div className="float-slow panel-gradient relative mx-auto max-w-md rounded-2xl p-8">
            <div className="absolute -right-10 -top-10 -z-10 size-44 rounded-full bg-primary/15 blur-3xl" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-glow">
              Less watching. More creating.
            </p>
            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight">
              Long videos.
              <br />
              <span className="text-heading">Clear next steps.</span>
            </h2>
            <div className="mt-9 space-y-5">
              {[
                "Chinese & English transcription",
                "Background processing",
                "Commercial-use ready",
              ].map((benefit) => (
                <div
                  key={benefit}
                  className="flex items-center gap-3 text-sm text-muted-foreground"
                >
                  <span className="icon-tile size-6 rounded-full">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  {benefit}
                </div>
              ))}
            </div>
            <div className="mt-10 border-t border-border pt-6">
              <p className="text-sm leading-6 text-muted-foreground">
                “A clean starting point for blog posts, course notes, and searchable archives.”
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
