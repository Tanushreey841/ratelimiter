import { useState } from "react";
import { runComparison } from "../api/api";
import { AllowedRejectedChart, ThroughputChart } from "../components/Charts";
import ResultTable from "../components/ResultTable";
import "./PageShared.css";

const ROLES = ["GUEST", "USER", "PREMIUM"];
const PATTERNS = [
  { id: "burst",  label: "Burst",   desc: "All requests fired instantly" },
  { id: "steady", label: "Steady",  desc: "Evenly spaced with delay" },
  { id: "mixed",  label: "Mixed",   desc: "Burst then slow drip" },
];

export default function Simulator() {
  const [userId, setUserId]           = useState("sim_user");
  const [role, setRole]               = useState("USER");
  const [totalRequests, setTotal]     = useState(30);
  const [delayMs, setDelay]           = useState(0);
  const [pattern, setPattern]         = useState("burst");
  const [results, setResults]         = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    try {
      const effectiveDelay = pattern === "burst" ? 0 : pattern === "steady" ? delayMs || 100 : delayMs;
      const data = await runComparison({ userId, role, totalRequests, delayMs: effectiveDelay });
      setResults(data);
    } catch {
      setError("Cannot reach backend. Ensure Spring Boot is running on :8080");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">Traffic Simulator</h2>
        <p className="page-sub">Configure traffic patterns and compare algorithm behaviour</p>
      </div>

      <div className="sim-layout">
        {/* Config panel */}
        <div className="panel sim-config-panel">
          <div className="panel-title-row">⚙ Simulation Config</div>

          <div className="field">
            <label className="field-label">User ID</label>
            <input className="field-input" value={userId} onChange={e => setUserId(e.target.value)} />
          </div>

          <div className="field">
            <label className="field-label">Role</label>
            <div className="chip-row">
              {ROLES.map(r => (
                <button key={r} className={`chip ${role === r ? "chip--active" : ""}`} onClick={() => setRole(r)}>{r}</button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label">Traffic Pattern</label>
            <div className="pattern-grid">
              {PATTERNS.map(p => (
                <button key={p.id} className={`pattern-btn ${pattern === p.id ? "pattern-btn--active" : ""}`} onClick={() => setPattern(p.id)}>
                  <span className="pattern-name">{p.label}</span>
                  <span className="pattern-desc">{p.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label">Total Requests <span className="field-val">{totalRequests}</span></label>
            <input type="range" min={5} max={200} step={5} value={totalRequests}
              onChange={e => setTotal(Number(e.target.value))} className="field-range" />
          </div>

          {pattern !== "burst" && (
            <div className="field">
              <label className="field-label">Delay Between Requests <span className="field-val">{delayMs} ms</span></label>
              <input type="range" min={0} max={1000} step={50} value={delayMs}
                onChange={e => setDelay(Number(e.target.value))} className="field-range" />
            </div>
          )}

          <button className="run-btn-full" onClick={handleRun} disabled={loading}>
            {loading ? <><span className="spin" /> Running…</> : "▶ Run Simulation"}
          </button>

          {error && <div className="error-box">{error}</div>}
        </div>

        {/* Results */}
        <div className="sim-results">
          {results.length > 0 && (
            <>
              <div className="charts-2col">
                <div className="panel">
                  <div className="panel-title-row">📊 Allowed vs Rejected</div>
                  <AllowedRejectedChart data={results} />
                </div>
                <div className="panel">
                  <div className="panel-title-row">⚡ Throughput & Response</div>
                  <ThroughputChart data={results} />
                </div>
              </div>
              {/* <div className="panel" style={{ marginTop: 16 }}>
                <div className="panel-title-row">📋 Full Results</div>
                <ResultTable data={results} />
              </div> */}
            </>
          )}
          {!results.length && !loading && (
            <div className="empty-state">
              <span>🚀</span>
              <p>Configure your simulation on the left and hit <strong>Run Simulation</strong></p>
            </div>
          )}
          {loading && (
            <div className="empty-state">
              <span className="big-spin">⟳</span>
              <p>Sending requests to all algorithms…</p>
            </div>
          )}
        </div>
        
      </div>
      <div className="panel" style={{ marginTop: 16 }}>
                <div className="panel-title-row">📋 Full Results</div>
                <ResultTable data={results} />
              </div>
    </div>
  );
}
