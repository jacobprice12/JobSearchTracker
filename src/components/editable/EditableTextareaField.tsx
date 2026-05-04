"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { EditIndicator } from "./EditIndicator";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { IconCheck, IconX } from "@tabler/icons-react";

interface EditableTextareaFieldProps {
  value: string;
  isEdited: boolean;
  editedAt?: number;
  onSave: (value: string) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export function EditableTextareaField({
  value,
  isEdited,
  editedAt,
  onSave,
  disabled = false,
  placeholder,
  className,
}: EditableTextareaFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset edit value when value changes externally
  useEffect(() => {
    if (!isEditing) {
      setEditValue(value);
    }
  }, [value, isEditing]);

  // Focus textarea when entering edit mode
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(
        textareaRef.current.value.length,
        textareaRef.current.value.length
      );
    }
  }, [isEditing]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [editValue, isEditing]);

  const handleSave = useCallback(async () => {
    const trimmedValue = editValue.trim();
    if (trimmedValue === value.trim()) {
      setIsEditing(false);
      setEditValue(value);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(trimmedValue);
      setIsEditing(false);
    } catch {
      toast.error("Failed to save");
      setEditValue(value);
    } finally {
      setIsSaving(false);
    }
  }, [editValue, value, onSave]);

  const handleCancel = useCallback(() => {
    setIsEditing(false);
    setEditValue(value);
  }, [value]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleCancel();
      } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSave();
      }
    },
    [handleCancel, handleSave]
  );

  if (isEditing) {
    return (
      <div ref={containerRef} className="space-y-2">
        <Textarea
          ref={textareaRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSaving}
          placeholder={placeholder}
          className="min-h-[60px] resize-none"
          rows={2}
        />
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="h-7 px-2"
          >
            <IconCheck className="size-4 mr-1" />
            Save
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancel}
            disabled={isSaving}
            className="h-7 px-2"
          >
            <IconX className="size-4 mr-1" />
            Cancel
          </Button>
          <span className="text-xs text-muted-foreground">
            Cmd/Ctrl+Enter to save, Escape to cancel
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={() => !disabled && setIsEditing(true)}
      onKeyDown={(e) => {
        if (!disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          setIsEditing(true);
        }
      }}
      className={cn(
        "cursor-pointer hover:bg-muted/50 rounded-lg p-2 -m-2 transition-colors group",
        isEdited && "bg-amber-50/50 dark:bg-amber-900/10",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <div className="flex items-start gap-2">
        <p className="text-sm text-muted-foreground flex-1">
          {value || <span className="italic">{placeholder || "Click to add..."}</span>}
        </p>
        {isEdited && <EditIndicator editedAt={editedAt} />}
      </div>
    </div>
  );
}
