import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Algorithms from "./pages/Algorithms";
import Simulator from "./pages/Simulator";
import SystemMetrics from "./pages/SystemMetrics";
import Logs from "./pages/Logs";
import Performance from "./pages/Performance";
import { Alerts, Settings, ApiDocs } from "./pages/MiscPages";
import "./App.css";

const PAGES = {
  dashboard:  <Dashboard />,
  algorithms: <Algorithms />,
  simulator:  <Simulator />,
  metrics:    <SystemMetrics />,
  logs:       <Logs />,
  performance:<Performance />,
  alerts:     <Alerts />,
  settings:   <Settings />,
  apidocs:    <ApiDocs />,
};

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div className="app-main">
        <Header />
        <div className="app-content">
          {PAGES[activePage] ?? <Dashboard />}
        </div>
      </div>
    </div>
  );
}
