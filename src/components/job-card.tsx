"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge, JobStatus } from "@/components/status-badge";
import { Id } from "../../convex/_generated/dataModel";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface JobCardProps {
  id: Id<"jobs">;
  companyName: string;
  roleTitle: string;
  status: JobStatus;
  applicationDate?: number;
  createdAt: number;
  hasRedFlags?: boolean;
  redFlagCount?: number;
}

export function JobCard({
  id,
  companyName,
  roleTitle,
  status,
  applicationDate,
  createdAt,
  redFlagCount = 0,
}: JobCardProps) {
  const timeAgo = formatDistanceToNow(new Date(createdAt), { addSuffix: true });
  const appliedAgo = applicationDate
    ? formatDistanceToNow(new Date(applicationDate), { addSuffix: true })
    : null;

  return (
    <Link href={`/jobs/${id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <CardTitle className="text-lg truncate">{companyName}</CardTitle>
              <p className="text-sm text-muted-foreground truncate">
                {roleTitle}
              </p>
            </div>
            <StatusBadge status={status} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>Added {timeAgo}</span>
              {redFlagCount > 0 && (
                <span className="text-red-600 font-medium">
                  {redFlagCount} red flag{redFlagCount !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            {appliedAgo && (
              <span className="text-blue-600">Applied {appliedAgo}</span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
