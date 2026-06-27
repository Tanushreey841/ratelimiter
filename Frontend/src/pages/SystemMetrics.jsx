import { useState, useEffect } from "react";
import { fetchMetrics } from "../api/api";
import "./PageShared.css";

export default function SystemMetrics() {
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const m = await fetchMetrics();
        setMetrics(m);
        setHistory(h => [...h.slice(-19), { time: new Date().toLocaleTimeString(), ...m }]);
      } catch {
        setError("Cannot reach backend");
      }
    };
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, []);

  const policyColor = (p = "") =>
    p.includes("FULL") ? "green" : p.includes("20") ? "amber" : "red";

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">System Metrics</h2>
        <p className="page-sub">Live metrics polled every 4 seconds from the backend</p>
      </div>

      {error && <div className="error-box" style={{ marginBottom: 16 }}>{error}</div>}

      {metrics ? (
        <>
          <div className="metrics-cards">
            <MetricCard label="CPU Load" value={`${metrics.cpuLoad}%`} color="blue" icon="💻"
              bar={metrics.cpuLoad} />
            <MetricCard label="Adaptive Policy" value={metrics.adaptivePolicy} color={policyColor(metrics.adaptivePolicy)} icon="🧠" />
            <MetricCard label="Window Duration" value={`${metrics.windowDurationMs} ms`} color="cyan" icon="⏱" />
            <MetricCard label="Simulated CPU" value={metrics.simulatedCpu === -1 ? "Real CPU" : `${(metrics.simulatedCpu * 100).toFixed(0)}%`}
              color="purple" icon="🔬" />
          </div>

          <div className="panel" style={{ marginTop: 16 }}>
            <div className="panel-title-row">📈 Metrics History (last 20 polls)</div>
            <div className="metrics-table-wrap">
              <table className="metrics-hist-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>CPU Load</th>
                    <th>Policy</th>
                    <th>Window (ms)</th>
                  </tr>
                </thead>
                <tbody>
                  {[...history].reverse().map((h, i) => (
                    <tr key={i}>
                      <td>{h.time}</td>
                      <td><span className={`val-${h.cpuLoad > 70 ? "red" : h.cpuLoad > 40 ? "amber" : "green"}`}>{h.cpuLoad}%</span></td>
                      <td><span className={`chip chip--${policyColor(h.adaptivePolicy)}`}>{h.adaptivePolicy}</span></td>
                      <td>{h.windowDurationMs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        !error && <div className="empty-state"><span className="big-spin">⟳</span><p>Loading metrics…</p></div>
      )}
    </div>
  );
}

function MetricCard({ label, value, color, icon, bar }) {
  return (
    <div className={`metric-card metric-card--${color}`}>
      <div className="metric-card__icon">{icon}</div>
      <div className="metric-card__body">
        <div className="metric-card__val">{value}</div>
        <div className="metric-card__label">{label}</div>
        {bar !== undefined && (
          <div className="metric-bar-track">
            <div className="metric-bar-fill" style={{ width: `${Math.min(bar, 100)}%`, background: bar > 70 ? "var(--accent-red)" : bar > 40 ? "var(--accent-amber)" : "var(--accent-green)" }} />
          </div>
        )}
      </div>
    </div>
  );
}
