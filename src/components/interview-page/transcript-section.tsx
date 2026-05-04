"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AIEvaluationControls } from "@/components/ai-evaluation-controls";
import { cn } from "@/lib/utils";
import { IconChevronDown } from "@tabler/icons-react";
import { useCollapsed } from "@/hooks/use-collapsed";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { type LLMModelId, DEFAULT_MODEL_ID } from "@/lib/llm-models";
import { toast } from "sonner";
import { format } from "date-fns";
import { useAppAction } from "@/hooks/use-app-action";
import { useDemoMode } from "@/hooks/use-demo-mode";

type TranscriptItem = {
  _id: Id<"interviewTranscripts">;
  title?: string | null;
  status: "recording" | "transcribing" | "complete" | "failed";
  createdAt: number;
  updatedAt?: number;
  summary?: string | null;
  actionItems?: string[] | null;
  content?: string | null;
};

interface TranscriptSectionProps {
  transcripts: TranscriptItem[];
  activeSession?: TranscriptItem | null;
}

function statusBadge(status: TranscriptItem["status"]) {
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
}

export function TranscriptSection({
  transcripts,
  activeSession,
}: TranscriptSectionProps) {
  const [collapsed, toggleCollapsed] = useCollapsed("transcript");
  const summarizeTranscript = useAppAction(api.summarizeTranscript.summarizeTranscript);
  const { enabled: demoMode } = useDemoMode();
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedModel, setSelectedModel] = useState<LLMModelId>(DEFAULT_MODEL_ID);

  const latest = activeSession ?? transcripts[0] ?? null;
  const hasSummary = Boolean(latest?.summary);
  const hasContent = Boolean(latest?.content);
  const canSummarize = Boolean(latest?.content) && latest?.status === "complete";

  const handleGenerateSummary = async () => {
    if (!latest) return;
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }
    setIsGenerating(true);
    try {
      await summarizeTranscript({ transcriptId: latest._id, modelId: selectedModel });
      toast.success(hasSummary ? "Summary updated" : "Summary generated");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to generate summary"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card
      size="sm"
      className="transition-[gap,padding] duration-200"
      style={collapsed ? { gap: 0 } : undefined}
    >
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex items-center gap-2 cursor-pointer select-none"
          onClick={toggleCollapsed}
        >
          <IconChevronDown
            className={cn(
              "size-3.5 text-muted-foreground transition-transform duration-200",
              collapsed && "-rotate-90",
            )}
          />
          <CardTitle className="text-sm">Latest Transcript</CardTitle>
          {latest ? statusBadge(latest.status) : null}
        </div>
        {latest ? (
          <AIEvaluationControls
            mode={hasSummary ? "reanalyze" : "initial"}
            modelId={selectedModel}
            onModelChange={setSelectedModel}
            onAction={handleGenerateSummary}
            isProcessing={isGenerating}
            disabled={!canSummarize}
            labels={{
              initial: "Generate Summary",
              reanalyze: "Regenerate",
              processing: "Generating...",
            }}
          />
        ) : null}
      </CardHeader>
      <div
        className="grid transition-[grid-template-rows] duration-200 ease-out"
        style={{ gridTemplateRows: collapsed ? "0fr" : "1fr" }}
      >
        <div className="overflow-hidden min-h-0">
          <CardContent className="space-y-3">
            {!latest ? (
              <p className="text-sm text-muted-foreground">
                No transcripts yet. Start a recording to see it here.
              </p>
            ) : (
              <>
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {latest.title ?? "Interview transcript"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Updated{" "}
                    {format(
                      new Date(latest.updatedAt ?? latest.createdAt),
                      "MMM d, h:mm a",
                    )}
                  </p>
                </div>

                {latest.status === "recording" ||
                latest.status === "transcribing" ? (
                  <p className="text-sm text-muted-foreground">
                    Transcription is in progress. This will update automatically
                    when it finishes.
                  </p>
                ) : hasSummary && hasContent ? (
                  <Tabs defaultValue="summary">
                    <TabsList className="w-full justify-start">
                      <TabsTrigger value="summary">Summary</TabsTrigger>
                      <TabsTrigger value="raw">Transcript</TabsTrigger>
                    </TabsList>
                    <TabsContent value="summary">
                      <div className="space-y-2">
                        <Textarea
                          value={latest.summary ?? ""}
                          readOnly
                          rows={6}
                          className="text-sm"
                        />
                        {latest.actionItems &&
                          latest.actionItems.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-xs font-semibold text-muted-foreground">
                                Action items
                              </p>
                              <ul className="text-sm text-muted-foreground list-disc pl-4">
                                {latest.actionItems.map((item, index) => (
                                  <li key={`${latest._id}-action-${index}`}>
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                      </div>
                    </TabsContent>
                    <TabsContent value="raw">
                      <Textarea
                        value={latest.content ?? ""}
                        readOnly
                        rows={10}
                        className="text-sm"
                      />
                    </TabsContent>
                  </Tabs>
                ) : hasSummary ? (
                  <div className="space-y-2">
                    <Textarea
                      value={latest.summary ?? ""}
                      readOnly
                      rows={6}
                      className="text-sm"
                    />
                    {latest.actionItems &&
                      latest.actionItems.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-muted-foreground">
                            Action items
                          </p>
                          <ul className="text-sm text-muted-foreground list-disc pl-4">
                            {latest.actionItems.map((item, index) => (
                              <li key={`${latest._id}-action-${index}`}>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                ) : hasContent ? (
                  <div className="space-y-2">
                    {!hasSummary && (
                      <p className="text-xs text-muted-foreground">
                        No summary yet. Use the AI control above to generate
                        one.
                      </p>
                    )}
                    <Textarea
                      value={latest.content ?? ""}
                      readOnly
                      rows={10}
                      className="text-sm"
                    />
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Transcript content not available yet.
                  </p>
                )}
              </>
            )}
          </CardContent>
        </div>
      </div>
    </Card>
  );
}
