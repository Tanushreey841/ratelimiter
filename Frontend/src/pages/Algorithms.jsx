import "./PageShared.css";

/**
 * Describes the 3 concrete limiter classes in the Java backend.
 * Details sourced directly from the Javadoc in each limiter file.
 */
const ALGORITHMS = [
  {
    name: "Fixed Window",
    javaClass: "FixedWindowLimiter.java",
    color: "blue",
    icon: "🪟",
    description:
      "Divides time into fixed windows (e.g. 0–10 s, 10–20 s). Each window has its own counter per userId. Once the limit is reached all requests are rejected until the next window starts.",
    implementation: "ConcurrentHashMap<String, WindowState> — stores windowStart + count per user.",
    pros: ["Simple and memory-efficient", "Predictable window reset times", "Low overhead per request"],
    cons: [
      "Boundary burst: up to 2× limit at window edge",
      "Sudden reset can spike traffic",
    ],
    useCase: "Best for simple quota enforcement where precision isn't critical.",
    dataField: "FixedWindow",
  },
  {
    name: "Sliding Window",
    javaClass: "SlidingWindowLimiter.java",
    color: "purple",
    icon: "📜",
    description:
      "Stores the exact timestamp of every request in a Deque. On each call, timestamps outside the rolling window are evicted. The count of remaining timestamps determines allow/reject.",
    implementation: "ConcurrentHashMap<String, Deque<Long>> — per-user timestamp log.",
    pros: ["No boundary burst problem", "Smooth and accurate", "Consistent rate distribution"],
    cons: [
      "Higher memory: stores one Long per request",
      "Slightly more CPU than Fixed Window",
    ],
    useCase: "Best for APIs requiring consistent and accurate rate distribution.",
    dataField: "SlidingWindow",
  },
  {
    name: "Token Bucket",
    javaClass: "TokenBucketLimiter.java",
    color: "green",
    icon: "🪣",
    description:
      "Each user has a virtual bucket holding up to `limit` tokens. Tokens refill continuously at `limit / windowMs` tokens per millisecond. Each request consumes one token; empty bucket = rejected.",
    implementation: "ConcurrentHashMap<String, BucketState> — stores current tokens + lastRefillTime.",
    pros: ["Handles burst traffic up to bucket capacity", "Smooth average throughput", "Expected best performer on burst workloads"],
    cons: [
      "Burst can still overwhelm downstream services",
      "Slightly more complex refill math",
    ],
    useCase: "Best for burst-tolerant APIs (uploads, batch jobs).",
    dataField: "TokenBucket",
  },
];

const ROLE_LIMITS = [
  { role: "GUEST",   limit: 10, color: "blue"   },
  { role: "USER",    limit: 20, color: "cyan"    },
  { role: "PREMIUM", limit: 30, color: "green"   },
];

const CPU_THRESHOLDS = [
  { range: "CPU < 40%",    label: "Full Limit",    factor: "×1.00", color: "green" },
  { range: "CPU 40–70%",   label: "Reduced 20%",   factor: "×0.80", color: "amber" },
  { range: "CPU > 70%",    label: "Reduced 40%",   factor: "×0.60", color: "red"   },
];

export default function Algorithms() {
  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">Rate Limiting Algorithms</h2>
        <p className="page-sub">
          3 concrete limiter classes · 2 modes each (Static + Adaptive) · Window = 10 000 ms
        </p>
      </div>

      {/* ── User Role Limits (UserRole.java) ────────────── */}
      <div className="panel" style={{ marginBottom: 4 }}>
        <div className="panel-title-row">👤 UserRole.java — Base Limits per Role</div>
        <div className="role-limits-row">
          {ROLE_LIMITS.map((r) => (
            <div key={r.role} className={`role-limit-card role-limit-card--${r.color}`}>
              <div className="rl-role">{r.role}</div>
              <div className="rl-limit">{r.limit}</div>
              <div className="rl-unit">req / window</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Adaptive Thresholds (RateLimiterConfig.java) ── */}
      <div className="panel" style={{ marginBottom: 4 }}>
        <div className="panel-title-row">⚙ RateLimiterConfig.java — Adaptive CPU Thresholds</div>
        <div className="threshold-row">
          {CPU_THRESHOLDS.map((t) => (
            <div key={t.range} className={`threshold-card threshold-card--${t.color}`}>
              <div className="th-range">{t.range}</div>
              <div className="th-label">{t.label}</div>
              <div className="th-factor">{t.factor}</div>
            </div>
          ))}
        </div>
        <div className="threshold-note">
          Window fixed at <strong>10 000 ms</strong> (WINDOW_DURATION_MS in RateLimiterConfig).
          Adaptive mode reads <strong>SystemUtil.getCpuLoad()</strong> — uses simulated value if set via dashboard.
        </div>
      </div>

      {/* ── Algorithm Cards ───────────────────────────────── */}
      <div className="algo-grid">
        {ALGORITHMS.map((a) => (
          <div key={a.name} className={`algo-card algo-card--${a.color}`}>
            <div className="algo-card__top">
              <span className="algo-icon">{a.icon}</span>
              <div>
                <span className={`algo-badge algo-badge--${a.color}`}>{a.name}</span>
                <div className="algo-class">{a.javaClass}</div>
              </div>
            </div>
            <p className="algo-desc">{a.description}</p>
            <div className="algo-impl">
              <span className="algo-impl__label">Implementation: </span>
              {a.implementation}
            </div>
            <div className="algo-lists">
              <div>
                <div className="algo-list-title text-green">✓ Pros</div>
                <ul className="algo-list">
                  {a.pros.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </div>
              <div>
                <div className="algo-list-title text-red">✗ Cons</div>
                <ul className="algo-list">
                  {a.cons.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
            </div>
            <div className="algo-usecase">
              <span className="algo-usecase__label">Best for: </span>{a.useCase}
            </div>
            <div className="algo-field">
              Result field: <code>{a.dataField}</code>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
