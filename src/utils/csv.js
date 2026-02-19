export function generateCsv(sessions, projects) {
  const getProjectName = (pid) => {
    const p = projects.find((proj) => proj.id === pid);
    return p ? p.name : "General";
  };

  const escape = (str) => {
    if (!str) return "";
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = "Date,Time,Duration (min),Project,Task,Notes";
  const rows = sessions.map((s) => {
    const date = s.date;
    const time = new Date(s.timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    return [
      date,
      time,
      s.duration,
      escape(getProjectName(s.projectId)),
      escape(s.taskText || ""),
      escape(s.notes || ""),
    ].join(",");
  });

  return [header, ...rows].join("\n");
}

export function downloadCsv(csvString, filename = "pomo-sessions") {
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
