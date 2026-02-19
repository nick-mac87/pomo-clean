import { useState } from "react";
import { useTheme } from "../context/ThemeContext.jsx";
import ProjectPicker from "./ProjectPicker.jsx";
import WeeklyGoalBar from "./WeeklyGoalBar.jsx";

export default function WeeklyGoalsPanel({
  goals,
  projects,
  getProject,
  getProgress,
  weekSessions,
  onAdd,
  onRemove,
}) {
  const { s } = useTheme();
  const [newProjectId, setNewProjectId] = useState("general");
  const [newTarget, setNewTarget] = useState(120);

  const existingProjectIds = goals.map((g) => g.projectId);
  const availableProjects = projects.filter((p) => !existingProjectIds.includes(p.id));

  const handleAdd = () => {
    if (newTarget < 1) return;
    onAdd(newProjectId, newTarget);
    setNewTarget(120);
    if (availableProjects.length > 1) {
      const next = availableProjects.find((p) => p.id !== newProjectId);
      if (next) setNewProjectId(next.id);
    }
  };

  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--border-radius-lg)",
        padding: "16px",
        marginBottom: "20px",
        boxShadow: "var(--card-shadow)",
      }}
    >
      <div
        style={{
          fontSize: "var(--font-size-base)",
          color: "var(--accent-focus)",
          marginBottom: "14px",
          fontWeight: 600,
        }}
      >
        {s.weeklyGoals}
      </div>

      {/* Existing goals */}
      {goals.map((goal) => {
        const proj = getProject(goal.projectId);
        const progress = getProgress(goal.projectId, weekSessions);
        return (
          <WeeklyGoalBar
            key={goal.projectId}
            project={proj}
            progress={progress}
            onRemove={() => onRemove(goal.projectId)}
          />
        );
      })}

      {/* Add goal row */}
      {availableProjects.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: "6px",
            alignItems: "center",
            marginTop: goals.length > 0 ? "12px" : "0",
            paddingTop: goals.length > 0 ? "12px" : "0",
            borderTop: goals.length > 0 ? "1px solid var(--border-subtle)" : "none",
            flexWrap: "wrap",
          }}
        >
          <ProjectPicker
            projects={availableProjects}
            selected={newProjectId}
            onChange={setNewProjectId}
            style={{ flex: "1 1 120px" }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <input
              type="number"
              className="clean-input"
              value={newTarget}
              onChange={(e) => setNewTarget(Math.max(1, parseInt(e.target.value) || 1))}
              style={{
                width: "60px",
                fontSize: "var(--font-size-sm)",
                padding: "6px 8px",
                textAlign: "center",
              }}
            />
            <span style={{ fontSize: "var(--font-size-xs)", color: "var(--text-muted)" }}>
              {s.goalTarget}
            </span>
          </div>
          <button
            className="clean-btn"
            onClick={handleAdd}
            style={{
              background: "var(--accent-success)",
              color: "#fff",
              fontSize: "var(--font-size-sm)",
              padding: "6px 12px",
            }}
          >
            {s.addGoal}
          </button>
        </div>
      )}
    </div>
  );
}
