import "./PageShared.css";

// ─── Alerts ────────────────────────────────────────────────────────────────
const SAMPLE_ALERTS = [
  { id: 1, level: "red",   icon: "🔴", title: "High Rejection Rate",      msg: "Rejection rate exceeded 20% in the last minute.",       time: "Just now" },
  { id: 2, level: "amber", icon: "🟡", title: "CPU Load Elevated",         msg: "CPU load is at 68% — approaching adaptive threshold.",   time: "2 min ago" },
  { id: 3, level: "blue",  icon: "🔵", title: "Algorithm Switched",        msg: "Adaptive Token Bucket activated due to load spike.",     time: "5 min ago" },
  { id: 4, level: "green", icon: "🟢", title: "System Recovered",          msg: "CPU returned to normal. Full rate limits restored.",     time: "12 min ago" },
  { id: 5, level: "amber", icon: "🟡", title: "Burst Traffic Detected",    msg: "User user_99 sent 85 requests in under 2 seconds.",      time: "18 min ago" },
];

export function Alerts() {
  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">Alerts</h2>
        <p className="page-sub">System events and rate limiter notifications</p>
      </div>
      <div className="alerts-list">
        {SAMPLE_ALERTS.map(a => (
          <div key={a.id} className={`alert-card alert-card--${a.level}`}>
            <span className="alert-icon">{a.icon}</span>
            <div className="alert-body">
              <div className="alert-title">{a.title}</div>
              <div className="alert-msg">{a.msg}</div>
            </div>
            <span className="alert-time">{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Settings ──────────────────────────────────────────────────────────────
export function Settings() {
  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">Settings</h2>
        <p className="page-sub">Backend configuration reference for your Spring Boot app</p>
      </div>
      <div className="settings-grid">
        <SettingGroup title="Default Rate Limits" items={[
          { key: "GUEST limit",      val: "10 req / min" },
          { key: "USER limit",       val: "30 req / min" },
          { key: "PREMIUM limit",    val: "100 req / min" },
          { key: "Window duration",  val: "60 000 ms" },
        ]} />
        <SettingGroup title="Adaptive Thresholds" items={[
          { key: "Low CPU (< 40%)",  val: "Full limit (100%)" },
          { key: "Med CPU (40–70%)", val: "Reduced 20%" },
          { key: "High CPU (> 70%)", val: "Reduced 40%" },
        ]} />
        <SettingGroup title="Backend Endpoints" items={[
          { key: "Metrics",          val: "GET /api/metrics" },
          { key: "Compare",          val: "POST /api/compare" },
          { key: "Simulate CPU",     val: "POST /api/simulate-cpu" },
          { key: "Health",           val: "GET /api/health" },
        ]} />
        <SettingGroup title="Infrastructure" items={[
          { key: "Framework",        val: "Spring Boot 3.x" },
          { key: "Cache",            val: "Redis" },
          { key: "Frontend",         val: "React 18 + Vite" },
          { key: "Charts",           val: "Recharts" },
        ]} />
      </div>
    </div>
  );
}

function SettingGroup({ title, items }) {
  return (
    <div className="panel setting-group">
      <div className="panel-title-row">{title}</div>
      {items.map(i => (
        <div key={i.key} className="setting-row">
          <span className="setting-key">{i.key}</span>
          <span className="setting-val">{i.val}</span>
        </div>
      ))}
    </div>
  );
}

// ─── API Docs ───────────────────────────────────────────────────────────────
const ENDPOINTS = [
  {
    method: "GET", path: "/api/health", color: "green",
    desc: "Health check — returns 200 if the service is up.",
    response: `{ "status": "UP" }`,
    body: null,
  },
  {
    method: "GET", path: "/api/metrics", color: "green",
    desc: "Returns current system metrics including CPU load, adaptive policy and window duration.",
    response: `{\n  "cpuLoad": 42,\n  "adaptivePolicy": "FULL_LIMIT",\n  "windowDurationMs": 60000,\n  "simulatedCpu": -1\n}`,
    body: null,
  },
  {
    method: "POST", path: "/api/compare", color: "blue",
    desc: "Runs a burst of requests through all algorithms and returns a comparison result per algorithm × mode.",
    body: `{\n  "userId": "user_1",\n  "role": "USER",\n  "totalRequests": 30,\n  "delayMs": 0\n}`,
    response: `[\n  {\n    "algorithm": "Token Bucket",\n    "mode": "Static",\n    "allowed": 28,\n    "rejected": 2,\n    "successRate": 93.3,\n    "throughputPerSec": 280,\n    "avgResponseTimeMs": 4,\n    "effectiveLimit": 30,\n    "adaptivePolicy": "FULL_LIMIT"\n  },\n  ...\n]`,
  },
  {
    method: "POST", path: "/api/simulate-cpu", color: "blue",
    desc: "Override the simulated CPU load for adaptive testing. Pass -1 to use real CPU.",
    body: `{ "cpuLoad": 0.75 }`,
    response: `{ "message": "CPU simulation set to 75.0%" }`,
  },
];

export function ApiDocs() {
  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">API Documentation</h2>
        <p className="page-sub">All endpoints exposed by the Spring Boot rate limiter backend</p>
      </div>
      <div className="api-list">
        {ENDPOINTS.map(e => (
          <div key={e.path} className="panel api-card">
            <div className="api-card__header">
              <span className={`method-badge method-badge--${e.color}`}>{e.method}</span>
              <code className="api-path">{e.path}</code>
            </div>
            <p className="api-desc">{e.desc}</p>
            {e.body && (
              <div className="code-block">
                <div className="code-block__label">Request Body</div>
                <pre>{e.body}</pre>
              </div>
            )}
            <div className="code-block">
              <div className="code-block__label">Response</div>
              <pre>{e.response}</pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
