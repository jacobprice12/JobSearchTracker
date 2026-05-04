"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface AudioWaveformProps {
  analyserNode: AnalyserNode | null;
  className?: string;
}

const BAR_WIDTH = 2;
const BAR_GAP = 1;
const BAR_STEP = BAR_WIDTH + BAR_GAP;
const CANVAS_HEIGHT = 28;
const CANVAS_WIDTH = 140;
const MAX_BARS = Math.floor(CANVAS_WIDTH / BAR_STEP);

// How often (ms) we sample a new amplitude value from the stream
const SAMPLE_INTERVAL = 50;

export function AudioWaveform({ analyserNode, className }: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const historyRef = useRef<number[]>([]);
  const lastSampleRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analyserNode) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyserNode.fftSize;
    const timeDomainData = new Uint8Array(bufferLength);

    // Reset history when analyser changes (new recording)
    historyRef.current = [];
    lastSampleRef.current = performance.now();

    // Read the primary color from CSS
    const style = getComputedStyle(canvas);
    const primaryColor = style.getPropertyValue("--primary").trim() || "#8b5cf6";

    const draw = (timestamp: number) => {
      animationRef.current = requestAnimationFrame(draw);

      // Sample amplitude at fixed intervals to build history
      if (timestamp - lastSampleRef.current >= SAMPLE_INTERVAL) {
        lastSampleRef.current = timestamp;

        // Get time-domain data and compute RMS amplitude
        analyserNode.getByteTimeDomainData(timeDomainData);

        let sumSquares = 0;
        for (let i = 0; i < bufferLength; i++) {
          // Normalize from 0–255 to -1–1 (128 is silence)
          const normalized = (timeDomainData[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / bufferLength);
        // Scale RMS (typically 0–0.5) to 0–1 range
        const amplitude = Math.min(1, rms * 3);

        historyRef.current.push(amplitude);

        // Cap history to visible bar count
        if (historyRef.current.length > MAX_BARS) {
          historyRef.current.shift();
        }
      }

      // Draw the scrolling waveform from history
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      const history = historyRef.current;
      const barCount = history.length;

      // Draw bars right-aligned so new data appears on the right edge
      // and old data scrolls off the left
      const startX = CANVAS_WIDTH - barCount * BAR_STEP;

      for (let i = 0; i < barCount; i++) {
        const amplitude = history[i];
        const barHeight = Math.max(2, amplitude * CANVAS_HEIGHT);
        const x = startX + i * BAR_STEP;
        const y = (CANVAS_HEIGHT - barHeight) / 2;

        ctx.fillStyle = primaryColor;
        ctx.globalAlpha = 0.4 + amplitude * 0.6;
        ctx.beginPath();
        ctx.roundRect(x, y, BAR_WIDTH, barHeight, 1);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    animationRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [analyserNode]);

  if (!analyserNode) return null;

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className={cn("h-7", className)}
      style={{ width: CANVAS_WIDTH }}
    />
  );
}
