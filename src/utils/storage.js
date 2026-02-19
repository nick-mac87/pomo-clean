const STORAGE_VERSION = 2;

export function migrateStorage() {
  try {
    const version = JSON.parse(
      localStorage.getItem("pomo-version") || "0"
    );

    if (version < 2) {
      // Migrate tasks: add projectId
      const rawTasks = localStorage.getItem("pomo-tasks");
      if (rawTasks) {
        const tasks = JSON.parse(rawTasks);
        for (const col of ["todo", "inProgress", "done"]) {
          if (Array.isArray(tasks[col])) {
            tasks[col] = tasks[col].map((t) => ({
              ...t,
              projectId: t.projectId || "general",
            }));
          }
        }
        localStorage.setItem("pomo-tasks", JSON.stringify(tasks));
      }

      // Migrate sessions: add projectId, taskText, notes
      const rawSessions = localStorage.getItem("pomo-sessions");
      if (rawSessions) {
        const sessions = JSON.parse(rawSessions);
        const migrated = sessions.map((s) => ({
          ...s,
          projectId: s.projectId || "general",
          taskText: s.taskText || "",
          notes: s.notes || "",
        }));
        localStorage.setItem("pomo-sessions", JSON.stringify(migrated));
      }
    }

    if (version < STORAGE_VERSION) {
      localStorage.setItem(
        "pomo-version",
        JSON.stringify(STORAGE_VERSION)
      );
    }
  } catch {
    clearAllData();
  }
}

export function clearAllData() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith("pomo-"))
    .forEach((k) => localStorage.removeItem(k));
}
