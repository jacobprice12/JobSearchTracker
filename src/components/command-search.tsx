"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { api } from "../../convex/_generated/api";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { StatusIcon } from "@/components/status-icon";
import { IconSearch, IconMoodEmpty, IconChevronRight } from "@tabler/icons-react";
import { useAppQuery } from "@/hooks/use-app-query";

export function CommandSearchTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-2 h-8 px-3 rounded-full border border-border/50 bg-input/20 text-muted-foreground text-sm transition-all hover:bg-input/40 hover:border-border"
    >
      <IconSearch className="size-4" />
      <span className="hidden sm:inline">Search jobs...</span>
      <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground/70">
        ⌘K
      </kbd>
    </button>
  );
}

interface CommandSearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

// Outer component that conditionally renders the content
// This ensures fresh state when dialog opens (React key pattern alternative)
export function CommandSearchDialog({ isOpen, onClose }: CommandSearchDialogProps) {
  if (!isOpen) return null;
  return <CommandSearchDialogContent onClose={onClose} />;
}

// Inner component with fresh state on each mount
function CommandSearchDialogContent({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const jobs = useAppQuery(api.jobs.list, {});

  // Filter jobs based on query
  const filteredJobs = useMemo(() => {
    return jobs?.filter((job) => {
      if (!query.trim()) return true;
      const searchLower = query.toLowerCase();
      return (
        job.companyName.toLowerCase().includes(searchLower) ||
        job.roleTitle.toLowerCase().includes(searchLower) ||
        job.interestNote?.toLowerCase().includes(searchLower)
      );
    }) ?? [];
  }, [jobs, query]);

  // Group results: company matches first, then role matches, then note matches
  const groupedJobs = useMemo(() => {
    if (!query.trim()) return filteredJobs;
    const queryLower = query.toLowerCase();
    return filteredJobs.toSorted((a, b) => {
      const aCompanyMatch = a.companyName.toLowerCase().includes(queryLower);
      const bCompanyMatch = b.companyName.toLowerCase().includes(queryLower);
      const aRoleMatch = a.roleTitle.toLowerCase().includes(queryLower);
      const bRoleMatch = b.roleTitle.toLowerCase().includes(queryLower);

      if (aCompanyMatch && !bCompanyMatch) return -1;
      if (!aCompanyMatch && bCompanyMatch) return 1;
      if (aRoleMatch && !bRoleMatch) return -1;
      if (!aRoleMatch && bRoleMatch) return 1;
      return 0;
    });
  }, [filteredJobs, query]);

  // Focus input on mount
  useEffect(() => {
    const timeoutId = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(timeoutId);
  }, []);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selectedElement = listRef.current.children[selectedIndex] as HTMLElement;
      selectedElement?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const handleSelect = useCallback((jobId: string) => {
    router.push(`/jobs/${jobId}`);
    onClose();
  }, [router, onClose]);

  // Handle query changes - reset selection when query changes
  const handleQueryChange = useCallback((newQuery: string) => {
    setQuery(newQuery);
    setSelectedIndex(0);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, groupedJobs.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (groupedJobs[selectedIndex]) {
          handleSelect(groupedJobs[selectedIndex]._id);
        }
        break;
      case "Escape":
        e.preventDefault();
        onClose();
        break;
    }
  }, [groupedJobs, selectedIndex, handleSelect, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-150">
        <div className="overflow-hidden rounded-2xl border border-border/50 bg-background shadow-2xl ring-1 ring-foreground/5">
          {/* Search Input */}
          <div className="relative">
            <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground/60" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              placeholder="Search companies, roles, or notes..."
              className="w-full h-14 pl-12 pr-4 bg-transparent border-b border-border/50 text-lg placeholder:text-muted-foreground/50 focus:outline-none"
            />
          </div>

          {/* Results */}
          {groupedJobs.length > 0 ? (
            <div ref={listRef} className="max-h-[320px] overflow-y-auto py-2">
              {groupedJobs.map((job, i) => (
                <button
                  key={job._id}
                  onClick={() => handleSelect(job._id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                    selectedIndex === i
                      ? "bg-primary/10 text-foreground"
                      : "hover:bg-muted/50"
                  )}
                >
                  <StatusIcon status={job.status} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{job.companyName}</div>
                    <div className="text-sm text-muted-foreground truncate">{job.roleTitle}</div>
                  </div>
                  <IconChevronRight className="size-4 text-muted-foreground/40" />
                </button>
              ))}
            </div>
          ) : query.trim() ? (
            <div className="py-12 text-center text-muted-foreground">
              <IconMoodEmpty className="size-8 mx-auto mb-3 opacity-40" />
              <p>No jobs match &quot;{query}&quot;</p>
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground/60 text-sm">
              Start typing to search...
            </div>
          )}

          {/* Footer hint */}
          <div className="border-t border-border/50 px-4 py-2 flex items-center justify-between text-xs text-muted-foreground/60">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-muted/50 px-1.5 py-0.5 font-mono">↑↓</kbd>
                navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-muted/50 px-1.5 py-0.5 font-mono">↵</kbd>
                open
              </span>
            </div>
            <span className="flex items-center gap-1">
              <kbd className="rounded bg-muted/50 px-1.5 py-0.5 font-mono">esc</kbd>
              close
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export function useCommandSearch() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return {
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
  };
}
