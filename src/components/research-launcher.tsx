"use client";

import { useState } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import {
  fetchDeepResearchPrompt,
  fillDeepResearchPrompt,
} from "@/lib/deep-research-prompt";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import {
  IconExternalLink,
  IconClipboard,
  IconCheck,
  IconAlertTriangle,
  IconBolt,
  IconSearch,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useAppAction } from "@/hooks/use-app-action";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useDemoMode } from "@/hooks/use-demo-mode";

type ResearchMode = "quick" | "deep";

interface ResearchLauncherProps {
  // For existing jobs - when provided, initiates research on this job instead of creating a new one
  jobId?: Id<"jobs">;
  // Pre-filled values for existing jobs
  initialCompanyName?: string;
  initialRoleTitle?: string;
  initialCompanyWebsite?: string;
  initialListingUrl?: string;
  // Callbacks
  onExtracted?: (companyName: string, roleTitle: string) => void;
  onResearchStarted?: (jobId: Id<"jobs">, companyName: string, roleTitle: string) => void;
  onResearchComplete?: (jobId: Id<"jobs">) => void;
}

export function ResearchLauncher({
  jobId,
  initialCompanyName,
  initialRoleTitle,
  initialCompanyWebsite,
  initialListingUrl,
  onExtracted,
  onResearchStarted,
  onResearchComplete,
}: ResearchLauncherProps) {
  const [url, setUrl] = useState(initialListingUrl || "");
  const [isExtracting, setIsExtracting] = useState(false);
  const [isCreatingJob, setIsCreatingJob] = useState(false);
  const [isResearching, setIsResearching] = useState(false);
  const [researchMode, setResearchMode] = useState<ResearchMode>("quick");
  const [extractedInfo, setExtractedInfo] = useState<{
    companyName: string | null;
    roleTitle: string | null;
    companyWebsite: string | null;
  } | null>(
    // If we have initial values (existing job), pre-populate extracted info
    initialCompanyName && initialRoleTitle
      ? {
          companyName: initialCompanyName,
          roleTitle: initialRoleTitle,
          companyWebsite: initialCompanyWebsite || null,
        }
      : null
  );
  const [manualCompany, setManualCompany] = useState(initialCompanyName || "");
  const [manualRole, setManualRole] = useState(initialRoleTitle || "");
  const [manualWebsite, setManualWebsite] = useState(initialCompanyWebsite || "");
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);

  const { enabled: demoMode } = useDemoMode();
  const extractFromUrl = useAppAction(api.extractFromUrl.extractFromUrl);
  const createPendingResearch = useAppMutation(api.jobs.createPendingResearch);
  const initiateResearch = useAppMutation(api.jobs.initiateResearch);
  const researchCompanyWithGemini = useAppAction(api.researchCompany.researchCompanyWithGemini);
  const saveApiResearch = useAppMutation(api.jobs.saveApiResearch);
  const parseWithGemini = useAppAction(api.parseReport.parseWithGemini);

  const handleExtract = async () => {
    if (!url.trim()) {
      toast.error("Please enter a job listing URL");
      return;
    }
    if (demoMode) {
      toast.info("Demo mode: extraction is disabled.");
      return;
    }

    setIsExtracting(true);
    setExtractedInfo(null);
    setShowManualEntry(false);

    try {
      const result = await extractFromUrl({ url: url.trim() });

      if (!result.success) {
        toast.error(result.error || "Failed to fetch the URL");
        setShowManualEntry(true);
        return;
      }

      if (!result.companyName && !result.roleTitle) {
        toast.warning("Could not extract company/role. Please enter manually.");
        setManualWebsite(result.companyWebsite || "");
        setShowManualEntry(true);
        return;
      }

      setExtractedInfo({
        companyName: result.companyName,
        roleTitle: result.roleTitle,
        companyWebsite: result.companyWebsite,
      });

      if (!result.companyName || !result.roleTitle) {
        toast.warning("Partial extraction. Please verify and complete the fields.");
        setManualCompany(result.companyName || "");
        setManualRole(result.roleTitle || "");
        setManualWebsite(result.companyWebsite || "");
        setShowManualEntry(true);
      }
    } catch (error) {
      console.error("Extraction error:", error);
      toast.error("Failed to extract job info. Please enter manually.");
      setShowManualEntry(true);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleQuickResearch = async () => {
    const company = showManualEntry
      ? manualCompany.trim()
      : extractedInfo?.companyName;
    const role = showManualEntry
      ? manualRole.trim()
      : extractedInfo?.roleTitle;
    const website = showManualEntry
      ? manualWebsite.trim()
      : extractedInfo?.companyWebsite;

    if (!company || !role) {
      toast.error("Please provide both company name and role title");
      return;
    }
    if (demoMode) {
      toast.info("Demo mode: research is disabled.");
      return;
    }

    setIsResearching(true);

    try {
      let resultJobId: Id<"jobs">;

      if (jobId) {
        // Existing job - initiate research
        await initiateResearch({ id: jobId });
        resultJobId = jobId;
      } else {
        // New job - create with pending research status
        resultJobId = await createPendingResearch({
          companyName: company,
          roleTitle: role,
          listingUrl: url.trim() || undefined,
          companyWebsite: website || undefined,
        });
      }

      // Notify about research starting
      if (onResearchStarted) {
        onResearchStarted(resultJobId, company, role);
      }

      // Run the API research
      toast.info("Researching company with Gemini...");
      const researchResult = await researchCompanyWithGemini({
        companyName: company,
        roleTitle: role,
        companyWebsite: website || undefined,
      });

      // Save the raw report
      await saveApiResearch({
        id: resultJobId,
        rawReport: researchResult.rawReport,
      });

      toast.success("Research complete! Parsing report...");

      // Parse the report
      await parseWithGemini({
        jobId: resultJobId,
        rawReport: researchResult.rawReport,
      });

      toast.success("Report parsed successfully!");

      // Legacy callback
      if (onExtracted) {
        onExtracted(company, role);
      }

      // Notify completion
      if (onResearchComplete) {
        onResearchComplete(resultJobId);
      }
    } catch (error) {
      console.error("Quick research error:", error);
      toast.error("Research failed. Please try again or use Deep Research.");
    } finally {
      setIsResearching(false);
    }
  };

  const handleDeepResearch = async () => {
    if (demoMode) {
      toast.info("Demo mode: research is disabled.");
      return;
    }
    const company = showManualEntry
      ? manualCompany.trim()
      : extractedInfo?.companyName;
    const role = showManualEntry
      ? manualRole.trim()
      : extractedInfo?.roleTitle;
    const website = showManualEntry
      ? manualWebsite.trim()
      : extractedInfo?.companyWebsite;

    if (!company || !role) {
      toast.error("Please provide both company name and role title");
      return;
    }

    setIsCreatingJob(true);

    try {
      // Fetch the prompt template from public folder
      const template = await fetchDeepResearchPrompt();

      // Fill in the placeholders with actual values
      const prompt = fillDeepResearchPrompt(template, company, role, website || undefined);

      // Copy to clipboard
      await navigator.clipboard.writeText(prompt);
      setPromptCopied(true);
      toast.success("Prompt copied to clipboard!");

      let resultJobId: Id<"jobs">;

      if (jobId) {
        // Existing job - just initiate research
        await initiateResearch({ id: jobId });
        resultJobId = jobId;
      } else {
        // New job - create with pending research status
        resultJobId = await createPendingResearch({
          companyName: company,
          roleTitle: role,
          listingUrl: url.trim() || undefined,
          companyWebsite: website || undefined,
        });
      }

      // Notify parent component (legacy callback)
      if (onExtracted) {
        onExtracted(company, role);
      }

      // Notify parent component about job creation/research initiation
      if (onResearchStarted) {
        onResearchStarted(resultJobId, company, role);
      }

      // Open Gemini in new tab
      window.open("https://gemini.google.com/app", "_blank");

      // Reset after a moment
      setTimeout(() => setPromptCopied(false), 3000);
    } catch (error) {
      console.error("Failed to launch research:", error);
      toast.error("Failed to start research. Please try again.");
    } finally {
      setIsCreatingJob(false);
    }
  };

  const handleLaunchResearch = () => {
    if (researchMode === "quick") {
      handleQuickResearch();
    } else {
      handleDeepResearch();
    }
  };

  const hasValidInfo = showManualEntry
    ? manualCompany.trim() && manualRole.trim()
    : extractedInfo?.companyName && extractedInfo?.roleTitle;

  // For existing jobs, show simplified UI if we already have company info
  const isExistingJob = !!jobId;
  const isLoading = isCreatingJob || isResearching;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconExternalLink className="size-5" />
          {isExistingJob ? "Start Research" : "Start Research"}
        </CardTitle>
        <CardDescription>
          {isExistingJob
            ? "Research this company using AI-powered web search or Gemini Deep Research."
            : "Paste a job listing URL to automatically extract company info and start research."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="job-url">Job Listing URL</Label>
          <div className="flex gap-2">
            <Input
              id="job-url"
              placeholder="https://careers.company.com/job/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isExtracting || isLoading}
              className="flex-1"
            />
            <Button
              onClick={handleExtract}
              disabled={!url.trim() || isExtracting || isLoading}
            >
              {isExtracting ? (
                <>
                  <ThinkingIndicator size="sm" className="mr-2" />
                  Extracting...
                </>
              ) : (
                "Extract"
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Works with most job boards (Greenhouse, Lever, Indeed, company
            sites). LinkedIn may require manual entry.
          </p>
        </div>

        {extractedInfo && !showManualEntry && (
          <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
            <div className="flex items-start gap-2">
              <IconCheck className="size-5 text-green-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">Extracted Information</p>
                <div className="mt-2 space-y-1 text-sm">
                  <p>
                    <span className="text-muted-foreground">Company:</span>{" "}
                    {extractedInfo.companyName || (
                      <span className="text-orange-600">Not found</span>
                    )}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Website:</span>{" "}
                    {extractedInfo.companyWebsite || (
                      <span className="text-orange-600">Not found</span>
                    )}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Role:</span>{" "}
                    {extractedInfo.roleTitle || (
                      <span className="text-orange-600">Not found</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto text-xs"
              onClick={() => {
                setManualCompany(extractedInfo.companyName || "");
                setManualRole(extractedInfo.roleTitle || "");
                setManualWebsite(extractedInfo.companyWebsite || "");
                setShowManualEntry(true);
              }}
            >
              Edit extracted info
            </Button>
          </div>
        )}

        {showManualEntry && (
          <div className="rounded-lg border p-4 space-y-4">
            <div className="flex items-start gap-2">
              <IconAlertTriangle className="size-5 text-orange-600 mt-0.5" />
              <p className="text-sm text-muted-foreground">
                {extractedInfo
                  ? "Review and correct the extracted information"
                  : "Enter company and role information manually"}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="manual-company">Company Name</Label>
                <Input
                  id="manual-company"
                  placeholder="e.g., Acme Corp"
                  value={manualCompany}
                  onChange={(e) => setManualCompany(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manual-website">Company Website</Label>
                <Input
                  id="manual-website"
                  placeholder="e.g., acme.com"
                  value={manualWebsite}
                  onChange={(e) => setManualWebsite(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="manual-role">Role Title</Label>
              <Input
                id="manual-role"
                placeholder="e.g., Senior Software Engineer"
                value={manualRole}
                onChange={(e) => setManualRole(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>
        )}

        {(extractedInfo || showManualEntry) && (
          <>
            {/* Research Mode Toggle */}
            <div className="space-y-2">
              <Label>Research Method</Label>
              <div
                className="inline-flex items-center gap-0.5 rounded-lg bg-muted/60 p-0.5"
              >
                <button
                  onClick={() => setResearchMode("quick")}
                  disabled={isLoading}
                  className={cn(
                    "relative flex h-8 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-all duration-200",
                    researchMode === "quick"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                    isLoading && "cursor-not-allowed opacity-50"
                  )}
                  aria-label="Quick Research"
                  aria-pressed={researchMode === "quick"}
                >
                  <IconBolt className="size-4" />
                  Quick Research
                </button>
                <button
                  onClick={() => setResearchMode("deep")}
                  disabled={isLoading}
                  className={cn(
                    "relative flex h-8 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-all duration-200",
                    researchMode === "deep"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                    isLoading && "cursor-not-allowed opacity-50"
                  )}
                  aria-label="Deep Research"
                  aria-pressed={researchMode === "deep"}
                >
                  <IconSearch className="size-4" />
                  Deep Research
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                {researchMode === "quick"
                  ? "Uses Gemini API with web search. Fast and automated."
                  : "Opens Gemini for manual Deep Research. More comprehensive."}
              </p>
            </div>

            <Button
              onClick={handleLaunchResearch}
              disabled={!hasValidInfo || isLoading}
              className="w-full"
              size="lg"
            >
              {isResearching ? (
                <>
                  <ThinkingIndicator size="sm" className="mr-2" />
                  Researching...
                </>
              ) : isCreatingJob ? (
                <>
                  <ThinkingIndicator size="sm" className="mr-2" />
                  Creating Research...
                </>
              ) : promptCopied ? (
                <>
                  <IconCheck className="size-4 mr-2" />
                  Prompt Copied! Opening Gemini...
                </>
              ) : researchMode === "quick" ? (
                <>
                  <IconBolt className="size-4 mr-2" />
                  Run Quick Research
                </>
              ) : (
                <>
                  <IconClipboard className="size-4 mr-2" />
                  Copy Prompt & Open Gemini
                </>
              )}
            </Button>
          </>
        )}

        {researchMode === "deep" && (extractedInfo || showManualEntry) && (
          <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-3">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Next steps:</strong> After clicking the button above, paste
              the prompt in Gemini, toggle on &quot;Deep Research&quot;, and
              submit. When the report is ready, download and upload it here.
            </p>
          </div>
        )}

        {researchMode === "quick" && (extractedInfo || showManualEntry) && (
          <div className="rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 p-3">
            <p className="text-sm text-purple-800 dark:text-purple-200">
              <strong>Quick Research</strong> uses the Gemini API with Google Search
              to automatically research the company. Results are parsed and saved
              automatically.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
