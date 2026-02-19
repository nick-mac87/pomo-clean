import { useState } from "react";
import { useTheme } from "../context/ThemeContext.jsx";

export default function ProjectManager({
  projects,
  PRESET_COLORS,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const { s } = useTheme();
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(PRESET_COLORS[1]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  const handleAdd = () => {
    if (!newName.trim()) return;
    onAdd(newName, newColor);
    setNewName("");
    setNewColor(PRESET_COLORS[1]);
  };

  const startEdit = (project) => {
    setEditingId(project.id);
    setEditName(project.name);
  };

  const saveEdit = (id) => {
    if (editName.trim()) {
      onUpdate(id, { name: editName.trim() });
    }
    setEditingId(null);
  };

  return (
    <div style={{ animation: "slideIn 0.3s ease", maxWidth: "600px", margin: "0 auto" }}>
      <div
        style={{
          fontSize: "var(--font-size-md)",
          color: "var(--accent-longbreak)",
          marginBottom: "20px",
          fontWeight: 600,
        }}
      >
        {s.manageProjects}
      </div>

      {/* Add new project */}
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
            fontSize: "var(--font-size-sm)",
            color: "var(--text-muted)",
            marginBottom: "12px",
            fontWeight: 500,
          }}
        >
          {s.addProject}
        </div>
        <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
          <input
            className="clean-input"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder={s.projectName}
            style={{ flex: 1, fontSize: "var(--font-size-sm)", padding: "8px 10px" }}
          />
          <button
            className="clean-btn"
            onClick={handleAdd}
            style={{
              background: "var(--accent-success)",
              color: "#fff",
              fontSize: "var(--font-size-sm)",
              padding: "8px 16px",
            }}
          >
            +
          </button>
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => setNewColor(color)}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                background: color,
                border: newColor === color ? "3px solid var(--text-primary)" : "2px solid transparent",
                cursor: "pointer",
                transition: "border 0.15s",
              }}
            />
          ))}
        </div>
      </div>

      {/* Project list */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "16px",
          boxShadow: "var(--card-shadow)",
        }}
      >
        {projects.map((project) => (
          <div
            key={project.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 8px",
              borderBottom: "1px solid var(--border-subtle)",
            }}
          >
            {/* Color picker */}
            <div style={{ position: "relative" }}>
              <span
                style={{
                  width: "14px",
                  height: "14px",
                  borderRadius: "50%",
                  background: project.color,
                  display: "inline-block",
                  cursor: project.id !== "general" ? "pointer" : "default",
                }}
              />
              {project.id !== "general" && (
                <select
                  value={project.color}
                  onChange={(e) => onUpdate(project.id, { color: e.target.value })}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "14px",
                    height: "14px",
                    opacity: 0,
                    cursor: "pointer",
                  }}
                >
                  {PRESET_COLORS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Name */}
            {editingId === project.id ? (
              <input
                className="clean-input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveEdit(project.id)}
                onBlur={() => saveEdit(project.id)}
                autoFocus
                style={{ flex: 1, fontSize: "var(--font-size-sm)", padding: "4px 8px" }}
              />
            ) : (
              <span
                style={{
                  flex: 1,
                  fontSize: "var(--font-size-sm)",
                  color: "var(--text-primary)",
                  cursor: project.id !== "general" ? "pointer" : "default",
                }}
                onClick={() => project.id !== "general" && startEdit(project)}
              >
                {project.name}
                {project.id === "general" && (
                  <span style={{ color: "var(--text-dim)", fontSize: "var(--font-size-xs)", marginLeft: "6px" }}>
                    (default)
                  </span>
                )}
              </span>
            )}

            {/* Delete */}
            {project.id !== "general" && (
              <button
                className="clean-btn"
                onClick={() => onDelete(project.id)}
                style={{
                  background: "var(--accent-danger)",
                  color: "#fff",
                  fontSize: "var(--font-size-xs)",
                  padding: "4px 8px",
                }}
              >
                {s.deleteProject}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
