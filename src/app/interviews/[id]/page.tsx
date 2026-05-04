"use client";

import { useParams } from "next/navigation";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SalaryBadge } from "@/components/salary-badge";
import { RecordingBar } from "@/components/interview-page/recording-bar";
import { SpeakersSection } from "@/components/interview-page/speakers-section";
import { QuestionsSection } from "@/components/interview-page/questions-section";
import { KeyPointsSection, type KeyPointGroup } from "@/components/interview-page/key-points-section";
import { QuickNotesSection } from "@/components/interview-page/quick-notes-section";
import { TranscriptSection } from "@/components/interview-page/transcript-section";
import { useRecordingSession } from "@/hooks/use-recording-session";
import { IconArrowLeft, IconExternalLink } from "@tabler/icons-react";
import Link from "next/link";
import { format } from "date-fns";
import { useState, useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useDemoMode } from "@/hooks/use-demo-mode";
import { useAppQuery } from "@/hooks/use-app-query";

// ── Resizable panel split ────────────────────────────────────────
const SPLIT_KEY = "interview-panel-split";
const splitListeners = new Set<() => void>();
function emitSplitChange() {
  for (const l of splitListeners) l();
}
function subscribeSplit(cb: () => void) {
  splitListeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    splitListeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function getSplitSnapshot(): number {
  const v = Number(localStorage.getItem(SPLIT_KEY));
  return v >= 0.25 && v <= 0.75 ? v : 0.5;
}
function getSplitServerSnapshot(): number {
  return 0.5;
}

interface Speaker {
  name: string;
  role: string;
}

interface Question {
  text: string;
  asked: boolean;
}

export default function InterviewPage() {
  const params = useParams();
  const interviewId = params.id as Id<"interviews">;

  const data = useAppQuery(api.interviews.getWithJob, { id: interviewId });
  const previous = useAppQuery(api.interviews.getPreviousInChain, {
    id: interviewId,
  });
  const { enabled: demoMode } = useDemoMode();

  useEffect(() => {
    if (!demoMode && typeof interviewId === "string" && interviewId.startsWith("demo-")) {
      // Demo-only IDs should not be used against real data.
      window.location.href = "/";
    }
  }, [demoMode, interviewId]);

  // Local state for optimistic updates — initialized from server data during render
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [keyPointGroups, setKeyPointGroups] = useState<KeyPointGroup[]>([]);
  const [quickNotes, setQuickNotes] = useState("");
  const [initialized, setInitialized] = useState(false);

  // Reset state when the source identity changes by tracking previous deps
  // (React's recommended alternative to setState-in-effect; see
  // https://react.dev/reference/react/useState#storing-information-from-previous-renders).
  const [prevDeps, setPrevDeps] = useState<{
    interviewId: Id<"interviews">;
    demoMode: boolean;
  }>({ interviewId, demoMode });

  if (
    prevDeps.interviewId !== interviewId ||
    prevDeps.demoMode !== demoMode
  ) {
    setPrevDeps({ interviewId, demoMode });
    setInitialized(false);
  }

  // Initialize local state from server once data arrives
  if (data && !initialized) {
    setSpeakers(data.interview.speakers ?? []);
    setQuestions(data.interview.questionsToAsk ?? []);
    setKeyPointGroups(
      data.interview.keyPointGroups ??
        (data.interview.keyPoints?.length
          ? [{ category: "General", points: data.interview.keyPoints }]
          : [])
    );
    setQuickNotes(data.interview.quickNotes ?? "");
    setInitialized(true);
  }

  const recording = useRecordingSession({
    jobId: data?.interview.jobId ?? ("" as Id<"jobs">),
    interviewId,
    interviewType: data?.interview.type ?? "",
    scheduledAt: data?.interview.scheduledAt ?? 0,
    active: !!data,
  });

  const handleSpeakersChange = useCallback((next: Speaker[]) => {
    setSpeakers(next);
  }, []);

  const handleQuestionsChange = useCallback((next: Question[]) => {
    setQuestions(next);
  }, []);

  const handleKeyPointGroupsChange = useCallback((next: KeyPointGroup[]) => {
    setKeyPointGroups(next);
  }, []);

  const handleQuickNotesChange = useCallback((next: string) => {
    setQuickNotes(next);
  }, []);

  // ── Resizable panel split ───────────────────────────────────
  const splitRatio = useSyncExternalStore(
    subscribeSplit,
    getSplitSnapshot,
    getSplitServerSnapshot
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);

  const handleDragStart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const container = containerRef.current;
      const left = leftPanelRef.current;
      const right = rightPanelRef.current;
      if (!container || !left || !right) return;

      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      let finalRatio = splitRatio;

      const onMove = (ev: MouseEvent) => {
        const rect = container.getBoundingClientRect();
        finalRatio = Math.max(
          0.25,
          Math.min(0.75, (ev.clientX - rect.left) / rect.width)
        );
        left.style.flex = String(finalRatio);
        right.style.flex = String(1 - finalRatio);
      };

      const onUp = () => {
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        localStorage.setItem(SPLIT_KEY, String(finalRatio));
        emitSplitChange();
      };

      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    },
    [splitRatio]
  );

  const handleSplitReset = useCallback(() => {
    localStorage.removeItem(SPLIT_KEY);
    emitSplitChange();
  }, []);

  // Loading state
  if (data === undefined) {
    return (
      <div className="min-h-screen">
        <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur h-14">
          <div className="flex items-center gap-4 max-w-7xl mx-auto px-6 h-14">
            <div className="h-4 w-16 bg-muted rounded animate-pulse" />
            <div className="h-5 w-48 bg-muted rounded animate-pulse" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-48 bg-muted rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Not found
  if (data === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <h1 className="text-2xl font-bold">Interview not found</h1>
          <p className="text-muted-foreground">
            This interview may have been deleted.
          </p>
          <Link href="/">
            <Button className="mt-2">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { interview, job } = data;
  const scheduledDate = new Date(interview.scheduledAt);

  return (
    <div className="min-h-screen">
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between max-w-7xl mx-auto px-6 h-14">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href={`/jobs/${interview.jobId}`}
              className="text-sm text-muted-foreground hover:text-foreground shrink-0 flex items-center gap-1"
            >
              <IconArrowLeft className="size-4" />
              Back to Job
            </Link>
            <div className="border-l pl-4 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="text-base font-semibold truncate">
                  {job.companyName}
                </h1>
                <span className="text-muted-foreground shrink-0">&middot;</span>
                <span className="text-sm text-muted-foreground truncate">
                  {job.roleTitle}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Badge variant="outline">{interview.type}</Badge>
            <span className="text-sm text-muted-foreground font-mono tabular-nums">
              {format(scheduledDate, "MMM d 'at' h:mm a")}
            </span>
            {(job.salaryMin || job.salaryMax) && (
              <SalaryBadge
                min={job.salaryMin}
                max={job.salaryMax}
                type={job.salaryType}
                size="sm"
              />
            )}
            {job.listingUrl && (
              <a
                href={job.listingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground"
              >
                <IconExternalLink className="size-4" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Recording Bar */}
      <RecordingBar recording={recording} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4">
        <SpeakersSection
          interviewId={interviewId}
          speakers={speakers}
          onLocalChange={handleSpeakersChange}
        />
        <div
          ref={containerRef}
          className="flex flex-col md:flex-row gap-4 md:gap-0"
        >
          <div
            ref={leftPanelRef}
            className="min-w-0"
            style={{ flex: splitRatio }}
          >
            <KeyPointsSection
              interviewId={interviewId}
              groups={keyPointGroups}
              onLocalChange={handleKeyPointGroupsChange}
              previousGroups={previous?.keyPointGroups}
            />
          </div>
          <div
            className="hidden md:flex items-stretch justify-center cursor-col-resize group shrink-0 px-2"
            onMouseDown={handleDragStart}
            onDoubleClick={handleSplitReset}
            title="Drag to resize, double-click to reset"
          >
            <div className="w-px bg-border/60 group-hover:bg-primary/30 group-active:bg-primary/50 transition-colors" />
          </div>
          <div
            ref={rightPanelRef}
            className="min-w-0"
            style={{ flex: 1 - splitRatio }}
          >
            <QuestionsSection
              interviewId={interviewId}
              questions={questions}
              onLocalChange={handleQuestionsChange}
              previousQuestions={previous?.questionsToAsk}
            />
          </div>
        </div>
        <QuickNotesSection
          interviewId={interviewId}
          quickNotes={quickNotes}
          onLocalChange={handleQuickNotesChange}
        />
        <TranscriptSection
          transcripts={recording.sortedTranscripts}
          activeSession={recording.activeSession ?? null}
        />
      </main>
    </div>
  );
}
