export default function ProjectPicker({ projects, selected, onChange, style }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "4px", ...style }}>
      <span
        style={{
          width: "10px",
          height: "10px",
          borderRadius: "50%",
          background: (projects.find((p) => p.id === selected) || projects[0]).color,
          flexShrink: 0,
        }}
      />
      <select
        value={selected}
        onChange={(e) => onChange(e.target.value)}
        className="clean-input"
        style={{
          fontSize: "var(--font-size-sm)",
          padding: "4px 6px",
          minWidth: 0,
          flex: 1,
          cursor: "pointer",
        }}
      >
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}
