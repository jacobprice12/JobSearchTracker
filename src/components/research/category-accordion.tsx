"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  IconCurrencyDollar,
  IconUsers,
  IconTrendingUp,
  IconShield,
  IconBuilding,
} from "@tabler/icons-react";
import type { ReactNode } from "react";

interface DataItem {
  label: string;
  value: string | null | undefined;
}

interface CategoryAccordionProps {
  categoryScores: {
    financialStability: number;
    leadershipQuality: number;
    marketStrength: number;
    riskLevel: number;
  };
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
  concerns: string[];
  className?: string;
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

function getScoreRing(score: number): string {
  if (score >= 7) return "ring-green-500/30";
  if (score >= 4) return "ring-yellow-500/30";
  return "ring-red-500/30";
}

interface CategoryConfig {
  key: string;
  label: string;
  shortLabel: string;
  icon: ReactNode;
  getData: (props: CategoryAccordionProps) => DataItem[];
}

const categories: CategoryConfig[] = [
  {
    key: "financialStability",
    label: "Financial Stability",
    shortLabel: "Financial",
    icon: <IconCurrencyDollar className="size-4" />,
    getData: (props) => [
      { label: "Funding History", value: props.financialHealth.fundingHistory },
      { label: "Runway / Profitability", value: props.financialHealth.runwayOrProfitability },
      { label: "Revenue Model", value: props.financialHealth.revenueModel },
      { label: "Recent Layoffs", value: props.financialHealth.recentLayoffs },
      { label: "Customer Concentration", value: props.financialHealth.customerConcentration },
    ],
  },
  {
    key: "leadershipQuality",
    label: "Leadership Quality",
    shortLabel: "Leadership",
    icon: <IconUsers className="size-4" />,
    getData: (props) => [
      { label: "Executive Stability", value: props.leadershipCulture.executiveStability },
      { label: "Founder Involvement", value: props.leadershipCulture.founderInvolvement },
      { label: "Glassdoor Summary", value: props.leadershipCulture.glassdoorSummary },
      { label: "Remote Work Culture", value: props.leadershipCulture.remoteWorkCulture },
    ],
  },
  {
    key: "marketStrength",
    label: "Market Position",
    shortLabel: "Market",
    icon: <IconTrendingUp className="size-4" />,
    getData: (props) => [
      { label: "Industry", value: props.marketPosition.industry },
      { label: "Competitive Landscape", value: props.marketPosition.competitiveLandscape },
      { label: "Recent News", value: props.marketPosition.recentNews },
    ],
  },
  {
    key: "riskLevel",
    label: "Risk Assessment",
    shortLabel: "Risk",
    icon: <IconShield className="size-4" />,
    getData: (props) => [
      ...props.redFlags.map((flag) => ({ label: "Red Flag", value: flag })),
      ...props.concerns.map((concern) => ({ label: "Investigate", value: concern })),
    ],
  },
];

function RiskFields({ redFlags, concerns }: { redFlags: string[]; concerns: string[] }) {
  const hasItems = redFlags.length > 0 || concerns.length > 0;

  if (!hasItems) {
    return (
      <p className="text-[13px] text-muted-foreground/60 py-2">
        No risk factors identified
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {redFlags.length > 0 && (
        <div>
          <div className="text-[10px] uppercase tracking-[0.15em] text-red-400/70 mb-3">
            {redFlags.length} Red Flag{redFlags.length !== 1 && "s"}
          </div>
          <div className="space-y-3">
            {redFlags.map((item, i) => (
              <p key={i} className="text-[13px] text-foreground/90 leading-[1.6] pl-4 -indent-4">
                <span className="text-red-400/40 mr-2">—</span>
                {item}
              </p>
            ))}
          </div>
        </div>
      )}
      {concerns.length > 0 && (
        <div>
          <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground/50 mb-3">
            {concerns.length} to investigate
          </div>
          <div className="space-y-3">
            {concerns.map((item, i) => (
              <p key={i} className="text-[13px] text-foreground/60 leading-[1.6] pl-4 -indent-4">
                <span className="text-muted-foreground/30 mr-2">—</span>
                {item}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function IntelFields({ data }: { data: DataItem[] }) {
  const validData = data.filter((item) => item.value);

  if (validData.length === 0) {
    return (
      <p className="text-[13px] text-muted-foreground/60 py-2">
        No data available for this category
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {validData.map((item, index) => (
        <div key={index}>
          <dt className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
            {item.label}
          </dt>
          <dd className="text-[13px] mt-1 leading-relaxed text-foreground/80">{item.value}</dd>
        </div>
      ))}
    </div>
  );
}

export function CategoryAccordion(props: CategoryAccordionProps) {
  const { categoryScores, publicCompanyData, redFlags, concerns, className } = props;
  const [activeTab, setActiveTab] = useState<string | null>(null);

  const hasPublicData =
    publicCompanyData &&
    (publicCompanyData.stockPerformance ||
      publicCompanyData.earningsHighlights ||
      publicCompanyData.analystSentiment);

  // Build list of all tabs including public company data if available
  const allTabs = [
    ...categories.map((cat) => ({
      key: cat.key,
      label: cat.label,
      shortLabel: cat.shortLabel,
      icon: cat.icon,
      score: categoryScores[cat.key as keyof typeof categoryScores],
      data: cat.getData(props),
    })),
    ...(hasPublicData
      ? [
          {
            key: "publicCompany",
            label: "Public Company Data",
            shortLabel: "Public",
            icon: <IconBuilding className="size-4" />,
            score: null as number | null,
            data: [
              { label: "Stock Performance", value: publicCompanyData?.stockPerformance },
              { label: "Earnings Highlights", value: publicCompanyData?.earningsHighlights },
              { label: "Analyst Sentiment", value: publicCompanyData?.analystSentiment },
            ],
          },
        ]
      : []),
  ];

  const activeTabData = allTabs.find((tab) => tab.key === activeTab);

  return (
    <div className={cn("rounded-xl border bg-card overflow-hidden", className)}>
      {/* Tab row - spread across full width */}
      <div className="grid grid-cols-4 gap-2 p-3 border-b bg-muted/30">
        {allTabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const score = tab.score;

          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(isActive ? null : tab.key)}
              className={cn(
                "flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                "hover:bg-background/80",
                isActive
                  ? "bg-background ring-1 ring-primary/30 shadow-sm"
                  : "bg-background/50"
              )}
            >
              <span className="text-muted-foreground">{tab.icon}</span>
              <span className="hidden sm:inline">{tab.shortLabel}</span>
              {score !== null && (
                <span
                  className={cn(
                    "flex items-center justify-center size-7 rounded-full text-xs font-bold",
                    getScoreBg(score),
                    getScoreColor(score),
                    isActive && getScoreRing(score),
                    isActive && "ring-1"
                  )}
                >
                  {score}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Content panel */}
      {activeTabData && (
        <div className="p-4 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-muted-foreground">{activeTabData.icon}</span>
            <h3 className="font-semibold">{activeTabData.label}</h3>
            {activeTabData.score !== null && (
              <span
                className={cn(
                  "ml-auto flex items-center justify-center size-8 rounded-full text-sm font-bold",
                  getScoreBg(activeTabData.score),
                  getScoreColor(activeTabData.score)
                )}
              >
                {activeTabData.score}
              </span>
            )}
          </div>
          {activeTabData.key === "riskLevel" ? (
            <RiskFields redFlags={redFlags} concerns={concerns} />
          ) : (
            <IntelFields data={activeTabData.data} />
          )}
        </div>
      )}

      {/* Empty state when no tab selected */}
      {!activeTabData && (
        <div className="p-4 text-center text-[13px] text-muted-foreground/60">
          Select a category above to view details
        </div>
      )}
    </div>
  );
}
