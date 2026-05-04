"use client";

import { cn } from "@/lib/utils";

interface ThinkingIndicatorProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "gap-1",
  md: "gap-1.5",
  lg: "gap-2",
};

const dotSizeClasses = {
  sm: "size-1",
  md: "size-1.5",
  lg: "size-2",
};

export function ThinkingIndicator({
  size = "md",
  className,
}: ThinkingIndicatorProps) {
  return (
    <div
      className={cn("flex items-center", sizeClasses[size], className)}
      role="status"
      aria-label="Processing"
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn(
            "rounded-full bg-current",
            dotSizeClasses[size],
            "animate-thinking-pulse"
          )}
          style={{
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </div>
  );
}
