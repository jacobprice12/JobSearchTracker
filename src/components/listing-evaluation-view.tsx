"use client";

import { useState } from "react";
import { format, isToday, isYesterday } from "date-fns";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { PillButton } from "@/components/ui/pill-button";
import { AIEvaluationControls } from "@/components/ai-evaluation-controls";
import { type LLMModelId } from "@/lib/llm-models";
import { IconPencil, IconCalendar } from "@tabler/icons-react";
import { ScoreSummary } from "@/components/ui/score-summary";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  EditableScoreField,
  EditableTextareaField,
} from "@/components/editable";
import { ScoreRadarChart, type ScoreData } from "@/components/score-radar";
import { useAppMutation } from "@/hooks/use-app-mutation";

interface EvaluationCategory {
  score: number;
  explanation: string;
}

interface ManualEdits {
  roleTypeAndAutonomy?: { score?: number; explanation?: number };
  workLocation?: { score?: number; explanation?: number };
  compensation?: { score?: number; explanation?: number };
  paceAndCulture?: { score?: number; explanation?: number };
  technicalNature?: { score?: number; explanation?: number };
  aiForwardSignals?: { score?: number; explanation?: number };
  scheduleAndTravel?: { score?: number; explanation?: number };
  redFlags?: { score?: number; explanation?: number };
  summary?: number;
}

interface ListingEvaluation {
  roleTypeAndAutonomy: EvaluationCategory;
  workLocation: EvaluationCategory;
  compensation: EvaluationCategory;
  paceAndCulture: EvaluationCategory;
  technicalNature: EvaluationCategory;
  aiForwardSignals: EvaluationCategory;
  scheduleAndTravel: EvaluationCategory;
  redFlags: EvaluationCategory;
  summary: string;
  evaluatedAt: number;
  manualEdits?: ManualEdits;
}

