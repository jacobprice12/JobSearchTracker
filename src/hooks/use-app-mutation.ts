"use client";

import { useCallback } from "react";
import { useMutation } from "convex/react";
import type { FunctionReference } from "convex/server";
import { toast } from "sonner";
import { useDemoMode } from "@/hooks/use-demo-mode";

export function useAppMutation<
  M extends FunctionReference<"mutation", "public">
>(mutation: M) {
  const { enabled } = useDemoMode();
  const realMutation = useMutation(mutation);

  return useCallback(
    async (...args: Parameters<typeof realMutation>) => {
      if (enabled) {
        toast.info("Demo mode: changes are disabled.");
        throw new Error("Demo mode: mutation blocked");
      }
      return await realMutation(...args);
    },
    [enabled, realMutation]
  );
}
