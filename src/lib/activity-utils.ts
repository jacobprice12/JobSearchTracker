import {
  startOfDay,
  startOfWeek,
  addDays,
  subWeeks,
  isSameDay,
  format,
} from "date-fns";

export type ActivityType =
  | "jobAdded"
  | "applicationSubmitted"
  | "researchCompleted"
  | "listingEvaluated"
  | "resumeCompared"
  | "coverLetterGenerated"
  | "interviewScheduled"
  | "interviewCompleted";

export interface DayActivity {
  date: Date;
  activities: {
    type: ActivityType;
    count: number;
  }[];
  total: number;
}

export interface ActivityData {
  jobs: {
    createdAt: number;
    applicationDate?: number;
    researchCompletedAt?: number;
    evaluatedAt?: number;
    comparedAt?: number;
    coverLetterAt?: number;
  }[];
  interviews: {
    createdAt: number;
    completedAt?: number;
  }[];
}

export const activityConfig: Record<
  ActivityType,
  { label: string; color: string; icon: string }
> = {
  jobAdded: {
    label: "Job Added",
    color: "bg-purple-500",
    icon: "IconBriefcase",
  },
  applicationSubmitted: {
    label: "Application Submitted",
    color: "bg-blue-500",
    icon: "IconSend",
  },
  researchCompleted: {
    label: "Research Completed",
    color: "bg-slate-500",
    icon: "IconSearch",
  },
  listingEvaluated: {
    label: "Listing Evaluated",
    color: "bg-indigo-500",
    icon: "IconChecklist",
  },
  resumeCompared: {
    label: "Resume Compared",
    color: "bg-violet-500",
    icon: "IconFileDescription",
  },
  coverLetterGenerated: {
    label: "Cover Letter Generated",
    color: "bg-teal-500",
    icon: "IconMail",
  },
  interviewScheduled: {
    label: "Interview Scheduled",
    color: "bg-amber-500",
    icon: "IconCalendarEvent",
  },
  interviewCompleted: {
    label: "Interview Completed",
    color: "bg-emerald-500",
    icon: "IconCheck",
  },
};

/**
 * Groups all timestamps into daily buckets
 */
export function aggregateByDay(
  data: ActivityData,
  weeksCount: number = 52
): Map<string, DayActivity> {
  const dayMap = new Map<string, DayActivity>();
  const today = startOfDay(new Date());
  const startDate = subWeeks(startOfWeek(today, { weekStartsOn: 0 }), weeksCount - 1);

  // Initialize all days
  for (let i = 0; i < weeksCount * 7; i++) {
    const date = addDays(startDate, i);
    if (date > today) break;
    const key = format(date, "yyyy-MM-dd");
    dayMap.set(key, {
      date,
      activities: [],
      total: 0,
    });
  }

  // Helper to add activity
  const addActivity = (timestamp: number | undefined, type: ActivityType) => {
    if (!timestamp) return;
    const date = startOfDay(new Date(timestamp));
    const key = format(date, "yyyy-MM-dd");
    const day = dayMap.get(key);
    if (!day) return;

    const existing = day.activities.find((a) => a.type === type);
    if (existing) {
      existing.count++;
    } else {
      day.activities.push({ type, count: 1 });
    }
    day.total++;
  };

  // Process jobs
  for (const job of data.jobs) {
    addActivity(job.createdAt, "jobAdded");
    addActivity(job.applicationDate, "applicationSubmitted");
    addActivity(job.researchCompletedAt, "researchCompleted");
    addActivity(job.evaluatedAt, "listingEvaluated");
    addActivity(job.comparedAt, "resumeCompared");
    addActivity(job.coverLetterAt, "coverLetterGenerated");
  }

  // Process interviews
  for (const interview of data.interviews) {
    addActivity(interview.createdAt, "interviewScheduled");
    addActivity(interview.completedAt, "interviewCompleted");
  }

  return dayMap;
}

/**
 * Counts consecutive days with activity ending today
 */
