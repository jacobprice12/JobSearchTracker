"use client";

import { useState, useCallback, useMemo } from "react";

// Impure function kept outside component to avoid linter issues
function getCurrentTimestamp(): number {
  return Date.now();
}
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { toast } from "sonner";
import { IconBroadcast, IconCalendar, IconCheck, IconClock, IconPencil, IconTrash } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { InterviewTranscriptDialog } from "@/components/interview-transcript-dialog";
import Link from "next/link";
import { useAppQuery } from "@/hooks/use-app-query";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useDemoMode } from "@/hooks/use-demo-mode";

const INTERVIEW_TYPES = [
  "Phone Screen",
  "Technical",
  "System Design",
  "Behavioral",
  "Hiring Manager",
  "Onsite",
  "Final Round",
  "HR",
  "Other",
];

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? "00" : "30";
  const value = `${String(h).padStart(2, "0")}:${m}`;
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const period = h >= 12 ? "PM" : "AM";
  return { value, label: `${h12}:${m} ${period}` };
});

interface InterviewListProps {
  jobId: Id<"jobs">;
  variant?: "default" | "sidebar";
}

export function InterviewList({ jobId, variant = "default" }: InterviewListProps) {
  const interviews = useAppQuery(api.interviews.listByJob, { jobId });
  const createInterview = useAppMutation(api.interviews.create);
  const updateInterview = useAppMutation(api.interviews.update);
  const deleteInterview = useAppMutation(api.interviews.remove);
  const { enabled: demoMode } = useDemoMode();

  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"interviews"> | null>(null);
  const [type, setType] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const resetForm = useCallback(() => {
    setType("");
    setSelectedDate(undefined);
    setTime("");
    setNotes("");
    setEditingId(null);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!type || !selectedDate || !time) {
      toast.error("Please fill in type, date, and time");
      return;
    }
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }

    const [h, m] = time.split(":");
    const d = new Date(selectedDate);
    d.setHours(parseInt(h), parseInt(m), 0, 0);
    const scheduledAt = d.getTime();

    try {
      if (editingId) {
        await updateInterview({
          id: editingId,
          type,
          scheduledAt,
          notes: notes || undefined,
        });
        toast.success("Interview updated");
      } else {
        await createInterview({
          jobId,
          type,
          scheduledAt,
          notes: notes || undefined,
        });
        toast.success("Interview scheduled");
      }
      setIsOpen(false);
      setType("");
      setSelectedDate(undefined);
      setTime("");
      setNotes("");
      setEditingId(null);
    } catch {
      toast.error("Failed to save interview");
    }
  }, [type, selectedDate, time, notes, editingId, jobId, createInterview, updateInterview, demoMode]);

  const handleEdit = useCallback((interview: {
    _id: Id<"interviews">;
    type: string;
    scheduledAt: number;
    notes?: string;
  }) => {
    setEditingId(interview._id);
    setType(interview.type);
    const d = new Date(interview.scheduledAt);
    setSelectedDate(d);
    const h = d.getHours();
    const m = Math.round(d.getMinutes() / 30) * 30;
    if (m === 60) {
      setTime(`${String((h + 1) % 24).padStart(2, "0")}:00`);
    } else {
      setTime(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
    setNotes(interview.notes || "");
    setIsOpen(true);
  }, []);

  const handleDeleteConfirmed = useCallback(async (id: Id<"interviews">) => {
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }
    await deleteInterview({ id });
    toast.success("Interview deleted");
  }, [deleteInterview, demoMode]);

  const handleMarkComplete = useCallback(async (id: Id<"interviews">) => {
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }
    await updateInterview({ id, completedAt: getCurrentTimestamp() });
    toast.success("Marked as completed");
  }, [updateInterview, demoMode]);

  // Store render time in state for consistent isPast comparisons
  const [now] = useState(getCurrentTimestamp);

  // Memoize sorted interviews to avoid re-sorting on every render
  const sortedInterviews = useMemo(
    () => interviews?.toSorted((a, b) => a.scheduledAt - b.scheduledAt) ?? [],
    [interviews]
  );

  // Shared dialog component
  const interviewDialog = (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) resetForm();
      }}
    >
      <DialogTrigger render={<Button size="sm" />}>
        {variant === "sidebar" ? "+ Add" : "Add Interview"}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editingId ? "Edit Interview" : "Schedule Interview"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={type} onValueChange={(v) => v && setType(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {INTERVIEW_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Date</Label>
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger
                  className={cn(
                    "flex h-9 w-full items-center gap-2 rounded-4xl border border-input bg-input/30 px-3 text-sm transition-colors hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <IconCalendar className="size-4 shrink-0" />
                  {selectedDate ? format(selectedDate, "MMM d, yyyy") : "Pick a date"}
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      setSelectedDate(date ?? undefined);
                      setDatePickerOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <Select value={time} onValueChange={(v) => v && setTime(v)}>
                <SelectTrigger className="w-full">
                  <IconClock className="size-4 text-muted-foreground shrink-0" />
                  <SelectValue placeholder="Pick a time" />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {TIME_OPTIONS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea
              placeholder="Interview prep notes, questions to ask, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? "Update" : "Schedule"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  // Sidebar variant - compact timeline format
  if (variant === "sidebar") {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Interviews</h3>
          {interviewDialog}
        </div>
        {!interviews ? (
          <div className="text-sm text-muted-foreground">Loading...</div>
        ) : sortedInterviews.length === 0 ? (
          <div className="text-sm text-muted-foreground">
            No interviews scheduled
          </div>
        ) : (
          <div className="relative pl-4 border-l-2 border-muted space-y-4">
            {sortedInterviews.map((interview) => {
              const isPast = interview.scheduledAt < now;
              const isCompleted = !!interview.completedAt;
              return (
                <div key={interview._id} className="relative group">
                  <div
                    className={`absolute -left-[21px] w-3 h-3 rounded-full ${
                      isCompleted
                        ? "bg-green-500"
                        : isPast
                          ? "bg-amber-500"
                          : "bg-primary"
                    }`}
                  />
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{interview.type}</span>
                        {isCompleted && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            Done
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {format(new Date(interview.scheduledAt), "MMM d 'at' h:mm a")}
                      </div>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 flex gap-0.5 transition-opacity">
                      <Link href={`/interviews/${interview._id}`}>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          className="text-primary"
                        >
                          <IconBroadcast className="size-3" />
                        </Button>
                      </Link>
                      <InterviewTranscriptDialog
                        jobId={jobId}
                        interview={interview}
                        variant="sidebar"
                      />
                      {!isCompleted && (
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          onClick={() => handleMarkComplete(interview._id)}
                        >
                          <IconCheck className="size-3" />
                        </Button>
                      )}
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() => handleEdit(interview)}
                      >
                        <IconPencil className="size-3" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={
                            <Button
                              size="icon-xs"
                              variant="ghost"
                              className="text-red-600 hover:text-red-700"
                            />
                          }
                        >
                          <IconTrash className="size-3" />
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Interview</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this interview? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              variant="destructive"
                              onClick={() => handleDeleteConfirmed(interview._id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Default variant - card format
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg">Interviews</CardTitle>
        {interviewDialog}
      </CardHeader>
      <CardContent>
        {!interviews ? (
          <div className="text-sm text-muted-foreground">Loading...</div>
        ) : sortedInterviews.length === 0 ? (
          <div className="text-sm text-muted-foreground">
            No interviews scheduled yet
          </div>
        ) : (
          <div className="space-y-3">
            {sortedInterviews.map((interview) => {
              const isPast = interview.scheduledAt < now;
              const isCompleted = !!interview.completedAt;
              return (
                <div
                  key={interview._id}
                  className="flex items-start justify-between p-3 border rounded-lg"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{interview.type}</span>
                      {isCompleted && (
                        <Badge variant="secondary" className="text-xs">
                          Completed
                        </Badge>
                      )}
                      {isPast && !isCompleted && (
                        <Badge variant="outline" className="text-xs text-amber-600">
                          Past
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(interview.scheduledAt), "PPP 'at' p")}
                    </div>
                    {interview.notes && (
                      <div className="text-sm mt-2 text-muted-foreground">
                        {interview.notes}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Link href={`/interviews/${interview._id}`}>
                      <Button size="sm" variant="ghost" className="text-primary">
                        <IconBroadcast data-icon="inline-start" className="size-4" />
                        Go Live
                      </Button>
                    </Link>
                    <InterviewTranscriptDialog
                      jobId={jobId}
                      interview={interview}
                    />
                    {!isCompleted && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleMarkComplete(interview._id)}
                      >
                        <IconCheck data-icon="inline-start" className="size-4" />
                        Done
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(interview)}
                    >
                      <IconPencil data-icon="inline-start" className="size-4" />
                      Edit
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-600 hover:text-red-700"
                          />
                        }
                      >
                        <IconTrash data-icon="inline-start" className="size-4" />
                        Delete
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Interview</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete this interview? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            variant="destructive"
                            onClick={() => handleDeleteConfirmed(interview._id)}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
