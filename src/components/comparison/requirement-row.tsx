"use client";

import { useState } from "react";
import { MatchIndicator, getMatchBgColor } from "./match-indicator";
import { cn } from "@/lib/utils";
import { IconChevronDown, IconChevronRight } from "@tabler/icons-react";

interface RequirementRowProps {
  requirement: string;
  matchLevel: "strong" | "partial" | "missing";
  resumeEvidence?: string | null;
  explanation: string;
}

export function RequirementRow({
  requirement,
  matchLevel,
  resumeEvidence,
  explanation,
}: RequirementRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasDetails = explanation || resumeEvidence;

  return (
    <div
      className={cn(
        "rounded-lg border transition-colors",
        getMatchBgColor(matchLevel),
        hasDetails && "cursor-pointer hover:border-primary/30"
      )}
    >
      <div
        className="flex items-start gap-3 p-3"
        onClick={() => hasDetails && setIsExpanded(!isExpanded)}
      >
        {hasDetails && (
          <button className="mt-0.5 text-muted-foreground">
            {isExpanded ? (
              <IconChevronDown className="size-4" />
            ) : (
              <IconChevronRight className="size-4" />
            )}
          </button>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{requirement}</p>
        </div>
        <MatchIndicator level={matchLevel} />
      </div>

      {isExpanded && hasDetails && (
        <div className="px-3 pb-3 pl-10 space-y-2">
          {resumeEvidence && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">
                Resume Evidence:
              </p>
              <p className="text-sm bg-background/60 rounded p-2 italic">
                &ldquo;{resumeEvidence}&rdquo;
              </p>
            </div>
          )}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">
              Analysis:
            </p>
            <p className="text-sm text-muted-foreground">{explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
