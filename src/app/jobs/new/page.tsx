"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useAction } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ReportUploader } from "@/components/report-uploader";
import { ModelSelector } from "@/components/model-selector";
import { toast } from "sonner";
import Link from "next/link";
import { type GeminiModelId, DEFAULT_MODEL } from "@/lib/gemini-models";

export default function NewJobPage() {
  const router = useRouter();
  const createJob = useMutation(api.jobs.create);
  const parseReport = useAction(api.parseReport.parseWithGemini);

  const [companyName, setCompanyName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [rawReport, setRawReport] = useState("");
  const [selectedModel, setSelectedModel] = useState<GeminiModelId>(DEFAULT_MODEL);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!companyName.trim() || !roleTitle.trim() || !rawReport.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);

    try {
      // Create the job first
      const jobId = await createJob({
        companyName: companyName.trim(),
        roleTitle: roleTitle.trim(),
        rawReport: rawReport.trim(),
      });

      toast.success("Job created! Parsing report with AI...");

      // Parse the report with Gemini
      try {
        await parseReport({
          jobId,
          rawReport: rawReport.trim(),
          modelId: selectedModel,
        });
        toast.success("Report parsed successfully!");
      } catch (parseError) {
        console.error("Parse error:", parseError);
        toast.error("Failed to parse report. You can retry from the job page.");
      }

      // Navigate to the job detail page
      router.push(`/jobs/${jobId}`);
    } catch (error) {
      console.error("Create error:", error);
      toast.error("Failed to create job");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container max-w-3xl mx-auto py-8 px-4">
      <div className="mb-6">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Back to Dashboard
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Job</CardTitle>
          <CardDescription>
            Paste your Google Deep Research report and we&apos;ll extract the key
            information automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  placeholder="e.g., Acme Corp"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roleTitle">Role Title</Label>
                <Input
                  id="roleTitle"
                  placeholder="e.g., Senior Software Engineer"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="report">Research Report</Label>
              <ReportUploader
                value={rawReport}
                onChange={setRawReport}
              />
            </div>

            <div className="flex items-end justify-between gap-4">
              <ModelSelector
                value={selectedModel}
                onChange={setSelectedModel}
                disabled={isSubmitting}
              />
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/")}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Creating & Parsing..." : "Create Job"}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
