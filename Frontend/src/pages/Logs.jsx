import { useState } from "react";
import { runComparison } from "../api/api";
import "./PageShared.css";

export default function Logs() {
  const [logs, setLogs]       = useState([]);
  const [filter, setFilter]   = useState("ALL");
  const [search, setSearch]   = useState("");
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await runComparison({ userId: "log_user", role: "USER", totalRequests: 20, delayMs: 0 });
      const entries = data.flatMap((r, i) =>
        Array.from({ length: Math.min(r.totalRequests, 10) }, (_, j) => ({
          id: `${i}-${j}`,
          time: new Date(Date.now() - j * 1200).toLocaleTimeString(),
          userId: "log_user",
          algorithm: r.algorithm,
          mode: r.mode,
          status: j < r.allowed ? "ALLOWED" : "REJECTED",
          limit: r.effectiveLimit,
          policy: r.adaptivePolicy,
        }))
      );
      setLogs(entries);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const visible = logs
    .filter(l => filter === "ALL" || l.status === filter)
    .filter(l => !search || l.algorithm.toLowerCase().includes(search.toLowerCase()) || l.userId.includes(search));

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">Request Logs</h2>
        <p className="page-sub">Detailed per-request decisions from the rate limiter</p>
      </div>

      <div className="log-toolbar">
        <div className="chip-row">
          {["ALL", "ALLOWED", "REJECTED"].map(f => (
            <button key={f} className={`chip ${filter === f ? "chip--active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
        <input className="field-input log-search" placeholder="Search user / algorithm…"
          value={search} onChange={e => setSearch(e.target.value)} />
        <button className="run-btn-sm" onClick={fetchLogs} disabled={loading}>
          {loading ? "Loading…" : "⟳ Fetch Logs"}
        </button>
      </div>

      {logs.length === 0 && !loading && (
        <div className="empty-state"><span>📋</span><p>Click <strong>Fetch Logs</strong> to load request data</p></div>
      )}

      {visible.length > 0 && (
        <div className="panel" style={{ marginTop: 0 }}>
          <table className="metrics-hist-table">
            <thead>
              <tr>
                <th>Time</th><th>User</th><th>Algorithm</th><th>Mode</th>
                <th>Status</th><th>Limit</th><th>Policy</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(l => (
                <tr key={l.id}>
                  <td>{l.time}</td>
                  <td>{l.userId}</td>
                  <td>{l.algorithm}</td>
                  <td><span className={`chip chip--${l.mode === "Adaptive" ? "blue" : "muted"}`}>{l.mode}</span></td>
                  <td><span className={`status-tag status-tag--${l.status === "ALLOWED" ? "green" : "red"}`}>{l.status}</span></td>
                  <td>{l.limit}</td>
                  <td><span className="text-muted">{l.policy}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
