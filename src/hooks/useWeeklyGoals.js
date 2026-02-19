import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage.js";

export function useWeeklyGoals() {
  const [goals, setGoals] = useLocalStorage("pomo-weeklyGoals", []);

  const addGoal = useCallback(
    (projectId, minutesTarget) => {
      setGoals((prev) => {
        if (prev.some((g) => g.projectId === projectId)) return prev;
        return [...prev, { projectId, minutesTarget }];
      });
    },
    [setGoals]
  );

  const removeGoal = useCallback(
    (projectId) => {
      setGoals((prev) => prev.filter((g) => g.projectId !== projectId));
    },
    [setGoals]
  );

  const updateGoal = useCallback(
    (projectId, minutesTarget) => {
      setGoals((prev) =>
        prev.map((g) =>
          g.projectId === projectId ? { ...g, minutesTarget } : g
        )
      );
    },
    [setGoals]
  );

  const getProgress = useCallback(
    (projectId, weekSessions) => {
      const goal = goals.find((g) => g.projectId === projectId);
      if (!goal) return null;
      const current = weekSessions
        .filter((s) => (s.projectId || "general") === projectId)
        .reduce((sum, s) => sum + s.duration, 0);
      const percent = Math.min(100, Math.round((current / goal.minutesTarget) * 100));
      return { current, target: goal.minutesTarget, percent };
    },
    [goals]
  );

  const getCompletedCount = useCallback(
    (weekSessions) => {
      let done = 0;
      goals.forEach((g) => {
        const progress = getProgress(g.projectId, weekSessions);
        if (progress && progress.percent >= 100) done++;
      });
      return { done, total: goals.length };
    },
    [goals, getProgress]
  );

  return {
    goals,
    addGoal,
    removeGoal,
    updateGoal,
    getProgress,
    getCompletedCount,
  };
}
