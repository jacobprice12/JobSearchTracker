"use client";

import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ParsedReportView } from "@/components/parsed-report-view";
import { ReportUploadDialog } from "@/components/report-upload-dialog";
import { AIEvaluationControls } from "@/components/ai-evaluation-controls";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import { toast } from "sonner";
import { type LLMModelId, DEFAULT_MODEL_ID } from "@/lib/llm-models";
import { format } from "date-fns";
import {
  fetchDeepResearchPrompt,
  fillDeepResearchPrompt,
} from "@/lib/deep-research-prompt";
import {
  IconBolt,
  IconUpload,
  IconChevronDown,
  IconChevronUp,
  IconRefresh,
  IconExternalLink,
  IconAlertTriangle,
  IconX,
} from "@tabler/icons-react";
import { useAppAction } from "@/hooks/use-app-action";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useDemoMode } from "@/hooks/use-demo-mode";

interface CompanyResearchTabProps {
  jobId: Id<"jobs">;
  companyName: string;
  roleTitle: string;
  listingUrl?: string;
  companyWebsite?: string;
  researchStatus?: "pending" | "complete";
  researchInitiatedAt?: number;
  rawReport?: string;
  parsedReport?: {
    financialHealth: {
      fundingHistory?: string;
      runwayOrProfitability?: string;
      revenueModel?: string;
      recentLayoffs?: string;
      customerConcentration?: string;
    };
    leadershipCulture: {
      executiveStability?: string;
      founderInvolvement?: string;
      glassdoorSummary?: string;
      remoteWorkCulture?: string;
    };
    marketPosition: {
      industry?: string;
      competitiveLandscape?: string;
      recentNews?: string;
    };
    publicCompanyData?: {
      stockPerformance?: string;
      earningsHighlights?: string;
      analystSentiment?: string;
    };
    redFlags: string[];
    summary: string;
    concerns: string[];
    parsedAt?: number;
  };
}

type ResearchState = "empty" | "loading" | "results" | "error";

