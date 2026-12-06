import { API_BASE_URL } from "./config";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ShieldCheck,
  ShieldAlert,
  Activity,
  Brain,
  LayoutDashboard,
  BarChart3,
  FileText,
  Server,
  RefreshCw,
  ArrowUpRight,
  Database,
  Layers3,
  Fingerprint
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from "recharts";

import TrafficMonitor from "./TrafficMonitor";
import SecurityAnalytics from "./SecurityAnalytics";
import "./App.css";

const API = API_BASE_URL;;

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Traffic Monitor", icon: Activity },
  { name: "Security Analytics", icon: ShieldAlert },
  { name: "Analytics", icon: BarChart3 },
  { name: "ML Models", icon: Brain },
  { name: "Reports", icon: FileText },
  { name: "System Status", icon: Server }
];

const number = (value) =>
  Number(value || 0).toLocaleString("en-US");

const percent = (value) =>
  `${(Number(value) * 100).toFixed(2)}%`;

function App() {
  const [statistics, setStatistics] = useState(null);
  const [models, setModels] = useState([]);
  const [reports, setReports] = useState([]);
  const [health, setHealth] = useState(null);
  const [activeTab, setActiveTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchData() {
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
    } catch {
      setError(
        "Unable to connect to CyberPulse. Check your backend server."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const rankedModels = [...models].sort(
    (a, b) => b["F1 Score"] - a["F1 Score"]
  );

  const bestModel = rankedModels[0];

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

  const trafficChart = (
    <section className="chart-card composition-card">
      <div className="section-heading">
        <div>
          <span className="eyebrow">DATA INSIGHTS</span>
          <h3>Traffic composition</h3>
        </div>
        <Layers3 size={20} />
      </div>

      <div className="donut-wrapper">
        <ResponsiveContainer width="100%" height={255}>
          <PieChart>
            <Pie
              data={trafficData}
              dataKey="value"
              nameKey="name"
              innerRadius={80}
              outerRadius={108}
              paddingAngle={4}
              cornerRadius={10}
              stroke="none"
              startAngle={90}
              endAngle={-270}
            >
              <Cell fill="#7864d7" />
              <Cell fill="#e6a58f" />
            </Pie>
            <Tooltip formatter={(value) => number(value)} />
          </PieChart>
        </ResponsiveContainer>

        <div className="donut-center">
          <strong>
            {statistics?.normal_percentage ?? 0}%
          </strong>
          <span>Normal traffic</span>
        </div>
      </div>

      <div className="chart-legend">
        <div>
          <span className="legend-dot violet" />
          Normal
        </div>
        <div>
          <span className="legend-dot coral" />
          Suspicious
        </div>
      </div>
    </section>
  );

  const leaderboard = (
    <section className="chart-card leaderboard">
      <div className="section-heading">
        <div>
          <span className="eyebrow">MACHINE INTELLIGENCE</span>
          <h3>Model leaderboard</h3>
        </div>

        <button
          className="icon-button"
          onClick={() => setActiveTab("ML Models")}
          aria-label="View ML models"
        >
          <ArrowUpRight size={20} />
        </button>
      </div>

      {rankedModels.map((model, index) => (
        <div className="model-rank" key={model.Model}>
          <div className="rank-top">
            <span className="rank-number">
              0{index + 1}
            </span>

            <div className="rank-name">
              <strong>{model.Model}</strong>
              <span>
                {index === 0
                  ? "Selected classifier"
                  : "Benchmark model"}
              </span>
            </div>

            <strong className="rank-score">
              {percent(model.Accuracy)}
            </strong>
          </div>

          <div className="progress-track">
            <div
              className={`progress-fill rank-${index}`}
              style={{
                width: `${model.Accuracy * 100}%`
              }}
            />
          </div>
        </div>
      ))}

      <div className="benchmark-note">
        <Fingerprint size={18} />
        Ranked by F1-score · Bars show accuracy
      </div>
    </section>
  );

  const modelChart = (
    <section className="chart-card">
      <div className="section-heading">
        <div>
          <span className="eyebrow">MODEL EVALUATION</span>
          <h3>Performance comparison</h3>
        </div>
        <Brain size={22} />
      </div>

      <ResponsiveContainer width="100%" height={350}>
        <BarChart
          data={modelData}
          barCategoryGap="24%"
        >
          <CartesianGrid
            stroke="#eceaf3"
            vertical={false}
            strokeDasharray="4 4"
          />
          <XAxis
            dataKey="name"
            stroke="#8b859c"
            fontSize={12}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            stroke="#8b859c"
            fontSize={12}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip />
          <Legend />
          <Bar
            dataKey="Accuracy"
            fill="#50409b"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="Precision"
            fill="#8572d9"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="Recall"
            fill="#b9aae9"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="F1"
            fill="#dba68f"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );

  return (
    <div className="dashboard">
      <header className="topbar">
        <button
          className="brand"
          onClick={() => setActiveTab("Overview")}
        >
          <div className="brand-symbol">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2>cyberpulse<span>.</span></h2>
            <small>INTELLIGENCE STUDIO</small>
          </div>
        </button>

        <div className="topbar-actions">
          <span className="edition-label">
            RESEARCH EDITION
          </span>

          <span
            className={`status ${error ? "offline" : ""}`}
          >
            <span className="status-dot" />
            {loading
              ? "Connecting"
              : error
              ? "Backend offline"
              : "System online"}
          </span>

          <button
            className="icon-button"
            onClick={fetchData}
            disabled={loading}
            aria-label="Refresh dashboard"
          >
            <RefreshCw
              size={19}
              className={loading ? "spinning" : ""}
            />
          </button>
        </div>
      </header>

      <div className="navigation-wrapper">
        <nav className="top-navigation">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${
                activeTab === name ? "active" : ""
              }`}
              onClick={() => setActiveTab(name)}
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
        </nav>
      </div>

      <main className="main-content">
        <div className="page-heading">
          <div>
            <span className="eyebrow">
              WORKSPACE /{" "}
              {String(
                navigation.findIndex(
                  (item) => item.name === activeTab
                ) + 1
              ).padStart(2, "0")}
            </span>

            <h1>
              {activeTab === "Overview"
                ? "Intelligence, simplified."
                : activeTab}
            </h1>

            <p>
              A clearer perspective on network security.
            </p>
          </div>

          <div className="dataset-tag">
            <Database size={16} />
            CIC-IDS2017
          </div>
        </div>

        {loading ? (
          <div className="loading-panel">
            <div className="loader" />
            <h3>Preparing your workspace</h3>
            <p>Loading CyberPulse analytics...</p>
          </div>
        ) : error ? (
          <div className="message">
            <ShieldAlert size={35} />
            <h3>Connection unavailable</h3>
            <p>{error}</p>
            <button
              className="primary-button"
              onClick={fetchData}
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="page-content" key={activeTab}>
            {activeTab === "Overview" && (
              <>
                <div className="bento-grid">
                  <section className="intelligence-card">
                    <div className="orb orb-one" />
                    <div className="orb orb-two" />
                    <div className="orb orb-three" />

                    <div className="intelligence-top">
                      <span className="hero-label">
                        <Activity size={17} />
                        NETWORK INTELLIGENCE
                      </span>

                      <Fingerprint size={28} />
                    </div>

                    <div className="intelligence-value">
                      <span className="large-number">
                        {number(statistics?.total_records)}
                      </span>
                      <p>Recorded network flows analyzed</p>
                    </div>

                    <div className="hero-bottom">
                      <div>
                        <span>DATA SOURCE</span>
                        <strong>CIC-IDS2017</strong>
                      </div>

                      <div>
                        <span>ANALYSIS MODE</span>
                        <strong>Recorded dataset</strong>
                      </div>

                      <button
                        className="hero-link"
                        onClick={() =>
                          setActiveTab("Traffic Monitor")
                        }
                        aria-label="Open traffic monitor"
                      >
                        <ArrowUpRight size={24} />
                      </button>
                    </div>
                  </section>

                  <section className="model-highlight">
                    <div className="highlight-top">
                      <div className="highlight-icon">
                        <Brain size={25} />
                      </div>
                      <span>01 / ML</span>
                    </div>

                    <span className="eyebrow">
                      BENCHMARK ACCURACY
                    </span>

                    <h2>
                      {bestModel
                        ? percent(bestModel.Accuracy)
                        : "N/A"}
                    </h2>

                    <div className="highlight-divider" />

                    <h3>{bestModel?.Model || "Unavailable"}</h3>
                    <p>Selected classification model</p>

                    <div className="highlight-footer">
                      <span>F1-score</span>
                      <strong>
                        {bestModel
                          ? percent(bestModel["F1 Score"])
                          : "N/A"}
                      </strong>
                    </div>
                  </section>

                  <section className="traffic-stat">
                    <div className="traffic-stat-top">
                      <div className="metric-icon normal-icon">
                        <ShieldCheck size={23} />
                      </div>

                      <span className="metric-tag">
                        NORMAL
                      </span>
                    </div>

                    <p>Normal network traffic</p>

                    <h2>
                      {number(statistics?.normal_records)}
                    </h2>

                    <div className="progress-track">
                      <div
                        className="progress-fill normal-fill"
                        style={{
                          width: `${
                            statistics?.normal_percentage || 0
                          }%`
                        }}
                      />
                    </div>

                    <div className="metric-bottom">
                      <span>Share of recorded traffic</span>
                      <strong>
                        {statistics?.normal_percentage}%
                      </strong>
                    </div>
                  </section>

                  <section className="traffic-stat">
                    <div className="traffic-stat-top">
                      <div className="metric-icon suspicious-icon">
                        <ShieldAlert size={23} />
                      </div>

                      <span className="metric-tag coral-tag">
                        SUSPICIOUS
                      </span>
                    </div>

                    <p>Suspicious network traffic</p>

                    <h2>
                      {number(statistics?.suspicious_records)}
                    </h2>

                    <div className="progress-track">
                      <div
                        className="progress-fill suspicious-fill"
                        style={{
                          width: `${
                            statistics?.suspicious_percentage || 0
                          }%`
                        }}
                      />
                    </div>

                    <div className="metric-bottom">
                      <span>Share of recorded traffic</span>
                      <strong>
                        {statistics?.suspicious_percentage}%
                      </strong>
                    </div>
                  </section>
                </div>

                <div className="charts-grid">
                  {trafficChart}
                  {leaderboard}
                </div>

                <div className="research-banner">
                  <Fingerprint size={26} />
                  <div>
                    <strong>Built for transparency.</strong>
                    <p>
                      Results reflect an experimental dataset
                      benchmark, not live intrusion detection.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("Reports")}
                  >
                    Explore reports
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </>
            )}

            {activeTab === "Traffic Monitor" && (
              <TrafficMonitor />
            )}

            {activeTab === "Security Analytics" && (
              <SecurityAnalytics
                statistics={statistics}
                models={models}
                reports={reports}
              />
            )}

            {activeTab === "Analytics" && (
              <>
                <div className="charts-grid">
                  {trafficChart}
                  {leaderboard}
                </div>
                {modelChart}
              </>
            )}

            {activeTab === "ML Models" && (
              <>
                {modelChart}

                <section className="chart-card table-container">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">
                        BENCHMARK RESULTS
                      </span>
                      <h3>Model comparison</h3>
                    </div>
                    <Brain size={22} />
                  </div>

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
                      {rankedModels.map((model) => (
                        <tr key={model.Model}>
                          <td>{model.Model}</td>
                          <td>{percent(model.Accuracy)}</td>
                          <td>{percent(model.Precision)}</td>
                          <td>{percent(model.Recall)}</td>
                          <td>
                            {percent(model["F1 Score"])}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <p>
                    Evaluation: Initial random-split benchmark.
                  </p>
                </section>
              </>
            )}

            {activeTab === "Reports" && (
              <div className="reports-grid">
                {reports.map((report, index) => (
                  <article
                    className="report-card"
                    key={report.name}
                  >
                    <span className="eyebrow">
                      RESEARCH REPORT /{" "}
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <h3>
                      {report.name.replaceAll("_", " ")}
                    </h3>

                    <img
                      src={`${API}${report.url}`}
                      alt={report.name}
                      loading="lazy"
                    />

                    <a
                      href={`${API}${report.url}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View full report
                      <ArrowUpRight size={17} />
                    </a>
                  </article>
                ))}
              </div>
            )}

            {activeTab === "System Status" && (
              <section className="chart-card">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">
                      INFRASTRUCTURE
                    </span>
                    <h3>System health</h3>
                  </div>
                  <Server size={23} />
                </div>

                {[
                  ["Backend", health?.backend || "Unknown"],
                  [
                    "XGBoost model",
                    health?.xgboost
                      ? "Available"
                      : "Unavailable"
                  ],
                  [
                    "Isolation Forest model",
                    health?.isolation_forest
                      ? "Available"
                      : "Unavailable"
                  ],
                  ["Dataset", "CIC-IDS2017"],
                  ["Backend framework", "FastAPI"],
                  ["Frontend framework", "React.js"],
                  ["Monitoring", "Recorded dataset replay"]
                ].map(([label, value]) => (
                  <div className="health-row" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </section>
            )}
          </div>
        )}

        <footer>
          <div>
            <strong>cyberpulse.</strong>
            <span> Intelligence Studio © 2026</span>
          </div>
          <span>RESEARCH EDITION / V3.0</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
