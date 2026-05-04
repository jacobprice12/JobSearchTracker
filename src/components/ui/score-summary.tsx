"use client";

import { cn } from "@/lib/utils";
import { getScoreConfig, type ScoreConfig } from "@/lib/score-utils";
import { Card, CardContent } from "@/components/ui/card";

interface ScoreRingProps {
  score: number;
  config: ScoreConfig;
}

function ScoreRing({ score, config }: ScoreRingProps) {
  const size = 64;
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-foreground/[0.06]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className={cn(config.stroke, "transition-all duration-700 ease-out")}
          style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-lg font-bold font-mono tabular-nums leading-none", config.text)}>
          {Math.round(score)}
          <span className="text-xs opacity-60">%</span>
        </span>
      </div>
    </div>
  );
}

export interface ScoreSummaryProps {
  /** Score value as 0-100 (caller normalizes if needed) */
  score: number;
  /** Summary text to display */
  summary: string;
  /** Optional: Additional metadata items */
  meta?: Array<{ icon: React.ReactNode; label: string }>;
  /** Optional: className for the container */
  className?: string;
}

export function ScoreSummary({
  score,
  summary,
  meta,
  className,
}: ScoreSummaryProps) {
  const config = getScoreConfig(score);

  return (
    <Card size="sm" className={cn("overflow-visible", className)}>
      <CardContent className="py-3">
        <div className="flex gap-4">
          <ScoreRing score={score} config={config} />

          <div className="flex-1 min-w-0 py-0.5 space-y-1.5">
            <p className="text-sm text-foreground/70 leading-relaxed">
              {summary}
            </p>

            {meta && meta.length > 0 && (
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground/60">
                {meta.map((item, i) => (
                  <span key={i} className="inline-flex items-center gap-1">
                    {item.icon}
                    {item.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
