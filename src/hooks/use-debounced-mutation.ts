"use client";

import { useCallback, useRef, useState } from "react";
import type { FunctionReference } from "convex/server";
import { useAppMutation } from "@/hooks/use-app-mutation";

export function useDebouncedMutation<
  F extends FunctionReference<"mutation", "public">,
>(
  mutation: F,
  delay = 500
) {
  const mutate = useAppMutation(mutation);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [saved, setSaved] = useState(false);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedMutate = useCallback(
    (args: Parameters<typeof mutate>[0]) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(async () => {
        await mutate(args);
        setSaved(true);
        if (savedTimerRef.current) {
          clearTimeout(savedTimerRef.current);
        }
        savedTimerRef.current = setTimeout(() => setSaved(false), 1500);
      }, delay);
    },
    [mutate, delay]
  );

  const immediate = useCallback(
    async (args: Parameters<typeof mutate>[0]) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      await mutate(args);
      setSaved(true);
      if (savedTimerRef.current) {
        clearTimeout(savedTimerRef.current);
      }
      savedTimerRef.current = setTimeout(() => setSaved(false), 1500);
    },
    [mutate]
  );

  return { debouncedMutate, immediate, saved };
}
