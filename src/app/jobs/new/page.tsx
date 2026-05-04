"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../../convex/_generated/api";
import { JobForm, JobFormData } from "@/components/job-form";
import { UrlExtractor, ExtractedData, formatSalary } from "@/components/url-extractor";
import { toast } from "sonner";
import Link from "next/link";
import {
  IconArrowLeft,
  IconBolt,
  IconPencil,
  IconCurrencyDollar,
  IconWorld,
  IconFileDescription,
  IconChevronDown,
  IconChevronUp,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useDemoMode } from "@/hooks/use-demo-mode";

type PageMode = "url" | "confirm" | "form";

export default function NewJobPage() {
  const router = useRouter();
  const createJob = useAppMutation(api.jobs.createSimple);
  const { enabled: demoMode } = useDemoMode();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mode, setMode] = useState<PageMode>("url");
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [showFullListing, setShowFullListing] = useState(false);

  const handleExtracted = useCallback((data: ExtractedData) => {
    setExtractedData(data);
    // If we have both company and role, go to confirm. Otherwise go to form.
    if (data.companyName && data.roleTitle) {
      setMode("confirm");
    } else {
      setMode("form");
    }
  }, []);

  const handleManualEntry = useCallback(() => {
    setExtractedData(null);
    setMode("form");
  }, []);

  const handleAddAndAnalyze = async () => {
    if (!extractedData?.companyName || !extractedData?.roleTitle) return;
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }

    setIsSubmitting(true);

    try {
      const jobId = await createJob({
        companyName: extractedData.companyName,
        roleTitle: extractedData.roleTitle,
        listingUrl: extractedData.listingUrl,
        companyWebsite: extractedData.companyWebsite || undefined,
        salaryMin: extractedData.salaryMin || undefined,
        salaryMax: extractedData.salaryMax || undefined,
        salaryType: extractedData.salaryType || undefined,
        listingText: extractedData.listingText || undefined,
      });

      router.push(`/jobs/${jobId}?autoAnalyze=true`);
    } catch (error) {
      console.error("Create error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to create job"
      );
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = async (data: JobFormData) => {
    if (!data.companyName || !data.roleTitle) {
      toast.error("Please fill in company name and role title");
      return;
    }
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }

    setIsSubmitting(true);

    try {
      const jobId = await createJob({
        companyName: data.companyName,
        roleTitle: data.roleTitle,
        listingUrl: data.listingUrl,
        companyWebsite: data.companyWebsite,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        listingText: data.listingText,
      });

      router.push(`/jobs/${jobId}?autoAnalyze=true`);
    } catch (error) {
      console.error("Create error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to create job"
      );
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (mode === "form" && extractedData) {
      setMode("confirm");
    } else if (mode === "confirm") {
      setMode("url");
      setExtractedData(null);
    } else {
      router.push("/");
    }
  };

  const initialFormData: JobFormData | undefined = extractedData
    ? {
        companyName: extractedData.companyName || "",
        roleTitle: extractedData.roleTitle || "",
        listingUrl: extractedData.listingUrl,
        companyWebsite: extractedData.companyWebsite || undefined,
        salaryMin: extractedData.salaryMin || undefined,
        salaryMax: extractedData.salaryMax || undefined,
        listingText: extractedData.listingText || undefined,
      }
    : undefined;

  const salaryStr = extractedData
    ? formatSalary(
        extractedData.salaryMin,
        extractedData.salaryMax,
        extractedData.salaryType
      )
    : null;

  return (
    <div className="container max-w-xl mx-auto py-8 px-4">
      {(mode === "url" || (mode === "form" && !extractedData)) && (
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
          >
            <IconArrowLeft className="size-4" />
            Back to Dashboard
          </Link>
        </div>
      )}

      {/* URL Input */}
      {mode === "url" && (
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Add Opportunity</h1>
          <UrlExtractor
            onExtracted={handleExtracted}
            onManualEntry={handleManualEntry}
          />
        </div>
      )}

      {/* Confirm & Go */}
      {mode === "confirm" && extractedData && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              setMode("url");
              setExtractedData(null);
            }}
            className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
          >
            <IconArrowLeft className="size-4" />
            Try a different URL
          </button>

          <div className="rounded-xl border bg-card p-5 space-y-4">
            <div>
              <h2 className="text-lg font-semibold leading-tight">
                {extractedData.companyName}
                <span className="text-muted-foreground font-normal mx-1.5">/</span>
                <span className="text-muted-foreground font-normal">
                  {extractedData.roleTitle}
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {salaryStr && (
                <span className="inline-flex items-center gap-1 rounded-md bg-green-500/10 text-green-700 dark:text-green-400 px-2 py-0.5 text-xs font-medium font-mono tabular-nums">
                  <IconCurrencyDollar className="size-3" />
                  {salaryStr}
                </span>
              )}
              {extractedData.companyWebsite ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 text-blue-700 dark:text-blue-400 px-2 py-0.5 text-xs font-medium">
                  <IconWorld className="size-3" />
                  {extractedData.companyWebsite.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md bg-muted text-muted-foreground px-2 py-0.5 text-xs">
                  No website found
                </span>
              )}
              {extractedData.listingText ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-purple-500/10 text-purple-700 dark:text-purple-400 px-2 py-0.5 text-xs font-medium font-mono tabular-nums">
                  <IconFileDescription className="size-3" />
                  {(extractedData.listingText.length / 1000).toFixed(1)}K chars
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md bg-muted text-muted-foreground px-2 py-0.5 text-xs">
                  No description found
                </span>
              )}
              {!salaryStr && (
                <span className="inline-flex items-center gap-1 rounded-md bg-muted text-muted-foreground px-2 py-0.5 text-xs">
                  No salary found
                </span>
              )}
            </div>

            {extractedData.listingText && (
              <div className="space-y-1">
                <div className="rounded-lg bg-muted/50 border border-border/50 p-3 text-xs text-muted-foreground leading-relaxed">
                  {showFullListing
                    ? extractedData.listingText
                    : extractedData.listingText.slice(0, 280) +
                      (extractedData.listingText.length > 280 ? "..." : "")}
                </div>
                {extractedData.listingText.length > 280 && (
                  <button
                    type="button"
                    onClick={() => setShowFullListing(!showFullListing)}
                    className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                  >
                    {showFullListing ? (
                      <>
                        <IconChevronUp className="size-3" />
                        Show less
                      </>
                    ) : (
                      <>
                        <IconChevronDown className="size-3" />
                        Show full listing
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMode("form")}
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 underline-offset-4 hover:underline"
            >
              <IconPencil className="size-3" />
              Edit details first
            </button>

            <Button
              onClick={handleAddAndAnalyze}
              disabled={isSubmitting}
              className="w-full"
              size="lg"
            >
              {isSubmitting ? (
                <>
                  <ThinkingIndicator size="sm" className="mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <IconBolt className="size-4 mr-1.5" />
                  Add & Analyze
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Full Form (edit details or manual entry) */}
      {mode === "form" && (
        <div className="space-y-4">
          {extractedData && (
            <button
              type="button"
              onClick={() => setMode("confirm")}
              className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <IconArrowLeft className="size-4" />
              Back to summary
            </button>
          )}
          <div>
            <h1 className="text-xl font-semibold mb-1">
              {extractedData ? "Edit Details" : "Add Opportunity"}
            </h1>
            {!extractedData && (
              <p className="text-sm text-muted-foreground">
                Enter the job details manually.
              </p>
            )}
          </div>
          <JobForm
            key={extractedData?.listingUrl || "manual"}
            mode="create"
            initialData={initialFormData}
            onSubmit={handleFormSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
            submitLabel="Add & Analyze"
            submittingLabel="Creating..."
          />
        </div>
      )}
    </div>
  );
}
