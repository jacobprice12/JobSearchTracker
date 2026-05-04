"use client";

import { useState } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { IconNotes } from "@tabler/icons-react";
import { useAppQuery } from "@/hooks/use-app-query";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useDemoMode } from "@/hooks/use-demo-mode";

interface NotesDialogProps {
  jobId: Id<"jobs">;
}

export function NotesDialog({ jobId }: NotesDialogProps) {
  const notes = useAppQuery(api.notes.listByJob, { jobId });
  const createNote = useAppMutation(api.notes.create);
  const updateNote = useAppMutation(api.notes.update);
  const deleteNote = useAppMutation(api.notes.remove);
  const { enabled: demoMode } = useDemoMode();

  const [isOpen, setIsOpen] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [editingId, setEditingId] = useState<Id<"notes"> | null>(null);
  const [editContent, setEditContent] = useState("");

  const handleAdd = async () => {
    if (!newNote.trim()) return;
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }

    try {
      await createNote({
        jobId,
        content: newNote.trim(),
      });
      setNewNote("");
      toast.success("Note added");
    } catch {
      toast.error("Failed to add note");
    }
  };

  const handleUpdate = async (id: Id<"notes">) => {
    if (!editContent.trim()) return;
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }

    try {
      await updateNote({
        id,
        content: editContent.trim(),
      });
      setEditingId(null);
      toast.success("Note updated");
    } catch {
      toast.error("Failed to update note");
    }
  };

  const handleDelete = async (id: Id<"notes">) => {
    if (confirm("Delete this note?")) {
      if (demoMode) {
        toast.info("Demo mode: changes are disabled.");
        return;
      }
      await deleteNote({ id });
      toast.success("Note deleted");
    }
  };

  const sortedNotes = notes
    ? [...notes].sort((a, b) => b.createdAt - a.createdAt)
    : [];

  const noteCount = notes?.length ?? 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full text-left" />
        }
      >
        <IconNotes className="size-4" />
        <span className="font-semibold text-foreground">Notes</span>
        {noteCount > 0 && (
          <span className="ml-auto inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium font-mono tabular-nums">
            {noteCount}
          </span>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Notes</DialogTitle>
          <DialogDescription>
            {noteCount === 0
              ? "No notes yet"
              : `${noteCount} note${noteCount === 1 ? "" : "s"}`}
          </DialogDescription>
        </DialogHeader>

        {/* Notes list */}
        {!notes ? (
          <div className="text-sm text-muted-foreground">Loading...</div>
        ) : sortedNotes.length > 0 ? (
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {sortedNotes.map((note) => (
              <div
                key={note._id}
                className="group p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors"
              >
                {editingId === note._id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={3}
                      className="text-sm"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleUpdate(note._id)}>
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(note.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                      <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-xs"
                          onClick={() => {
                            setEditingId(note._id);
                            setEditContent(note.content);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-xs text-red-600 hover:text-red-700"
                          onClick={() => handleDelete(note._id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : null}

        {/* Add note form */}
        <div className="space-y-2 pt-2 border-t">
          <Textarea
            placeholder="Add a note..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            rows={2}
            className="text-sm"
          />
          <Button size="sm" onClick={handleAdd} disabled={!newNote.trim()}>
            Add Note
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
