"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/**
 * A pill-shaped button that matches the AI evaluation controls styling.
 * Use this for secondary actions that appear alongside the AI controls
 * (e.g., Preview, Edit Listing) to maintain visual consistency.
 *
 * Styling: h-9, rounded-full, bg-input/30, border-input
 */
export const PillButton = forwardRef<HTMLButtonElement, PillButtonProps>(
  ({ className, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        className={cn(
          "flex items-center gap-2 h-9 px-4 rounded-full",
          "bg-input/30 border border-input",
          "text-sm text-foreground/90",
          "hover:bg-input/50 transition-colors",
          "disabled:opacity-50 disabled:pointer-events-none",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

PillButton.displayName = "PillButton";
