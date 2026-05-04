"use client";

import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { ComparisonCategory } from "./comparison-category";
import { Card, CardContent } from "@/components/ui/card";
import { ScoreSummary } from "@/components/ui/score-summary";
import { AIEvaluationControls } from "@/components/ai-evaluation-controls";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format, isToday, isYesterday } from "date-fns";
import { type LLMModelId, DEFAULT_MODEL_ID } from "@/lib/llm-models";
import {
  IconFileText,
  IconAlertTriangle,
  IconCalendar,
  IconFileDescription,
  IconCheck,
  IconX,
} from "@tabler/icons-react";
import { useAppQuery } from "@/hooks/use-app-query";
import { useAppAction } from "@/hooks/use-app-action";
import { useDemoMode } from "@/hooks/use-demo-mode";

interface ResumeComparisonViewProps {
  jobId: Id<"jobs">;
  listingText?: string;
  resumeComparison?: {
    technicalSkills: {
      requirements: Array<{
        requirement: string;
        matchLevel: "strong" | "partial" | "missing";
        resumeEvidence?: string;
        explanation: string;
      }>;
      overallScore: number;
    };
    experienceRequirements: {
      requirements: Array<{
        requirement: string;
        matchLevel: "strong" | "partial" | "missing";
        resumeEvidence?: string;
        explanation: string;
      }>;
      overallScore: number;
    };
    softSkills: {
      requirements: Array<{
        requirement: string;
        matchLevel: "strong" | "partial" | "missing";
        resumeEvidence?: string;
        explanation: string;
      }>;
      overallScore: number;
    };
    overallMatchScore: number;
    summary: string;
    strengths: string[];
    gaps: string[];
    comparedAt: number;
  };
}

function parseItemText(text: string): { keyPhrase: string; explanation: string | null } {
  const colonIndex = text.indexOf(":");
  if (colonIndex > 4 && colonIndex < 80) {
    return {
      keyPhrase: text.slice(0, colonIndex).trim(),
      explanation: text.slice(colonIndex + 1).trim() || null,
    };
  }
  return { keyPhrase: text, explanation: null };
}

