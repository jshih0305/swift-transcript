"use client";

import type { ReactNode } from "react";

import { SessionProvider } from "@/components/SessionProvider";
import { Toaster } from "@/components/ui/sonner";

// Client-side providers shared by every page.
export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster theme="dark" position="top-center" />
    </SessionProvider>
  );
}
