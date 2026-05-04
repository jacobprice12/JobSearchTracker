"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface DataItem {
  label: string;
  value: string | null | undefined;
}

interface IntelCardProps {
  title: string;
  icon?: React.ReactNode;
  data: DataItem[];
  defaultExpanded?: boolean;
}

export function IntelCard({ title, icon, data, defaultExpanded = false }: IntelCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Filter out null/undefined values
  const validData = data.filter(item => item.value);

  if (validData.length === 0) {
    return null;
  }

  // Show first 2 items when collapsed
  const visibleData = isExpanded ? validData : validData.slice(0, 2);
  const hasMore = validData.length > 2;

  return (
    <div className="intel-card bg-card border rounded-lg overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon && <span className="text-muted-foreground">{icon}</span>}
          <h3 className="font-semibold text-sm">{title}</h3>
        </div>
        {hasMore && (
          <span className="text-muted-foreground">
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        )}
      </button>

      {/* Content */}
      <div className={`px-4 pb-4 space-y-3 ${isExpanded ? "" : ""}`}>
        {visibleData.map((item, index) => (
          <div key={index}>
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
              {item.label}
            </dt>
            <dd className={`text-sm mt-0.5 ${!isExpanded && index >= 0 ? "line-clamp-2" : ""}`}>
              {item.value}
            </dd>
          </div>
        ))}

        {/* Show more indicator when collapsed */}
        {!isExpanded && hasMore && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(true);
            }}
            className="text-xs text-primary hover:underline"
          >
            + {validData.length - 2} more fields
          </button>
        )}
      </div>
    </div>
  );
}
