"use client";

import { useState, useCallback } from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ReportUploaderProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function ReportUploader({
  value,
  onChange,
  className,
}: ReportUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      const mdFile = files.find(
        (f) => f.name.endsWith(".md") || f.type === "text/markdown" || f.type === "text/plain"
      );

      if (mdFile) {
        const text = await mdFile.text();
        onChange(text);
      }
    },
    [onChange]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div
      className={cn("relative", className)}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      {isDragging && (
        <div className="absolute inset-0 bg-primary/10 border-2 border-dashed border-primary rounded-md flex items-center justify-center z-10">
          <p className="text-primary font-medium">Drop your .md file here</p>
        </div>
      )}
      <Textarea
        placeholder="Paste your Google Deep Research report here, or drag & drop a .md file..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "min-h-[300px] font-mono text-sm resize-y",
          isDragging && "opacity-50"
        )}
      />
      <p className="text-xs text-muted-foreground mt-2">
        Supports markdown (.md) files or plain text paste
      </p>
    </div>
  );
}
