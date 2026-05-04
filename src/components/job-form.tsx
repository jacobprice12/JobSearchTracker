"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconCurrencyDollar, IconChevronDown, IconFileDescription } from "@tabler/icons-react";
import { Textarea } from "@/components/ui/textarea";

export interface JobFormData {
  companyName: string;
  roleTitle: string;
  listingUrl?: string;
  companyWebsite?: string;
  salaryMin?: number;
  salaryMax?: number;
  listingText?: string;
}

interface JobFormProps {
  mode: "create" | "edit";
  initialData?: JobFormData;
  onSubmit: (data: JobFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel?: string;
  submittingLabel?: string;
}

/**
 * JobForm component for creating/editing jobs.
 *
 * IMPORTANT: If initialData may change after mount, pass a `key` prop to force remount:
 * <JobForm key={job._id} initialData={...} ... />
 */
export function JobForm({
  mode,
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
  submitLabel,
  submittingLabel,
}: JobFormProps) {
  // State is initialized from props - use key prop to reset if initialData changes
  const [companyName, setCompanyName] = useState(initialData?.companyName ?? "");
  const [roleTitle, setRoleTitle] = useState(initialData?.roleTitle ?? "");
  const [listingUrl, setListingUrl] = useState(initialData?.listingUrl ?? "");
  const [companyWebsite, setCompanyWebsite] = useState(initialData?.companyWebsite ?? "");
  const [salaryMin, setSalaryMin] = useState<string>(initialData?.salaryMin?.toString() ?? "");
  const [salaryMax, setSalaryMax] = useState<string>(initialData?.salaryMax?.toString() ?? "");
  const [listingText, setListingText] = useState(initialData?.listingText ?? "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      companyName: companyName.trim(),
      roleTitle: roleTitle.trim(),
      listingUrl: listingUrl.trim() || undefined,
      companyWebsite: companyWebsite.trim() || undefined,
      salaryMin: salaryMin ? Number(salaryMin) : undefined,
      salaryMax: salaryMax ? Number(salaryMax) : undefined,
      listingText: listingText.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <Label htmlFor="companyName">Company Name *</Label>
          <Input
            id="companyName"
            placeholder="e.g., Acme Corp"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            disabled={isSubmitting}
            autoFocus
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="roleTitle">Role Title *</Label>
          <Input
            id="roleTitle"
            placeholder="e.g., Senior Software Engineer"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <Label htmlFor="listingUrl">Job Listing URL (optional)</Label>
          <Input
            id="listingUrl"
            type="text"
            placeholder="https://careers.company.com/job/..."
            value={listingUrl}
            onChange={(e) => setListingUrl(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="companyWebsite">Company Website (optional)</Label>
          <Input
            id="companyWebsite"
            type="text"
            placeholder="https://company.com"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </div>

      {/* Compensation Section */}
      <details className="group" open={!!(salaryMin || salaryMax)}>
        <summary className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors list-none">
          <IconCurrencyDollar className="size-4" />
          <span>Compensation (optional)</span>
          {(salaryMin || salaryMax) && (
            <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded">
              extracted
            </span>
          )}
          <IconChevronDown className="size-4 ml-auto group-open:rotate-180 transition-transform" />
        </summary>

        <div className="mt-4 pl-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Min Salary</Label>
              <Input
                type="number"
                placeholder="160000"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Max Salary</Label>
              <Input
                type="number"
                placeholder="180000"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>
      </details>

      {/* Job Description Section */}
      <details className="group" open={!!listingText}>
        <summary className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors list-none">
          <IconFileDescription className="size-4" />
          <span>Job Description (optional)</span>
          {listingText && (
            <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded">
              extracted
            </span>
          )}
          <IconChevronDown className="size-4 ml-auto group-open:rotate-180 transition-transform" />
        </summary>

        <div className="mt-4 pl-6">
          <Textarea
            placeholder="Paste or review the job description here..."
            value={listingText}
            onChange={(e) => setListingText(e.target.value)}
            disabled={isSubmitting}
            rows={8}
            className="resize-y"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Used for listing evaluation and resume comparison.
          </p>
        </div>
      </details>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? (submittingLabel ?? (mode === "create" ? "Creating..." : "Saving..."))
            : (submitLabel ?? (mode === "create" ? "Create Job" : "Save Changes"))}
        </Button>
      </div>
    </form>
  );
}
