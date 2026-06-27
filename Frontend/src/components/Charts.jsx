import PropTypes from "prop-types";
import {
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell,
  ReferenceLine,
} from "recharts";
import "./Charts.css";

/**
 * Charts consume the result array from POST /api/compare.
 *
 * Each record has:
 *   algorithm        → "FixedWindow" | "SlidingWindow" | "TokenBucket"
 *   mode             → "Static" | "Adaptive"
 *   allowed / rejected / successRate
 *   throughputPerSec / avgResponseTimeMs
 *   cpuLoad / adaptivePolicy / effectiveLimit
 */

const ALGO_COLORS = {
  FixedWindow:   "#3b82f6",
  SlidingWindow: "#8b5cf6",
  TokenBucket:   "#10b981",
};

const MODE_STYLE = {
  Static:   { opacity: 1   },
  Adaptive: { opacity: 0.7 },
};

// Short label for X axis
function shortLabel(row) {
  const algo = row.algorithm
    .replace("Window", "Win")
    .replace("Bucket", "Bkt");
  return `${algo}\n${row.mode[0]}`;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__label">{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="chart-tooltip__row" style={{ color: p.color }}>
          <span>{p.name}:</span>
          <strong>
            {typeof p.value === "number" ? p.value.toFixed(2) : p.value}
          </strong>
        </div>
      ))}
    </div>
  );
};

CustomTooltip.propTypes = {
  active:  PropTypes.bool,
  label:   PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  payload: PropTypes.arrayOf(PropTypes.shape({
    name:  PropTypes.string,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    color: PropTypes.string,
  })),
};
CustomTooltip.defaultProps = { active: false, label: "", payload: [] };

/* ── Allowed vs Rejected ─────────────────────────────────────────────── */
export function AllowedRejectedChart({ data }) {
  if (!data?.length) return <div className="chart-empty">Run a comparison to see data</div>;

  const chartData = data.map((d) => ({
    name: shortLabel(d),
    Allowed:  d.allowed,
    Rejected: d.rejected,
    _algo:    d.algorithm,
    _mode:    d.mode,
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chartData} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.08)" />
        <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} />
        <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
        <Bar dataKey="Allowed" radius={[4, 4, 0, 0]}>
          {chartData.map((entry, i) => (
            <Cell
              key={i}
              fill={ALGO_COLORS[entry._algo] ?? "#3b82f6"}
              opacity={MODE_STYLE[entry._mode]?.opacity ?? 1}
            />
          ))}
        </Bar>
        <Bar dataKey="Rejected" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.7} />
      </BarChart>
    </ResponsiveContainer>
  );
}

AllowedRejectedChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.shape({
    algorithm: PropTypes.string,
    mode:      PropTypes.string,
    allowed:   PropTypes.number,
    rejected:  PropTypes.number,
  })),
};
AllowedRejectedChart.defaultProps = { data: [] };

/* ── Throughput & Avg Response Time ──────────────────────────────────── */
export function ThroughputChart({ data }) {
  if (!data?.length) return <div className="chart-empty">No data yet</div>;

  const chartData = data.map((d) => ({
    name:             shortLabel(d),
    "Throughput (req/s)":    d.throughputPerSec,
    "Avg Response (ms)":     d.avgResponseTimeMs,
    _algo: d.algorithm,
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={chartData} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.08)" />
        <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} />
        <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
        <Line type="monotone" dataKey="Throughput (req/s)"
          stroke="#3b82f6" strokeWidth={2}
          dot={{ r: 4, fill: "#3b82f6" }} activeDot={{ r: 6 }} />
        <Line type="monotone" dataKey="Avg Response (ms)"
          stroke="#8b5cf6" strokeWidth={2}
          dot={{ r: 4, fill: "#8b5cf6" }} activeDot={{ r: 6 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

ThroughputChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.shape({
    algorithm:         PropTypes.string,
    mode:              PropTypes.string,
    throughputPerSec:  PropTypes.number,
    avgResponseTimeMs: PropTypes.number,
  })),
};
ThroughputChart.defaultProps = { data: [] };

/* ── Success Rate by Algorithm (grouped bar) ─────────────────────────── */
export function SuccessRateChart({ data }) {
  if (!data?.length) return <div className="chart-empty">No data yet</div>;

  const chartData = data.map((d) => ({
    name:         shortLabel(d),
    "Success %":  d.successRate,
    "Eff. Limit": d.effectiveLimit,
    _algo: d.algorithm,
    _mode: d.mode,
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chartData} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.08)" />
        <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} />
        <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 11 }} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
        <ReferenceLine y={80} stroke="#10b981" strokeDasharray="4 2" label={{ value: "80%", fill: "#10b981", fontSize: 10 }} />
        <Bar dataKey="Success %" radius={[4, 4, 0, 0]}>
          {chartData.map((entry, i) => (
            <Cell
              key={i}
              fill={ALGO_COLORS[entry._algo] ?? "#3b82f6"}
              opacity={entry._mode === "Adaptive" ? 0.7 : 1}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

SuccessRateChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.shape({
    algorithm:   PropTypes.string,
    mode:        PropTypes.string,
    successRate: PropTypes.number,
  })),
};
SuccessRateChart.defaultProps = { data: [] };
