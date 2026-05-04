"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDemoMode } from "@/hooks/use-demo-mode";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useAppQuery } from "@/hooks/use-app-query";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { format } from "date-fns";
import { toast } from "sonner";

type RecordingItem = {
  id: string;
  title: string | null;
  status: string | null;
  createdAt: number | null;
  transcript?: string | null;
};

function generateTitleCode(): string {
  const code = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `JH-${code}`;
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

interface UseRecordingSessionArgs {
  jobId: Id<"jobs">;
  interviewId: Id<"interviews">;
  interviewType: string;
  scheduledAt: number;
  /** Whether the hook should be active (checking connections, polling, etc.) */
  active: boolean;
}

export function useRecordingSession({
  jobId,
  interviewId,
  interviewType,
  scheduledAt,
  active,
}: UseRecordingSessionArgs) {
  const { enabled: demoMode } = useDemoMode();
  const transcripts = useAppQuery(
    api.transcripts.listByInterview,
    active ? { interviewId } : "skip"
  );
  const createSession = useAppMutation(api.transcripts.createSession);
  const setStatus = useAppMutation(api.transcripts.setStatus);
  const updateFromScriberr = useAppMutation(api.transcripts.updateFromScriberr);

  const [connectionState, setConnectionState] = useState<"checking" | "online" | "offline">(
    "checking"
  );
  const [recordings, setRecordings] = useState<RecordingItem[]>([]);
  const [isLoadingRecordings, setIsLoadingRecordings] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [now, setNow] = useState(Date.now());

  // Browser recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  // Audio analysis refs (for waveform visualization)
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // Scriberr job tracking for polling
  const [scriberrJobId, setScriberrJobId] = useState<string | null>(null);
  const isPollingRef = useRef(false);

  const scriberrUiUrl =
    process.env.NEXT_PUBLIC_SCRIBERR_UI_URL ?? "http://localhost:8080";

  useEffect(() => {
    if (demoMode) {
      setConnectionState("offline");
    }
  }, [demoMode]);

  useEffect(() => {
    if (!active || demoMode) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active, demoMode]);

  const sortedTranscripts = useMemo(() => {
    return transcripts ? [...transcripts].sort((a, b) => b.createdAt - a.createdAt) : [];
  }, [transcripts]);

  const activeSession = sortedTranscripts.find(
    (item) => item.status === "recording" || item.status === "transcribing"
  );

  const elapsed = activeSession ? now - activeSession.createdAt : 0;
  const elapsedFormatted = activeSession ? formatElapsed(elapsed) : "0:00";

  const checkConnection = useCallback(async () => {
    if (demoMode) {
      setConnectionState("offline");
      return;
    }
    setConnectionState("checking");
    try {
      const response = await fetch("/api/scriberr/health");
      const payload = await response.json();
      if (response.ok && payload.ok) {
        setConnectionState("online");
      } else {
        setConnectionState("offline");
      }
    } catch {
      setConnectionState("offline");
    }
  }, [demoMode]);

  // Check on mount, and retry every 10s while offline
  useEffect(() => {
    if (!active || demoMode) return;
    checkConnection();

    const interval = setInterval(() => {
      setConnectionState((prev) => {
        if (prev === "offline") checkConnection();
        return prev;
      });
    }, 10_000);

    return () => clearInterval(interval);
  }, [active, demoMode, checkConnection]);

  const resolveTitleCode = useCallback(
    (explicit?: string) => {
      if (explicit) return explicit;
      if (activeSession?.titleCode) return activeSession.titleCode;
      if (sortedTranscripts[0]?.titleCode) return sortedTranscripts[0].titleCode;
      return "";
    },
    [activeSession, sortedTranscripts]
  );

  const loadRecordings = useCallback(
    async (options?: { titleCode?: string }) => {
    if (demoMode) return;
    setIsLoadingRecordings(true);
    try {
      const titleCode = resolveTitleCode(options?.titleCode);
      const url = titleCode
        ? `/api/scriberr/recordings?titleCode=${encodeURIComponent(titleCode)}`
        : "/api/scriberr/recordings";
      const response = await fetch(url);
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || "Failed to fetch recordings");
      }
      setRecordings(payload.recordings ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to fetch recordings");
    } finally {
      setIsLoadingRecordings(false);
    }
    },
    [demoMode, resolveTitleCode]
  );

  // --- Browser recording: start ---
  const startRecording = useCallback(async () => {
    if (demoMode) {
      toast.info("Demo mode: recording is disabled.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: true,
          channelCount: 1,
        },
      });

      streamRef.current = stream;
      audioChunksRef.current = [];

      // Set up audio analysis for waveform visualization
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(1000); // collect chunks every second

      const titleCode = generateTitleCode();
      const title = `${interviewType} - ${format(
        new Date(scheduledAt),
        "MMM d yyyy"
      )} - ${titleCode}`;

      await createSession({
        jobId,
        interviewId,
        title,
        titleCode,
        speakerCount: 2,
        diarizationUsed: true,
      });

      toast.success("Recording started");
    } catch (error) {
      // Clean up stream if getUserMedia succeeded but something else failed
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      mediaRecorderRef.current = null;
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      analyserRef.current = null;

      if (error instanceof DOMException && error.name === "NotAllowedError") {
        toast.error("Microphone access denied. Please allow mic access and try again.");
      } else {
        toast.error(
          error instanceof Error ? error.message : "Failed to start recording"
        );
      }
    }
  }, [createSession, interviewType, scheduledAt, jobId, interviewId, demoMode]);

  // --- Browser recording: stop + upload + start transcription ---
  const stopRecording = useCallback(async () => {
    if (demoMode) {
      toast.info("Demo mode: recording is disabled.");
      return;
    }
    if (!activeSession) return;
    if (!mediaRecorderRef.current) return;

    const recorder = mediaRecorderRef.current;

    // Wrap MediaRecorder.stop in a promise so we get all chunks
    const blob = await new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";
        resolve(new Blob(audioChunksRef.current, { type: mimeType }));
        audioChunksRef.current = [];
      };
      recorder.stop();
    });

    // Release mic
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;

    // Update DB status to transcribing
    await setStatus({ id: activeSession._id, status: "transcribing" });
    setIsUploading(true);

    try {
      // Upload to Scriberr
      const formData = new FormData();
      const ext = blob.type.includes("webm") ? "webm" : "ogg";
      formData.append("audio", blob, `recording.${ext}`);
      formData.append("title", activeSession.title ?? "Interview recording");

      const uploadRes = await fetch("/api/scriberr/upload", {
        method: "POST",
        body: formData,
      });
      const uploadPayload = await uploadRes.json();

      if (!uploadRes.ok || !uploadPayload.ok) {
        throw new Error(uploadPayload.error ?? "Upload failed");
      }

      const jobId = uploadPayload.jobId as string;

      // Start transcription
      const startRes = await fetch(`/api/scriberr/job/${encodeURIComponent(jobId)}`, {
        method: "POST",
      });
      const startPayload = await startRes.json();

      if (!startRes.ok || !startPayload.ok) {
        throw new Error(startPayload.error ?? "Failed to start transcription");
      }

      // Update DB with scriberr recording ID
      await setStatus({
        id: activeSession._id,
        status: "transcribing",
        scriberrRecordingId: jobId,
      });

      setScriberrJobId(jobId);
      setIsUploading(false);
      toast.success("Uploaded — transcription started");
    } catch (error) {
      setIsUploading(false);
      await setStatus({ id: activeSession._id, status: "failed" });
      toast.error(
        error instanceof Error ? error.message : "Failed to upload recording"
      );
    }
  }, [activeSession, setStatus, demoMode]);

  const cancelTranscription = useCallback(async () => {
    if (demoMode) {
      toast.info("Demo mode: transcription controls are disabled.");
      return;
    }
    if (!activeSession) return;
    try {
      // Stop media recorder if still running
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      mediaRecorderRef.current = null;
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      analyserRef.current = null;

      await setStatus({
        id: activeSession._id,
        status: "failed",
      });
      setScriberrJobId(null);
      toast.success("Transcription canceled");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to cancel transcription"
      );
    }
  }, [activeSession, setStatus, demoMode]);

  // --- Manual import (kept for dialog) ---
  const importRecording = useCallback(
    async (recording: RecordingItem, sessionId?: Id<"interviewTranscripts">) => {
      if (demoMode) {
        toast.info("Demo mode: recording import is disabled.");
        return;
      }
      let targetId = sessionId ?? activeSession?._id ?? null;
      if (!targetId) {
        const titleCode = generateTitleCode();
        const title = `${interviewType} - ${format(
          new Date(scheduledAt),
          "MMM d yyyy"
        )} - ${titleCode}`;
        targetId = await createSession({
          jobId,
          interviewId,
          title,
          titleCode,
          speakerCount: 2,
          diarizationUsed: true,
        });
      }

      await setStatus({
        id: targetId,
        status: "transcribing",
        scriberrRecordingId: recording.id,
        title: recording.title ?? undefined,
      });

      const transcriptResponse = await fetch(
        `/api/scriberr/transcripts/${encodeURIComponent(recording.id)}`
      );
      const transcriptPayload = await transcriptResponse.json();
      if (!transcriptResponse.ok || !transcriptPayload.ok) {
        await setStatus({
          id: targetId,
          status: "failed",
        });
        toast.error(
          transcriptPayload.error || "Failed to fetch transcript from Scriberr"
        );
        return;
      }

      const transcript = transcriptPayload.transcript;
      const transcriptContent =
        typeof transcript?.content === "string" ? transcript.content : null;
      if (!transcriptContent) {
        // Check whether Scriberr is still processing before failing.
        let jobStatus: string | null = null;
        try {
          const statusRes = await fetch(
            `/api/scriberr/job/${encodeURIComponent(recording.id)}`
          );
          const statusPayload = await statusRes.json();
          if (statusRes.ok && statusPayload.ok) {
            jobStatus = statusPayload.status ?? null;
          }
        } catch {
          // Ignore and fall back to polling.
        }

        const normalizedStatus = (jobStatus ?? recording.status ?? "").toLowerCase();
        const isFailed = ["failed", "error"].some((value) =>
          normalizedStatus.includes(value)
        );
        const isComplete = ["completed", "complete", "done", "success", "succeeded", "finished"].some(
          (value) => normalizedStatus.includes(value)
        );

        if (isFailed || isComplete) {
          await setStatus({
            id: targetId,
            status: "failed",
          });
          toast.error("Transcript content was empty");
          return;
        }

        setScriberrJobId(recording.id);
        toast.info("Recording is still processing. We'll keep checking.");
        return;
      }

      await updateFromScriberr({
        id: targetId,
        status: "complete",
        title: transcript.title ?? recording.title ?? undefined,
        scriberrRecordingId: recording.id,
        content: transcriptContent,
        speakerCount: transcript.speakerCount ?? undefined,
        diarizationUsed: transcript.diarizationUsed ?? undefined,
      });

    },
    [activeSession, setStatus, createSession, updateFromScriberr, interviewType, scheduledAt, jobId, interviewId, demoMode]
  );

  // --- Polling for Scriberr job completion ---
  useEffect(() => {
    if (!active || demoMode) return;
    if (!activeSession || activeSession.status !== "transcribing") return;
    if (!scriberrJobId) return;
    if (isUploading) return;

    const poll = async () => {
      if (isPollingRef.current) return;
      isPollingRef.current = true;

      try {
        const res = await fetch(`/api/scriberr/job/${encodeURIComponent(scriberrJobId)}`);
        const payload = await res.json();

        if (!res.ok || !payload.ok) return;

        if (payload.status === "completed") {
          // Fetch transcript
          const transcriptRes = await fetch(
            `/api/scriberr/transcripts/${encodeURIComponent(scriberrJobId)}`
          );
          const transcriptPayload = await transcriptRes.json();

          const transcript = transcriptPayload.transcript;
          const transcriptContent =
            typeof transcript?.content === "string" ? transcript.content : null;
          if (!transcriptRes.ok || !transcriptPayload.ok || !transcriptContent) {
            await setStatus({ id: activeSession._id, status: "failed" });
            toast.error("Transcription completed but transcript was empty");
            setScriberrJobId(null);
            return;
          }

          await updateFromScriberr({
            id: activeSession._id,
            status: "complete",
            title: transcript.title ?? undefined,
            scriberrRecordingId: scriberrJobId,
            content: transcriptContent,
            speakerCount: transcript.speakerCount ?? undefined,
            diarizationUsed: transcript.diarizationUsed ?? undefined,
          });

          setScriberrJobId(null);
          toast.success("Transcript imported");

        } else if (payload.status === "failed") {
          await setStatus({ id: activeSession._id, status: "failed" });
          toast.error(payload.errorMessage ?? "Transcription failed in Scriberr");
          setScriberrJobId(null);
        }
        // pending/processing → continue polling
      } catch {
        // Network error — continue polling
      } finally {
        isPollingRef.current = false;
      }
    };

    poll();
    const interval = setInterval(poll, 5000);
    return () => clearInterval(interval);
  }, [active, demoMode, activeSession, scriberrJobId, isUploading, setStatus, updateFromScriberr]);

  // Resume polling after refresh/navigation based on DB state.
  useEffect(() => {
    if (!active || demoMode) return;
    if (!activeSession) {
      if (scriberrJobId) setScriberrJobId(null);
      return;
    }

    if (activeSession.status !== "transcribing") {
      if (scriberrJobId) setScriberrJobId(null);
      return;
    }

    if (!scriberrJobId && activeSession.scriberrRecordingId) {
      setScriberrJobId(activeSession.scriberrRecordingId);
    }
  }, [active, demoMode, activeSession, scriberrJobId]);

  return {
    // State
    connectionState,
    recordings,
    isLoadingRecordings,
    isUploading,
    now,
    scriberrUiUrl,
    sortedTranscripts,
    activeSession,
    elapsed,
    elapsedFormatted,
    analyserNode: analyserRef.current,

    // Actions
    checkConnection,
    loadRecordings,
    startRecording,
    stopRecording,
    cancelTranscription,
    importRecording,
  };
}
