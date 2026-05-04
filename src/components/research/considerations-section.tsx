"use client";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { IconChevronRight } from "@tabler/icons-react";

interface ConsiderationsSectionProps {
  redFlags: string[];
  concerns: string[];
  className?: string;
}

interface ConsiderationItem {
  text: string;
  type: "warning" | "consider";
}

function parseItemText(text: string): { keyPhrase: string; explanation: string | null } {
  const colonIndex = text.indexOf(":");
  if (colonIndex > 4 && colonIndex < 80) {
    return {
      keyPhrase: text.slice(0, colonIndex).trim(),
      explanation: text.slice(colonIndex + 1).trim() || null,
    };
  }
  return { keyPhrase: text, explanation: null };
}

function ConsiderationRow({
  item,
  index,
}: {
  item: ConsiderationItem;
  index: number;
}) {
  const { keyPhrase, explanation } = parseItemText(item.text);
  const dotColor = item.type === "warning" ? "bg-amber-400" : "bg-blue-400";

  return (
    <div className="py-3 first:pt-2">
      <div className="flex items-start gap-3">
        <span className="text-[11px] font-mono text-foreground/20 tabular-nums w-5 pt-[3px] text-right select-none">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className={cn("size-[6px] rounded-full mt-[7px] shrink-0", dotColor)} />
        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-[10px] uppercase tracking-wider font-medium px-1.5 py-0.5 rounded",
                item.type === "warning"
                  ? "text-amber-600 dark:text-amber-400 bg-amber-500/10"
                  : "text-blue-600 dark:text-blue-400 bg-blue-500/10"
              )}
            >
              {item.type === "warning" ? "Warning" : "Consider"}
            </span>
          </div>
          <p className="text-[13px] font-semibold text-foreground/90 leading-tight">
            {keyPhrase}
          </p>
          {explanation && (
            <p className="text-[12px] text-muted-foreground/80 leading-relaxed">
              {explanation}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ConsiderationsSection({
  redFlags,
  concerns,
  className,
}: ConsiderationsSectionProps) {
  const totalItems = redFlags.length + concerns.length;

  if (totalItems === 0) {
    return null;
  }

  // Combine and tag items
  const items: ConsiderationItem[] = [
    ...redFlags.map((text) => ({ text, type: "warning" as const })),
    ...concerns.map((text) => ({ text, type: "consider" as const })),
  ];

  return (
    <Accordion defaultValue={[]} className={className}>
      <AccordionItem value="considerations" className="rounded-xl">
        <AccordionTrigger
          className={cn(
            "p-4 bg-card hover:bg-muted/30 hover:no-underline transition-colors",
            "!items-center",
            "[&_[data-slot=accordion-trigger-icon]]:hidden"
          )}
        >
          <div className="flex items-center gap-3 flex-1">
            <IconChevronRight className="size-4 text-muted-foreground shrink-0 transition-transform duration-200 group-aria-expanded/accordion-trigger:rotate-90" />
            <h3 className="font-semibold">Considerations</h3>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {redFlags.length > 0 && (
                <span className="text-amber-600 dark:text-amber-400">
                  {redFlags.length} Warning{redFlags.length !== 1 ? "s" : ""}
                </span>
              )}
              {redFlags.length > 0 && concerns.length > 0 && <span>·</span>}
              {concerns.length > 0 && (
                <span className="text-blue-600 dark:text-blue-400">
                  {concerns.length} To Consider
                </span>
              )}
            </div>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="divide-y divide-border/5">
            {items.map((item, index) => (
              <ConsiderationRow key={index} item={item} index={index} />
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
