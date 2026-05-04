"use client";

import { useCallback, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { IconCheck, IconChevronDown, IconCopy, IconPlus, IconTrash } from "@tabler/icons-react";
import { useDebouncedMutation } from "@/hooks/use-debounced-mutation";
import { useCollapsed } from "@/hooks/use-collapsed";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

interface Question {
  text: string;
  asked: boolean;
}

interface QuestionsSectionProps {
  interviewId: Id<"interviews">;
  questions: Question[];
  onLocalChange: (questions: Question[]) => void;
  previousQuestions?: Question[];
}

export function QuestionsSection({
  interviewId,
  questions,
  onLocalChange,
  previousQuestions,
}: QuestionsSectionProps) {
  const [collapsed, toggleCollapsed, expand] = useCollapsed("questions");
  const { debouncedMutate, immediate, saved } = useDebouncedMutation(
    api.interviews.updateQuestionsToAsk
  );
  const addInputRef = useRef<HTMLTextAreaElement>(null);

  const handleTextChange = useCallback(
    (index: number, text: string) => {
      const next = questions.map((q, i) =>
        i === index ? { ...q, text } : q
      );
      onLocalChange(next);
      debouncedMutate({ id: interviewId, questionsToAsk: next });
    },
    [questions, interviewId, debouncedMutate, onLocalChange]
  );

  const handleToggleAsked = useCallback(
    (index: number) => {
      const next = questions.map((q, i) =>
        i === index ? { ...q, asked: !q.asked } : q
      );
      onLocalChange(next);
      immediate({ id: interviewId, questionsToAsk: next });
    },
    [questions, interviewId, immediate, onLocalChange]
  );

  const handleAdd = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const next = [...questions, { text: "", asked: false }];
      onLocalChange(next);
      debouncedMutate({ id: interviewId, questionsToAsk: next });
      expand();
      requestAnimationFrame(() => addInputRef.current?.focus());
    },
    [questions, interviewId, debouncedMutate, onLocalChange, expand]
  );

  const handleRemove = useCallback(
    (index: number) => {
      const next = questions.filter((_, i) => i !== index);
      onLocalChange(next);
      immediate({ id: interviewId, questionsToAsk: next });
    },
    [questions, interviewId, immediate, onLocalChange]
  );

  const [copied, setCopied] = useState(false);
  const hasPrevious =
    previousQuestions !== undefined && previousQuestions.length > 0;

  const handleCopyFromPrevious = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!previousQuestions?.length) return;
      const existing = new Set(questions.map((q) => q.text.trim()));
      const newQuestions = previousQuestions
        .filter((q) => !q.asked && q.text.trim() && !existing.has(q.text.trim()))
        .map((q) => ({ text: q.text, asked: false }));
      if (newQuestions.length === 0) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        return;
      }
      const merged = [...questions, ...newQuestions];
      onLocalChange(merged);
      immediate({ id: interviewId, questionsToAsk: merged });
      expand();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    },
    [previousQuestions, questions, interviewId, immediate, onLocalChange, expand]
  );

  return (
    <Card
      size="sm"
      className="transition-[gap,padding] duration-200"
      style={collapsed ? { gap: 0 } : undefined}
    >
      <CardHeader
        className="flex flex-row items-center gap-3 cursor-pointer select-none"
        onClick={toggleCollapsed}
      >
        <IconChevronDown
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-200 shrink-0",
            collapsed && "-rotate-90",
          )}
        />
        <CardTitle className="text-sm">Questions to Ask</CardTitle>
        <div className="flex items-center gap-2 ml-auto shrink-0">
          {saved && (
            <span className="text-[10px] text-muted-foreground">Saved</span>
          )}
          {hasPrevious && (
            <Button
              size="icon-xs"
              variant="ghost"
              className={cn(
                "text-muted-foreground",
                copied && "text-green-600"
              )}
              onClick={handleCopyFromPrevious}
              disabled={copied}
              title="Copy from previous interview"
            >
              <IconCopy className="size-3.5" />
            </Button>
          )}
          <Button
            size="icon-xs"
            variant="ghost"
            className="text-muted-foreground"
            onClick={handleAdd}
          >
            <IconPlus className="size-3.5" />
          </Button>
        </div>
      </CardHeader>
      <div
        className="grid transition-[grid-template-rows] duration-200 ease-out"
        style={{ gridTemplateRows: collapsed ? "0fr" : "1fr" }}
      >
        <div className="overflow-hidden min-h-0">
          <CardContent className="space-y-2">
            {questions.map((question, index) => (
              <div key={index} className="relative flex items-start gap-2 group">
                <button
                  onClick={() => handleToggleAsked(index)}
                  className={cn(
                    "mt-1.5 flex size-4 shrink-0 items-center justify-center rounded-sm border transition-colors",
                    question.asked
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/40 hover:border-primary/50",
                  )}
                >
                  {question.asked && <IconCheck className="size-2.5" />}
                </button>
                <textarea
                  ref={
                    index === questions.length - 1 ? addInputRef : undefined
                  }
                  placeholder="Type a question..."
                  value={question.text}
                  onChange={(e) => handleTextChange(index, e.target.value)}
                  rows={1}
                  className={cn(
                    "flex-1 min-w-0 resize-none bg-transparent py-0.5 text-base outline-none placeholder:text-muted-foreground/50",
                    question.asked && "line-through text-muted-foreground",
                  )}
                  style={{ fieldSizing: "content" } as React.CSSProperties}
                />
                <Button
                  size="icon-xs"
                  variant="ghost"
                  className="mt-0.5 shrink-0 text-muted-foreground hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleRemove(index)}
                >
                  <IconTrash className="size-3" />
                </Button>
              </div>
            ))}
          </CardContent>
        </div>
      </div>
    </Card>
  );
}
