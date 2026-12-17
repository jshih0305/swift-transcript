import Link from "next/link";

export function NotFoundView() {
  return (
    <div className="page-ambient flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary-glow">
          Lost in the timeline
        </p>
        <h1 className="figure mt-4 text-8xl font-bold text-heading">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The page you’re looking for doesn’t exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="button-glow inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Go home / 返回首頁
          </Link>
        </div>
      </div>
    </div>
  );
}
