import PropTypes from "prop-types";
import "./ResultTable.css";

const COLS = [
  { key: "algorithm",        label: "Algorithm" },
  { key: "mode",             label: "Mode" },
  { key: "role",             label: "Role" },
  { key: "effectiveLimit",   label: "Limit" },
  { key: "totalRequests",    label: "Total" },
  { key: "allowed",          label: "Allowed" },
  { key: "rejected",         label: "Rejected" },
  { key: "successRate",      label: "Success %" },
  { key: "throughputPerSec", label: "Req/s" },
  { key: "avgResponseTimeMs",label: "Avg ms" },
  { key: "adaptivePolicy",   label: "Policy" },
];

export default function ResultTable({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="table-empty">
        <span>⚡</span>
        <p>Run a comparison to see results here</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="result-table">
        <thead>
          <tr>
            {COLS.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className={row.mode === "Adaptive" ? "row-adaptive" : ""}>
              {COLS.map((c) => {
                const val = row[c.key];
                return (
                  <td key={c.key}>
                    {c.key === "mode" ? (
                      <span className={`mode-badge mode-badge--${val.toLowerCase()}`}>
                        {val}
                      </span>
                    ) : c.key === "allowed" ? (
                      <span className="val-green">{val}</span>
                    ) : c.key === "rejected" ? (
                      <span className="val-red">{val}</span>
                    ) : c.key === "successRate" ? (
                      <span className={val >= 80 ? "val-green" : val >= 50 ? "val-amber" : "val-red"}>
                        {val}%
                      </span>
                    ) : (
                      val ?? "—"
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

ResultTable.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      algorithm: PropTypes.string,
      mode: PropTypes.string,
      role: PropTypes.string,
      effectiveLimit: PropTypes.number,
      totalRequests: PropTypes.number,
      allowed: PropTypes.number,
      rejected: PropTypes.number,
      successRate: PropTypes.number,
      throughputPerSec: PropTypes.number,
      avgResponseTimeMs: PropTypes.number,
      adaptivePolicy: PropTypes.string,
    })
  ),
};

ResultTable.defaultProps = {
  data: [],
};
