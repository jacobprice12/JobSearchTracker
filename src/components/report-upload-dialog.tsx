"use client";

import { useState, useCallback } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ReportUploader } from "@/components/report-uploader";
import { toast } from "sonner";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import { useAppAction } from "@/hooks/use-app-action";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useDemoMode } from "@/hooks/use-demo-mode";

interface ReportUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobId: Id<"jobs">;
  companyName: string;
  roleTitle: string;
}

export function ReportUploadDialog({
  open,
  onOpenChange,
  jobId,
  companyName,
  roleTitle,
}: ReportUploadDialogProps) {
  const [rawReport, setRawReport] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const uploadReport = useAppMutation(api.jobs.uploadReport);
  const parseReport = useAppAction(api.parseReport.parseWithGemini);
  const { enabled: demoMode } = useDemoMode();

  const handleContentLoaded = useCallback((content: string) => {
    // Automatically set the content when loaded
    setRawReport(content);
  }, []);

  const handleUpload = async () => {
    if (!rawReport.trim()) {
      toast.error("Please add a report");
      return;
    }
    if (demoMode) {
      toast.info("Demo mode: uploads are disabled.");
      return;
    }

    setIsUploading(true);

    try {
      // Upload the report
      await uploadReport({
        id: jobId,
        rawReport: rawReport.trim(),
      });

      // Auto-parse the report (uses default model)
      try {
        await parseReport({
          jobId,
          rawReport: rawReport.trim(),
        });
        toast.success("Report uploaded and analyzed");
      } catch (parseError) {
        console.error("Parse error:", parseError);
        toast.warning("Report uploaded but analysis failed. You can retry from the job page.");
      }

      // Reset and close
      setRawReport("");
      onOpenChange(false);
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to upload report");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload Research Report</DialogTitle>
          <DialogDescription>
            Upload the Gemini Deep Research report for{" "}
            <strong>{companyName}</strong> ({roleTitle})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <ReportUploader
            value={rawReport}
            onChange={setRawReport}
            onContentLoaded={handleContentLoaded}
          />

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!rawReport.trim() || isUploading}
            >
              {isUploading ? (
                <>
                  <ThinkingIndicator size="sm" className="mr-2" />
                  <span className="shimmer-text">Analyzing...</span>
                </>
              ) : (
                "Upload & Analyze"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
