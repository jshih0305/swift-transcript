"use client";

import Link from "next/link";
import { AudioLines } from "lucide-react";

interface BrandProps {
  className?: string;
}

export function Brand({ className = "" }: BrandProps) {
  return (
    <Link
      href="/"
      aria-label="Video Speed Reader home"
      className={`group inline-flex items-center gap-3 ${className}`}
    >
      <span className="icon-tile size-9 rounded-xl transition-transform duration-300 group-hover:-rotate-3">
        <AudioLines className="size-4.5" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="text-sm font-semibold tracking-tight text-foreground sm:text-[15px]">
        Video Speed Reader
      </span>
    </Link>
  );
}
