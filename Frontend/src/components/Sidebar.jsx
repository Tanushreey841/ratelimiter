import PropTypes from "prop-types";
import "./Sidebar.css";

const NAV_ITEMS = [
  { id: "dashboard", icon: "⊞", label: "Dashboard" },
  { id: "algorithms", icon: "⚙", label: "Algorithms" },
  { id: "simulator", icon: "▶", label: "Simulator" },
  { id: "metrics", icon: "📊", label: "System Metrics" },
  { id: "logs", icon: "📋", label: "Logs" },
  { id: "performance", icon: "⚡", label: "Performance" },
  { id: "alerts", icon: "🔔", label: "Alerts" },
  { id: "settings", icon: "⚙", label: "Settings" },
  { id: "apidocs", icon: "📄", label: "API Docs" },
];

export default function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">⚡</div>
        <span className="sidebar-title">RateLimiter</span>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`sidebar-item ${activePage === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
            {activePage === item.id && <span className="sidebar-active-dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-version">v1.0.0</div>
        <div className="sidebar-stack">Spring Boot + Redis</div>
      </div>
    </aside>
  );
}

Sidebar.propTypes = {
  activePage: PropTypes.string.isRequired,
  onNavigate: PropTypes.func.isRequired,
};

Sidebar.defaultProps = {
  activePage: "dashboard",
};
