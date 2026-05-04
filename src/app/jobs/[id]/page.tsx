"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAppQuery } from "@/hooks/use-app-query";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useAppAction } from "@/hooks/use-app-action";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge, JobStatus } from "@/components/status-badge";
import { InterviewList } from "@/components/interview-list";
import { ApplicationTimeline } from "@/components/application-timeline";
import { NotesList } from "@/components/notes-list";
import { NotesDialog } from "@/components/notes-dialog";
import { CompanyResearchTab } from "@/components/research/company-research-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListingInput } from "@/components/listing-input";
import { ListingEvaluationView } from "@/components/listing-evaluation-view";
import { AIEvaluationControls } from "@/components/ai-evaluation-controls";
import { ResumeComparisonView } from "@/components/comparison/resume-comparison-view";
import { CoverLetterView } from "@/components/cover-letter";
import { AnalysisPipeline } from "@/components/analysis-pipeline";

import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { format } from "date-fns";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { type LLMModelId, DEFAULT_MODEL_ID } from "@/lib/llm-models";
import { IconDotsVertical, IconExternalLink, IconPencil, IconTrash, IconPlus } from "@tabler/icons-react";
import { SalaryBadge } from "@/components/salary-badge";
import { StarRating } from "@/components/star-rating";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDemoMode } from "@/hooks/use-demo-mode";

