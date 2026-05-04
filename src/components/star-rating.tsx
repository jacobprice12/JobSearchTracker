"use client";

import { cn } from "@/lib/utils";
import { IconStar, IconStarFilled } from "@tabler/icons-react";

interface StarRatingProps {
  value: number | null | undefined;
  onChange?: (value: number | undefined) => void;
  size?: "sm" | "md";
  readonly?: boolean;
}

export function StarRating({
  value,
  onChange,
  size = "md",
  readonly = false,
}: StarRatingProps) {
  const stars = [1, 2, 3, 4, 5];
  const currentValue = value ?? 0;

  const handleClick = (starValue: number) => {
    if (readonly || !onChange) return;

    // Click same star to clear rating
    if (starValue === currentValue) {
      onChange(undefined);
    } else {
      onChange(starValue);
    }
  };

  const iconSize = size === "sm" ? "size-3.5" : "size-5";
  const gap = size === "sm" ? "gap-0.5" : "gap-1";

  return (
    <div
      className={cn("inline-flex items-center", gap)}
      role="group"
      aria-label={`Rating: ${currentValue} out of 5 stars`}
    >
      {stars.map((star) => {
        const isFilled = star <= currentValue;

        if (readonly) {
          return (
            <span
              key={star}
              className={cn(
                isFilled
                  ? "text-amber-400 dark:text-amber-300"
                  : "text-muted-foreground/30"
              )}
            >
              {isFilled ? (
                <IconStarFilled className={iconSize} />
              ) : (
                <IconStar className={iconSize} />
              )}
            </span>
          );
        }

        return (
          <button
            key={star}
            type="button"
            onClick={() => handleClick(star)}
            className={cn(
              "rounded-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
              "hover:scale-110",
              isFilled
                ? "text-amber-400 hover:text-amber-500 dark:text-amber-300 dark:hover:text-amber-200"
                : "text-muted-foreground/30 hover:text-muted-foreground/50"
            )}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
          >
            {isFilled ? (
              <IconStarFilled className={iconSize} />
            ) : (
              <IconStar className={iconSize} />
            )}
          </button>
        );
      })}
    </div>
  );
}
