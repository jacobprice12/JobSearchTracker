"use client";

import { useQuery } from "convex/react";
import type { FunctionReference } from "convex/server";
import { useDemoMode } from "@/hooks/use-demo-mode";
import { getDemoQueryResult } from "@/lib/demo-data";

export function useAppQuery<
  Q extends FunctionReference<"query", "public">
>(query: Q, args: Parameters<typeof useQuery<Q>>[1]) {
  const { enabled } = useDemoMode();

  const realResult = useQuery(
    query,
    enabled ? ("skip" as const) : (args as Parameters<typeof useQuery<Q>>[1])
  );

  if (!enabled) {
    return realResult as ReturnType<typeof useQuery<Q>>;
  }

  return getDemoQueryResult(query, args) as ReturnType<typeof useQuery<Q>>;
}
