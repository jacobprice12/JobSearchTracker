"use client";

import { useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { IconChevronDown } from "@tabler/icons-react";
import { useDebouncedMutation } from "@/hooks/use-debounced-mutation";
import { useCollapsed } from "@/hooks/use-collapsed";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

interface QuickNotesSectionProps {
  interviewId: Id<"interviews">;
  quickNotes: string;
  onLocalChange: (notes: string) => void;
}

export function QuickNotesSection({
  interviewId,
  quickNotes,
  onLocalChange,
}: QuickNotesSectionProps) {
  const [collapsed, toggleCollapsed] = useCollapsed("quick-notes");
  const { debouncedMutate, saved } = useDebouncedMutation(
    api.interviews.updateQuickNotes
  );

  const handleChange = useCallback(
    (value: string) => {
      onLocalChange(value);
      debouncedMutate({ id: interviewId, quickNotes: value });
    },
    [interviewId, debouncedMutate, onLocalChange]
  );

  return (
    <Card
      size="sm"
      className="transition-[gap,padding] duration-200"
      style={collapsed ? { gap: 0 } : undefined}
    >
      <CardHeader
        className="flex flex-row items-center justify-between cursor-pointer select-none"
        onClick={toggleCollapsed}
      >
        <CardTitle className="text-sm">Quick Notes</CardTitle>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="text-[10px] text-muted-foreground">Saved</span>
          )}
          <IconChevronDown
            className={cn(
              "size-3.5 text-muted-foreground transition-transform duration-200",
              collapsed && "-rotate-90",
            )}
          />
        </div>
      </CardHeader>
      <div
        className="grid transition-[grid-template-rows] duration-200 ease-out"
        style={{ gridTemplateRows: collapsed ? "0fr" : "1fr" }}
      >
        <div className="overflow-hidden min-h-0">
          <CardContent>
            <Textarea
              placeholder="Free-form notes during the interview..."
              value={quickNotes}
              onChange={(e) => handleChange(e.target.value)}
              rows={6}
              className="resize-none text-sm"
            />
          </CardContent>
        </div>
      </div>
    </Card>
  );
}
