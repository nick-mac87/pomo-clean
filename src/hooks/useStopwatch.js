import { useState, useRef, useCallback } from "react";

export function useStopwatch({ onRecord }) {
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  const start = useCallback(() => {
    if (intervalRef.current) return;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
  }, []);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    stop();
    setElapsed(0);
  }, [stop]);

  const record = useCallback(
    ({ projectId = "general", taskText = "", notes = "" } = {}) => {
      if (elapsed < 1) return;
      const duration = Math.ceil(elapsed / 60);
      stop();
      setElapsed(0);
      if (onRecord) {
        onRecord({ duration, projectId, taskText, notes });
      }
    },
    [elapsed, stop, onRecord]
  );

  const formatTime = useCallback((seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }, []);

  return {
    elapsed,
    isRunning,
    start,
    stop,
    reset,
    record,
    formatTime,
  };
}
