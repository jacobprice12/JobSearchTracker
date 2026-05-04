"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { JobForm, JobFormData } from "@/components/job-form";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Link from "next/link";
import { useAppQuery } from "@/hooks/use-app-query";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useDemoMode } from "@/hooks/use-demo-mode";

export default function EditJobPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as Id<"jobs">;

  const job = useAppQuery(api.jobs.get, { id: jobId });
  const updateBasicInfo = useAppMutation(api.jobs.updateBasicInfo);
  const { enabled: demoMode } = useDemoMode();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!demoMode && typeof jobId === "string" && jobId.startsWith("demo-")) {
      router.replace("/");
    }
  }, [demoMode, jobId, router]);

  const handleSubmit = async (data: JobFormData) => {
    if (!data.companyName || !data.roleTitle) {
      toast.error("Please fill in company name and role title");
      return;
    }
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateBasicInfo({
        id: jobId,
        companyName: data.companyName,
        roleTitle: data.roleTitle,
        listingUrl: data.listingUrl,
        companyWebsite: data.companyWebsite,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
      });

      toast.success("Job updated successfully");
      router.push(`/jobs/${jobId}`);
    } catch (error) {
      console.error("Update error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update job"
      );
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push(`/jobs/${jobId}`);
  };

  if (job === undefined) {
    return (
      <div className="container max-w-xl mx-auto py-8 px-4">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-muted rounded w-1/4" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (job === null) {
    return (
      <div className="container max-w-xl mx-auto py-8 px-4 text-center">
        <h1 className="text-2xl font-bold">Job not found</h1>
        <p className="text-muted-foreground mt-2">
          This job may have been deleted.
        </p>
        <Link href="/">
          <Button className="mt-4">Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container max-w-xl mx-auto py-8 px-4">
      <div className="mb-6">
        <Link
          href={`/jobs/${jobId}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Back to Job
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit Job</CardTitle>
          <CardDescription>
            Update the basic information for this job opportunity.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <JobForm
            mode="edit"
            initialData={{
              companyName: job.companyName,
              roleTitle: job.roleTitle,
              listingUrl: job.listingUrl,
              companyWebsite: job.companyWebsite,
              salaryMin: job.salaryMin,
              salaryMax: job.salaryMax,
              listingText: job.listingText,
            }}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </CardContent>
      </Card>
    </div>
  );
}
