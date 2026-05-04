"use client";

import { useState, useCallback, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { IconUpload } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface ReportUploaderProps {
  value: string;
  onChange: (value: string) => void;
  onContentLoaded?: (content: string) => void;
  className?: string;
}

export function ReportUploader({
  value,
  onChange,
  onContentLoaded,
  className,
}: ReportUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        onContentLoaded?.(text);
      }
    },
    [onChange, onContentLoaded]
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && (file.name.endsWith(".md") || file.type === "text/markdown" || file.type === "text/plain")) {
        const text = await file.text();
        onChange(text);
        onContentLoaded?.(text);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [onChange, onContentLoaded]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const pastedText = e.clipboardData.getData("text");
      if (pastedText && pastedText.length > 50) {
        setTimeout(() => {
          onContentLoaded?.(pastedText);
        }, 0);
      }
    },
    [onContentLoaded]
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
        onPaste={handlePaste}
        className={cn(
          "min-h-[200px] max-h-[300px] font-mono text-sm",
          isDragging && "opacity-50"
        )}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.txt,text/markdown,text/plain"
        onChange={handleFileSelect}
        className="hidden"
      />
      <div className="flex items-center justify-between mt-2">
        <p className="text-xs text-muted-foreground">
          Supports markdown (.md) files or plain text paste
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
        >
          <IconUpload className="size-4 mr-2" />
          Upload File
        </Button>
      </div>
    </div>
  );
}
