"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
}

interface ParsedReportViewProps {
  report: ParsedReport;
  rawReport: string;
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  if (!value) return null;
  return (
    <div className="py-2">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm">{value}</dd>
    </div>
  );
}

export function ParsedReportView({ report, rawReport }: ParsedReportViewProps) {
  const hasPublicData =
    report.publicCompanyData &&
    (report.publicCompanyData.stockPerformance ||
      report.publicCompanyData.earningsHighlights ||
      report.publicCompanyData.analystSentiment);

  return (
    <Accordion
      multiple
      defaultValue={["overview"]}
      className="space-y-2"
    >
      {/* Overview Section */}
      <AccordionItem value="overview" className="border rounded-lg px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="font-semibold">Overview</span>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-4 pb-2">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">
                Summary
              </h4>
              <p className="text-sm">{report.summary}</p>
            </div>

            {report.redFlags.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-red-600 mb-2">
                  Red Flags ({report.redFlags.length})
                </h4>
                <ul className="space-y-1">
                  {report.redFlags.map((flag, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="text-red-500 mt-0.5">&#x2022;</span>
                      {flag}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {report.concerns.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-amber-600 mb-2">
                  Things to Investigate ({report.concerns.length})
                </h4>
                <ul className="space-y-1">
                  {report.concerns.map((concern, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="text-amber-500 mt-0.5">&#x2022;</span>
                      {concern}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* Financial Health Section */}
      <AccordionItem value="financial" className="border rounded-lg px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="font-semibold">Financial Health</span>
        </AccordionTrigger>
        <AccordionContent>
          <dl className="divide-y">
            <InfoItem
              label="Funding History"
              value={report.financialHealth.fundingHistory}
            />
            <InfoItem
              label="Runway / Profitability"
              value={report.financialHealth.runwayOrProfitability}
            />
            <InfoItem
              label="Revenue Model"
              value={report.financialHealth.revenueModel}
            />
            <InfoItem
              label="Recent Layoffs"
              value={report.financialHealth.recentLayoffs}
            />
            <InfoItem
              label="Customer Concentration"
              value={report.financialHealth.customerConcentration}
            />
          </dl>
        </AccordionContent>
      </AccordionItem>

      {/* Leadership & Culture Section */}
      <AccordionItem value="culture" className="border rounded-lg px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="font-semibold">Leadership & Culture</span>
        </AccordionTrigger>
        <AccordionContent>
          <dl className="divide-y">
            <InfoItem
              label="Executive Stability"
              value={report.leadershipCulture.executiveStability}
            />
            <InfoItem
              label="Founder Involvement"
              value={report.leadershipCulture.founderInvolvement}
            />
            <InfoItem
              label="Glassdoor Summary"
              value={report.leadershipCulture.glassdoorSummary}
            />
            <InfoItem
              label="Remote Work Culture"
              value={report.leadershipCulture.remoteWorkCulture}
            />
          </dl>
        </AccordionContent>
      </AccordionItem>

      {/* Market Position Section */}
      <AccordionItem value="market" className="border rounded-lg px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="font-semibold">Market Position</span>
        </AccordionTrigger>
        <AccordionContent>
          <dl className="divide-y">
            <InfoItem label="Industry" value={report.marketPosition.industry} />
            <InfoItem
              label="Competitive Landscape"
              value={report.marketPosition.competitiveLandscape}
            />
            <InfoItem
              label="Recent News"
              value={report.marketPosition.recentNews}
            />
          </dl>
        </AccordionContent>
      </AccordionItem>

      {/* Public Company Data Section - only show if applicable */}
      {hasPublicData && (
        <AccordionItem value="public" className="border rounded-lg px-4">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Public Company Data</span>
              <Badge variant="secondary" className="text-xs">
                Public
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <dl className="divide-y">
              <InfoItem
                label="Stock Performance"
                value={report.publicCompanyData?.stockPerformance}
              />
              <InfoItem
                label="Earnings Highlights"
                value={report.publicCompanyData?.earningsHighlights}
              />
              <InfoItem
                label="Analyst Sentiment"
                value={report.publicCompanyData?.analystSentiment}
              />
            </dl>
          </AccordionContent>
        </AccordionItem>
      )}

      {/* Raw Report Section */}
      <AccordionItem value="raw" className="border rounded-lg px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="font-semibold text-muted-foreground">
            Raw Report
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <pre className="text-xs bg-muted p-4 rounded-lg overflow-auto max-h-[400px] whitespace-pre-wrap">
            {rawReport}
          </pre>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
