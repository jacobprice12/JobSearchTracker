"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  IconMicrophone,
  IconExternalLink,
  IconRefresh,
  IconListDetails,
  IconPlayerStop,
  IconLoader2,
  IconCheck,
  IconNotes,
} from "@tabler/icons-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useRecordingSession } from "@/hooks/use-recording-session";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useDemoMode } from "@/hooks/use-demo-mode";

interface InterviewTranscriptDialogProps {
  jobId: Id<"jobs">;
  interview: {
    _id: Id<"interviews">;
    type: string;
    scheduledAt: number;
  };
  variant?: "default" | "sidebar";
}

export function InterviewTranscriptDialog({
  jobId,
  interview,
  variant = "default",
}: InterviewTranscriptDialogProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const createNote = useAppMutation(api.notes.create);
  const { enabled: demoMode } = useDemoMode();

  const {
    connectionState,
    recordings,
    isLoadingRecordings,
    isUploading,
    scriberrUiUrl,
    sortedTranscripts,
    activeSession,
    elapsedFormatted,
    checkConnection,
    loadRecordings,
    startRecording,
    stopRecording,
    cancelTranscription,
    importRecording,
  } = useRecordingSession({
    jobId,
    interviewId: interview._id,
    interviewType: interview.type,
    scheduledAt: interview.scheduledAt,
    active: dialogOpen,
  });

  const hasLoadedRecordingsRef = useRef(false);

  useEffect(() => {
    if (!dialogOpen) {
      hasLoadedRecordingsRef.current = false;
      return;
    }
    if (connectionState !== "online") return;
    if (hasLoadedRecordingsRef.current) return;
    loadRecordings();
    hasLoadedRecordingsRef.current = true;
  }, [dialogOpen, connectionState, loadRecordings]);

  const handleCopyToNotes = async (summary: string, actionItems?: string[]) => {
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }
    const lines = [
      "Interview Summary",
      summary.trim(),
      actionItems && actionItems.length > 0 ? "Action Items:" : null,
      ...(actionItems ?? []).map((item) => `- ${item}`),
    ].filter(Boolean);

    try {
      await createNote({
        jobId,
        content: lines.join("\n"),
      });
      toast.success("Summary copied to Notes");
    } catch {
      toast.error("Failed to save note");
    }
  };

  const transcriptStatusBadge = (status: string) => {
    switch (status) {
      case "recording":
        return <Badge className="bg-amber-500/15 text-amber-700">Recording</Badge>;
      case "transcribing":
        return <Badge className="bg-blue-500/15 text-blue-700">Transcribing</Badge>;
      case "complete":
        return <Badge className="bg-emerald-500/15 text-emerald-700">Complete</Badge>;
      case "failed":
        return <Badge className="bg-red-500/15 text-red-700">Failed</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger
        render={
          variant === "sidebar" ? (
            <Button size="icon-xs" variant="ghost" />
          ) : (
            <Button size="sm" variant="ghost" />
          )
        }
      >
        <IconListDetails data-icon="inline-start" className="size-4" />
        {variant === "sidebar" ? null : "Transcripts"}
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Interview Transcripts</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              className={cn(
                "capitalize",
                connectionState === "online" && "bg-emerald-500/15 text-emerald-700",
                connectionState === "offline" && "bg-red-500/15 text-red-700"
              )}
            >
              {connectionState === "checking" ? "Checking..." : connectionState}
            </Badge>
            <Button size="sm" variant="outline" onClick={checkConnection}>
              <IconRefresh data-icon="inline-start" className="size-4" />
              Check connection
            </Button>
            <span className="text-xs text-muted-foreground">
              Scriberr should be running locally.
            </span>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Recording Session</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeSession ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    {transcriptStatusBadge(activeSession.status)}
                    <span className="text-xs text-muted-foreground">
                      Started {format(new Date(activeSession.createdAt), "MMM d, h:mm a")}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Elapsed {elapsedFormatted}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeSession.status === "recording" ? (
                      <Button size="sm" onClick={stopRecording}>
                        <IconPlayerStop data-icon="inline-start" className="size-4" />
                        Stop recording
                      </Button>
                    ) : isUploading ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <IconLoader2 className="size-4 animate-spin" />
                        Uploading...
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <IconLoader2 className="size-4 animate-spin" />
                          Waiting for transcription...
                        </div>
                        <p className="text-xs text-muted-foreground">
                          You can refresh or close this dialog — status will keep updating.
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={cancelTranscription}
                        >
                          <IconPlayerStop data-icon="inline-start" className="size-4" />
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Record audio directly from your browser. The recording will be sent to
                    Scriberr for transcription automatically.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={startRecording}
                      disabled={connectionState !== "online"}
                    >
                      <IconMicrophone data-icon="inline-start" className="size-4" />
                      Start recording
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(scriberrUiUrl, "_blank", "noopener")}
                    >
                      <IconExternalLink data-icon="inline-start" className="size-4" />
                      Open Scriberr
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">Recent Scriberr Recordings</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => loadRecordings()}
                  disabled={isLoadingRecordings}
                >
                  {isLoadingRecordings ? (
                    <IconLoader2
                      data-icon="inline-start"
                      className="size-4 animate-spin"
                    />
                  ) : (
                    <IconRefresh data-icon="inline-start" className="size-4" />
                  )}
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {recordings.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No recordings loaded yet. Refresh to fetch from Scriberr.
                </p>
              ) : (
                recordings.slice(0, 5).map((recording) => (
                  <div
                    key={recording.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">
                        {recording.title ?? "Untitled recording"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {recording.status ?? "Status unknown"}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => importRecording(recording)}
                    >
                      <IconCheck data-icon="inline-start" className="size-4" />
                      Import
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Stored Transcripts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {sortedTranscripts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No transcripts saved yet.
                </p>
              ) : (
                sortedTranscripts.map((transcript) => (
                  <div
                    key={transcript._id}
                    className="space-y-2 rounded-lg border p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">
                          {transcript.title ?? "Interview transcript"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(transcript.createdAt), "MMM d, h:mm a")}
                        </p>
                      </div>
                      {transcriptStatusBadge(transcript.status)}
                    </div>
                    {transcript.summary ? (
                      <div className="space-y-2">
                        <Textarea
                          value={transcript.summary}
                          readOnly
                          rows={4}
                          className="text-sm"
                        />
                        {transcript.actionItems && transcript.actionItems.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-muted-foreground">
                              Action items
                            </p>
                            <ul className="text-sm text-muted-foreground list-disc pl-4">
                              {transcript.actionItems.map((item, index) => (
                                <li key={`${transcript._id}-action-${index}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleCopyToNotes(
                              transcript.summary ?? "",
                              transcript.actionItems ?? []
                            )
                          }
                        >
                          <IconNotes data-icon="inline-start" className="size-4" />
                          Copy to Notes
                        </Button>
                      </div>
                    ) : transcript.content ? (
                      <Textarea
                        value={transcript.content.slice(0, 1000)}
                        readOnly
                        rows={4}
                        className="text-sm"
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Transcript content not available yet.
                      </p>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
