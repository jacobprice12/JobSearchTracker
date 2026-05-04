"use client";

import { api } from "../../convex/_generated/api";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useSyncExternalStore } from "react";
import {
  IconCalendarEvent,
  IconChevronRight,
  IconCalendarPlus,
} from "@tabler/icons-react";
import { useAppQuery } from "@/hooks/use-app-query";

function formatCountdown(scheduledAt: number, now: number): string {
  const diff = scheduledAt - now;
  if (diff <= 0) return "Now";

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}


interface UpcomingEventsProps {
  className?: string;
}

// Time store that updates every 30 seconds
const timeListeners = new Set<() => void>();
let currentTime = Date.now();
let timeInterval: ReturnType<typeof setInterval> | null = null;

function subscribeToTime(callback: () => void) {
  timeListeners.add(callback);

  // Start interval if this is the first subscriber
  if (timeListeners.size === 1) {
    timeInterval = setInterval(() => {
      currentTime = Date.now();
      timeListeners.forEach((listener) => listener());
    }, 30000);
  }

  return () => {
    timeListeners.delete(callback);
    // Stop interval if no more subscribers
    if (timeListeners.size === 0 && timeInterval) {
      clearInterval(timeInterval);
      timeInterval = null;
    }
  };
}

function getTimeSnapshot() {
  return currentTime;
}

function getTimeServerSnapshot() {
  return Date.now();
}

export function UpcomingEvents({ className }: UpcomingEventsProps) {
  const data = useAppQuery(api.interviews.listUpcoming, {});

  const now = useSyncExternalStore(
    subscribeToTime,
    getTimeSnapshot,
    getTimeServerSnapshot
  );

  // Loading state
  if (!data) {
    return (
      <div
        className={cn(
          "rounded-xl border border-border/60 bg-card p-4",
          className
        )}
      >
        <div className="h-[120px] animate-pulse rounded-lg bg-muted/50" />
      </div>
    );
  }

  const eventCount = data.length;

  return (
    <div
      className={cn(
        "rounded-xl border border-border/60 bg-card p-4 flex flex-col",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <IconCalendarEvent className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-medium text-foreground">
            Upcoming Events
          </h2>
        </div>
        {eventCount > 0 && (
          <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            {eventCount}
          </span>
        )}
      </div>

      {/* Content */}
      {eventCount === 0 ? (
        // Empty state
        <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
          <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-muted/50">
            <IconCalendarPlus className="size-5 text-muted-foreground/60" />
          </div>
          <p className="text-sm text-muted-foreground">
            No interviews scheduled
          </p>
        </div>
      ) : (
        // Event list
        <div className="flex-1 space-y-1 -mx-2">
          {data.map((item) => {
            const countdown = formatCountdown(item.interview.scheduledAt, now);

            return (
              <Link
                key={item.interview._id}
                href={`/jobs/${item.job._id}`}
                className="group flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/50"
              >
                {/* Interview info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-sm truncate">
                      {item.job.companyName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="truncate">{item.interview.type}</span>
                    <span>·</span>
                    <span className="flex-shrink-0">
                      {format(new Date(item.interview.scheduledAt), "MMM d")}
                    </span>
                  </div>
                </div>

                {/* Countdown and arrow */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {countdown}
                  </span>
                  <IconChevronRight className="size-4 text-muted-foreground/50 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
