"use client";

import { useDemoMode } from "@/hooks/use-demo-mode";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconTestPipe } from "@tabler/icons-react";

export function DemoModeToggle() {
  const { enabled, toggle } = useDemoMode();

  return (
    <Button
      variant={enabled ? "outline" : "ghost"}
      size={enabled ? "default" : "icon"}
      onClick={toggle}
      aria-pressed={enabled}
      title={enabled ? "Demo mode active — click to exit" : "Enter demo mode"}
      className={cn(
        enabled &&
          "border-amber-500/40 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 hover:text-amber-500 dark:text-amber-400 dark:hover:text-amber-300"
      )}
    >
      <IconTestPipe
        className="size-4"
        {...(enabled ? { "data-icon": "inline-start" } : {})}
      />
      {enabled && "Demo"}
    </Button>
  );
}
