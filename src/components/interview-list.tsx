"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

interface InterviewListProps {
  jobId: Id<"jobs">;
}

export function InterviewList({ jobId }: InterviewListProps) {
  const interviews = useQuery(api.interviews.listByJob, { jobId });
  const createInterview = useMutation(api.interviews.create);
  const updateInterview = useMutation(api.interviews.update);
  const deleteInterview = useMutation(api.interviews.remove);

  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"interviews"> | null>(null);
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const resetForm = () => {
    setType("");
    setDate("");
    setTime("");
    setNotes("");
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!type || !date || !time) {
      toast.error("Please fill in type, date, and time");
      return;
    }

    const scheduledAt = new Date(`${date}T${time}`).getTime();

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
      resetForm();
    } catch {
      toast.error("Failed to save interview");
    }
  };

  const handleEdit = (interview: {
    _id: Id<"interviews">;
    type: string;
    scheduledAt: number;
    notes?: string;
  }) => {
    setEditingId(interview._id);
    setType(interview.type);
    const d = new Date(interview.scheduledAt);
    setDate(format(d, "yyyy-MM-dd"));
    setTime(format(d, "HH:mm"));
    setNotes(interview.notes || "");
    setIsOpen(true);
  };

  const handleDelete = async (id: Id<"interviews">) => {
    if (confirm("Delete this interview?")) {
      await deleteInterview({ id });
      toast.success("Interview deleted");
    }
  };

  const handleMarkComplete = async (id: Id<"interviews">) => {
    await updateInterview({ id, completedAt: Date.now() });
    toast.success("Marked as completed");
  };

  const sortedInterviews = interviews
    ? [...interviews].sort((a, b) => a.scheduledAt - b.scheduledAt)
    : [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg">Interviews</CardTitle>
        <Dialog
          open={isOpen}
          onOpenChange={(open) => {
            setIsOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger render={<Button size="sm" />}>
            Add Interview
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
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
              const isPast = interview.scheduledAt < Date.now();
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
                    {!isCompleted && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleMarkComplete(interview._id)}
                      >
                        Done
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(interview)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDelete(interview._id)}
                    >
                      Delete
                    </Button>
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
