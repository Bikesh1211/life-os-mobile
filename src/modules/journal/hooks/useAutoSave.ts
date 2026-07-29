import { useCallback, useEffect, useRef, useState } from "react";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

type Options = {
  onSave: () => Promise<void>;
  debounceMs?: number;
};

/**
 * Debounced background save with a status the editor can surface. Mirrors the
 * web editor's autosave so an entry is never lost to a backgrounded app.
 */
export function useAutoSave({ onSave, debounceMs = 3000 }: Options) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSaveRef = useRef(onSave);
  const mountedRef = useRef(true);

  // The timer fires long after render, so it always reads the latest callback.
  useEffect(() => {
    onSaveRef.current = onSave;
  }, [onSave]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const run = useCallback(async () => {
    try {
      await onSaveRef.current();
      if (mountedRef.current) setStatus("saved");
    } catch {
      if (mountedRef.current) setStatus("error");
    }
  }, []);

  const scheduleSave = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setStatus("saving");
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      void run();
    }, debounceMs);
  }, [debounceMs, run]);

  const saveNow = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setStatus("saving");
    await run();
  }, [run]);

  /** True when edits are queued but not yet written. */
  const isPending = useCallback(() => timerRef.current !== null, []);

  return { status, scheduleSave, saveNow, isPending };
}
