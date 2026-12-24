import React from "react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  light = false,
  compact = false,
}: {
  light?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
          light
            ? "border-gold-300/40 bg-white/10 text-gold-300"
            : "border-gold-400/30 bg-forest-700 text-gold-300"
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 22V6" />
          <path d="M12 10c-2.5-0.2-4.5-2-5-4.5 2.5 0 4.5 1.8 5 4.5Z" />
          <path d="M12 10c2.5-0.2 4.5-2 5-4.5-2.5 0-4.5 1.8-5 4.5Z" />
          <path d="M12 15c-2.8-0.2-5-2.2-5.5-5 2.8 0 5 2 5.5 5Z" />
          <path d="M12 15c2.8-0.2 5-2.2 5.5-5-2.8 0-5 2-5.5 5Z" />
          <path d="M12 6c-1.2-1.5-1.2-3 0-4 1.2 1 1.2 2.5 0 4Z" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-serif text-lg font-bold tracking-wide",
              light ? "text-white" : "text-forest-800"
            )}
          >
            RAJA RICE
          </span>
          <span
            className={cn(
              "mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em]",
              light ? "text-gold-200" : "text-gold-600"
            )}
          >
            C4 Raja Delanggu
          </span>
        </div>
      )}
    </div>
  );
}
