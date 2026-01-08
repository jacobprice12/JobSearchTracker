"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface NotesListProps {
  jobId: Id<"jobs">;
}

export function NotesList({ jobId }: NotesListProps) {
  const notes = useQuery(api.notes.listByJob, { jobId });
  const createNote = useMutation(api.notes.create);
  const updateNote = useMutation(api.notes.update);
  const deleteNote = useMutation(api.notes.remove);

  const [newNote, setNewNote] = useState("");
  const [editingId, setEditingId] = useState<Id<"notes"> | null>(null);
  const [editContent, setEditContent] = useState("");

  const handleAdd = async () => {
    if (!newNote.trim()) return;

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
      await deleteNote({ id });
      toast.success("Note deleted");
    }
  };

  const sortedNotes = notes
    ? [...notes].sort((a, b) => b.createdAt - a.createdAt)
    : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add new note */}
        <div className="space-y-2">
          <Textarea
            placeholder="Add a note..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            rows={2}
          />
          <Button
            size="sm"
            onClick={handleAdd}
            disabled={!newNote.trim()}
          >
            Add Note
          </Button>
        </div>

        {/* Notes list */}
        {!notes ? (
          <div className="text-sm text-muted-foreground">Loading...</div>
        ) : sortedNotes.length === 0 ? (
          <div className="text-sm text-muted-foreground">No notes yet</div>
        ) : (
          <div className="space-y-3">
            {sortedNotes.map((note) => (
              <div
                key={note._id}
                className="p-3 border rounded-lg space-y-2"
              >
                {editingId === note._id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleUpdate(note._id)}
                      >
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
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(note.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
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
                          className="text-red-600 hover:text-red-700"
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
        )}
      </CardContent>
    </Card>
  );
}
