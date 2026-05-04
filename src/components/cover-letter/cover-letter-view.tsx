"use client";

import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { CoverLetterEditor } from "./cover-letter-editor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PillButton } from "@/components/ui/pill-button";
import { AIEvaluationControls } from "@/components/ai-evaluation-controls";
import { toast } from "sonner";
import { format } from "date-fns";
import { type LLMModelId, DEFAULT_MODEL_ID } from "@/lib/llm-models";
import { previewCoverLetterHTML } from "@/lib/cover-letter-template";
import {
  IconFileText,
  IconCheck,
  IconX,
  IconSparkles,
  IconExternalLink,
} from "@tabler/icons-react";
import { useAppQuery } from "@/hooks/use-app-query";
import { useAppAction } from "@/hooks/use-app-action";
import { useDemoMode } from "@/hooks/use-demo-mode";

interface CoverLetterViewProps {
  jobId: Id<"jobs">;
  companyName: string;
  roleTitle: string;
  hasCompanyResearch: boolean;
  hasListingEvaluation: boolean;
  hasResumeComparison: boolean;
  coverLetter?: {
    opening: string;
    bodyStrengths: string;
    bodyValue: string;
    closing: string;
    generatedAt: number;
    modelUsed: string;
    manualEdits?: {
      opening?: number;
      bodyStrengths?: number;
      bodyValue?: number;
      closing?: number;
    };
  };
}

function PrerequisiteItem({
  label,
  isComplete,
  optional = false,
}: {
  label: string;
  isComplete: boolean;
  optional?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {isComplete ? (
        <IconCheck className="size-4 text-green-500" />
      ) : (
        <IconX className={`size-4 ${optional ? "text-muted-foreground/50" : "text-muted-foreground"}`} />
      )}
      <span className={isComplete ? "text-foreground" : "text-muted-foreground"}>
        {label}
        {optional && !isComplete && (
          <span className="ml-1 text-xs text-muted-foreground/70">(optional)</span>
        )}
      </span>
    </div>
  );
}

export function CoverLetterView({
  jobId,
  companyName,
  roleTitle,
  hasCompanyResearch,
  hasListingEvaluation,
  hasResumeComparison,
  coverLetter,
}: CoverLetterViewProps) {
  const generateCoverLetter = useAppAction(api.generateCoverLetter.generateWithGemini);
  const settings = useAppQuery(api.settings.get, {});
  const { enabled: demoMode } = useDemoMode();

  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedModel, setSelectedModel] = useState<LLMModelId>(DEFAULT_MODEL_ID);

  // Build user settings for cover letter template
  const userSettings = settings
    ? {
        fullName: settings.fullName,
        email: settings.email,
        phone: settings.phone,
        linkedIn: settings.linkedIn,
        github: settings.github,
      }
    : undefined;

  const allPrerequisitesMet = hasListingEvaluation && hasResumeComparison;

  const handleGenerate = async () => {
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }
    setIsGenerating(true);
    try {
      await generateCoverLetter({ jobId, modelId: selectedModel });
      toast.success("Cover letter generated");
    } catch (error) {
      console.error("Generation error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to generate cover letter"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // No cover letter yet - show empty state
  if (!coverLetter) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconFileText className="size-5" />
            Generate Cover Letter
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm text-muted-foreground">
            Generate a personalized cover letter using your listing evaluation
            and resume comparison. Company research adds specificity but is optional.
          </p>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Prerequisites
            </p>
            <div className="space-y-1.5">
              <PrerequisiteItem
                label="Company Research"
                isComplete={hasCompanyResearch}
                optional
              />
              <PrerequisiteItem
                label="Listing Evaluation"
                isComplete={hasListingEvaluation}
              />
              <PrerequisiteItem
                label="Resume Comparison"
                isComplete={hasResumeComparison}
              />
            </div>
          </div>

          <AIEvaluationControls
            mode="initial"
            modelId={selectedModel}
            onModelChange={setSelectedModel}
            onAction={handleGenerate}
            isProcessing={isGenerating}
            disabled={!allPrerequisitesMet}
            labels={{
              initial: "Generate Cover Letter",
              processing: "Generating...",
            }}
            initialIcon={<IconSparkles />}
          />
        </CardContent>
      </Card>
    );
  }

  // Show generated cover letter
  return (
    <div className="space-y-6">
      {/* Header with metadata and actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Cover Letter</h2>
          <p className="text-sm text-muted-foreground">
            Generated {format(new Date(coverLetter.generatedAt), "MMM d, yyyy 'at' h:mm a")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <PillButton
            onClick={() =>
              previewCoverLetterHTML({
                ...coverLetter,
                companyName,
                roleTitle,
                userSettings,
              })
            }
          >
            <IconExternalLink className="size-4" />
            Preview
          </PillButton>
          <AIEvaluationControls
            mode="reanalyze"
            modelId={selectedModel}
            onModelChange={setSelectedModel}
            onAction={handleGenerate}
            isProcessing={isGenerating}
            labels={{
              initial: "Generate Cover Letter",
              reanalyze: "Regenerate",
              processing: "Regenerating...",
            }}
          />
        </div>
      </div>

      {/* Editable paragraphs */}
      <CoverLetterEditor jobId={jobId} coverLetter={coverLetter} />
    </div>
  );
}
