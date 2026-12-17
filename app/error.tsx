"use client";

import { useEffect } from "react";

import { ErrorView } from "@/components/ErrorView";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorView onRetry={reset} />;
}