function FindingRow({
  text,
  index,
  variant,
}: {
  text: string;
  index: number;
  variant: "strength" | "gap";
}) {
  const { keyPhrase, explanation } = parseItemText(text);
  const dotColor = variant === "strength" ? "bg-emerald-400" : "bg-amber-400";

  return (
    <div className="py-3 first:pt-2">
      <div className="flex items-start gap-3">
        <span className="text-[11px] font-mono text-foreground/20 tabular-nums w-5 pt-[3px] text-right select-none">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className={cn("size-[6px] rounded-full mt-[7px] shrink-0", dotColor)} />
        <div className="flex-1 min-w-0 space-y-0.5">
          <p className="text-[13px] font-semibold text-foreground/90 leading-tight">
            {keyPhrase}
          </p>
          {explanation && (
            <p className="text-[12px] text-muted-foreground/80 leading-relaxed">
              {explanation}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function formatAnalyzedDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (isToday(date)) return "Analyzed Today";
  if (isYesterday(date)) return "Analyzed Yesterday";
  return `Analyzed ${format(date, "MMM d")}`;
}

function PrerequisiteItem({
  label,
  isComplete,
}: {
  label: string;
  isComplete: boolean;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {isComplete ? (
        <IconCheck className="size-4 text-green-500" />
      ) : (
        <IconX className="size-4 text-muted-foreground" />
      )}
      <span className={isComplete ? "text-foreground" : "text-muted-foreground"}>
        {label}
      </span>
    </div>
  );
}

export function ResumeComparisonView({
  jobId,
  listingText,
  resumeComparison,
}: ResumeComparisonViewProps) {
  const resumeExists = useAppQuery(api.resume.exists, {});
  const compareResume = useAppAction(api.compareResume.compareWithListing);
  const { enabled: demoMode } = useDemoMode();

  const [isComparing, setIsComparing] = useState(false);
  const [selectedModel, setSelectedModel] = useState<LLMModelId>(DEFAULT_MODEL_ID);

  const handleCompare = async () => {
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }
    setIsComparing(true);
    try {
      await compareResume({ jobId, modelId: selectedModel });
      toast.success("Resume comparison complete");
    } catch (error) {
      console.error("Comparison error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to compare resume");
    } finally {
      setIsComparing(false);
    }
  };

  // Empty states
  if (resumeExists === false) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <IconFileText className="size-12 text-muted-foreground/50 mb-4" />
          <h3 className="font-medium mb-1">No Resume Uploaded</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Upload your resume to compare it against this job listing
          </p>
          <p className="text-xs text-muted-foreground">
            Click the resume icon in the header to upload
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!listingText) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <IconAlertTriangle className="size-12 text-muted-foreground/50 mb-4" />
          <h3 className="font-medium mb-1">No Listing Text</h3>
          <p className="text-sm text-muted-foreground">
            Add the job listing text in the &quot;Listing Evaluation&quot; tab first
          </p>
        </CardContent>
      </Card>
    );
  }

  if (resumeExists === undefined) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3 mx-auto" />
            <div className="h-4 bg-muted rounded w-1/2 mx-auto" />
          </div>
        </CardContent>
      </Card>
    );
  }

  // Initial state - no comparison yet
  if (!resumeComparison) {
    return (
      <div className="space-y-6">
        {/* Header - consistent with reanalyze layout */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Resume Match</h2>
            <p className="text-sm text-muted-foreground">
              Compare your resume against this job listing
            </p>
          </div>
          <AIEvaluationControls
            mode="initial"
            modelId={selectedModel}
            onModelChange={setSelectedModel}
            onAction={handleCompare}
            isProcessing={isComparing}
            labels={{
              initial: "Compare Resume",
              processing: "Comparing resume...",
            }}
          />
        </div>

        <Card>
          <CardContent className="py-6">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Prerequisites
              </p>
              <div className="space-y-1.5">
                <PrerequisiteItem
                  label="Resume uploaded"
                  isComplete={resumeExists === true}
                />
                <PrerequisiteItem
                  label="Listing text available"
                  isComplete={!!listingText}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Resume Match</h2>
          <p className="text-sm text-muted-foreground">
            Compared {format(new Date(resumeComparison.comparedAt), "MMM d, yyyy 'at' h:mm a")}
          </p>
        </div>
        <AIEvaluationControls
          mode="reanalyze"
          modelId={selectedModel}
          onModelChange={setSelectedModel}
          onAction={handleCompare}
          isProcessing={isComparing}
          labels={{
            initial: "Compare Resume",
            processing: "Comparing...",
          }}
        />
      </div>

      {/* Score Summary */}
      <ScoreSummary
        score={resumeComparison.overallMatchScore}
        summary={resumeComparison.summary}
        meta={[
          { icon: <IconCalendar className="size-3" />, label: formatAnalyzedDate(resumeComparison.comparedAt) },
          { icon: <IconFileDescription className="size-3" />, label: "Full Resume Scan" },
        ]}
      />

      {/* Findings Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Strengths */}
        <section>
          <header className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-[11px] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
                Core Strengths
              </h3>
              <span className="size-1.5 rounded-full bg-emerald-400" />
            </div>
            <span className="text-[11px] text-muted-foreground/50 tabular-nums font-medium">
              {resumeComparison.strengths.length} findings
            </span>
          </header>
          <div className="border-l-2 border-emerald-500/20 pl-2 divide-y divide-border/5">
            {resumeComparison.strengths.length > 0 ? (
              resumeComparison.strengths.map((item, i) => (
                <FindingRow key={i} text={item} index={i} variant="strength" />
              ))
            ) : (
              <p className="py-4 text-[13px] text-muted-foreground/60">No specific strengths identified</p>
            )}
          </div>
        </section>

        {/* Gaps */}
        <section>
          <header className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-[11px] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
                Areas to Address
              </h3>
              <span className="size-1.5 rounded-full bg-amber-400" />
            </div>
            <span className="text-[11px] text-muted-foreground/50 tabular-nums font-medium">
              {resumeComparison.gaps.length} findings
            </span>
          </header>
          <div className="border-l-2 border-amber-500/20 pl-2 divide-y divide-border/5">
            {resumeComparison.gaps.length > 0 ? (
              resumeComparison.gaps.map((item, i) => (
                <FindingRow key={i} text={item} index={i} variant="gap" />
              ))
            ) : (
              <p className="py-4 text-[13px] text-muted-foreground/60">No significant gaps identified</p>
            )}
          </div>
        </section>
      </div>

      {/* Category Breakdowns */}
      <div className="space-y-3 pt-2">
        <ComparisonCategory
          title="Technical Skills"
          requirements={resumeComparison.technicalSkills.requirements}
          overallScore={resumeComparison.technicalSkills.overallScore}
          defaultExpanded={true}
        />
        <ComparisonCategory
          title="Experience Requirements"
          requirements={resumeComparison.experienceRequirements.requirements}
          overallScore={resumeComparison.experienceRequirements.overallScore}
          defaultExpanded={false}
        />
        <ComparisonCategory
          title="Soft Skills"
          requirements={resumeComparison.softSkills.requirements}
          overallScore={resumeComparison.softSkills.overallScore}
          defaultExpanded={false}
        />
      </div>
    </div>
  );
}
