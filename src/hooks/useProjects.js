import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage.js";

const PRESET_COLORS = [
  "#6b7280", // gray (default/general)
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#06b6d4", // cyan
];

const DEFAULT_PROJECT = { id: "general", name: "General", color: "#6b7280" };

export function useProjects() {
  const [projects, setProjects] = useLocalStorage("pomo-projects", [
    DEFAULT_PROJECT,
  ]);

  const addProject = useCallback(
    (name, color) => {
      const id = "proj_" + Date.now();
      setProjects((prev) => [...prev, { id, name: name.trim(), color }]);
      return id;
    },
    [setProjects]
  );

  const updateProject = useCallback(
    (id, updates) => {
      if (id === "general" && updates.name !== undefined) return; // can't rename general
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
      );
    },
    [setProjects]
  );

  const deleteProject = useCallback(
    (id) => {
      if (id === "general") return; // can't delete general
      setProjects((prev) => prev.filter((p) => p.id !== id));
    },
    [setProjects]
  );

  const getProject = useCallback(
    (id) => {
      return projects.find((p) => p.id === id) || DEFAULT_PROJECT;
    },
    [projects]
  );

  return {
    projects,
    addProject,
    updateProject,
    deleteProject,
    getProject,
    PRESET_COLORS,
  };
}
