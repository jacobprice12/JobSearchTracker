"use client";

import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { EditableTextareaField } from "@/components/editable/EditableTextareaField";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppMutation } from "@/hooks/use-app-mutation";

interface CoverLetterEditorProps {
  jobId: Id<"jobs">;
  coverLetter: {
    opening: string;
    bodyStrengths: string;
    bodyValue: string;
    closing: string;
    manualEdits?: {
      opening?: number;
      bodyStrengths?: number;
      bodyValue?: number;
      closing?: number;
    };
  };
}

const PARAGRAPH_CONFIG = [
  {
    field: "opening" as const,
    title: "Opening",
    hint: "Express interest in the role and company",
  },
  {
    field: "bodyStrengths" as const,
    title: "Your Strengths",
    hint: "Highlight matching qualifications with specific examples",
  },
  {
    field: "bodyValue" as const,
    title: "Value Proposition",
    hint: "Explain how you would contribute value",
  },
  {
    field: "closing" as const,
    title: "Closing",
    hint: "Confident call to action",
  },
];

export function CoverLetterEditor({
  jobId,
  coverLetter,
}: CoverLetterEditorProps) {
  const updateField = useAppMutation(api.jobs.updateCoverLetterField);

  const handleSave = async (field: string, value: string) => {
    await updateField({ id: jobId, field, value });
  };

  return (
    <div className="space-y-4">
      {PARAGRAPH_CONFIG.map(({ field, title, hint }) => (
        <Card key={field}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              <span>{title}</span>
              <span className="text-xs font-normal text-muted-foreground">
                {hint}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EditableTextareaField
              value={coverLetter[field]}
              isEdited={!!coverLetter.manualEdits?.[field]}
              editedAt={coverLetter.manualEdits?.[field]}
              onSave={(value) => handleSave(field, value)}
              placeholder={`Click to edit ${title.toLowerCase()}...`}
            />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
