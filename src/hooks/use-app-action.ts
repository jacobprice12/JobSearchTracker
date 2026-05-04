"use client";

import { useCallback } from "react";
import { useAction } from "convex/react";
import type { FunctionReference } from "convex/server";
import { toast } from "sonner";
import { useDemoMode } from "@/hooks/use-demo-mode";

export function useAppAction<
  A extends FunctionReference<"action", "public">
>(action: A) {
  const { enabled } = useDemoMode();
  const realAction = useAction(action);

  return useCallback(
    async (...args: Parameters<typeof realAction>) => {
      if (enabled) {
        toast.info("Demo mode: changes are disabled.");
        throw new Error("Demo mode: action blocked");
      }
      return await realAction(...args);
    },
    [enabled, realAction]
  );
}
