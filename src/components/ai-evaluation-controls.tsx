"use client";

import { ReactNode, useState, useCallback, useMemo } from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
} from "@/components/ui/select";
import { IconRefresh, IconChevronDown, IconSparkles } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import {
  getModelById,
  getModelsByProvider,
  PROVIDER_LABELS,
  type LLMModelId,
  type LLMProvider,
} from "@/lib/llm-models";

interface AIEvaluationControlsProps {
  mode: "initial" | "reanalyze";
  modelId: LLMModelId;
  onModelChange: (modelId: LLMModelId) => void;
  onAction: () => void;
  isProcessing: boolean;
  disabled?: boolean;
  labels: {
    initial: string;
    reanalyze?: string;
    processing: string;
  };
  initialIcon?: ReactNode;
  className?: string;
}

const PROVIDER_ORDER: LLMProvider[] = ["gemini", "openai"];

export function AIEvaluationControls({
  mode,
  modelId,
  onModelChange,
  onAction,
  isProcessing,
  disabled = false,
  labels,
  initialIcon,
  className,
}: AIEvaluationControlsProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const isInitial = mode === "initial";
  const buttonLabel = isInitial ? labels.initial : (labels.reanalyze ?? "Re-analyze");

  const handleClick = useCallback(() => {
    setIsSpinning(true);
    setTimeout(() => setIsSpinning(false), 500);
    onAction();
  }, [onAction]);

  const grouped = useMemo(() => getModelsByProvider(), []);
  const selectedModelLabel = getModelById(modelId)?.label ?? modelId;

  const actionIcon = isInitial
    ? (initialIcon ?? <IconSparkles className="size-4" />)
    : <IconRefresh className={cn("size-4", isSpinning && "ai-icon-spin")} />;

  return (
    <div className={cn("flex items-center", className)}>
      <div
        className={cn(
          "flex items-center h-9 rounded-full",
          "bg-input/30 border border-input",
          "transition-all duration-200",
          (disabled || isProcessing) && "opacity-50"
        )}
      >
        <SelectPrimitive.Root
          value={modelId}
          onValueChange={(v) => v && onModelChange(v as LLMModelId)}
          disabled={isProcessing || disabled}
        >
          <SelectPrimitive.Trigger
            className={cn(
              "flex items-center gap-1.5 h-full pl-4 pr-2",
              "text-sm text-foreground/90",
              "bg-transparent hover:bg-white/[0.05]",
              "rounded-l-full",
              "transition-colors duration-150",
              "outline-none focus-visible:bg-white/[0.05]",
              "disabled:pointer-events-none"
            )}
          >
            <SelectPrimitive.Value>
              {selectedModelLabel}
            </SelectPrimitive.Value>
            <IconChevronDown className="size-3.5 text-muted-foreground" />
          </SelectPrimitive.Trigger>

          <SelectContent align="start" className="min-w-[280px]">
            {PROVIDER_ORDER.map((provider, idx) => {
              const models = grouped[provider];
              if (!models || models.length === 0) return null;
              return (
                <SelectGroup key={provider}>
                  {idx > 0 && <SelectSeparator />}
                  <SelectLabel>{PROVIDER_LABELS[provider]}</SelectLabel>
                  {models.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      <div className="flex flex-col">
                        <span>{model.label}</span>
                        <span className="text-xs text-muted-foreground">{model.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectGroup>
              );
            })}
          </SelectContent>
        </SelectPrimitive.Root>

        <div className="w-px h-5 bg-border/50" />

        <button
          type="button"
          onClick={handleClick}
          disabled={isProcessing || disabled}
          className={cn(
            "group/action flex items-center justify-center h-full px-3",
            "rounded-r-full",
            "bg-transparent hover:bg-white/[0.05]",
            "transition-all duration-150",
            "outline-none focus-visible:bg-white/[0.05]",
            "disabled:pointer-events-none",
            !isProcessing && "ai-action-glow"
          )}
          aria-label={buttonLabel}
        >
          {isProcessing ? (
            <ThinkingIndicator size="sm" />
          ) : (
            <span className={cn("text-muted-foreground ai-icon-hover-hint [&>svg]:size-4", isInitial && "flex items-center")}>
              {actionIcon}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