export function CompanyResearchTab({
  jobId,
  companyName,
  roleTitle,
  companyWebsite,
  researchStatus,
  rawReport,
  parsedReport,
}: CompanyResearchTabProps) {
  // Actions and mutations
  const parseReport = useAppAction(api.parseReport.parseWithGemini);
  const researchCompanyWithGemini = useAppAction(api.researchCompany.researchCompanyWithGemini);
  const initiateResearch = useAppMutation(api.jobs.initiateResearch);
  const saveApiResearch = useAppMutation(api.jobs.saveApiResearch);
  const cancelResearch = useAppMutation(api.jobs.cancelResearch);
  const { enabled: demoMode } = useDemoMode();

  // Local state
  const [isResearching, setIsResearching] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showUploadOption, setShowUploadOption] = useState(false);
  const [selectedModel, setSelectedModel] = useState<LLMModelId>(DEFAULT_MODEL_ID);

  // Determine current state
  const getState = (): ResearchState => {
    if (error) return "error";
    if (isResearching || isParsing || researchStatus === "pending") return "loading";
    if (parsedReport) return "results";
    return "empty";
  };

  const state = getState();

  // Quick Research handler - one click to research
  const handleQuickResearch = async () => {
    if (demoMode) {
      toast.info("Demo mode: research is disabled.");
      return;
    }
    setIsResearching(true);
    setError(null);

    try {
      // Mark as researching in DB
      await initiateResearch({ id: jobId });

      // Run the API research
      const researchResult = await researchCompanyWithGemini({
        companyName,
        roleTitle,
        companyWebsite: companyWebsite || undefined,
        modelId: selectedModel,
      });

      // Save the raw report
      await saveApiResearch({
        id: jobId,
        rawReport: researchResult.rawReport,
      });

      // Parse the report (auto)
      await parseReport({
        jobId,
        rawReport: researchResult.rawReport,
      });

      toast.success("Research complete");
    } catch (err) {
      console.error("Quick research error:", err);
      setError(err instanceof Error ? err.message : "Research failed");
      toast.error("Research failed");
    } finally {
      setIsResearching(false);
    }
  };

  // Deep Research handler - copy prompt and open Gemini
  const handleDeepResearch = async () => {
    if (demoMode) {
      toast.info("Demo mode: research is disabled.");
      return;
    }
    try {
      const template = await fetchDeepResearchPrompt();
      const prompt = fillDeepResearchPrompt(
        template,
        companyName,
        roleTitle,
        companyWebsite || undefined
      );

      await navigator.clipboard.writeText(prompt);
      toast.success("Prompt copied to clipboard");

      // Mark as pending research
      await initiateResearch({ id: jobId });

      // Open Gemini
      window.open("https://gemini.google.com/app", "_blank");
    } catch (err) {
      console.error("Deep research error:", err);
      toast.error("Failed to start deep research");
    }
  };

  // Re-parse existing report
  const handleReparse = async () => {
    if (!rawReport) {
      toast.error("No report available to analyze");
      return;
    }
    setIsParsing(true);
    setError(null);
    try {
      await parseReport({ jobId, rawReport, modelId: selectedModel });
      toast.success("Report analyzed successfully");
    } catch {
      toast.error("Failed to analyze report");
    } finally {
      setIsParsing(false);
    }
  };

  // Cancel stuck or in-progress research
  const handleCancelResearch = async () => {
    try {
      await cancelResearch({ id: jobId });
      setIsResearching(false);
      setIsParsing(false);
      setError(null);
      toast.success("Research cancelled");
    } catch {
      toast.error("Failed to cancel research");
    }
  };

  // Retry after error
  const handleRetry = () => {
    setError(null);
    handleQuickResearch();
  };

  // === RESULTS STATE ===
  if (state === "results" && parsedReport) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Research Report</h2>
            {parsedReport.parsedAt && (
              <p className="text-sm text-muted-foreground">
                Researched {format(new Date(parsedReport.parsedAt), "MMM d, yyyy 'at' h:mm a")}
              </p>
            )}
          </div>
          <AIEvaluationControls
            mode="reanalyze"
            modelId={selectedModel}
            onModelChange={setSelectedModel}
            onAction={handleReparse}
            isProcessing={isParsing}
            labels={{
              initial: "Re-analyze",
              processing: "Analyzing...",
            }}
          />
        </div>
        <ParsedReportView report={parsedReport} rawReport={rawReport ?? ""} />

        {/* Collapsed upload option */}
        <Card size="sm">
          <button
            onClick={() => setShowUploadOption(!showUploadOption)}
            className="flex items-center justify-between w-full px-4 py-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>Upload a new report</span>
            {showUploadOption ? (
              <IconChevronUp className="size-4" />
            ) : (
              <IconChevronDown className="size-4" />
            )}
          </button>
          {showUploadOption && (
            <CardContent className="pt-0 border-t">
              <div className="pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowUploadDialog(true)}
                >
                  <IconUpload className="size-4 mr-2" />
                  Upload New Report
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        <ReportUploadDialog
          open={showUploadDialog}
          onOpenChange={setShowUploadDialog}
          jobId={jobId}
          companyName={companyName}
          roleTitle={roleTitle}
        />
      </div>
    );
  }

  // === LOADING STATE ===
  if (state === "loading") {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <ThinkingIndicator size="lg" className="text-primary" />
            <div>
              <p className="font-medium text-lg shimmer-text">
                Researching {companyName}...
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Analyzing financial health, leadership, and market position
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancelResearch}
            >
              <IconX className="size-4 mr-2" />
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // === ERROR STATE ===
  if (state === "error") {
    return (
      <Card className="border-destructive/30">
        <CardContent className="py-8">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="size-14 rounded-full bg-destructive/10 flex items-center justify-center">
              <IconAlertTriangle className="size-7 text-destructive" />
            </div>
            <div>
              <h3 className="font-medium text-lg">Research couldn&apos;t be completed</h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">{error}</p>
            </div>
            <div className="flex gap-3 pt-2">
              <Button onClick={handleRetry} variant="default">
                <IconRefresh className="size-4 mr-2" />
                Retry
              </Button>
              <Button
                onClick={() => {
                  setError(null);
                  setShowAdvanced(true);
                }}
                variant="outline"
              >
                Try Manual Research
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // === EMPTY STATE (Default - Quick Research Primary) ===
  return (
    <div className="space-y-4">
      {/* Main CTA Card */}
      <Card>
        <CardHeader>
          <CardTitle>Research {companyName}</CardTitle>
          <CardDescription>
            Analyze financial health, leadership, and market position before applying.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <AIEvaluationControls
            mode="initial"
            modelId={selectedModel}
            onModelChange={setSelectedModel}
            onAction={handleQuickResearch}
            isProcessing={isResearching}
            labels={{
              initial: `Research ${companyName}`,
              processing: "Researching...",
            }}
            initialIcon={<IconBolt />}
          />
        </CardContent>
      </Card>

      {/* Advanced Options (Collapsed by default) */}
      <Card size="sm">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center justify-between w-full px-4 py-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>Advanced options</span>
          {showAdvanced ? (
            <IconChevronUp className="size-4" />
          ) : (
            <IconChevronDown className="size-4" />
          )}
        </button>

        {showAdvanced && (
          <CardContent className="pt-0 border-t">
            <div className="space-y-3 pt-4">
              <p className="text-xs text-muted-foreground">
                For more comprehensive research, use Gemini Deep Research or upload an existing report.
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  variant="outline"
                  onClick={handleDeepResearch}
                  className="flex-1"
                >
                  <IconExternalLink className="size-4 mr-2" />
                  Copy Prompt & Open Gemini
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowUploadDialog(true)}
                  className="flex-1"
                >
                  <IconUpload className="size-4 mr-2" />
                  Upload Report
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      <ReportUploadDialog
        open={showUploadDialog}
        onOpenChange={setShowUploadDialog}
        jobId={jobId}
        companyName={companyName}
        roleTitle={roleTitle}
      />
    </div>
  );
}
