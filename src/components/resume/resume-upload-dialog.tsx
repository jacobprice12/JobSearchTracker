"use client";

import { useState, useCallback, useRef } from "react";
import { api } from "../../../convex/_generated/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  IconUpload,
  IconFileTypePdf,
  IconTrash,
  IconDownload,
  IconRefresh,
  IconMaximize,
  IconMinimize,
} from "@tabler/icons-react";
import { useAppQuery } from "@/hooks/use-app-query";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useAppAction } from "@/hooks/use-app-action";
import { useDemoMode } from "@/hooks/use-demo-mode";

interface ResumeUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ResumeUploadDialog({
  open,
  onOpenChange,
}: ResumeUploadDialogProps) {
  const resume = useAppQuery(api.resume.get, {});
  const generateUploadUrl = useAppMutation(api.resume.generateUploadUrl);
  const saveResume = useAppMutation(api.resume.save);
  const removeResume = useAppMutation(api.resume.remove);
  const extractText = useAppAction(api.extractResume.extractTextFromPdf);
  const { enabled: demoMode } = useDemoMode();

  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("text");
  const [isExpanded, setIsExpanded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(
    async (file: File) => {
      if (demoMode) {
        toast.info("Demo mode: uploads are disabled.");
        return;
      }
      if (!file.type.includes("pdf")) {
        toast.error("Please upload a PDF file");
        return;
      }

      // 10MB limit
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size must be less than 10MB");
        return;
      }

      setIsUploading(true);
      try {
        // Generate upload URL
        const uploadUrl = await generateUploadUrl();

        // Upload the file
        const response = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });

        if (!response.ok) {
          throw new Error("Failed to upload file");
        }

        const { storageId } = await response.json();

        // Extract text from PDF
        toast.info("Extracting text from PDF...");
        const extractedText = await extractText({ storageId });

        // Save to database
        await saveResume({
          storageId,
          fileName: file.name,
          fileSize: file.size,
          extractedText,
        });

        toast.success("Resume uploaded successfully");
      } catch (error) {
        console.error("Upload error:", error);
        toast.error("Failed to upload resume");
      } finally {
        setIsUploading(false);
      }
    },
    [generateUploadUrl, extractText, saveResume, demoMode]
  );

  const handleDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        await handleUpload(file);
      }
    },
    [handleUpload]
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        await handleUpload(file);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [handleUpload]
  );

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete your resume?")) {
      try {
        if (demoMode) {
          toast.info("Demo mode: changes are disabled.");
          return;
        }
        await removeResume();
        toast.success("Resume deleted");
      } catch {
        toast.error("Failed to delete resume");
      }
    }
  };

  const handleDownload = () => {
    if (resume?.pdfUrl) {
      window.open(resume.pdfUrl, "_blank");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex flex-col transition-all duration-200",
          isExpanded
            ? "sm:max-w-6xl max-h-[95vh] h-[95vh]"
            : "sm:max-w-2xl max-h-[85vh]"
        )}
      >
        <DialogHeader>
          <DialogTitle>My Resume</DialogTitle>
          <DialogDescription>
            {resume
              ? "View your resume or upload a new one"
              : "Upload your resume to compare against job listings"}
          </DialogDescription>
        </DialogHeader>

        {resume ? (
          // Resume exists - show viewer
          <div className="flex-1 min-h-0 flex flex-col">
            {/* Resume info */}
            <div className="flex items-center justify-between py-3 px-4 bg-muted/50 rounded-lg mb-4">
              <div className="flex items-center gap-3">
                <IconFileTypePdf className="size-8 text-red-500" />
                <div>
                  <p className="font-medium text-sm">{resume.fileName}</p>
                  <p className="text-xs text-muted-foreground">
                    Uploaded {format(new Date(resume.uploadedAt), "MMM d, yyyy")}
                    {" · "}
                    {(resume.fileSize / 1024).toFixed(0)} KB
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  title="Download PDF"
                >
                  <IconDownload className="size-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  title="Replace resume"
                >
                  <IconRefresh className="size-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDelete}
                  className="text-red-600 hover:text-red-700"
                  title="Delete resume"
                >
                  <IconTrash className="size-4" />
                </Button>
              </div>
            </div>

            {/* Tabs for viewing */}
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="flex-1 min-h-0 flex flex-col"
            >
              <div className="flex items-center justify-between">
                <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                  <TabsTrigger value="text">Text</TabsTrigger>
                  <TabsTrigger value="pdf">PDF</TabsTrigger>
                </TabsList>
                {activeTab === "pdf" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsExpanded(!isExpanded)}
                    title={isExpanded ? "Collapse" : "Expand"}
                    className="h-8 w-8"
                  >
                    {isExpanded ? (
                      <IconMinimize className="size-4" />
                    ) : (
                      <IconMaximize className="size-4" />
                    )}
                  </Button>
                )}
              </div>

              <TabsContent
                value="text"
                className="flex-1 min-h-0 overflow-hidden mt-4"
              >
                <div className="h-full max-h-[400px] overflow-y-auto rounded-lg border bg-muted/30 p-4">
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                    {resume.extractedText}
                  </pre>
                </div>
              </TabsContent>

              <TabsContent
                value="pdf"
                className="flex-1 min-h-0 overflow-hidden mt-4 flex flex-col"
              >
                {resume.pdfUrl && (
                  <iframe
                    src={`${resume.pdfUrl}#navpanes=0`}
                    className={cn(
                      "w-full rounded-lg border",
                      isExpanded ? "flex-1 min-h-0" : "h-[400px]"
                    )}
                    title="Resume PDF"
                  />
                )}
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          // No resume - show upload zone
          <div
            className={cn(
              "flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-12 transition-colors",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            )}
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
          >
            <IconUpload
              className={cn(
                "size-12 mb-4",
                isDragging ? "text-primary" : "text-muted-foreground"
              )}
            />
            <p className="text-sm font-medium mb-1">
              {isDragging ? "Drop your resume here" : "Drag and drop your resume"}
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              PDF files only, up to 10MB
            </p>
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? "Uploading..." : "Select File"}
            </Button>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileSelect}
          className="hidden"
        />

        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
