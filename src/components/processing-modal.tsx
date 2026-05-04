"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { IconCheck } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

// Hydration-safe client detection
function subscribe() {
  return () => {};
}
function getClientSnapshot() {
  return true;
}
function getServerSnapshot() {
  return false;
}
function useIsClient() {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

export type ProcessingStage =
  | "creating"
  | "analyzing"
  | "extracting"
  | "finalizing"
  | "complete"
  | "error";

interface ProcessingModalProps {
  open: boolean;
  stage: ProcessingStage;
  companyName: string;
  roleTitle: string;
  error?: string;
  onRetry?: () => void;
}

const STAGES = [
  { id: "creating", label: "Creating job", icon: "+" },
  { id: "analyzing", label: "Analyzing report", icon: "◈" },
  { id: "extracting", label: "Extracting insights", icon: "✦" },
  { id: "finalizing", label: "Finalizing", icon: "◉" },
] as const;

export function ProcessingModal({
  open,
  stage,
  companyName,
  roleTitle,
  error,
  onRetry,
}: ProcessingModalProps) {
  const isClient = useIsClient();
  const currentIndex = STAGES.findIndex((s) => s.id === stage);

  if (!isClient || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-background/98 backdrop-blur-xl">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px),
                           linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Content container */}
      <div className="relative h-full flex flex-col items-center justify-center px-6">
        {/* Central orb with rings */}
        <div className="relative mb-12">
          {/* Outer glow */}
          <div
            className="absolute inset-0 -m-8 rounded-full bg-primary/20 blur-3xl"
            style={{ animation: "pulse-glow 3s ease-in-out infinite" }}
          />

          {/* Orbital ring 1 */}
          <div
            className="absolute inset-0 -m-10 border border-dashed border-primary/20 rounded-full"
            style={{ animation: "orbit 20s linear infinite" }}
          />

          {/* Orbital ring 2 */}
          <div
            className="absolute inset-0 -m-16 border border-dashed border-primary/10 rounded-full"
            style={{ animation: "orbit-reverse 30s linear infinite" }}
          />

          {/* Main orb */}
          <div className="relative size-32 rounded-full bg-gradient-to-br from-primary/80 to-primary/40 shadow-[0_0_60px_var(--color-primary)]">
            {/* Inner highlight */}
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-white/20 to-transparent" />

            {/* Center icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              {stage === "complete" ? (
                <IconCheck className="size-12 text-primary-foreground" />
              ) : stage === "error" ? (
                <span className="text-4xl text-primary-foreground">!</span>
              ) : (
                <div className="size-8 border-2 border-primary-foreground/60 border-t-transparent rounded-full animate-spin" />
              )}
            </div>
          </div>
        </div>

        {/* Job info */}
        <div
          className="text-center mb-10"
          style={{ animation: "float-in 0.6s ease-out" }}
        >
          <h2 className="text-2xl font-semibold tracking-tight mb-1">
            {stage === "complete"
              ? "All set!"
              : stage === "error"
                ? "Something went wrong"
                : "Processing"}
          </h2>
          <p className="text-muted-foreground">
            {companyName} · {roleTitle}
          </p>
        </div>

        {/* Progress steps - horizontal layout */}
        {stage !== "error" && (
          <div
            className="flex flex-wrap items-center justify-center gap-2"
            style={{ animation: "float-in 0.6s ease-out 0.2s both" }}
          >
            {STAGES.map((s, i) => {
              const isComplete = i < currentIndex || stage === "complete";
              const isCurrent = i === currentIndex && stage !== "complete";
              const isPending = i > currentIndex && stage !== "complete";

              return (
                <div key={s.id} className="flex items-center gap-2">
                  {/* Step indicator */}
                  <div
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-500",
                      isComplete && "bg-primary/20 text-primary",
                      isCurrent &&
                        "bg-primary text-primary-foreground shadow-[0_0_20px_var(--color-primary)]",
                      isPending && "bg-muted/50 text-muted-foreground"
                    )}
                  >
                    <span className="text-sm">
                      {isComplete ? <IconCheck className="size-3.5" /> : s.icon}
                    </span>
                    <span className="text-xs font-medium whitespace-nowrap">
                      {s.label}
                    </span>
                  </div>

                  {/* Connector line */}
                  {i < STAGES.length - 1 && (
                    <div
                      className={cn(
                        "w-4 h-px transition-colors duration-500 hidden sm:block",
                        isComplete ? "bg-primary/40" : "bg-muted/30"
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Error state */}
        {stage === "error" && (
          <div
            className="mt-8 text-center"
            style={{ animation: "float-in 0.4s ease-out" }}
          >
            <p className="text-destructive mb-4 max-w-md">{error}</p>
            {onRetry && (
              <Button onClick={onRetry} variant="outline">
                Try Again
              </Button>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
