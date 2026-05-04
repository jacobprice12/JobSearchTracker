"use client";

import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { ResumeUploadDialog } from "./resume-upload-dialog";
import { IconFileText } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useAppQuery } from "@/hooks/use-app-query";

export function ResumeButton() {
  const [isOpen, setIsOpen] = useState(false);
  const resumeExists = useAppQuery(api.resume.exists, {});

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        onClick={() => setIsOpen(true)}
        title={resumeExists ? "View Resume" : "Upload Resume"}
        className={cn(resumeExists && "border-primary/50")}
      >
        <IconFileText className="size-4" />
      </Button>

      <ResumeUploadDialog open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