export function calculateStreak(dayMap: Map<string, DayActivity>): number {
  const today = startOfDay(new Date());
  let streak = 0;
  let currentDate = today;

  while (true) {
    const key = format(currentDate, "yyyy-MM-dd");
    const day = dayMap.get(key);

    if (!day || day.total === 0) {
      // If today has no activity, check yesterday
      if (isSameDay(currentDate, today)) {
        currentDate = addDays(currentDate, -1);
        continue;
      }
      break;
    }

    streak++;
    currentDate = addDays(currentDate, -1);
  }

  return streak;
}

/**
 * Sums current week's activities
 */
export function getWeeklyTotal(dayMap: Map<string, DayActivity>): number {
  const today = startOfDay(new Date());
  const weekStart = startOfWeek(today, { weekStartsOn: 0 });
  let total = 0;

  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i);
    if (date > today) break;
    const key = format(date, "yyyy-MM-dd");
    const day = dayMap.get(key);
    if (day) {
      total += day.total;
    }
  }

  return total;
}

export interface WeekData {
  weekIndex: number;
  days: DayActivity[];
}

/**
 * Creates 52-week grid structure
 */
export function generateWeeksArray(
  dayMap: Map<string, DayActivity>,
  weeksCount: number = 52
): WeekData[] {
  const today = startOfDay(new Date());
  const currentWeekStart = startOfWeek(today, { weekStartsOn: 0 });
  const startDate = subWeeks(currentWeekStart, weeksCount - 1);

  const weeks: WeekData[] = [];

  for (let weekIndex = 0; weekIndex < weeksCount; weekIndex++) {
    const weekStart = addDays(startDate, weekIndex * 7);
    const days: DayActivity[] = [];

    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const date = addDays(weekStart, dayIndex);
      const key = format(date, "yyyy-MM-dd");
      const day = dayMap.get(key);

      if (day && date <= today) {
        days.push(day);
      }
    }

    if (days.length > 0) {
      weeks.push({ weekIndex, days });
    }
  }

  return weeks;
}

/**
 * Get intensity level (0-4) based on activity count
 */
export function getIntensityLevel(count: number): number {
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 4) return 2;
  if (count <= 7) return 3;
  return 4;
}

/**
 * Find earliest activity timestamp from the data
 */
export function getEarliestActivity(data: ActivityData): number | null {
  let earliest: number | null = null;

  for (const job of data.jobs) {
    const timestamps = [
      job.createdAt,
      job.applicationDate,
      job.researchCompletedAt,
      job.evaluatedAt,
      job.comparedAt,
      job.coverLetterAt,
    ].filter(Boolean) as number[];

    for (const ts of timestamps) {
      if (earliest === null || ts < earliest) earliest = ts;
    }
  }

  for (const interview of data.interviews) {
    const timestamps = [interview.createdAt, interview.completedAt].filter(
      Boolean
    ) as number[];
    for (const ts of timestamps) {
      if (earliest === null || ts < earliest) earliest = ts;
    }
  }

  return earliest;
}

/**
 * Calculate weeks needed to show from earliest activity to now
 */
export function calculateWeeksNeeded(
  earliestTimestamp: number | null,
  minWeeks: number = 4,
  maxWeeks: number = 52
): number {
  if (!earliestTimestamp) return minWeeks;

  const today = startOfDay(new Date());
  const earliest = startOfWeek(new Date(earliestTimestamp), { weekStartsOn: 0 });
  const currentWeekStart = startOfWeek(today, { weekStartsOn: 0 });

  // Calculate weeks between earliest activity and now, +1 for padding
  const weeksDiff =
    Math.ceil(
      (currentWeekStart.getTime() - earliest.getTime()) / (7 * 24 * 60 * 60 * 1000)
    ) + 2; // +1 for current week, +1 for padding

  return Math.max(minWeeks, Math.min(weeksDiff, maxWeeks));
}

/**
 * Calculate cell size (in pixels) based on weeks count
 * Fewer weeks = larger cells to fill more space
 */
export function getCellSize(weeksCount: number): number {
  if (weeksCount <= 6) return 20;   // size-5 equivalent
  if (weeksCount <= 12) return 16;  // size-4 equivalent
  if (weeksCount <= 20) return 14;  // size-3.5 equivalent
  return 12;                         // size-3 equivalent (default)
}

/**
 * Calculate gap size to match cell proportions
 */
export function getCellGap(cellSize: number): number {
  if (cellSize >= 16) return 4;
  return 3;
}
