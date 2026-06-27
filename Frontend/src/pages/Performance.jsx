import { useState } from "react";
import { runComparison } from "../api/api";
import { ThroughputChart, AllowedRejectedChart } from "../components/Charts";
import "./PageShared.css";

const ROLES = ["GUEST", "USER", "PREMIUM"];

export default function Performance() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [role, setRole]       = useState("USER");
  const [reqs, setReqs]       = useState(50);
  const [error, setError]     = useState(null);

  const run = async () => {
    setLoading(true); setError(null);
    try {
      const data = await runComparison({ userId: "perf_test", role, totalRequests: reqs, delayMs: 0 });
      setResults(data);
    } catch { setError("Backend unreachable"); }
    finally { setLoading(false); }
  };

  const best = results.length
    ? results.reduce((a, b) => b.throughputPerSec > a.throughputPerSec ? b : a)
    : null;

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">Performance Comparison</h2>
        <p className="page-sub">Benchmark all algorithms head-to-head</p>
      </div>

      <div className="perf-toolbar panel">
        <div className="field" style={{ flex: 1 }}>
          <label className="field-label">Role</label>
          <div className="chip-row">
            {ROLES.map(r => <button key={r} className={`chip ${role === r ? "chip--active" : ""}`} onClick={() => setRole(r)}>{r}</button>)}
          </div>
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label className="field-label">Requests <span className="field-val">{reqs}</span></label>
          <input type="range" min={10} max={200} step={10} value={reqs} onChange={e => setReqs(Number(e.target.value))} className="field-range" />
        </div>
        <button className="run-btn-sm" onClick={run} disabled={loading} style={{ alignSelf: "flex-end" }}>
          {loading ? "Running…" : "▶ Benchmark"}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {best && (
        <div className="perf-winner panel">
          <span className="perf-winner__crown">🏆</span>
          <div>
            <div className="perf-winner__name">{best.algorithm}</div>
            <div className="perf-winner__detail">{best.throughputPerSec} req/s · {best.successRate}% success · {best.avgResponseTimeMs} ms avg</div>
          </div>
          <span className={`chip chip--${best.mode === "Adaptive" ? "blue" : "muted"}`} style={{ marginLeft: "auto" }}>{best.mode}</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="charts-2col" style={{ marginTop: 16 }}>
          <div className="panel">
            <div className="panel-title-row">📊 Allowed vs Rejected</div>
            <AllowedRejectedChart data={results} />
          </div>
          <div className="panel">
            <div className="panel-title-row">⚡ Throughput & Response</div>
            <ThroughputChart data={results} />
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="panel" style={{ marginTop: 16 }}>
          <div className="panel-title-row">📋 Leaderboard</div>
          <table className="metrics-hist-table">
            <thead>
              <tr><th>Rank</th><th>Algorithm</th><th>Mode</th><th>Req/s</th><th>Success %</th><th>Avg ms</th><th>Policy</th></tr>
            </thead>
            <tbody>
              {[...results].sort((a, b) => b.throughputPerSec - a.throughputPerSec).map((r, i) => (
                <tr key={i} className={i === 0 ? "row-highlight" : ""}>
                  <td>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</td>
                  <td>{r.algorithm}</td>
                  <td><span className={`chip chip--${r.mode === "Adaptive" ? "blue" : "muted"}`}>{r.mode}</span></td>
                  <td className="val-green">{r.throughputPerSec}</td>
                  <td className={r.successRate >= 80 ? "val-green" : r.successRate >= 50 ? "val-amber" : "val-red"}>{r.successRate}%</td>
                  <td>{r.avgResponseTimeMs}</td>
                  <td className="text-muted">{r.adaptivePolicy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!results.length && !loading && (
        <div className="empty-state"><span>⚡</span><p>Click <strong>Benchmark</strong> to compare all algorithms</p></div>
      )}
    </div>
  );
}
