"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  IconLoader2,
  IconMicrophone,
  IconPlayerStop,
  IconRefresh,
} from "@tabler/icons-react";
import type { useRecordingSession } from "@/hooks/use-recording-session";
import { AudioWaveform } from "@/components/ui/audio-waveform";

interface RecordingBarProps {
  recording: ReturnType<typeof useRecordingSession>;
}

export function RecordingBar({ recording }: RecordingBarProps) {
  const {
    connectionState,
    activeSession,
    elapsedFormatted,
    isUploading,
    checkConnection,
    startRecording,
    stopRecording,
    cancelTranscription,
  } = recording;

  return (
    <div className="sticky top-[57px] z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center gap-3 px-6 py-2 max-w-7xl mx-auto">
        {activeSession ? (
          <>
            {activeSession.status === "recording" ? (
              <>
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-red-500" />
                </span>
                <AudioWaveform analyserNode={recording.analyserNode} />
                <span className="font-mono tabular-nums text-sm font-medium">
                  {elapsedFormatted}
                </span>
                <div className="ml-auto flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={stopRecording}>
                    <IconPlayerStop data-icon="inline-start" className="size-4" />
                    Stop
                  </Button>
                </div>
              </>
            ) : isUploading ? (
              <>
                <IconLoader2 className="size-4 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Uploading...</span>
              </>
            ) : (
              <>
                <IconLoader2 className="size-4 animate-spin text-blue-600" />
                <Badge className="bg-blue-500/15 text-blue-700 text-[10px]">
                  Transcribing
                </Badge>
                <div className="ml-auto flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={cancelTranscription}>
                    <IconPlayerStop data-icon="inline-start" className="size-4" />
                    Cancel
                  </Button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <Badge
              className={cn(
                "text-[10px]",
                connectionState === "online" && "bg-emerald-500/15 text-emerald-700",
                connectionState === "offline" && "bg-red-500/15 text-red-700"
              )}
            >
              {connectionState === "checking"
                ? "Checking..."
                : connectionState === "online"
                  ? "Scriberr connected"
                  : "Scriberr offline"}
            </Badge>

            <div className="ml-auto flex items-center gap-2">
              {connectionState === "offline" && (
                <Button size="sm" variant="ghost" onClick={checkConnection}>
                  <IconRefresh data-icon="inline-start" className="size-4" />
                  Retry
                </Button>
              )}
              <Button
                size="sm"
                onClick={startRecording}
                disabled={connectionState !== "online"}
              >
                <IconMicrophone data-icon="inline-start" className="size-4" />
                Start recording
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
