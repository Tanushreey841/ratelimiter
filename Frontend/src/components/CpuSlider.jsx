import { useState } from "react";
import PropTypes from "prop-types";
import { simulateCpu } from "../api/api";
import "../components/CupSlider.css";

/**
 * Controls POST /api/simulate-cpu → SystemUtil.setSimulatedCpuLoad()
 *
 * The backend SystemUtil stores a simulatedCpuLoad (0.0–1.0).
 * When set, RateLimiterConfig.applyAdaptiveReduction() uses it instead of JVM CPU.
 *
 * Thresholds (from RateLimiterConfig.java):
 *   cpuLoad < 0.40  → Full Limit   (no reduction)
 *   cpuLoad < 0.70  → Reduced 20%  (baseLimit × 0.80)
 *   cpuLoad >= 0.70 → Reduced 40%  (baseLimit × 0.60)
 *
 * Pass -1.0 to revert to real JVM OS bean CPU reading.
 */

const THRESHOLDS = [
  { max: 40,  label: "Full Limit (< 40%)",    color: "green",  factor: "100%" },
  { max: 70,  label: "Reduced 20% (40–70%)",  color: "amber",  factor: "×0.80" },
  { max: 101, label: "Reduced 40% (> 70%)",   color: "red",    factor: "×0.60" },
];

function getZone(pct) {
  return THRESHOLDS.find((t) => pct < t.max) ?? THRESHOLDS[2];
}

export default function CpuSlider({ onUpdate }) {
  const [value, setValue]     = useState(20);     // 0–100 %
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const zone = getZone(value);

  const handleApply = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      // Backend expects 0.0–1.0
      const res = await simulateCpu(value / 100);
      setFeedback({
        type: "ok",
        msg: `Set to ${value}% → policy: ${res.policy}`,
      });
      onUpdate?.();
    } catch (e) {
      setFeedback({ type: "err", msg: `Failed: ${e.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      // -1.0 tells SystemUtil to use real JVM OS bean CPU
      const res = await simulateCpu(-1.0);
      setValue(20);
      setFeedback({ type: "ok", msg: `Reset to real CPU → ${res.policy}` });
      onUpdate?.();
    } catch (e) {
      setFeedback({ type: "err", msg: `Reset failed: ${e.message}` });
    } finally {
      setLoading(false);
    }
  };

  // Show what effectiveLimit looks like for each role at this CPU
  const ROLE_LIMITS = { GUEST: 10, USER: 20, PREMIUM: 30 };
  const factor = value < 40 ? 1.0 : value < 70 ? 0.80 : 0.60;

  return (
    <div className="cpu-slider-card">
      <div className="cpu-slider-header">
        <span className="cpu-slider-title">CPU Simulation</span>
        <span className={`cpu-policy-badge cpu-policy-badge--${zone.color}`}>
          {zone.label}
        </span>
      </div>

      <div className="cpu-slider-track-row">
        <span className="cpu-slider-val">{value}%</span>
        <input
          type="range" min={0} max={100} value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          className="cpu-range"
        />
      </div>

      {/* Threshold markers */}
      <div className="cpu-slider-zones">
        <span className="zone zone--green">Full &lt;40%</span>
        <span className="zone zone--amber">−20% · 40–70%</span>
        <span className="zone zone--red">−40% · &gt;70%</span>
      </div>

      {/* Preview effective limits per role */}
      <div className="cpu-limits-preview">
        <div className="cpu-limits-label">Effective limits at {value}% CPU:</div>
        <div className="cpu-limits-row">
          {Object.entries(ROLE_LIMITS).map(([role, base]) => (
            <div key={role} className="cpu-limit-item">
              <span className="cpu-limit-role">{role}</span>
              <span className="cpu-limit-val">
                {base} → <strong>{Math.max(1, Math.floor(base * factor))}</strong>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="cpu-slider-actions">
        <button className="btn-apply" onClick={handleApply} disabled={loading}>
          {loading ? "Applying…" : "Apply"}
        </button>
        <button className="btn-reset" onClick={handleReset} disabled={loading}>
          Reset to Real CPU
        </button>
      </div>

      {feedback && (
        <div className={`cpu-feedback cpu-feedback--${feedback.type}`}>
          {feedback.msg}
        </div>
      )}
    </div>
  );
}

CpuSlider.propTypes = { onUpdate: PropTypes.func };
CpuSlider.defaultProps = { onUpdate: () => {} };
