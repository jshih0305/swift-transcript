import type { Metadata } from "next";

import { LandingPage } from "@/views/LandingPage";

const title = "Video Speed Reader — Video to transcript in three minutes";

export const metadata: Metadata = {
  title,
  description:
    "Upload long-form video and get an accurate Chinese or English transcript in three minutes.",
  openGraph: {
    title,
    description:
      "Accurate transcripts for creators, educators, and engineers. Delivered in three minutes.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function Page() {
  return <LandingPage />;
}
