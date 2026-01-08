"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { JobCard } from "@/components/job-card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { useState } from "react";
import { JobStatus } from "@/components/status-badge";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All Statuses" },
  { value: "researching", label: "Researching" },
  { value: "applied", label: "Applied" },
  { value: "interviewing", label: "Interviewing" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

export default function Dashboard() {
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const jobs = useQuery(
    api.jobs.list,
    statusFilter === "all"
      ? {}
      : { status: statusFilter as JobStatus }
  );

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Job Search Tracker</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage your job applications
          </p>
        </div>
        <Link href="/jobs/new">
          <Button>Add New Job</Button>
        </Link>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {jobs && (
          <span className="text-sm text-muted-foreground">
            {jobs.length} job{jobs.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {jobs === undefined ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-[140px] rounded-lg bg-muted animate-pulse"
            />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-muted-foreground">
            No jobs yet
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Add your first job to get started
          </p>
          <Link href="/jobs/new">
            <Button className="mt-4">Add New Job</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => (
            <JobCard
              key={job._id}
              id={job._id}
              companyName={job.companyName}
              roleTitle={job.roleTitle}
              status={job.status}
              applicationDate={job.applicationDate}
              createdAt={job.createdAt}
              redFlagCount={job.parsedReport?.redFlags?.length ?? 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
