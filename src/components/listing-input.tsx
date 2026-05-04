"use client";

import { useState, useCallback, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { IconUpload } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface ListingInputProps {
  listingText: string;
  onListingTextChange: (text: string) => void;
  listingUrl?: string;
  onListingUrlChange?: (url: string) => void;
  isEvaluating: boolean;
  showUrlInput?: boolean;
}

export function ListingInput({
  listingText,
  onListingTextChange,
  listingUrl,
  onListingUrlChange,
  isEvaluating,
  showUrlInput = true,
}: ListingInputProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      const textFile = files.find(
        (f) => f.name.endsWith(".md") || f.name.endsWith(".txt") || f.type === "text/plain"
      );

      if (textFile) {
        const text = await textFile.text();
        onListingTextChange(text);
      }
    },
    [onListingTextChange]
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const text = await file.text();
        onListingTextChange(text);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [onListingTextChange]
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
    <div className="space-y-4">
      {showUrlInput && onListingUrlChange && (
        <div className="space-y-2">
          <Label htmlFor="listing-url">Job Listing URL (optional)</Label>
          <Input
            id="listing-url"
            placeholder="https://careers.company.com/job/..."
            value={listingUrl ?? ""}
            onChange={(e) => onListingUrlChange(e.target.value)}
            disabled={isEvaluating}
          />
          <p className="text-xs text-muted-foreground">
            Save the URL for easy reference. The listing will not be scraped.
          </p>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="listing-text">Job Listing Text</Label>
        <div
          className="relative"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {isDragging && (
            <div className="absolute inset-0 bg-primary/10 border-2 border-dashed border-primary rounded-md flex items-center justify-center z-10">
              <p className="text-primary font-medium">Drop your file here</p>
            </div>
          )}
          <Textarea
            id="listing-text"
            placeholder="Paste the full job listing text here, or drag & drop a file..."
            value={listingText}
            onChange={(e) => onListingTextChange(e.target.value)}
            className={cn(
              "min-h-[200px] max-h-[300px] font-mono text-sm",
              isDragging && "opacity-50"
            )}
            disabled={isEvaluating}
          />
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.txt,text/plain"
          onChange={handleFileSelect}
          className="hidden"
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Supports text files or paste
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isEvaluating}
          >
            <IconUpload className="size-4 mr-2" />
            Upload File
          </Button>
        </div>
      </div>
    </div>
  );
}
