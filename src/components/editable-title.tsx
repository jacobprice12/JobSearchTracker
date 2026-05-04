"use client";

import { useState, useEffect, useRef, useSyncExternalStore, useCallback } from "react";
import { IconPencil } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "job-hunt-hq-title";
const DEFAULT_TITLE = "Job Hunt HQ";

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getTitleSnapshot(): string {
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_TITLE;
}

function getTitleServerSnapshot(): string {
  return DEFAULT_TITLE;
}

export function EditableTitle() {
  // Hydration-safe localStorage read
  const storedTitle = useSyncExternalStore(
    subscribeToStorage,
    getTitleSnapshot,
    getTitleServerSnapshot
  );

  const [isEditing, setIsEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize input value when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.value = storedTitle;
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing, storedTitle]);

  const handleSave = useCallback(() => {
    const value = inputRef.current?.value ?? "";
    const trimmed = value.trim() || DEFAULT_TITLE;
    localStorage.setItem(STORAGE_KEY, trimmed);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    setIsEditing(false);
  }, []);

  const handleCancel = useCallback(() => {
    setIsEditing(false);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        defaultValue={storedTitle}
        onKeyDown={handleKeyDown}
        onBlur={handleSave}
        className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl bg-transparent border-b-2 border-primary outline-none w-full max-w-xs"
      />
    );
  }

  return (
    <button
      onClick={() => setIsEditing(true)}
      className={cn(
        "group flex items-center gap-2 text-left",
        "rounded-lg -ml-2 px-2 py-1 transition-colors",
        "hover:bg-muted/50"
      )}
    >
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {storedTitle}
      </h1>
      <IconPencil className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );
}
