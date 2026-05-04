"use client";

import { cn } from "@/lib/utils";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import { IconCheck, IconX } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

export type ProcessingStage =
  | "creating"
  | "analyzing"
  | "extracting"
  | "finalizing"
  | "complete"
  | "error";

interface ProcessingOverlayProps {
  open: boolean;
  stage: ProcessingStage;
  companyName: string;
  roleTitle: string;
  error?: string;
  onRetry?: () => void;
}

const STAGE_MESSAGES: Record<Exclude<ProcessingStage, "complete" | "error">, string> = {
  creating: "Creating job...",
  analyzing: "Analyzing report...",
  extracting: "Extracting insights...",
  finalizing: "Finalizing...",
};

export function ProcessingOverlay({
  open,
  stage,
  companyName,
  roleTitle,
  error,
  onRetry,
}: ProcessingOverlayProps) {
  if (!open) return null;

  const isComplete = stage === "complete";
  const isError = stage === "error";
  const message = isComplete
    ? "All set!"
    : isError
      ? "Something went wrong"
      : STAGE_MESSAGES[stage as keyof typeof STAGE_MESSAGES];

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      {/* Content */}
      <div className="relative flex flex-col items-center text-center px-6 py-8">
        {/* Indicator */}
        <div className="mb-6">
          {isComplete ? (
            <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center">
              <IconCheck className="size-8 text-primary" />
            </div>
          ) : isError ? (
            <div className="size-16 rounded-full bg-destructive/10 flex items-center justify-center">
              <IconX className="size-8 text-destructive" />
            </div>
          ) : (
            <ThinkingIndicator size="lg" className="text-primary" />
          )}
        </div>

        {/* Message */}
        <p
          className={cn(
            "text-lg font-medium mb-1",
            !isComplete && !isError && "shimmer-text"
          )}
        >
          {message}
        </p>

        {/* Context */}
        <p className="text-sm text-muted-foreground">
          {companyName} · {roleTitle}
        </p>

        {/* Error state */}
        {isError && error && (
          <div className="mt-4">
            <p className="text-sm text-destructive mb-3 max-w-sm">{error}</p>
            {onRetry && (
              <Button onClick={onRetry} variant="outline" size="sm">
                Try Again
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
