import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://nweafigbmqbkfdxgvqmx.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im53ZWFmaWdibXFia2ZkeGd2cW14Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NDk2NTAsImV4cCI6MjA5MDAyNTY1MH0.Jdmkk_WNC2Z0L6O1I6zDgnV1EkPwx5eWyMxHb51BySQ";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function InboxView({ onAddTask, projects, getProject }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState("general");

  const fetchItems = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("inbox")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: true });
    
    if (!error && data) {
      setItems(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();

    // Subscribe to realtime updates
    const channel = supabase
      .channel("inbox-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "inbox" }, () => {
        fetchItems();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const promoteTask = async (item) => {
    // Add to local tasks
    if (onAddTask) {
      onAddTask(item.text, selectedProject);
    }

    // Mark as promoted in Supabase
    await supabase
      .from("inbox")
      .update({ status: "promoted", promoted_at: new Date().toISOString() })
      .eq("id", item.id);

    // Remove from local state
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  const dismissTask = async (item) => {
    await supabase.from("inbox").update({ status: "dismissed" }).eq("id", item.id);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  const promoteAll = async () => {
    for (const item of items) {
      if (onAddTask) {
        onAddTask(item.text, selectedProject);
      }
    }
    
    const ids = items.map((i) => i.id);
    await supabase
      .from("inbox")
      .update({ status: "promoted", promoted_at: new Date().toISOString() })
      .in("id", ids);
    
    setItems([]);
  };

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
        Loading inbox...
      </div>
    );
  }

  return (
    <div style={{ animation: "slideIn 0.3s ease" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <h2 style={{ margin: 0, color: "var(--text-primary)" }}>
          📥 Inbox ({items.length})
        </h2>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: "var(--border-radius)",
              border: "1px solid var(--border-primary)",
              background: "var(--bg-secondary)",
              color: "var(--text-primary)",
              fontSize: "var(--font-size-sm)",
            }}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {items.length > 0 && (
            <>
              <button
                onClick={promoteAll}
                className="clean-btn"
                style={{
                  background: "var(--accent-success)",
                  color: "#fff",
                  padding: "8px 16px",
                }}
              >
                Add All to Todo
              </button>
              <button
                onClick={fetchItems}
                className="clean-btn"
                style={{
                  background: "var(--btn-secondary-bg)",
                  color: "var(--btn-secondary-text)",
                  padding: "8px 12px",
                }}
              >
                🔄
              </button>
            </>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div
          style={{
            padding: "60px 20px",
            textAlign: "center",
            color: "var(--text-muted)",
            background: "var(--bg-secondary)",
            borderRadius: "var(--border-radius-lg)",
            border: "2px dashed var(--border-primary)",
          }}
        >
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📭</div>
          <div style={{ fontSize: "var(--font-size-lg)", marginBottom: "8px" }}>
            Inbox empty
          </div>
          <div style={{ fontSize: "var(--font-size-sm)" }}>
            Send voice notes or messages to Clawdia — they'll appear here instantly.
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {items.map((item) => {
            const project = getProject ? getProject(item.project_id) : null;
            return (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 16px",
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-primary)",
                  borderRadius: "var(--border-radius)",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ color: "var(--text-primary)", marginBottom: "4px" }}>
                    {item.text}
                  </div>
                  <div
                    style={{
                      fontSize: "var(--font-size-xs)",
                      color: "var(--text-dim)",
                      display: "flex",
                      gap: "8px",
                    }}
                  >
                    <span>
                      {new Date(item.created_at).toLocaleString("en-ZA", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {project && (
                      <span
                        style={{
                          padding: "2px 6px",
                          borderRadius: "4px",
                          background: project.color + "22",
                          color: project.color,
                        }}
                      >
                        {project.name}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => promoteTask(item)}
                  className="clean-btn"
                  style={{
                    background: "var(--accent-success)",
                    color: "#fff",
                    padding: "6px 12px",
                    fontSize: "var(--font-size-sm)",
                  }}
                >
                  + Todo
                </button>
                <button
                  onClick={() => dismissTask(item)}
                  className="clean-btn"
                  style={{
                    background: "var(--accent-muted-btn)",
                    color: "#fff",
                    padding: "6px 12px",
                    fontSize: "var(--font-size-sm)",
                  }}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div
        style={{
          marginTop: "24px",
          padding: "16px",
          background: "var(--bg-tertiary)",
          borderRadius: "var(--border-radius)",
          fontSize: "var(--font-size-sm)",
          color: "var(--text-muted)",
        }}
      >
        💡 <strong>Tip:</strong> Send tasks to Clawdia via voice note or text. They sync here in
        real-time. Promote to Todo when ready to work on them.
      </div>
    </div>
  );
}
