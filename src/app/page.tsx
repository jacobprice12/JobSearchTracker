"use client";

import { api } from "../../convex/_generated/api";
import { JobCard } from "@/components/job-card";
import { JobListItem } from "@/components/job-list-item";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ViewToggle, ViewMode } from "@/components/view-toggle";
import Link from "next/link";
import { useState, useMemo, useSyncExternalStore, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconPlus, IconBriefcase, IconClock, IconChevronRight, IconSettings } from "@tabler/icons-react";
import { CommandSearchDialog, useCommandSearch } from "@/components/command-search";
import { UpcomingEvents } from "@/components/upcoming-events";
import { ActivityHeatmap } from "@/components/activity";
import { ThemeToggle } from "@/components/theme-toggle";
import { EditableTitle } from "@/components/editable-title";
import { ResumeButton } from "@/components/resume/resume-button";
import { FilterBar, type SortBy, DEFAULT_STATUS_FILTER } from "@/components/filters";
import { DemoModeToggle } from "@/components/demo-mode-bar";
import { cn } from "@/lib/utils";
import { useAppQuery } from "@/hooks/use-app-query";

// Persist view preference
const VIEW_STORAGE_KEY = "job-tracker-view-mode";

function subscribeToViewMode(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getViewModeSnapshot(): ViewMode {
  return (localStorage.getItem(VIEW_STORAGE_KEY) as ViewMode) || "grid";
}

function getViewModeServerSnapshot(): ViewMode {
  return "grid";
}

export default function Dashboard() {
  const [statusFilter, setStatusFilter] = useState<string[]>(DEFAULT_STATUS_FILTER);
  const [interestFilter, setInterestFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortBy>("createdAt");
  const commandSearch = useCommandSearch();

  // Check if settings are configured
  const settingsExist = useAppQuery(api.settings.exists, {});

  // Hydration-safe localStorage read using useSyncExternalStore
  const viewMode = useSyncExternalStore(
    subscribeToViewMode,
    getViewModeSnapshot,
    getViewModeServerSnapshot
  );

  // Persist view changes
  const handleViewChange = useCallback((mode: ViewMode) => {
    localStorage.setItem(VIEW_STORAGE_KEY, mode);
    // Dispatch storage event to trigger re-render
    window.dispatchEvent(new StorageEvent("storage", { key: VIEW_STORAGE_KEY }));
  }, []);

  // Single query for all jobs - filter, sort, and compute stats client-side
  const allJobs = useAppQuery(api.jobs.list, {});

  // Track initial load for staggered animation on first render only
  const [hasAnimatedInitialLoad, setHasAnimatedInitialLoad] = useState(false);
  useEffect(() => {
    if (allJobs && !hasAnimatedInitialLoad) {
      // Small delay to ensure animations complete before marking as loaded
      const timer = setTimeout(() => {
        setHasAnimatedInitialLoad(true);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [allJobs, hasAnimatedInitialLoad]);

  // Calculate if this is the initial load (used for staggered animations)
  const isInitialLoad = allJobs !== undefined && !hasAnimatedInitialLoad;

  // Compute all derived data in a single iteration
  const { jobs, stats, statusCounts, pendingJobs } = useMemo(() => {
    const defaultCounts = {
      all: 0,
      researching: 0,
      applied: 0,
      interviewing: 0,
      offer: 0,
      rejected: 0,
      not_pursuing: 0,
    };

    if (!allJobs) {
      return {
        jobs: undefined,
        stats: null,
        statusCounts: defaultCounts,
        pendingJobs: [],
      };
    }

    // Single iteration to compute everything
    const counts = { ...defaultCounts };
    let activeCount = 0;
    const pending: typeof allJobs = [];
    const filtered: typeof allJobs = [];

    // Determine interest filter threshold
    const minInterest =
      interestFilter === "unrated" ? 0
        : interestFilter === "5" ? 5
        : interestFilter === "4+" ? 4
        : interestFilter === "3+" ? 3
        : null;

    for (const job of allJobs) {
      // Count by status (for filter badges)
      counts[job.status]++;
      counts.all++;

      // Count active jobs (for header stats)
      if (["researching", "applied", "interviewing"].includes(job.status)) {
        activeCount++;
      }

      // Collect pending research jobs
      if (job.researchStatus === "pending") {
        pending.push(job);
      }

      // Apply filters for display list
      const passesStatusFilter =
        statusFilter.length === 0 || statusFilter.includes(job.status);
      const passesInterestFilter =
        minInterest === null ||
        (minInterest === 0
          ? job.interestLevel === undefined
          : (job.interestLevel ?? 0) >= minInterest);

      if (passesStatusFilter && passesInterestFilter) {
        filtered.push(job);
      }
    }

    // Sort client-side based on sortBy
    const sorted = [...filtered];
    if (sortBy === "interestLevel") {
      sorted.sort((a, b) => {
        const aLevel = a.interestLevel ?? 0;
        const bLevel = b.interestLevel ?? 0;
        if (aLevel !== bLevel) return bLevel - aLevel;
        return b.createdAt - a.createdAt;
      });
    }
    // Default: createdAt desc (already sorted from query)

    return {
      jobs: sorted,
      stats: {
        total: allJobs.length,
        active: activeCount,
        interviewing: counts.interviewing,
      },
      statusCounts: counts,
      pendingJobs: pending,
    };
  }, [allJobs, statusFilter, interestFilter, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      {/* Command Search Dialog */}
      <CommandSearchDialog isOpen={commandSearch.isOpen} onClose={commandSearch.close} />

      {/* Subtle background pattern */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-muted/30 via-transparent to-transparent" />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <EditableTitle />
              {stats && stats.total > 0 && (
                <p className="mt-2 text-sm text-muted-foreground">
                  <span className="tabular-nums">{stats.active}</span> active
                  {stats.interviewing > 0 && (
                    <>
                      {" · "}
                      <span className="text-amber-600 dark:text-amber-400">
                        {stats.interviewing} interviewing
                      </span>
                    </>
                  )}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <ResumeButton />
              <Link href="/settings">
                <Button
                  variant="outline"
                  size="icon"
                  title="Settings"
                  className={cn(settingsExist && "border-primary/50")}
                >
                  <IconSettings className="size-4" />
                </Button>
              </Link>
              <DemoModeToggle />
              <ThemeToggle />
              <Link href="/jobs/new">
                <Button className="gap-2">
                  <IconPlus className="size-4" data-icon="inline-start" />
                  Add Job
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Setup Banner - shown when settings not configured */}
        {settingsExist === false && (
          <div className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <IconSettings className="size-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Configure your profile</p>
                  <p className="text-sm text-muted-foreground">
                    Set up your preferences for personalized job evaluations and cover letters.
                  </p>
                </div>
              </div>
              <Link href="/settings">
                <Button size="sm" className="shrink-0">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Activity Heatmap and Upcoming Events - side by side on large screens */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <ActivityHeatmap className="lg:col-span-2" />
          <UpcomingEvents />
        </div>

        {/* Awaiting Reports Section */}
        {pendingJobs.length > 0 && (
          <div className="mb-8 rounded-xl border border-amber-200/60 bg-amber-50/50 dark:border-amber-900/40 dark:bg-amber-950/20 p-4">
            <div className="flex items-center gap-2 mb-3">
              <IconClock className="size-4 text-amber-600 dark:text-amber-400" />
              <h2 className="text-sm font-medium text-amber-800 dark:text-amber-200">
                Awaiting Reports ({pendingJobs.length})
              </h2>
            </div>
            <div className="space-y-2">
              {pendingJobs.map((job) => (
                <Link
                  key={job._id}
                  href={`/jobs/${job._id}`}
                  className="flex items-center justify-between rounded-lg bg-white/60 dark:bg-amber-950/30 px-3 py-2 transition-colors hover:bg-white dark:hover:bg-amber-950/50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-medium text-sm truncate">{job.companyName}</span>
                    <span className="text-muted-foreground text-sm hidden sm:inline">·</span>
                    <span className="text-muted-foreground text-sm truncate hidden sm:inline">{job.roleTitle}</span>
                  </div>
                  <IconChevronRight className="size-4 text-muted-foreground/50 flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FilterBar
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            interestFilter={interestFilter}
            onInterestChange={setInterestFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
            statusCounts={statusCounts}
            onSearchClick={commandSearch.open}
          />

          <div className="flex items-center gap-4">
            {jobs && (
              <span className="text-sm font-mono tabular-nums text-muted-foreground">
                {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
              </span>
            )}
            <ViewToggle value={viewMode} onChange={handleViewChange} />
          </div>
        </div>

        {/* Content */}
        {jobs === undefined ? (
          // Loading state
          <LoadingSkeleton viewMode={viewMode} />
        ) : jobs.length === 0 ? (
          // Empty state
          <EmptyState hasFilter={statusFilter.length > 0 || interestFilter !== "all"} />
        ) : viewMode === "grid" ? (
          // Grid view
          <motion.div
            className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3"
            layout
          >
            <AnimatePresence mode="popLayout">
              {jobs.map((job, index) => (
                <motion.div
                  key={job._id}
                  layout
                  initial={isInitialLoad ? { opacity: 0, y: 20 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    layout: { type: "spring", stiffness: 500, damping: 35 },
                    opacity: { duration: 0.2 },
                    y: { duration: 0.3, delay: isInitialLoad ? index * 0.03 : 0 },
                  }}
                >
                  <JobCard
                    id={job._id}
                    companyName={job.companyName}
                    roleTitle={job.roleTitle}
                    status={job.status}
                    applicationDate={job.applicationDate}
                    createdAt={job.createdAt}
                    redFlagCount={job.parsedReport?.redFlags?.length ?? 0}
                    researchStatus={job.researchStatus}
                    interestLevel={job.interestLevel}
                    interestNote={job.interestNote}
                    salaryMin={job.salaryMin}
                    salaryMax={job.salaryMax}
                    salaryType={job.salaryType}
                    equityOffered={job.equityOffered}
                    resumeMatchScore={job.resumeComparison?.overallMatchScore}
                    listingEvaluationScore={job.listingEvaluation?.overallScore}
                    companyResearchScore={job.parsedReport?.overallScore}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          // List view
          <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
            <Table className="table-fixed">
              <TableHeader>
                <TableRow className="hidden sm:table-row">
                  <TableHead className="w-8 px-4" />
                  <TableHead className="px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Company / Role
                  </TableHead>
                  <TableHead className="hidden w-18 text-xs font-medium uppercase tracking-wider text-muted-foreground md:table-cell">
                    Resume
                  </TableHead>
                  <TableHead className="hidden w-18 text-xs font-medium uppercase tracking-wider text-muted-foreground md:table-cell">
                    Listing
                  </TableHead>
                  <TableHead className="hidden w-20 text-xs font-medium uppercase tracking-wider text-muted-foreground md:table-cell">
                    Company
                  </TableHead>
                  <TableHead className="hidden w-28 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:table-cell">
                    Interest
                  </TableHead>
                  <TableHead className="hidden w-16 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground lg:table-cell">
                    Added
                  </TableHead>
                  <TableHead className="w-8 px-4" />
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence mode="popLayout">
                  {jobs.map((job, index) => (
                    <JobListItem
                      key={job._id}
                      id={job._id}
                      companyName={job.companyName}
                      roleTitle={job.roleTitle}
                      status={job.status}
                      createdAt={job.createdAt}
                      interestLevel={job.interestLevel}
                      resumeMatchScore={job.resumeComparison?.overallMatchScore}
                      listingEvaluationScore={job.listingEvaluation?.overallScore}
                      companyResearchScore={job.parsedReport?.overallScore}
                      rowIndex={index}
                      isInitialLoad={isInitialLoad}
                    />
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}

// Loading skeleton component
function LoadingSkeleton({ viewMode }: { viewMode: ViewMode }) {
  if (viewMode === "list") {
    return (
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
        <Table>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i} className="animate-pulse">
                <TableCell className="w-8 px-4">
                  <div className="size-2 rounded-full bg-muted" />
                </TableCell>
                <TableCell className="min-w-0 whitespace-normal">
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded bg-muted" />
                    <div className="h-3 w-48 rounded bg-muted" />
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <div className="h-4 w-12 rounded bg-muted" />
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <div className="h-4 w-12 rounded bg-muted" />
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <div className="h-4 w-12 rounded bg-muted" />
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <div className="h-4 w-16 rounded bg-muted" />
                </TableCell>
                <TableCell className="hidden lg:table-cell text-right">
                  <div className="ml-auto h-3 w-8 rounded bg-muted" />
                </TableCell>
                <TableCell className="w-8 px-4">
                  <div className="ml-auto h-3 w-3 rounded bg-muted" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="h-[132px] animate-pulse rounded-2xl border border-border/40 bg-muted/50"
          style={{ animationDelay: `${i * 100}ms` }}
        />
      ))}
    </div>
  );
}

// Empty state component
function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-muted/50">
        <IconBriefcase className="size-8 text-muted-foreground/60" />
      </div>

      {hasFilter ? (
        <>
          <h3 className="text-lg font-medium text-foreground">
            No matching jobs
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            No jobs match your current filter. Try selecting a different status
            or view all jobs.
          </p>
        </>
      ) : (
        <>
          <h3 className="text-lg font-medium text-foreground">
            Start tracking your search
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Add your first job to begin tracking applications, interviews, and
            offers.
          </p>
          <Link href="/jobs/new" className="mt-6">
            <Button className="gap-2">
              <IconPlus className="size-4" data-icon="inline-start" />
              Add Your First Job
            </Button>
          </Link>
        </>
      )}
    </div>
  );
}
