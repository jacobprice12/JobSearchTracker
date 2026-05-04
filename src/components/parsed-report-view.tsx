"use client";

import { ScoreSummary } from "@/components/ui/score-summary";
import { CategoryAccordion } from "@/components/research/category-accordion";
import { ConsiderationsSection } from "@/components/research/considerations-section";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { format, isToday, isYesterday } from "date-fns";
import { IconFileText, IconChevronRight, IconCalendar } from "@tabler/icons-react";

interface ParsedReport {
  financialHealth: {
    fundingHistory?: string | null;
    runwayOrProfitability?: string | null;
    revenueModel?: string | null;
    recentLayoffs?: string | null;
    customerConcentration?: string | null;
  };
  leadershipCulture: {
    executiveStability?: string | null;
    founderInvolvement?: string | null;
    glassdoorSummary?: string | null;
    remoteWorkCulture?: string | null;
  };
  marketPosition: {
    industry?: string | null;
    competitiveLandscape?: string | null;
    recentNews?: string | null;
  };
  publicCompanyData?: {
    stockPerformance?: string | null;
    earningsHighlights?: string | null;
    analystSentiment?: string | null;
  } | null;
  redFlags: string[];
  summary: string;
  concerns: string[];
  categoryScores?: {
    financialStability: number;
    leadershipQuality: number;
    marketStrength: number;
    riskLevel: number;
  };
  overallScore?: number;
  parsedAt?: number;
}

function formatAnalyzedDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (isToday(date)) return "Analyzed Today";
  if (isYesterday(date)) return "Analyzed Yesterday";
  return `Analyzed ${format(date, "MMM d")}`;
}

interface ParsedReportViewProps {
  report: ParsedReport;
  rawReport: string;
}

export function ParsedReportView({ report, rawReport }: ParsedReportViewProps) {
  const hasScores = report.categoryScores && report.overallScore !== undefined;

  return (
    <div className="space-y-4">
      {/* Score Summary - Only shown if scores are available */}
      {hasScores && (
        <ScoreSummary
          score={report.overallScore!}
          summary={report.summary}
          meta={report.parsedAt ? [
            { icon: <IconCalendar className="size-3" />, label: formatAnalyzedDate(report.parsedAt) },
          ] : undefined}
        />
      )}

      {/* Summary fallback when no scores */}
      {!hasScores && (
        <div className="bg-muted/50 rounded-lg p-5">
          <h4 className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-2">
            Summary
          </h4>
          <p className="text-[13px] leading-relaxed text-foreground/80">
            {report.summary}
          </p>
        </div>
      )}

      {/* Category Accordions - Only shown if scores are available */}
      {hasScores && (
        <CategoryAccordion
          categoryScores={report.categoryScores!}
          financialHealth={report.financialHealth}
          leadershipCulture={report.leadershipCulture}
          marketPosition={report.marketPosition}
          publicCompanyData={report.publicCompanyData}
          redFlags={report.redFlags}
          concerns={report.concerns}
        />
      )}

      {/* Considerations Section */}
      <ConsiderationsSection
        redFlags={report.redFlags}
        concerns={report.concerns}
      />

      {/* Raw Report Accordion */}
      <Accordion defaultValue={[]}>
        <AccordionItem value="raw-report" className="rounded-xl">
          <AccordionTrigger
            className={cn(
              "p-4 bg-card hover:bg-muted/30 hover:no-underline transition-colors",
              "!items-center",
              "[&_[data-slot=accordion-trigger-icon]]:hidden"
            )}
          >
            <div className="flex items-center gap-3 flex-1">
              <IconChevronRight className="size-4 text-muted-foreground shrink-0 transition-transform duration-200 group-aria-expanded/accordion-trigger:rotate-90" />
              <span className="text-muted-foreground shrink-0">
                <IconFileText className="size-4" />
              </span>
              <h3 className="font-semibold text-muted-foreground">
                Raw Report
              </h3>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <pre className="text-xs bg-muted p-4 rounded-lg overflow-auto max-h-[400px] whitespace-pre-wrap font-mono">
              {rawReport}
            </pre>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
