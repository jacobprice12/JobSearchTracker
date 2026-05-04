"use client";

import { RequirementRow } from "./requirement-row";
import { cn } from "@/lib/utils";
import { IconChevronRight } from "@tabler/icons-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface Requirement {
  requirement: string;
  matchLevel: "strong" | "partial" | "missing";
  resumeEvidence?: string | null;
  explanation: string;
}

interface ComparisonCategoryProps {
  title: string;
  requirements: Requirement[];
  overallScore: number;
  defaultExpanded?: boolean;
}

function getScoreColor(score: number): string {
  if (score >= 7) return "text-green-600 dark:text-green-400";
  if (score >= 4) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

function getScoreBg(score: number): string {
  if (score >= 7) return "bg-green-100 dark:bg-green-900/30";
  if (score >= 4) return "bg-yellow-100 dark:bg-yellow-900/30";
  return "bg-red-100 dark:bg-red-900/30";
}

export function ComparisonCategory({
  title,
  requirements,
  overallScore,
  defaultExpanded = true,
}: ComparisonCategoryProps) {
  // Count by match level
  const counts = {
    strong: requirements.filter((r) => r.matchLevel === "strong").length,
    partial: requirements.filter((r) => r.matchLevel === "partial").length,
    missing: requirements.filter((r) => r.matchLevel === "missing").length,
  };

  return (
    <Accordion defaultValue={defaultExpanded ? ["category"] : []}>
      <AccordionItem value="category" className="rounded-xl">
        <AccordionTrigger
          className={cn(
            "p-4 bg-card hover:bg-muted/30 hover:no-underline transition-colors",
            "!items-center",
            "[&_[data-slot=accordion-trigger-icon]]:hidden"
          )}
        >
          {/* Left section: Chevron + Title + Stats */}
          <div className="flex items-center gap-3">
            <IconChevronRight
              className="size-4 text-muted-foreground shrink-0 transition-transform duration-200 group-aria-expanded/accordion-trigger:rotate-90"
            />
            <h3 className="font-semibold">{title}</h3>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {counts.strong > 0 && (
                <span className="text-green-600 dark:text-green-400">
                  {counts.strong} strong
                </span>
              )}
              {counts.partial > 0 && (
                <>
                  {counts.strong > 0 && <span>·</span>}
                  <span className="text-yellow-600 dark:text-yellow-400">
                    {counts.partial} partial
                  </span>
                </>
              )}
              {counts.missing > 0 && (
                <>
                  {(counts.strong > 0 || counts.partial > 0) && <span>·</span>}
                  <span className="text-red-600 dark:text-red-400">
                    {counts.missing} gaps
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right section: Score badge */}
          <div
            className={cn(
              "flex items-center justify-center size-10 rounded-full font-bold shrink-0",
              getScoreBg(overallScore),
              getScoreColor(overallScore)
            )}
          >
            {overallScore}
          </div>
        </AccordionTrigger>

        <AccordionContent>
          <div className="space-y-2">
            {requirements.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No requirements identified in this category
              </p>
            ) : (
              requirements.map((req, index) => (
                <RequirementRow
                  key={index}
                  requirement={req.requirement}
                  matchLevel={req.matchLevel}
                  resumeEvidence={req.resumeEvidence}
                  explanation={req.explanation}
                />
              ))
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
