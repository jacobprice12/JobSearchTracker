"use client";

import { useState, useCallback } from "react";
import { api } from "../../convex/_generated/api";
import { Input } from "@/components/ui/input";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import { toast } from "sonner";
import { IconLink } from "@tabler/icons-react";
import { useAppAction } from "@/hooks/use-app-action";
import { useDemoMode } from "@/hooks/use-demo-mode";

export interface ExtractedData {
  companyName: string | null;
  roleTitle: string | null;
  companyWebsite: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryType: "annual" | "hourly" | "contract" | null;
  listingText: string | null;
  listingUrl: string;
}

interface UrlExtractorProps {
  onExtracted: (data: ExtractedData) => void;
  onManualEntry: () => void;
}

export function UrlExtractor({ onExtracted, onManualEntry }: UrlExtractorProps) {
  const [url, setUrl] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);

  const { enabled: demoMode } = useDemoMode();
  const extractFromUrl = useAppAction(api.extractFromUrl.extractFromUrl);

  const handleExtract = useCallback(async (urlToExtract: string) => {
    if (!urlToExtract.trim()) return;
    if (demoMode) {
      toast.info("Demo mode: extraction is disabled.");
      return;
    }

    let normalizedUrl = urlToExtract.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      toast.error("Please enter a valid URL");
      return;
    }

    setIsExtracting(true);

    try {
      const result = await extractFromUrl({ url: normalizedUrl });

      if (!result.success) {
        toast.error(result.error || "Failed to fetch the URL");
        return;
      }

      const extractedData: ExtractedData = {
        companyName: result.companyName,
        roleTitle: result.roleTitle,
        companyWebsite: result.companyWebsite,
        salaryMin: result.salaryMin,
        salaryMax: result.salaryMax,
        salaryType: result.salaryType,
        listingText: result.listingText,
        listingUrl: normalizedUrl,
      };

      onExtracted(extractedData);

      if (!result.companyName && !result.roleTitle) {
        toast.warning("Could not extract company or role.");
      } else if (!result.companyName || !result.roleTitle) {
        toast.warning("Partial extraction — please review.");
      }
    } catch (error) {
      console.error("Extraction error:", error);
      toast.error("Failed to extract job info");
    } finally {
      setIsExtracting(false);
    }
  }, [extractFromUrl, demoMode, onExtracted]);

  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedText = e.clipboardData.getData("text");
    if (pastedText.startsWith("http://") || pastedText.startsWith("https://")) {
      setTimeout(() => {
        handleExtract(pastedText);
      }, 0);
    }
  }, [handleExtract]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleExtract(url);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <IconLink className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        {isExtracting && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <ThinkingIndicator size="sm" />
          </div>
        )}
        <Input
          placeholder="Paste a job listing URL..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          disabled={isExtracting}
          className="pl-9 pr-10 h-12 text-base"
          autoFocus
        />
      </div>
      {!isExtracting && (
        <button
          type="button"
          onClick={onManualEntry}
          className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
        >
          or enter details manually
        </button>
      )}
    </div>
  );
}

export function formatSalary(
  min: number | null,
  max: number | null,
  type: "annual" | "hourly" | "contract" | null
): string | null {
  if (!min && !max) return null;

  const format = (n: number) => {
    if (type === "hourly") return `$${n}/hr`;
    if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
    return `$${n}`;
  };

  const typeLabel = type === "hourly" ? "" : type === "contract" ? " (contract)" : "/yr";

  if (min && max && min !== max) {
    return `${format(min)} - ${format(max)}${typeLabel}`;
  }
  if (min) return `${format(min)}${typeLabel}`;
  if (max) return `${format(max)}${typeLabel}`;
  return null;
}
