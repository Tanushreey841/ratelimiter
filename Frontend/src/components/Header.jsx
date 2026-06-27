import { useState, useEffect } from "react";
import "./Header.css";

export default function Header() {
  const [time, setTime] = useState(new Date());
  const [healthy, setHealthy] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    fetch("http://localhost:8080/api/health")
      .then((r) => setHealthy(r.ok))
      .catch(() => setHealthy(false));
  }, []);

  const fmt = time.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="header-title">Adaptive Rate Limiter Dashboard</h1>
      </div>
      <div className="header-right">
        <div className={`status-pill ${healthy ? "healthy" : "error"}`}>
          <span className="status-dot" />
          {healthy ? "System Healthy" : "Backend Offline"}
        </div>
        <div className="header-time">{fmt}</div>
      </div>
    </header>
  );
}
