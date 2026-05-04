"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useAppAction } from "@/hooks/use-app-action";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useAppQuery } from "@/hooks/use-app-query";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  IconCheck,
  IconAlertTriangle,
  IconFileSearch,
  IconUserSearch,
  IconBuildingSkyscraper,
  IconChevronDown,
  IconChevronUp,
  IconLoader2,
  IconUpload,
} from "@tabler/icons-react";
import { DEFAULT_MODEL_ID } from "@/lib/llm-models";

type StageStatus = "pending" | "running" | "done" | "error" | "skipped";

interface StageState {
  status: StageStatus;
  error?: string;
  startedAt?: number;
  completedAt?: number;
}

interface AnalysisPipelineProps {
  jobId: Id<"jobs">;
  companyName: string;
  roleTitle: string;
  listingText?: string;
  listingUrl?: string;
  companyWebsite?: string;
  hasListingEvaluation: boolean;
  hasResumeComparison: boolean;
  hasParsedReport: boolean;
}

export function AnalysisPipeline({
  jobId,
  companyName,
  roleTitle,
  listingText,
  listingUrl,
  companyWebsite,
  hasListingEvaluation,
  hasResumeComparison,
  hasParsedReport,
}: AnalysisPipelineProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const hasStarted = useRef(false);

  const [listing, setListing] = useState<StageState>({ status: "pending" });
  const [resume, setResume] = useState<StageState>({ status: "pending" });
  const [research, setResearch] = useState<StageState>({ status: "pending" });

  const resumeExists = useAppQuery(api.resume.exists, {});

  const evaluateListing = useAppAction(api.evaluateListing.evaluateWithGemini);
  const compareResume = useAppAction(api.compareResume.compareWithListing);
  const researchCompany = useAppAction(api.researchCompany.researchCompanyWithGemini);
  const initiateResearch = useAppMutation(api.jobs.initiateResearch);
  const saveApiResearch = useAppMutation(api.jobs.saveApiResearch);
  const parseReport = useAppAction(api.parseReport.parseWithGemini);

  const runListingAnalysis = useCallback(async () => {
    if (!listingText) {
      setListing({ status: "skipped" });
      return;
    }
    setListing({ status: "running", startedAt: Date.now() });
    try {
      await evaluateListing({
        jobId,
        listingText,
        listingUrl: listingUrl || undefined,
        modelId: DEFAULT_MODEL_ID,
      });
      setListing((prev) => ({ ...prev, status: "done", completedAt: Date.now() }));
    } catch (err) {
      console.error("Listing analysis error:", err);
      setListing((prev) => ({
        ...prev,
        status: "error",
        error: err instanceof Error ? err.message : "Failed",
      }));
    }
  }, [jobId, listingText, listingUrl, evaluateListing]);

  const runResumeMatch = useCallback(async () => {
    if (!listingText) {
      setResume({ status: "skipped", error: "No listing text" });
      return;
    }
    if (!resumeExists) {
      setResume({ status: "skipped", error: "No resume uploaded" });
      return;
    }
    setResume({ status: "running", startedAt: Date.now() });
    try {
      await compareResume({ jobId, modelId: DEFAULT_MODEL_ID });
      setResume((prev) => ({ ...prev, status: "done", completedAt: Date.now() }));
    } catch (err) {
      console.error("Resume match error:", err);
      setResume((prev) => ({
        ...prev,
        status: "error",
        error: err instanceof Error ? err.message : "Failed",
      }));
    }
  }, [jobId, listingText, resumeExists, compareResume]);

  const runCompanyResearch = useCallback(async () => {
    setResearch({ status: "running", startedAt: Date.now() });
    try {
      await initiateResearch({ id: jobId });
      const result = await researchCompany({
        companyName,
        roleTitle,
        companyWebsite: companyWebsite || undefined,
        modelId: DEFAULT_MODEL_ID,
      });
      await saveApiResearch({ id: jobId, rawReport: result.rawReport });
      await parseReport({ jobId, rawReport: result.rawReport });
      setResearch((prev) => ({ ...prev, status: "done", completedAt: Date.now() }));
    } catch (err) {
      console.error("Company research error:", err);
      setResearch((prev) => ({
        ...prev,
        status: "error",
        error: err instanceof Error ? err.message : "Failed",
      }));
    }
  }, [jobId, companyName, roleTitle, companyWebsite, initiateResearch, researchCompany, saveApiResearch, parseReport]);

  // Start the pipeline once
  useEffect(() => {
    if (hasStarted.current) return;
    if (resumeExists === undefined) return; // still loading
    hasStarted.current = true;

    // Run listing analysis + company research in parallel
    // Resume match waits for listing analysis to complete
    const runPipeline = async () => {
      const listingPromise = runListingAnalysis();
      const researchPromise = runCompanyResearch();

      // Wait for listing to finish, then start resume match
      await listingPromise;
      await runResumeMatch();

      // Also wait for research to finish
      await researchPromise;
    };

    runPipeline();
  }, [resumeExists, runListingAnalysis, runResumeMatch, runCompanyResearch]);

  // Auto-collapse when all done
  const allDone = ["done", "error", "skipped"].includes(listing.status)
    && ["done", "error", "skipped"].includes(resume.status)
    && ["done", "error", "skipped"].includes(research.status);

  const allSuccess = listing.status === "done"
    && (resume.status === "done" || resume.status === "skipped")
    && research.status === "done";

  useEffect(() => {
    if (allDone) {
      const timer = setTimeout(() => setIsCollapsed(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [allDone]);

  // Sync with server state — if server already has results, mark as done
  useEffect(() => {
    if (hasListingEvaluation && listing.status === "pending") {
      setListing({ status: "done" });
    }
    if (hasResumeComparison && resume.status === "pending") {
      setResume({ status: "done" });
    }
    if (hasParsedReport && research.status === "pending") {
      setResearch({ status: "done" });
    }
  }, [hasListingEvaluation, hasResumeComparison, hasParsedReport, listing.status, resume.status, research.status]);

  if (isDismissed) return null;

  const formatDuration = (stage: StageState) => {
    if (stage.startedAt && stage.completedAt) {
      return `${((stage.completedAt - stage.startedAt) / 1000).toFixed(1)}s`;
    }
    if (stage.status === "running") return "...";
    return null;
  };

  const stages: {
    key: string;
    label: string;
    icon: React.ReactNode;
    state: StageState;
    retryFn?: () => void;
  }[] = [
    {
      key: "listing",
      label: "Listing Analysis",
      icon: <IconFileSearch className="size-4" />,
      state: listing,
      retryFn: () => runListingAnalysis(),
    },
    {
      key: "resume",
      label: "Resume Match",
      icon: <IconUserSearch className="size-4" />,
      state: resume,
      retryFn: () => runResumeMatch(),
    },
    {
      key: "research",
      label: "Company Research",
      icon: <IconBuildingSkyscraper className="size-4" />,
      state: research,
      retryFn: () => runCompanyResearch(),
    },
  ];

  // Collapsed summary bar
  if (isCollapsed) {
    return (
      <div className="mb-6">
        <button
          type="button"
          onClick={() => allSuccess ? setIsDismissed(true) : setIsCollapsed(false)}
          className={cn(
            "w-full rounded-lg border px-4 py-2.5 flex items-center gap-3 text-sm transition-colors",
            allSuccess
              ? "bg-green-500/10 border-green-500/20 hover:bg-green-500/15"
              : "bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/15",
          )}
        >
          {allSuccess ? (
            <IconCheck className="size-4 text-green-600 dark:text-green-400 shrink-0" />
          ) : (
            <IconAlertTriangle className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <span className={cn(
            "font-medium",
            allSuccess ? "text-green-700 dark:text-green-400" : "text-amber-700 dark:text-amber-400",
          )}>
            {allSuccess ? "All analyses complete" : "Some analyses need attention"}
          </span>
          <div className="ml-auto flex items-center gap-3">
            {stages.map((s) => (
              <span key={s.key} className="text-xs text-muted-foreground font-mono tabular-nums">
                {s.state.status === "done" && <IconCheck className="size-3 inline mr-0.5 text-green-600 dark:text-green-400" />}
                {s.state.status === "error" && <IconAlertTriangle className="size-3 inline mr-0.5 text-amber-600 dark:text-amber-400" />}
                {s.state.status === "skipped" && <span className="text-muted-foreground mr-0.5">-</span>}
                {s.label.split(" ")[0]}
              </span>
            ))}
            <IconChevronDown className="size-4 text-muted-foreground" />
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="mb-6 rounded-lg border bg-card p-4 space-y-1">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">Analysis Pipeline</span>
        {allDone && (
          <button
            type="button"
            onClick={() => setIsCollapsed(true)}
            className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
          >
            Collapse
            <IconChevronUp className="size-3" />
          </button>
        )}
      </div>

      {stages.map((stage, i) => (
        <div key={stage.key} className="flex items-center gap-3 py-2 relative">
          {/* Connector line */}
          {i < stages.length - 1 && (
            <div className="absolute left-[15px] top-[34px] bottom-[-10px] w-px bg-border" />
          )}

          {/* Status icon */}
          <div className={cn(
            "size-[30px] rounded-full flex items-center justify-center shrink-0 relative z-10 border",
            stage.state.status === "done" && "bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400",
            stage.state.status === "running" && "bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400",
            stage.state.status === "error" && "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400",
            stage.state.status === "skipped" && "bg-muted border-border text-muted-foreground",
            stage.state.status === "pending" && "bg-muted border-border text-muted-foreground",
          )}>
            {stage.state.status === "done" && <IconCheck className="size-3.5" />}
            {stage.state.status === "running" && <IconLoader2 className="size-3.5 animate-spin" />}
            {stage.state.status === "error" && <IconAlertTriangle className="size-3.5" />}
            {stage.state.status === "skipped" && (
              stage.state.error === "No resume uploaded" ? <IconUpload className="size-3.5" /> : stage.icon
            )}
            {stage.state.status === "pending" && stage.icon}
          </div>

          {/* Label + status */}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{stage.label}</div>
            <div className={cn(
              "text-xs",
              stage.state.status === "done" && "text-green-600 dark:text-green-400",
              stage.state.status === "running" && "text-purple-600 dark:text-purple-400",
              stage.state.status === "error" && "text-red-600 dark:text-red-400",
              stage.state.status === "skipped" && "text-muted-foreground",
              stage.state.status === "pending" && "text-muted-foreground",
            )}>
              {stage.state.status === "done" && "Complete"}
              {stage.state.status === "running" && "Analyzing..."}
              {stage.state.status === "error" && (stage.state.error || "Failed")}
              {stage.state.status === "skipped" && (stage.state.error || "Skipped")}
              {stage.state.status === "pending" && "Queued"}
            </div>
          </div>

          {/* Duration / Retry */}
          <div className="shrink-0 flex items-center gap-2">
            {stage.state.status === "error" && stage.retryFn && (
              <Button
                variant="ghost"
                size="sm"
                onClick={stage.retryFn}
                className="text-xs h-6 px-2"
              >
                Retry
              </Button>
            )}
            {stage.state.status === "running" && (
              <ThinkingIndicator size="sm" />
            )}
            {formatDuration(stage.state) && (
              <span className="text-xs text-muted-foreground font-mono tabular-nums">
                {formatDuration(stage.state)}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
