import { useState, useEffect, useCallback } from "react";
import { fetchMetrics, runComparison } from "../api/api";
import SummaryCards from "../components/SummaryCards";
import CpuSlider from "../components/CpuSlider";
import {
  AllowedRejectedChart,
  ThroughputChart,
  SuccessRateChart,
} from "../components/Charts";
import ResultTable from "../components/ResultTable";
import Loading from "../components/Loading";
import "./dashboard.css";

/**
 * Dashboard wires together the full Java backend:
 *
 * GET  /api/metrics     → SummaryCards (cpu, policy, window, simulatedCpu)
 * POST /api/compare     → ResultTable + 3 Charts
 * POST /api/simulate-cpu → CpuSlider
 *
 * Roles from UserRole.java:       GUEST(10) | USER(20) | PREMIUM(30)
 * Algorithms from RateLimitService: FixedWindow | SlidingWindow | TokenBucket
 * Results: 6 rows = 3 algorithms × 2 modes (Static + Adaptive)
 */

const ROLES = [
  { id: "GUEST",   limit: 10 },
  { id: "USER",    limit: 20 },
  { id: "PREMIUM", limit: 30 },
];

export default function Dashboard() {
  const [metrics, setMetrics]           = useState(null);
  const [results, setResults]           = useState([]);
  const [loading, setLoading]           = useState(false);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [error, setError]               = useState(null);

  // POST /api/compare fields
  const [userId, setUserId]             = useState("user_demo");
  const [role, setRole]                 = useState("USER");
  const [totalRequests, setTotalRequests] = useState(30);
  const [delayMs, setDelayMs]           = useState(0);

  const loadMetrics = useCallback(async () => {
    try {
      const m = await fetchMetrics();
      setMetrics(m);
    } catch {
      setMetrics(null);
    } finally {
      setMetricsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMetrics();
    const id = setInterval(loadMetrics, 5000);
    return () => clearInterval(id);
  }, [loadMetrics]);

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    try {
      // Sends { userId, role, totalRequests, delayMs } to ApiController.runComparison()
      const data = await runComparison({ userId, role, totalRequests, delayMs });
      setResults(data);
    } catch (e) {
      setError(`Backend unreachable: ${e.message}. Ensure Spring Boot is running on :8080`);
    } finally {
      setLoading(false);
    }
  };

  // Best = highest throughputPerSec across all 6 result rows
  const bestAlgo = results.length
    ? results.reduce((b, c) => c.throughputPerSec > b.throughputPerSec ? c : b)
    : null;

  const selectedRole = ROLES.find((r) => r.id === role);

  return (
    <div className="dashboard">

      {/* ── Metrics strip ─────────────────────────────────── */}
      {metricsLoading
        ? <Loading message="Fetching metrics from /api/metrics…" />
        : <SummaryCards metrics={metrics} />
      }

      {/* ── Main top grid ─────────────────────────────────── */}
      <div className="dash-grid">

        {/* Traffic Simulator — maps to POST /api/compare */}
        <section className="dash-panel dash-panel--sim">
          <div className="panel-header">
            <span className="panel-title">🧪 Traffic Simulator</span>
            <span className="panel-subtitle">POST /api/compare</span>
          </div>

          <div className="sim-form">
            <div className="form-row">
              <label className="form-label">User ID
                <span className="form-hint">experiment key</span>
              </label>
              <input className="form-input" value={userId}
                onChange={(e) => setUserId(e.target.value)} placeholder="user_demo" />
            </div>

            <div className="form-row">
              <label className="form-label">Role
                <span className="form-hint">base limit in brackets</span>
              </label>
              <div className="role-picker">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    className={`role-btn ${role === r.id ? "active" : ""}`}
                    onClick={() => setRole(r.id)}
                  >
                    {r.id}
                    <span className="role-limit">/{r.limit}</span>
                  </button>
                ))}
              </div>
              {selectedRole && (
                <div className="role-info">
                  Base limit: <strong>{selectedRole.limit} req / {metrics?.windowDurationMs ?? 10000} ms window</strong>
                </div>
              )}
            </div>

            <div className="form-row">
              <label className="form-label">
                Total Requests
                <span className="slider-val-inline">{totalRequests}</span>
              </label>
              <div className="slider-row">
                <input type="range" min={5} max={200} step={5}
                  value={totalRequests}
                  onChange={(e) => setTotalRequests(Number(e.target.value))}
                  className="form-range" />
              </div>
              <div className="form-hint-row">
                Expect ~{Math.min(totalRequests, selectedRole?.limit ?? 20)} allowed in static mode
              </div>
            </div>

            <div className="form-row">
              <label className="form-label">
                Delay between requests
                <span className="slider-val-inline">{delayMs} ms</span>
              </label>
              <div className="slider-row">
                <input type="range" min={0} max={1000} step={50}
                  value={delayMs}
                  onChange={(e) => setDelayMs(Number(e.target.value))}
                  className="form-range" />
              </div>
              <div className="form-hint-row">
                {delayMs === 0 ? "Burst mode — all requests fire instantly" : `Steady mode — ${delayMs}ms gap between requests`}
              </div>
            </div>

            <button className="run-btn" onClick={handleRun} disabled={loading}>
              {loading
                ? <><span className="run-spinner" /> Running 6 experiments…</>
                : "▶ Compare All Algorithms"}
            </button>

            {error && <div className="sim-error">{error}</div>}

            {results.length > 0 && (
              <div className="run-summary">
                ✓ {results.length} results · {results[0]?.totalRequests} requests ·
                role {results[0]?.role} · CPU {results[0]?.cpuLoad}%
              </div>
            )}
          </div>
        </section>

        {/* CPU Control — maps to POST /api/simulate-cpu */}
        <section className="dash-panel dash-panel--cpu">
          <div className="panel-header">
            <span className="panel-title">⚙ CPU Control</span>
            <span className="panel-subtitle">POST /api/simulate-cpu</span>
          </div>
          <CpuSlider onUpdate={loadMetrics} />

          {metrics && (
            <div className="adaptive-info">
              <div className="adaptive-info__row">
                <span>Policy</span>
                <strong className={
                  metrics.adaptivePolicy?.includes("Full")
                    ? "text-green"
                    : metrics.adaptivePolicy?.includes("20")
                    ? "text-amber"
                    : "text-red"
                }>{metrics.adaptivePolicy}</strong>
              </div>
              <div className="adaptive-info__row">
                <span>CPU Load</span>
                <strong className={
                  metrics.cpuLoad < 40 ? "text-green"
                  : metrics.cpuLoad < 70 ? "text-amber" : "text-red"
                }>{metrics.cpuLoad}%</strong>
              </div>
              <div className="adaptive-info__row">
                <span>Window</span>
                <strong className="text-cyan">{metrics.windowDurationMs} ms</strong>
              </div>
              <div className="adaptive-info__row">
                <span>Simulated CPU</span>
                <strong>{
                  metrics.simulatedCpu === -1
                    ? "Real (JVM OS bean)"
                    : `${Math.round(metrics.simulatedCpu * 100)}% override`
                }</strong>
              </div>
            </div>
          )}
        </section>

        {/* Best Performer */}
        {bestAlgo ? (
          <section className="dash-panel dash-panel--winner">
            <div className="panel-header">
              <span className="panel-title">🏆 Best Performer</span>
              <span className="panel-subtitle">by throughput</span>
            </div>
            <div className="winner-card">
              <div className="winner-algo">{bestAlgo.algorithm}</div>
              <div className="winner-mode">{bestAlgo.mode} Mode</div>
              <div className="winner-stats">
                <div className="winner-stat">
                  <span className="winner-num text-green">{bestAlgo.throughputPerSec}</span>
                  <span>req/s</span>
                </div>
                <div className="winner-stat">
                  <span className="winner-num text-blue">{bestAlgo.successRate}%</span>
                  <span>success</span>
                </div>
                <div className="winner-stat">
                  <span className="winner-num text-purple">{bestAlgo.avgResponseTimeMs}</span>
                  <span>avg ms</span>
                </div>
              </div>
              <div className="winner-limits">
                Base {bestAlgo.baseLimit} → Effective {bestAlgo.effectiveLimit}
              </div>
              <div className="winner-policy">{bestAlgo.adaptivePolicy}</div>
              <div className="winner-duration">
                Experiment: {bestAlgo.totalDurationMs} ms total
              </div>
            </div>
          </section>
        ) : (
          <section className="dash-panel dash-panel--winner dash-panel--empty">
            <div className="panel-header">
              <span className="panel-title">🏆 Best Performer</span>
            </div>
            <div className="empty-hint">Run a comparison to see results</div>
          </section>
        )}
      </div>

      {/* ── Charts row ──────────────────────────────────────── */}
      {results.length > 0 && (
        <div className="charts-row charts-row--3">
          <section className="dash-panel">
            <div className="panel-header">
              <span className="panel-title">📊 Allowed vs Rejected</span>
            </div>
            <AllowedRejectedChart data={results} />
          </section>
          <section className="dash-panel">
            <div className="panel-header">
              <span className="panel-title">⚡ Throughput &amp; Response</span>
            </div>
            <ThroughputChart data={results} />
          </section>
          <section className="dash-panel">
            <div className="panel-header">
              <span className="panel-title">✅ Success Rate</span>
            </div>
            <SuccessRateChart data={results} />
          </section>
        </div>
      )}

      {/* ── Result table ─────────────────────────────────────── */}
      <section className="dash-panel dash-panel--table">
        <div className="panel-header">
          <span className="panel-title">📋 Full Comparison Results</span>
          {results.length > 0 && (
            <span className="panel-badge">
              {results.length} rows · 3 algorithms × 2 modes
            </span>
          )}
        </div>
        <ResultTable data={results} />
      </section>

    </div>
  );
}
