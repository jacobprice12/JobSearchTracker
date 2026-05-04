"use client";

import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { downloadCoverLetterHTML } from "@/lib/cover-letter-template";
import { IconDownload } from "@tabler/icons-react";
import { useAppQuery } from "@/hooks/use-app-query";

interface CoverLetterExportProps {
  coverLetter: {
    opening: string;
    bodyStrengths: string;
    bodyValue: string;
    closing: string;
  };
  companyName: string;
  roleTitle: string;
}

export function CoverLetterExport({
  coverLetter,
  companyName,
  roleTitle,
}: CoverLetterExportProps) {
  const settings = useAppQuery(api.settings.get, {});

  const userSettings = settings
    ? {
        fullName: settings.fullName,
        email: settings.email,
        phone: settings.phone,
        linkedIn: settings.linkedIn,
        github: settings.github,
      }
    : undefined;

  const handleExport = () => {
    downloadCoverLetterHTML({
      ...coverLetter,
      companyName,
      roleTitle,
      userSettings,
    });
  };

  return (
    <Button variant="outline" size="sm" onClick={handleExport}>
      <IconDownload className="size-4 mr-2" />
      Export HTML
    </Button>
  );
}
