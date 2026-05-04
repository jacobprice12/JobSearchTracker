"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  IconChevronDown,
  IconColumns1,
  IconColumns2,
  IconColumns3,
  IconCopy,
  IconPlus,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { useDebouncedMutation } from "@/hooks/use-debounced-mutation";
import { useCollapsed } from "@/hooks/use-collapsed";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

export interface KeyPointGroup {
  category: string;
  points: string[];
}

interface KeyPointsSectionProps {
  interviewId: Id<"interviews">;
  groups: KeyPointGroup[];
  onLocalChange: (groups: KeyPointGroup[]) => void;
  previousGroups?: KeyPointGroup[];
}

// localStorage-backed column preference with cross-tab sync
const COLUMNS_KEY = "interview-kp-columns";
const colListeners = new Set<() => void>();
function emitColChange() {
  for (const l of colListeners) l();
}
function subscribeCols(cb: () => void) {
  colListeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    colListeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function getColSnapshot(): number {
  const v = Number(localStorage.getItem(COLUMNS_KEY));
  return v >= 1 && v <= 3 ? v : 1;
}
function getColServerSnapshot(): number {
  return 1;
}

const COLUMN_ICONS = [IconColumns1, IconColumns2, IconColumns3] as const;

export function KeyPointsSection({
  interviewId,
  groups,
  onLocalChange,
  previousGroups,
}: KeyPointsSectionProps) {
  const [collapsed, toggleCollapsed, expand] = useCollapsed("key-points");
  const { debouncedMutate, saved } = useDebouncedMutation(
    api.interviews.updateKeyPointGroups
  );

  const columns = useSyncExternalStore(
    subscribeCols,
    getColSnapshot,
    getColServerSnapshot
  );
  const setColumns = useCallback((n: number) => {
    localStorage.setItem(COLUMNS_KEY, String(n));
    emitColChange();
  }, []);

  const lastPointRef = useRef<HTMLTextAreaElement>(null);
  const newCategoryRef = useRef<HTMLInputElement>(null);

  const persist = useCallback(
    (next: KeyPointGroup[]) => {
      onLocalChange(next);
      debouncedMutate({ id: interviewId, keyPointGroups: next });
    },
    [interviewId, debouncedMutate, onLocalChange]
  );

  // ── Category operations ───────────────────────────────────────

  const handleAddCategory = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      persist([...groups, { category: "", points: [""] }]);
      expand();
      requestAnimationFrame(() => newCategoryRef.current?.focus());
    },
    [groups, persist, expand]
  );

  const handleRemoveCategory = useCallback(
    (gi: number) => {
      persist(groups.filter((_, i) => i !== gi));
    },
    [groups, persist]
  );

  const handleRenameCategory = useCallback(
    (gi: number, name: string) => {
      persist(
        groups.map((g, i) => (i === gi ? { ...g, category: name } : g))
      );
    },
    [groups, persist]
  );

  // ── Point operations ──────────────────────────────────────────

  const handleChangePoint = useCallback(
    (gi: number, pi: number, value: string) => {
      persist(
        groups.map((g, i) =>
          i === gi
            ? { ...g, points: g.points.map((p, j) => (j === pi ? value : p)) }
            : g
        )
      );
    },
    [groups, persist]
  );

  const handleAddPoint = useCallback(
    (gi: number) => {
      persist(
        groups.map((g, i) =>
          i === gi ? { ...g, points: [...g.points, ""] } : g
        )
      );
      expand();
      requestAnimationFrame(() => lastPointRef.current?.focus());
    },
    [groups, persist, expand]
  );

  const handleRemovePoint = useCallback(
    (gi: number, pi: number) => {
      persist(
        groups.map((g, i) =>
          i === gi
            ? { ...g, points: g.points.filter((_, j) => j !== pi) }
            : g
        )
      );
    },
    [groups, persist]
  );

  // ── Copy from previous ───────────────────────────────────────

  const [copied, setCopied] = useState(false);
  const hasPrevious =
    previousGroups !== undefined && previousGroups.length > 0;

  const handleCopyFromPrevious = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!previousGroups?.length) return;

      const merged = [...groups];
      for (const prevGroup of previousGroups) {
        const existingIdx = merged.findIndex(
          (g) => g.category.toLowerCase() === prevGroup.category.toLowerCase()
        );
        if (existingIdx >= 0) {
          const existingPoints = new Set(
            merged[existingIdx].points.map((p) => p.trim())
          );
          const newPoints = prevGroup.points.filter(
            (p) => p.trim() && !existingPoints.has(p.trim())
          );
          if (newPoints.length > 0) {
            merged[existingIdx] = {
              ...merged[existingIdx],
              points: [...merged[existingIdx].points, ...newPoints],
            };
          }
        } else {
          const newPoints = prevGroup.points.filter((p) => p.trim());
          if (newPoints.length > 0) {
            merged.push({ category: prevGroup.category, points: newPoints });
          }
        }
      }

      persist(merged);
      expand();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    },
    [previousGroups, groups, persist, expand]
  );

  // ── Render ────────────────────────────────────────────────────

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
            collapsed && "-rotate-90"
          )}
        />
        <CardTitle className="text-sm">Key Points</CardTitle>
        <div className="flex items-center gap-2 ml-auto shrink-0">
          {saved && (
            <span className="text-[10px] text-muted-foreground">Saved</span>
          )}

          {/* Column toggle */}
          <div
            className="inline-flex items-center gap-0.5 rounded-full bg-muted/60 p-0.5"
            onClick={(e) => e.stopPropagation()}
          >
            {COLUMN_ICONS.map((Icon, i) => (
              <button
                key={i}
                onClick={() => setColumns(i + 1)}
                className={cn(
                  "relative flex h-5 w-5 items-center justify-center rounded-full transition-all duration-200",
                  columns === i + 1
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
                aria-label={`${i + 1} column${i > 0 ? "s" : ""}`}
                aria-pressed={columns === i + 1}
              >
                <Icon className="size-3" />
              </button>
            ))}
          </div>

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
            onClick={handleAddCategory}
            title="Add category"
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
          <CardContent>
            {groups.length === 0 ? (
              <button
                onClick={handleAddCategory}
                className="flex items-center gap-1.5 text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors"
              >
                <IconPlus className="size-3" />
                <span>Add a category</span>
              </button>
            ) : (
              <div
                className={cn(
                  "grid gap-3",
                  columns === 2 && "grid-cols-2",
                  columns === 3 && "grid-cols-3"
                )}
              >
                {groups.map((group, gi) => (
                  <div
                    key={gi}
                    className="rounded-lg border border-border/60 p-3 space-y-2"
                  >
                    {/* Category header */}
                    <div className="flex items-center gap-2 group/cat">
                      <input
                        ref={
                          gi === groups.length - 1
                            ? newCategoryRef
                            : undefined
                        }
                        type="text"
                        value={group.category}
                        onChange={(e) =>
                          handleRenameCategory(gi, e.target.value)
                        }
                        className="flex-1 min-w-0 bg-transparent text-xs font-semibold uppercase tracking-wider text-muted-foreground outline-none placeholder:text-muted-foreground/40"
                        placeholder="Category name..."
                      />
                      <button
                        onClick={() => handleRemoveCategory(gi)}
                        className="shrink-0 text-muted-foreground/40 hover:text-red-500 opacity-0 group-hover/cat:opacity-100 transition-opacity"
                        aria-label={`Remove ${group.category || "unnamed"} category`}
                      >
                        <IconX className="size-3" />
                      </button>
                    </div>

                    {/* Separator */}
                    <div className="border-t border-border/40" />

                    {/* Points */}
                    <div className="space-y-1.5">
                      {group.points.map((point, pi) => (
                        <div
                          key={pi}
                          className="flex items-start gap-1.5 group/point"
                        >
                          <span className="mt-1.5 text-muted-foreground/50 text-base leading-none shrink-0">
                            &bull;
                          </span>
                          <textarea
                            ref={
                              gi === groups.length - 1 &&
                              pi === group.points.length - 1
                                ? lastPointRef
                                : undefined
                            }
                            placeholder="Key point..."
                            value={point}
                            onChange={(e) =>
                              handleChangePoint(gi, pi, e.target.value)
                            }
                            rows={1}
                            className="flex-1 min-w-0 resize-none bg-transparent py-0.5 text-base outline-none placeholder:text-muted-foreground/50"
                            style={
                              { fieldSizing: "content" } as React.CSSProperties
                            }
                          />
                          <button
                            onClick={() => handleRemovePoint(gi, pi)}
                            className="mt-0.5 shrink-0 text-muted-foreground hover:text-red-600 opacity-0 group-hover/point:opacity-100 transition-opacity"
                            aria-label="Remove point"
                          >
                            <IconTrash className="size-3" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add point */}
                    <button
                      onClick={() => handleAddPoint(gi)}
                      className="flex items-center gap-1 text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors pt-0.5"
                    >
                      <IconPlus className="size-2.5" />
                      <span>Add point</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </div>
      </div>
    </Card>
  );
}
