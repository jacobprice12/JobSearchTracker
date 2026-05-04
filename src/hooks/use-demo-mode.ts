"use client";

import { useCallback, useSyncExternalStore } from "react";

const DEMO_MODE_KEY = "job-hunt-demo-mode";
const DEMO_MODE_EVENT = "demo-mode-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(DEMO_MODE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(DEMO_MODE_EVENT, callback);
  };
}

function getSnapshot(): boolean {
  return localStorage.getItem(DEMO_MODE_KEY) === "true";
}

function getServerSnapshot(): boolean {
  return false;
}

export function useDemoMode() {
  const enabled = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const setEnabled = useCallback((next: boolean) => {
    localStorage.setItem(DEMO_MODE_KEY, next ? "true" : "false");
    window.dispatchEvent(new Event(DEMO_MODE_EVENT));
  }, []);

  const toggle = useCallback(() => {
    setEnabled(!enabled);
  }, [enabled, setEnabled]);

  return { enabled, setEnabled, toggle };
}
