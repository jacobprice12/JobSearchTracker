"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useAction } from "convex/react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge, JobStatus } from "@/components/status-badge";
import { ParsedReportView } from "@/components/parsed-report-view";
import { InterviewList } from "@/components/interview-list";
import { NotesList } from "@/components/notes-list";
import { ModelSelector } from "@/components/model-selector";
import Link from "next/link";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import { type GeminiModelId, DEFAULT_MODEL } from "@/lib/gemini-models";

const STATUS_OPTIONS: JobStatus[] = [
  "researching",
  "applied",
  "interviewing",
  "offer",
  "rejected",
];

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as Id<"jobs">;

  const job = useQuery(api.jobs.get, { id: jobId });
  const updateStatus = useMutation(api.jobs.updateStatus);
  const deleteJob = useMutation(api.jobs.remove);
  const parseReport = useAction(api.parseReport.parseWithGemini);

  const [isDateDialogOpen, setIsDateDialogOpen] = useState(false);
  const [applicationDate, setApplicationDate] = useState("");
  const [pendingStatus, setPendingStatus] = useState<JobStatus | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [selectedModel, setSelectedModel] = useState<GeminiModelId>(DEFAULT_MODEL);

  const handleStatusChange = async (newStatus: JobStatus) => {
    if (newStatus === "applied" && !job?.applicationDate) {
      // Prompt for application date
      setPendingStatus(newStatus);
      setIsDateDialogOpen(true);
      return;
    }

    try {
      await updateStatus({ id: jobId, status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDateConfirm = async () => {
    if (!pendingStatus) return;

    try {
      await updateStatus({
        id: jobId,
        status: pendingStatus,
        applicationDate: applicationDate
          ? new Date(applicationDate).getTime()
          : Date.now(),
      });
      toast.success(`Status updated to ${pendingStatus}`);
      setIsDateDialogOpen(false);
      setPendingStatus(null);
      setApplicationDate("");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this job? This cannot be undone.")) {
      await deleteJob({ id: jobId });
      toast.success("Job deleted");
      router.push("/");
    }
  };

  const handleReparse = async () => {
    if (!job) return;
    setIsParsing(true);
    try {
      await parseReport({ jobId, rawReport: job.rawReport, modelId: selectedModel });
      toast.success("Report re-parsed successfully");
    } catch {
      toast.error("Failed to parse report");
    } finally {
      setIsParsing(false);
    }
  };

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
    <div className="container max-w-4xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Back to Dashboard
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">{job.companyName}</h1>
          <p className="text-lg text-muted-foreground mt-1">{job.roleTitle}</p>
          {job.applicationDate && (
            <p className="text-sm text-muted-foreground mt-2">
              Applied on {format(new Date(job.applicationDate), "PPP")}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Select value={job.status} onValueChange={(newStatus) => {
            if (newStatus !== null) handleStatusChange(newStatus as JobStatus);
          }}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((status) => (
                <SelectItem key={status} value={status}>
                  <StatusBadge status={status} />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            className="text-red-600 hover:text-red-700"
          >
            Delete
          </Button>
        </div>
      </div>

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

      {/* Parsed Report */}
      {job.parsedReport ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Research Report</h2>
            <div className="flex items-center gap-3">
              <ModelSelector
                value={selectedModel}
                onChange={setSelectedModel}
                disabled={isParsing}
                showLabel={false}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleReparse}
                disabled={isParsing}
              >
                {isParsing ? "Re-parsing..." : "Re-parse"}
              </Button>
            </div>
          </div>
          <ParsedReportView
            report={job.parsedReport}
            rawReport={job.rawReport}
          />
        </div>
      ) : (
        <div className="border rounded-lg p-6 text-center space-y-4">
          <h3 className="font-medium">Report not parsed yet</h3>
          <p className="text-sm text-muted-foreground">
            Select a model and parse the report with AI
          </p>
          <div className="flex items-center justify-center gap-3">
            <ModelSelector
              value={selectedModel}
              onChange={setSelectedModel}
              disabled={isParsing}
              showLabel={false}
            />
            <Button onClick={handleReparse} disabled={isParsing}>
              {isParsing ? "Parsing..." : "Parse with AI"}
            </Button>
          </div>
        </div>
      )}

      {/* Interviews & Notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <InterviewList jobId={jobId} />
        <NotesList jobId={jobId} />
      </div>
    </div>
  );
}
