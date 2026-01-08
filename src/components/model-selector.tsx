"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { GEMINI_MODELS, DEFAULT_MODEL, type GeminiModelId } from "@/lib/gemini-models";

const STORAGE_KEY = "gemini-model-preference";

interface ModelSelectorProps {
  value?: GeminiModelId;
  onChange: (model: GeminiModelId) => void;
  disabled?: boolean;
  showLabel?: boolean;
}

export function ModelSelector({ value, onChange, disabled, showLabel = true }: ModelSelectorProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load saved preference on mount
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && GEMINI_MODELS.some(m => m.id === saved)) {
      onChange(saved as GeminiModelId);
    }
  }, []);

  const handleChange = (newValue: GeminiModelId) => {
    onChange(newValue);
    localStorage.setItem(STORAGE_KEY, newValue);
  };

  // Avoid hydration mismatch
  if (!mounted) {
    return null;
  }

  const selectedModel = value || DEFAULT_MODEL;

  return (
    <div className="space-y-2">
      {showLabel && <Label>AI Model</Label>}
      <Select value={selectedModel} onValueChange={(v) => v && handleChange(v as GeminiModelId)} disabled={disabled}>
        <SelectTrigger className="w-[220px]">
          <SelectValue placeholder="Select model" />
        </SelectTrigger>
        <SelectContent>
          {GEMINI_MODELS.map((model) => (
            <SelectItem key={model.id} value={model.id}>
              <div className="flex flex-col">
                <span>{model.name}</span>
                <span className="text-xs text-muted-foreground">{model.description}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
