
import { useEffect, useState } from "react";
import axios from "axios";

import {
  ShieldCheck,
  ShieldAlert,
  Activity,
  Database,
  Brain,
  LayoutDashboard,
  BarChart3,
  FileText,
  Server,
  RefreshCw
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import TrafficMonitor from "./TrafficMonitor";
import SecurityAnalytics from "./SecurityAnalytics";
import "./App.css";

const API = "http://127.0.0.1:8000";

function App() {

  const [statistics, setStatistics] = useState(null);
  const [models, setModels] = useState([]);
  const [reports, setReports] = useState([]);
  const [health, setHealth] = useState(null);
  const [activeTab, setActiveTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {

    setLoading(true);
    setError("");

    try {

      const [stats, performance, reportData, healthData] =
        await Promise.all([
          axios.get(`${API}/api/statistics`),
          axios.get(`${API}/api/model-performance`),
          axios.get(`${API}/api/reports`),
          axios.get(`${API}/api/health`)
        ]);

      setStatistics(stats.data);
      setModels(performance.data.models);
      setReports(reportData.data.reports);
      setHealth(healthData.data);

    } catch (err) {

      setError("Unable to connect to CyberPulse backend.");

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const trafficData = statistics
    ? [
        {
          name: "Normal",
          value: statistics.normal_records
        },
        {
          name: "Suspicious",
          value: statistics.suspicious_records
        }
      ]
    : [];

  const modelData = models.map((model) => ({
    name: model.Model,
    Accuracy: Number((model.Accuracy * 100).toFixed(2)),
    Precision: Number((model.Precision * 100).toFixed(2)),
    Recall: Number((model.Recall * 100).toFixed(2)),
    F1: Number((model["F1 Score"] * 100).toFixed(2))
  }));

  const bestModel = models.reduce(
    (best, current) =>
      !best || current["F1 Score"] > best["F1 Score"]
        ? current
        : best,
    null
  );

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Traffic Monitor", icon: Activity },
    { name: "Security Analytics", icon: ShieldAlert },
    { name: "Analytics", icon: BarChart3 },
    { name: "ML Models", icon: Brain },
    { name: "Reports", icon: FileText },
    { name: "System Status", icon: Server }
  ];

  const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-US");

  const formatPercent = (value) =>
    `${(Number(value) * 100).toFixed(2)}%`;

  const cards = [
    {
      title: "Total Records",
      value: formatNumber(statistics?.total_records),
      icon: Database,
      color: "blue"
    },
    {
      title: "Normal Traffic",
      value: formatNumber(statistics?.normal_records),
      icon: ShieldCheck,
      color: "green"
    },
    {
      title: "Suspicious Traffic",
      value: formatNumber(statistics?.suspicious_records),
      icon: ShieldAlert,
      color: "red"
    },
    {
      title: "Benchmark Accuracy",
      value: bestModel
        ? formatPercent(bestModel.Accuracy)
        : "N/A",
      icon: Brain,
      color: "purple"
    }
  ];

  const trafficChart = (

    <div className="chart-card">

      <h3>Network Traffic Distribution</h3>

      <ResponsiveContainer width="100%" height={300}>

        <PieChart>

          <Pie
            data={trafficData}
            dataKey="value"
            nameKey="name"
            innerRadius={75}
            outerRadius={110}
            paddingAngle={3}
          >

            <Cell fill="#22c55e" />
            <Cell fill="#ef4444" />

          </Pie>

          <Tooltip />
          <Legend />

        </PieChart>

      </ResponsiveContainer>

    </div>

  );

  const modelChart = (

    <div className="chart-card">

      <h3>ML Model Performance</h3>

      <ResponsiveContainer width="100%" height={300}>

        <BarChart data={modelData}>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#263449"
          />

          <XAxis
            dataKey="name"
            stroke="#94a3b8"
            fontSize={11}
          />

          <YAxis
            domain={[0, 100]}
            stroke="#94a3b8"
          />

          <Tooltip />
          <Legend />

          <Bar dataKey="Accuracy" fill="#38bdf8" />
          <Bar dataKey="Precision" fill="#22c55e" />
          <Bar dataKey="Recall" fill="#f59e0b" />
          <Bar dataKey="F1" fill="#a78bfa" />

        </BarChart>

      </ResponsiveContainer>

    </div>

  );

  return (

    <div className="dashboard">

      <aside className="sidebar">

        <div className="logo">

          <ShieldCheck size={36} />

          <div>
            <h2>CyberPulse</h2>
            <small>AI SECURITY PLATFORM</small>
          </div>

        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>

          {navigation.map(({ name, icon: Icon }) => (

            <button
              key={name}
              className={
                activeTab === name
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => setActiveTab(name)}
            >

              <Icon size={19} />

              {name}

            </button>

          ))}

        </nav>

        <div className="sidebar-footer">

          <Activity size={18} />

          CyberPulse v1.0

        </div>

      </aside>

      <main className="main-content">

        <header className="header">

          <div>

            <h1>{activeTab}</h1>

            <p>
              Intelligent Threat Detection & Analytics
            </p>

          </div>

          <div className="header-actions">

            <span
              className="status"
              style={
                error
                  ? {
                      color: "#fb7185",
                      background: "#3b1823",
                      borderColor: "#9f1239"
                    }
                  : {}
              }
            >

              {loading
                ? "Connecting..."
                : error
                ? "Backend Offline"
                : "System Online"}

            </span>

            <button
              className="refresh-btn"
              onClick={fetchData}
              disabled={loading}
              aria-label="Refresh dashboard"
            >

              <RefreshCw size={18} />

            </button>

          </div>

        </header>

        {loading ? (

          <div className="message">
            Loading CyberPulse dashboard...
          </div>

        ) : error ? (

          <div className="message">{error}</div>

        ) : (

          <>

            {/* OVERVIEW */}

            {activeTab === "Overview" && (

              <>

                <div className="hero">

                  <ShieldCheck size={44} />

                  <div>

                    <h2>
                      CyberPulse Security Intelligence
                    </h2>

                    <p>
                      Machine learning powered analysis
                      of recorded network traffic.
                    </p>

                  </div>

                </div>

                <div className="stats-grid">

                  {cards.map(
                    ({ title, value, icon: Icon, color }) => (

                      <div
                        className={`stat-card ${color}`}
                        key={title}
                      >

                        <Icon size={26} />

                        <p>{title}</p>

                        <h2>{value}</h2>

                      </div>

                    )
                  )}

                </div>

                <div className="charts-grid">

                  {trafficChart}

                  {modelChart}

                </div>

                <div className="chart-card">

                  <h3>Selected Classification Model</h3>

                  <h2>
                    {bestModel?.Model || "Unavailable"}
                  </h2>

                  <p>
                    Selected using the highest F1-score
                    in the initial dataset benchmark.
                  </p>

                </div>

              </>

            )}

            {/* TRAFFIC MONITOR */}

            {activeTab === "Traffic Monitor" && (

              <TrafficMonitor />

            )}

            {/* SECURITY ANALYTICS */}

            {activeTab === "Security Analytics" && (

              <SecurityAnalytics
                statistics={statistics}
                models={models}
                reports={reports}
              />

            )}

            {/* ANALYTICS */}

            {activeTab === "Analytics" && (

              <div className="charts-grid">

                {trafficChart}

                {modelChart}

              </div>

            )}

            {/* ML MODELS */}

            {activeTab === "ML Models" && (

              <>

                {modelChart}

                <div className="chart-card table-container">

                  <h3>Model Comparison</h3>

                  <table>

                    <thead>

                      <tr>

                        <th>Model</th>
                        <th>Accuracy</th>
                        <th>Precision</th>
                        <th>Recall</th>
                        <th>F1 Score</th>

                      </tr>

                    </thead>

                    <tbody>

                      {models.map((model) => (

                        <tr key={model.Model}>

                          <td>{model.Model}</td>

                          <td>
                            {formatPercent(model.Accuracy)}
                          </td>

                          <td>
                            {formatPercent(model.Precision)}
                          </td>

                          <td>
                            {formatPercent(model.Recall)}
                          </td>

                          <td>
                            {formatPercent(model["F1 Score"])}
                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                  <p>
                    Evaluation: Initial random-split benchmark.
                  </p>

                </div>

              </>

            )}

            {/* REPORTS */}

            {activeTab === "Reports" && (

              <div className="reports-grid">

                {reports.map((report) => (

                  <div
                    className="report-card"
                    key={report.name}
                  >

                    <h3>
                      {report.name.replaceAll("_", " ")}
                    </h3>

                    <img
                      src={`${API}${report.url}`}
                      alt={report.name}
                    />

                    <a
                      href={`${API}${report.url}`}
                      target="_blank"
                      rel="noreferrer"
                    >

                      View Full Report

                    </a>

                  </div>

                ))}

              </div>

            )}

            {/* SYSTEM STATUS */}

            {activeTab === "System Status" && (

              <div className="chart-card">

                <h3>System Health</h3>

                <p>
                  Backend: {health?.backend || "Unknown"}
                </p>

                <p>
                  XGBoost:{" "}
                  {health?.xgboost
                    ? "Available"
                    : "Unavailable"}
                </p>

                <p>
                  Isolation Forest:{" "}
                  {health?.isolation_forest
                    ? "Available"
                    : "Unavailable"}
                </p>

                <p>Dataset: CIC-IDS2017</p>

                <p>Backend Framework: FastAPI</p>

                <p>Frontend Framework: React.js</p>

                <p>
                  Monitoring Mode: Recorded Dataset Replay
                </p>

              </div>

            )}

          </>

        )}

        <footer>

          CyberPulse © 2026 | AI-Powered Network Security
          Research

        </footer>

      </main>

    </div>

  );

}

export default App;
