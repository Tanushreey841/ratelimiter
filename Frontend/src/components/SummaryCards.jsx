import PropTypes from "prop-types";
import "./SummaryCards.css";

/**
 * Maps to GET /api/metrics response from RateLimitService.getSystemMetrics():
 *   cpuLoad         → real number (0-100), e.g. 42
 *   adaptivePolicy  → string from RateLimiterConfig.getAdaptivePolicyLabel()
 *                     "Full Limit (CPU < 40%)"
 *                     "Reduced 20% (CPU 40-70%)"
 *                     "Reduced 40% (CPU > 70%)"
 *   windowDurationMs → long, e.g. 10000 (10-second window)
 *   simulatedCpu    → double: -1.0 = using real CPU, else 0.0–1.0
 */

function policyColor(policy = "") {
  if (policy.includes("Full"))      return "green";
  if (policy.includes("20%"))       return "amber";
  if (policy.includes("40%"))       return "red";
  return "blue";
}

function cpuColor(load) {
  if (load < 40) return "green";
  if (load < 70) return "amber";
  return "red";
}

export default function SummaryCards({ metrics }) {
  // cpuLoad comes back as a percentage (0-100) already rounded by backend
  const cpu            = metrics?.cpuLoad ?? null;
  const policy         = metrics?.adaptivePolicy ?? null;
  const windowMs       = metrics?.windowDurationMs ?? null;
  const simCpu         = metrics?.simulatedCpu;

  // simulatedCpu: -1.0 means real CPU; otherwise 0.0-1.0
  const simLabel =
    simCpu === undefined || simCpu === null
      ? "—"
      : simCpu === -1 || simCpu === -1.0
      ? "Real CPU"
      : `${Math.round(simCpu * 100)}%`;

  return (
    <div className="summary-grid">

      {/* CPU Load — color coded by threshold (from RateLimiterConfig) */}
      <div className={`summary-card summary-card--${cpu !== null ? cpuColor(cpu) : "blue"}`}>
        <div className="summary-card__icon">💻</div>
        <div className="summary-card__body">
          <div className="summary-card__value">
            {cpu !== null ? `${cpu}%` : "—"}
          </div>
          <div className="summary-card__label">CPU Load</div>
          {cpu !== null && (
            <div className="summary-card__bar">
              <div
                className="summary-card__bar-fill"
                style={{
                  width: `${Math.min(cpu, 100)}%`,
                  background:
                    cpu < 40
                      ? "var(--accent-green)"
                      : cpu < 70
                      ? "var(--accent-amber)"
                      : "var(--accent-red)",
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Adaptive Policy — label from RateLimiterConfig.getAdaptivePolicyLabel() */}
      <div className={`summary-card summary-card--${policy ? policyColor(policy) : "purple"}`}>
        <div className="summary-card__icon">🧠</div>
        <div className="summary-card__body">
          <div className="summary-card__value summary-card__value--sm">
            {policy ?? "—"}
          </div>
          <div className="summary-card__label">Adaptive Policy</div>
        </div>
      </div>

      {/* Window Duration — from RateLimiterConfig.WINDOW_DURATION_MS (10 000 ms) */}
      <div className="summary-card summary-card--cyan">
        <div className="summary-card__icon">⏱</div>
        <div className="summary-card__body">
          <div className="summary-card__value">
            {windowMs !== null ? `${windowMs} ms` : "—"}
          </div>
          <div className="summary-card__label">Window Duration</div>
          {windowMs !== null && (
            <div className="summary-card__sublabel">{windowMs / 1000}s rolling window</div>
          )}
        </div>
      </div>

      {/* Simulated CPU — from SystemUtil.simulatedCpuLoad */}
      <div className="summary-card summary-card--amber">
        <div className="summary-card__icon">🔬</div>
        <div className="summary-card__body">
          <div className="summary-card__value">{simLabel}</div>
          <div className="summary-card__label">Simulated CPU</div>
          <div className="summary-card__sublabel">
            {simCpu === -1 || simCpu === -1.0 ? "Using JVM OS bean" : "Dashboard override active"}
          </div>
        </div>
      </div>

    </div>
  );
}

SummaryCards.propTypes = {
  metrics: PropTypes.shape({
    cpuLoad:         PropTypes.number,
    adaptivePolicy:  PropTypes.string,
    windowDurationMs:PropTypes.number,
    simulatedCpu:    PropTypes.number,
  }),
};

SummaryCards.defaultProps = {
  metrics: null,
};