const STATUS_OPTIONS: JobStatus[] = [
  "researching",
  "applied",
  "interviewing",
  "offer",
  "rejected",
  "not_pursuing",
];

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as Id<"jobs">;

  const searchParams = useSearchParams();
  const autoAnalyze = searchParams.get("autoAnalyze") === "true";

  const job = useAppQuery(api.jobs.get, { id: jobId });
  const interviews = useAppQuery(api.interviews.listByJob, { jobId });
  const updateStatus = useAppMutation(api.jobs.updateStatus);
  const deleteJob = useAppMutation(api.jobs.remove);
  const updateInterest = useAppMutation(api.jobs.updateInterest);
  const evaluateListing = useAppAction(api.evaluateListing.evaluateWithGemini);
  const { enabled: demoMode } = useDemoMode();

  useEffect(() => {
    if (!demoMode && typeof jobId === "string" && jobId.startsWith("demo-")) {
      router.replace("/");
    }
  }, [demoMode, jobId, router]);

  const [isDateDialogOpen, setIsDateDialogOpen] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [showListingInput, setShowListingInput] = useState(false);
  const [applicationDate, setApplicationDate] = useState("");
  const [pendingStatus, setPendingStatus] = useState<JobStatus | null>(null);

  const [isEditingNote, setIsEditingNote] = useState(false);
  const [editedNote, setEditedNote] = useState("");
  const [listingModel, setListingModel] = useState<LLMModelId>(DEFAULT_MODEL_ID);
  const [editingListingText, setEditingListingText] = useState("");

  useEffect(() => {
    if (job && !job.listingEvaluation) {
      if (!editingListingText && job.listingText) {
        setEditingListingText(job.listingText);
      }
    }
  }, [job, job?.listingEvaluation, job?.listingText, editingListingText]);

  const handleStatusChange = useCallback(async (newStatus: JobStatus) => {
    if (newStatus === "applied" && !job?.applicationDate) {
      // Prompt for application date
      setPendingStatus(newStatus);
      setApplicationDate(new Date().toISOString().split('T')[0]);
      setIsDateDialogOpen(true);
      return;
    }
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }

    try {
      await updateStatus({ id: jobId, status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
    } catch {
      toast.error("Failed to update status");
    }
  }, [job?.applicationDate, updateStatus, jobId, demoMode]);

  const handleDateConfirm = useCallback(async () => {
    if (!pendingStatus) return;
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }

    try {
      await updateStatus({
        id: jobId,
        status: pendingStatus,
        applicationDate: applicationDate
          ? new Date(applicationDate + "T00:00:00").getTime()
          : Date.now(),
      });
      toast.success(`Status updated to ${pendingStatus}`);
      setIsDateDialogOpen(false);
      setPendingStatus(null);
      setApplicationDate("");
    } catch {
      toast.error("Failed to update status");
    }
  }, [pendingStatus, applicationDate, updateStatus, jobId, demoMode]);

  const handleDelete = useCallback(async () => {
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }
    if (confirm("Are you sure you want to delete this job? This cannot be undone.")) {
      await deleteJob({ id: jobId });
      toast.success("Job deleted");
      router.push("/");
    }
  }, [deleteJob, jobId, router, demoMode]);

  const handleInterestChange = useCallback(async (level: number | undefined) => {
    try {
      if (demoMode) {
        toast.info("Demo mode: changes are disabled.");
        return;
      }
      await updateInterest({
        id: jobId,
        interestLevel: level,
        interestNote: job?.interestNote,
      });
    } catch {
      toast.error("Failed to update interest level");
    }
  }, [job?.interestNote, updateInterest, jobId, demoMode]);

  const handleNoteSave = useCallback(async () => {
    try {
      if (demoMode) {
        toast.info("Demo mode: changes are disabled.");
        return;
      }
      await updateInterest({
        id: jobId,
        interestLevel: job?.interestLevel,
        interestNote: editedNote.trim() || undefined,
      });
      setIsEditingNote(false);
    } catch {
      toast.error("Failed to update note");
    }
  }, [job?.interestLevel, updateInterest, jobId, editedNote, demoMode]);

  // Initialize note when popover opens
  const handleNotePopoverChange = useCallback((open: boolean) => {
    if (open) {
      setEditedNote(job?.interestNote || "");
    }
    setIsEditingNote(open);
  }, [job?.interestNote]);

  const handleEvaluateListing = useCallback(async () => {
    if (!editingListingText.trim()) return;
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }
    setIsEvaluating(true);
    try {
      await evaluateListing({
        jobId,
        listingText: editingListingText,
        listingUrl: job?.listingUrl || undefined,
        modelId: listingModel,
      });
      toast.success("Listing evaluated successfully");
      setShowListingInput(false);
    } catch {
      toast.error("Failed to evaluate listing");
    } finally {
      setIsEvaluating(false);
    }
  }, [evaluateListing, jobId, editingListingText, job?.listingUrl, listingModel, demoMode]);

  const handleReanalyzeListing = useCallback(async () => {
    if (!job?.listingText) return;
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }
    setIsEvaluating(true);
    try {
      await evaluateListing({
        jobId,
        listingText: job.listingText,
        listingUrl: job.listingUrl,
        modelId: listingModel,
      });
      toast.success("Listing re-evaluated successfully");
    } catch {
      toast.error("Failed to re-evaluate listing");
    } finally {
      setIsEvaluating(false);
    }
  }, [evaluateListing, jobId, job?.listingText, job?.listingUrl, listingModel, demoMode]);

  if (job === undefined) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-1/4" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (job === null) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4 text-center">
        <h1 className="text-2xl font-bold">Job not found</h1>
        <p className="text-muted-foreground mt-2">
          This job may have been deleted.
        </p>
        <Link href="/">
          <Button className="mt-4">Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Sticky Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b lg:h-16">
        <div className="flex items-center justify-between max-w-7xl mx-auto px-6 py-3 lg:py-0 lg:h-16">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              &larr; Back
            </Link>
            <div className="border-l pl-4">
              <h1 className="text-xl font-semibold">{job.companyName}</h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{job.roleTitle}</span>
                {(job.salaryMin || job.salaryMax) && (
                  <>
                    <span>·</span>
                    <SalaryBadge
                      min={job.salaryMin}
                      max={job.salaryMax}
                      type={job.salaryType}
                      equity={job.equityOffered}
                      size="md"
                    />
                  </>
                )}
                {job.applicationDate && (
                  <>
                    <span>·</span>
                    <span>Applied {format(new Date(job.applicationDate), "MMM d, yyyy")}</span>
                  </>
                )}
                <span>·</span>
                {job.listingUrl ? (
                  <a
                    href={job.listingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    View Listing
                    <IconExternalLink className="size-3" />
                  </a>
                ) : (
                  <Link
                    href={`/jobs/${jobId}/edit`}
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                  >
                    <IconPlus className="size-3" />
                    Add listing
                  </Link>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Interest Rating with Note */}
            <div className="flex items-center gap-2 border-r pr-3">
              <StarRating
                value={job.interestLevel}
                onChange={handleInterestChange}
                size="md"
              />
              <Popover open={isEditingNote} onOpenChange={handleNotePopoverChange}>
                <PopoverTrigger className="text-left hover:opacity-80 transition-opacity">
                  {job.interestNote ? (
                    <span className="max-w-[100px] truncate text-xs italic text-muted-foreground block">
                      {job.interestNote}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground/50 hover:text-muted-foreground">
                      + note
                    </span>
                  )}
                </PopoverTrigger>
                <PopoverContent className="w-72" align="end">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Why are you interested?
                    </p>
                    <Textarea
                      value={editedNote}
                      onChange={(e) => setEditedNote(e.target.value)}
                      placeholder="e.g., Great culture fit, Interesting tech stack"
                      className="min-h-[60px] resize-none text-sm"
                      autoFocus
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setIsEditingNote(false)}
                      >
                        Cancel
                      </Button>
                      <Button size="sm" onClick={handleNoteSave}>
                        Save
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <Select value={job.status} onValueChange={(newStatus) => {
              if (newStatus !== null) handleStatusChange(newStatus as JobStatus);
            }}>
              <SelectTrigger className="w-[160px]">
                <SelectValue>
                  {(value: string | null) => {
                    if (!value) return null;
                    return value.charAt(0).toUpperCase() + value.slice(1);
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    <StatusBadge status={status} />
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10"
              >
                <IconDotsVertical className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => router.push(`/jobs/${jobId}/edit`)}>
                  <IconPencil className="size-4" />
                  Edit Job...
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleDelete}>
                  <IconTrash className="size-4" />
                  Delete Job
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Application Date Dialog */}
      <Dialog open={isDateDialogOpen} onOpenChange={setIsDateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>When did you apply?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Application Date</Label>
              <Input
                type="date"
                value={applicationDate}
                onChange={(e) => setApplicationDate(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDateDialogOpen(false);
                  setPendingStatus(null);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleDateConfirm}>Confirm</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Two Column Layout */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-start">
          {/* Main Content */}
          <main className="flex-1 py-6 pr-8 min-w-0">
            {/* Auto-Analysis Pipeline */}
            {autoAnalyze && (
              <AnalysisPipeline
                jobId={jobId}
                companyName={job.companyName}
                roleTitle={job.roleTitle}
                listingText={job.listingText}
                listingUrl={job.listingUrl}
                companyWebsite={job.companyWebsite}
                hasListingEvaluation={!!job.listingEvaluation}
                hasResumeComparison={!!job.resumeComparison}
                hasParsedReport={!!job.parsedReport}
              />
            )}

            {/* Tabs for Listing Evaluation and Company Research */}
            <Tabs defaultValue="listing">
            <TabsList>
              <TabsTrigger value="listing">Listing Evaluation</TabsTrigger>
              <TabsTrigger value="match">Resume Match</TabsTrigger>
              <TabsTrigger value="research">Company Research</TabsTrigger>
              <TabsTrigger value="cover-letter">Cover Letter</TabsTrigger>
            </TabsList>

            {/* Listing Evaluation Tab */}
            <TabsContent value="listing" className="mt-6">
              {job.listingEvaluation && !showListingInput ? (
                <ListingEvaluationView
                  evaluation={job.listingEvaluation}
                  listingText={job.listingText || ""}
                  jobId={jobId}
                  onEditClick={() => {
                    setEditingListingText(job.listingText || "");
                    setShowListingInput(true);
                  }}
                  onReanalyze={handleReanalyzeListing}
                  isReanalyzing={isEvaluating}
                  selectedModel={listingModel}
                  onModelChange={setListingModel}
                />
              ) : (
                <div className="space-y-6">
                  {/* Header - consistent with other tabs */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold">Listing Evaluation</h2>
                      <p className="text-sm text-muted-foreground">
                        Paste the job listing text to evaluate it against your priorities
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {job.listingEvaluation && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowListingInput(false)}
                        >
                          Cancel
                        </Button>
                      )}
                      <AIEvaluationControls
                        mode={job.listingEvaluation ? "reanalyze" : "initial"}
                        modelId={listingModel}
                        onModelChange={setListingModel}
                        onAction={handleEvaluateListing}
                        isProcessing={isEvaluating}
                        disabled={!editingListingText.trim()}
                        labels={{
                          initial: "Evaluate",
                          processing: "Evaluating...",
                        }}
                      />
                    </div>
                  </div>
                  <Card>
                    <CardContent className="pt-6">
                      <ListingInput
                        listingText={editingListingText}
                        onListingTextChange={setEditingListingText}
                        isEvaluating={isEvaluating}
                        showUrlInput={false}
                      />
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>

            {/* Resume Match Tab */}
            <TabsContent value="match" className="mt-6">
              <ResumeComparisonView
                jobId={jobId}
                listingText={job.listingText}
                resumeComparison={job.resumeComparison}
              />
            </TabsContent>

            {/* Company Research Tab */}
            <TabsContent value="research" className="mt-6">
              <CompanyResearchTab
                jobId={jobId}
                companyName={job.companyName}
                roleTitle={job.roleTitle}
                listingUrl={job.listingUrl}
                companyWebsite={job.companyWebsite}
                researchStatus={job.researchStatus}
                researchInitiatedAt={job.researchInitiatedAt}
                rawReport={job.rawReport}
                parsedReport={job.parsedReport}
              />
            </TabsContent>

            {/* Cover Letter Tab */}
            <TabsContent value="cover-letter" className="mt-6">
              <CoverLetterView
                jobId={jobId}
                companyName={job.companyName}
                roleTitle={job.roleTitle}
                hasCompanyResearch={!!job.parsedReport}
                hasListingEvaluation={!!job.listingEvaluation}
                hasResumeComparison={!!job.resumeComparison}
                coverLetter={job.coverLetter}
              />
            </TabsContent>
          </Tabs>

          {/* Timeline, Interviews & Notes - Mobile/Tablet only */}
          <div className="space-y-6 mt-8 lg:hidden">
            <ApplicationTimeline
              createdAt={job.createdAt}
              status={job.status}
              applicationDate={job.applicationDate}
              interviews={interviews ?? []}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InterviewList jobId={jobId} />
              <NotesList jobId={jobId} />
            </div>
          </div>
        </main>

        {/* Right Sidebar - Desktop only */}
        <aside className="hidden lg:block w-72 py-6 pl-6 sticky top-16 self-start">
          <div className="bg-muted/25 dark:bg-muted/15 rounded-2xl p-4 space-y-6 max-h-[calc(100dvh-4rem-3rem)] overflow-y-auto">
            <ApplicationTimeline
              createdAt={job.createdAt}
              status={job.status}
              applicationDate={job.applicationDate}
              interviews={interviews ?? []}
            />
            <InterviewList jobId={jobId} variant="sidebar" />
            <NotesDialog jobId={jobId} />
          </div>
        </aside>
      </div>
    </div>
  </div>
  );
}
