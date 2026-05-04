import { useCallback, useSyncExternalStore } from "react";

const STORAGE_PREFIX = "interview-collapsed-";

// Same-tab reactivity: useSyncExternalStore's subscribe only fires cross-tab
// via the "storage" event, so we maintain our own listener set for same-tab updates.
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function useCollapsed(key: string): [boolean, () => void, () => void] {
  const fullKey = STORAGE_PREFIX + key;

  const collapsed = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(fullKey) === "true",
    () => false,
  );

  const toggle = useCallback(() => {
    // Read directly from localStorage to avoid stale closure
    const current = localStorage.getItem(fullKey) === "true";
    if (current) {
      localStorage.removeItem(fullKey);
    } else {
      localStorage.setItem(fullKey, "true");
    }
    emitChange();
  }, [fullKey]);

  const expand = useCallback(() => {
    if (localStorage.getItem(fullKey) === "true") {
      localStorage.removeItem(fullKey);
      emitChange();
    }
  }, [fullKey]);

  return [collapsed, toggle, expand];
}