const CATEGORIES = [
  { key: "roleTypeAndAutonomy", label: "Role Type & Autonomy" },
  { key: "workLocation", label: "Work Location" },
  { key: "compensation", label: "Compensation" },
  { key: "paceAndCulture", label: "Pace & Culture" },
  { key: "technicalNature", label: "Technical Nature" },
  { key: "aiForwardSignals", label: "AI-Forward Signals" },
  { key: "scheduleAndTravel", label: "Schedule & Travel" },
  { key: "redFlags", label: "Red Flags" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

function formatAnalyzedDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (isToday(date)) return "Analyzed Today";
  if (isYesterday(date)) return "Analyzed Yesterday";
  return `Analyzed ${format(date, "MMM d")}`;
}

function calculateOverallScore(evaluation: ListingEvaluation): number {
  const scores = CATEGORIES.map(({ key }) => {
    const category = evaluation[key] as EvaluationCategory;
    return category.score;
  });
  const average = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  // Convert 0-10 scale to 0-100
  return Math.round(average * 10);
}

function ScoreBadge({ score }: { score: number }) {
  const getColorClasses = (score: number) => {
    if (score >= 7) {
      return "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300";
    }
    if (score >= 4) {
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300";
    }
    return "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300";
  };

  return (
    <span
      className={`inline-flex items-center justify-center px-2 py-0.5 rounded-lg text-xs font-semibold font-mono tabular-nums ${getColorClasses(score)}`}
    >
      {score}/10
    </span>
  );
}

export function ListingEvaluationView({
  evaluation,
  listingText,
  jobId,
  editable = true,
  onEditClick,
  onReanalyze,
  isReanalyzing,
  selectedModel,
  onModelChange,
}: {
  evaluation: ListingEvaluation;
  listingText: string;
  jobId: Id<"jobs">;
  editable?: boolean;
  onEditClick?: () => void;
  onReanalyze?: () => void;
  isReanalyzing?: boolean;
  selectedModel?: LLMModelId;
  onModelChange?: (model: LLMModelId) => void;
}) {
  const updateScore = useAppMutation(api.jobs.updateEvaluationScore);
  const updateExplanation = useAppMutation(api.jobs.updateEvaluationExplanation);

  const handleScoreSave = async (category: CategoryKey, score: number) => {
    await updateScore({ id: jobId, category, score });
  };

  const handleExplanationSave = async (
    category: CategoryKey,
    explanation: string
  ) => {
    await updateExplanation({ id: jobId, category, explanation });
  };

  const isScoreEdited = (category: CategoryKey): boolean => {
    return !!evaluation.manualEdits?.[category]?.score;
  };

  const getScoreEditedAt = (category: CategoryKey): number | undefined => {
    return evaluation.manualEdits?.[category]?.score;
  };

  const isExplanationEdited = (category: CategoryKey): boolean => {
    return !!evaluation.manualEdits?.[category]?.explanation;
  };

  const getExplanationEditedAt = (category: CategoryKey): number | undefined => {
    return evaluation.manualEdits?.[category]?.explanation;
  };

  // Selected category - defaults to first one
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>(CATEGORIES[0].key);

  // Hover state for visual feedback on radar
  const [hoveredCategory, setHoveredCategory] = useState<CategoryKey | null>(null);

  // Transform scores for radar chart
  const radarScores: ScoreData[] = CATEGORIES.map(({ key, label }) => {
    const category = evaluation[key] as EvaluationCategory;
    return {
      key,
      label,
      score: category.score,
      isEdited: isScoreEdited(key),
      editedAt: getScoreEditedAt(key),
    };
  });

  // Get the selected category data
  const selectedCategoryData = CATEGORIES.find(c => c.key === selectedCategory)!;
  const selectedCategoryEval = evaluation[selectedCategory] as EvaluationCategory;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Listing Evaluation</h2>
          <p className="text-sm text-muted-foreground">
            Evaluated {format(new Date(evaluation.evaluatedAt), "MMM d, yyyy 'at' h:mm a")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onEditClick && (
            <PillButton
              onClick={onEditClick}
              disabled={isReanalyzing}
            >
              <IconPencil className="size-4" />
              Edit Listing
            </PillButton>
          )}
          {onReanalyze && selectedModel && onModelChange && (
            <AIEvaluationControls
              mode="reanalyze"
              modelId={selectedModel}
              onModelChange={onModelChange}
              onAction={onReanalyze}
              isProcessing={isReanalyzing ?? false}
              labels={{
                initial: "Evaluate",
                processing: "Evaluating...",
              }}
            />
          )}
        </div>
      </div>

      {/* Score Summary */}
      <ScoreSummary
        score={calculateOverallScore(evaluation)}
        summary={evaluation.summary}
        meta={[
          { icon: <IconCalendar className="size-3" />, label: formatAnalyzedDate(evaluation.evaluatedAt) },
        ]}
      />

      {/* Side-by-side Radar + Details layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Radar Chart */}
        <div>
          <Card size="sm">
            <CardContent className="flex flex-col items-center py-6">
              <ScoreRadarChart
                scores={radarScores}
                activeKey={hoveredCategory ?? selectedCategory}
                onActiveKeyChange={(key) => setHoveredCategory(key as CategoryKey | null)}
                onPointClick={(key) => setSelectedCategory(key as CategoryKey)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right: Selected category detail */}
        <div className="h-full">
          <Card size="sm" className="h-full">
            <CardHeader>
              <CardTitle className="text-lg">{selectedCategoryData.label}</CardTitle>
              <CardAction>
                {editable ? (
                  <EditableScoreField
                    value={selectedCategoryEval.score}
                    isEdited={isScoreEdited(selectedCategory)}
                    editedAt={getScoreEditedAt(selectedCategory)}
                    onSave={(score) => handleScoreSave(selectedCategory, score)}
                  />
                ) : (
                  <ScoreBadge score={selectedCategoryEval.score} />
                )}
              </CardAction>
            </CardHeader>
            <CardContent>
              {editable ? (
                <EditableTextareaField
                  key={selectedCategory}
                  value={selectedCategoryEval.explanation}
                  isEdited={isExplanationEdited(selectedCategory)}
                  editedAt={getExplanationEditedAt(selectedCategory)}
                  onSave={(explanation) =>
                    handleExplanationSave(selectedCategory, explanation)
                  }
                  placeholder="Enter explanation..."
                />
              ) : (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {selectedCategoryEval.explanation}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Original Listing Text Accordion */}
      <Accordion>
        <AccordionItem value="raw">
          <AccordionTrigger>
            <span className="font-semibold text-muted-foreground">
              Original Listing Text
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <pre className="text-xs bg-muted p-4 rounded-lg overflow-auto max-h-[400px] whitespace-pre-wrap font-mono">
              {listingText}
            </pre>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
