"use client";

import { useState, useRef, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EditIndicator } from "./EditIndicator";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { IconPencil } from "@tabler/icons-react";

interface EditableScoreFieldProps {
  value: number;
  isEdited: boolean;
  editedAt?: number;
  onSave: (value: number) => Promise<void>;
  disabled?: boolean;
  min?: number;
  max?: number;
}

function ScoreBadge({ score }: { score: number }) {
  const getColorClasses = (score: number) => {
    if (score >= 7) {
      return "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 group-hover:bg-green-200 dark:group-hover:bg-green-900/70";
    }
    if (score >= 4) {
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300 group-hover:bg-yellow-200 dark:group-hover:bg-yellow-900/70";
    }
    return "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300 group-hover:bg-red-200 dark:group-hover:bg-red-900/70";
  };

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center min-w-[3rem] px-2.5 py-0.5 rounded-full text-sm font-semibold transition-colors duration-200",
        getColorClasses(score)
      )}
    >
      {score}/10
    </span>
  );
}

export function EditableScoreField({
  value,
  isEdited,
  editedAt,
  onSave,
  disabled = false,
  min = 1,
  max = 10,
}: EditableScoreFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSelect = async (newValue: number | null) => {
    if (newValue === null || newValue === value) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(newValue);
      setIsEditing(false);
    } catch {
      toast.error("Failed to save score");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle click outside to close
  useEffect(() => {
    if (!isEditing) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      // Ignore clicks inside the container
      if (containerRef.current?.contains(target)) return;
      // Ignore clicks inside the portal-rendered select popup
      if ((target as Element).closest?.("[data-slot=select-content]")) return;
      setIsEditing(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isEditing]);

  // Handle escape key
  useEffect(() => {
    if (!isEditing) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsEditing(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isEditing]);

  if (isEditing) {
    return (
      <div ref={containerRef} className="inline-flex items-center gap-1.5">
        <Select
          value={value}
          onValueChange={handleSelect}
          disabled={isSaving}
          defaultOpen
        >
          <SelectTrigger size="sm" className="w-20 h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: max - min + 1 }, (_, i) => min + i).map(
              (n) => (
                <SelectItem key={n} value={n}>
                  {n}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
        {isEdited && <EditIndicator editedAt={editedAt} />}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => !disabled && setIsEditing(true)}
      className={cn(
        "group relative inline-flex items-center gap-1.5 cursor-pointer rounded-lg px-1 -mx-1",
        "transition-all duration-200 ease-out",
        "hover:bg-primary/5 hover:ring-1 hover:ring-primary/20",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        isEdited && "bg-amber-50/50 dark:bg-amber-900/10",
        disabled && "cursor-not-allowed opacity-50 hover:bg-transparent hover:ring-0"
      )}
      disabled={disabled}
      title="Click to edit score"
    >
      <ScoreBadge score={value} />

      {/* Edit affordance - pencil slides in on hover */}
      <span
        className={cn(
          "inline-flex items-center justify-center w-5 h-5 rounded-md",
          "bg-muted/80 text-muted-foreground",
          "opacity-0 -translate-x-1 scale-90",
          "transition-all duration-200 ease-out",
          "group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100",
          "group-focus-visible:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:scale-100"
        )}
        aria-hidden="true"
      >
        <IconPencil className="size-3" strokeWidth={2.5} />
      </span>

      {isEdited && <EditIndicator editedAt={editedAt} />}
    </button>
  );
}
