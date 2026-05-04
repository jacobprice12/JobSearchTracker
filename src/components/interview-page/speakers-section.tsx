"use client";

import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { IconPlus, IconTrash, IconUser } from "@tabler/icons-react";
import { useDebouncedMutation } from "@/hooks/use-debounced-mutation";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

interface Speaker {
  name: string;
  role: string;
}

interface SpeakersSectionProps {
  interviewId: Id<"interviews">;
  speakers: Speaker[];
  onLocalChange: (speakers: Speaker[]) => void;
}

function SpeakerChip({
  speaker,
  index,
  onFieldChange,
  onRemove,
}: {
  speaker: Speaker;
  index: number;
  onFieldChange: (index: number, field: "name" | "role", value: string) => void;
  onRemove: (index: number) => void;
}) {
  const label = speaker.name
    ? speaker.role
      ? `${speaker.name} · ${speaker.role}`
      : speaker.name
    : "New interviewer";

  const isEmpty = !speaker.name && !speaker.role;

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-medium transition-colors",
          "ring-1 ring-border bg-card hover:bg-muted cursor-pointer select-none",
          isEmpty && "ring-dashed ring-border/60 text-muted-foreground"
        )}
      >
        <IconUser className="size-3 text-muted-foreground shrink-0" />
        <span className="truncate max-w-[200px]">{label}</span>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-64 p-3 gap-2.5"
      >
        <div className="space-y-2">
          <Input
            placeholder="Name"
            value={speaker.name}
            onChange={(e) => onFieldChange(index, "name", e.target.value)}
            className="h-8 text-sm"
          />
          <Input
            placeholder="Role / Title"
            value={speaker.role}
            onChange={(e) => onFieldChange(index, "role", e.target.value)}
            className="h-8 text-sm"
          />
        </div>
        <div className="flex justify-end pt-0.5">
          <Button
            size="xs"
            variant="destructive"
            onClick={() => onRemove(index)}
          >
            <IconTrash data-icon="inline-start" className="size-3" />
            Remove
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function SpeakersSection({
  interviewId,
  speakers,
  onLocalChange,
}: SpeakersSectionProps) {
  const { debouncedMutate, saved } = useDebouncedMutation(
    api.interviews.updateSpeakers
  );

  const update = useCallback(
    (next: Speaker[]) => {
      onLocalChange(next);
      debouncedMutate({ id: interviewId, speakers: next });
    },
    [interviewId, debouncedMutate, onLocalChange]
  );

  const handleFieldChange = useCallback(
    (index: number, field: "name" | "role", value: string) => {
      const next = speakers.map((s, i) =>
        i === index ? { ...s, [field]: value } : s
      );
      update(next);
    },
    [speakers, update]
  );

  const handleAdd = useCallback(() => {
    update([...speakers, { name: "", role: "" }]);
  }, [speakers, update]);

  const handleRemove = useCallback(
    (index: number) => {
      update(speakers.filter((_, i) => i !== index));
    },
    [speakers, update]
  );

  return (
    <div className="flex items-center gap-2 min-h-[28px] flex-wrap">
      <span className="text-xs font-medium text-muted-foreground shrink-0">
        Interviewers
      </span>
      <div className="flex items-center gap-1.5 flex-wrap">
        {speakers.map((speaker, index) => (
          <SpeakerChip
            key={index}
            speaker={speaker}
            index={index}
            onFieldChange={handleFieldChange}
            onRemove={handleRemove}
          />
        ))}
        <Button
          size="icon-xs"
          variant="ghost"
          className="text-muted-foreground"
          onClick={handleAdd}
        >
          <IconPlus className="size-3" />
        </Button>
      </div>
      {saved && (
        <span className="text-[10px] text-muted-foreground animate-in fade-in duration-200">
          Saved
        </span>
      )}
    </div>
  );
}
