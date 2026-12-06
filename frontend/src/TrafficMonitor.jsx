import { API_BASE_URL } from "./config";
import { useEffect, useState } from "react";
import axios from "axios";

import {
  Activity,
  Play,
  Pause,
  RotateCcw,
  Database,
  ShieldCheck,
  ShieldAlert,
  Layers3
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

export default function TrafficMonitor() {
  const [batches, setBatches] = useState([]);
  const [position, setPosition] = useState(0);
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/api/traffic-monitor`)
      .then((response) => {
        setBatches(response.data.batches);
      })
      .catch(() => {
        setError("Unable to load recorded traffic.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!running || batches.length === 0) return;

    const timer = setInterval(() => {
      setPosition((previous) =>
        Math.min(previous + 1, batches.length)
      );
    }, 1500);

    return () => clearInterval(timer);
  }, [running, batches.length]);

  useEffect(() => {
    if (batches.length > 0 && position >= batches.length) {
      setRunning(false);
    }
  }, [position, batches.length]);

  const history = batches.slice(0, position);

  const normal = history.reduce(
    (sum, item) => sum + item.normal, 0
  );

  const suspicious = history.reduce(
    (sum, item) => sum + item.suspicious, 0
  );

  const total = normal + suspicious;

  const progress = batches.length
    ? Math.round(position / batches.length * 100)
    : 0;

  const completed =
    batches.length > 0 && position >= batches.length;

  const status = loading
    ? "Loading"
    : error
    ? "Unavailable"
    : completed
    ? "Completed"
    : running
    ? "Replay running"
    : position === 0
    ? "Ready to start"
    : "Paused";

  const cards = [
    {
      title: "Processed Records",
      value: total.toLocaleString(),
      icon: Database,
      color: "blue"
    },
    {
      title: "Normal Records",
      value: normal.toLocaleString(),
      icon: ShieldCheck,
      color: "green"
    },
    {
      title: "Suspicious Records",
      value: suspicious.toLocaleString(),
      icon: ShieldAlert,
      color: "red"
    },
    {
      title: "Replay Progress",
      value: `${progress}%`,
      icon: Layers3,
      color: "purple"
    }
  ];

  return (
    <>
      <section className="intelligence-card">
        <div className="orb orb-one" />
        <div className="orb orb-two" />
        <div className="orb orb-three" />

        <div className="intelligence-top">
          <span className="hero-label">
            <Activity size={18} />
            TRAFFIC INTELLIGENCE
          </span>

          <span>{status}</span>
        </div>

        <div className="intelligence-value">
          <span className="large-number">
            {total.toLocaleString()}
          </span>

          <p>
            Recorded network flows processed during replay
          </p>
        </div>

        <div className="hero-bottom">
          <div>
            <span>MONITORING MODE</span>
            <strong>Dataset Replay</strong>
          </div>

          <div>
            <span>PROCESSED BATCHES</span>
            <strong>
              {position} / {batches.length}
            </strong>
          </div>

          <div>
            <span>DATA SOURCE</span>
            <strong>CIC-IDS2017</strong>
          </div>
        </div>
      </section>

      {error && (
        <div className="message">
          <ShieldAlert size={30} />
          <p>{error}</p>
        </div>
      )}

      <section
        className="chart-card"
        style={{ marginTop: "24px" }}
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              SIMULATION CONTROLS
            </span>
            <h3>Traffic replay workspace</h3>
          </div>

          <Activity size={23} />
        </div>

        <div className="monitor-controls">
          <button
            onClick={() => setRunning(true)}
            disabled={
              running ||
              completed ||
              loading ||
              batches.length === 0
            }
          >
            <Play size={17} />
            Start Replay
          </button>

          <button
            onClick={() => setRunning(false)}
            disabled={!running}
          >
            <Pause size={17} />
            Pause
          </button>

          <button
            onClick={() => {
              setRunning(false);
              setPosition(0);
            }}
            disabled={loading}
          >
            <RotateCcw size={17} />
            Reset
          </button>

          <span>{status}</span>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill normal-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="metric-bottom">
          <span>Dataset replay completion</span>
          <strong>{progress}%</strong>
        </div>
      </section>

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

      <section className="chart-card">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              NETWORK ACTIVITY
            </span>

            <h3>Traffic activity stream</h3>
          </div>

          <Activity size={24} />
        </div>

        {history.length === 0 ? (
          <div className="loading-panel">
            <Activity size={40} />

            <h3>
              {loading
                ? "Loading recorded traffic"
                : "Your monitoring workspace is ready"}
            </h3>

            <p>
              {error
                ? "Check the backend connection."
                : "Start replay to visualize recorded traffic activity."}
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={380}>
            <AreaChart
              data={history.slice(-20)}
              margin={{
                top: 15,
                right: 15,
                left: 0,
                bottom: 10
              }}
            >
              <defs>
                <linearGradient
                  id="normalGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#7864d7"
                    stopOpacity={0.35}
                  />

                  <stop
                    offset="100%"
                    stopColor="#7864d7"
                    stopOpacity={0.01}
                  />
                </linearGradient>

                <linearGradient
                  id="suspiciousGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#d48b75"
                    stopOpacity={0.30}
                  />

                  <stop
                    offset="100%"
                    stopColor="#d48b75"
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#eceaf3"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="batch"
                stroke="#9388a8"
                fontSize={12}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                stroke="#9388a8"
                fontSize={12}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) =>
                  Number(value).toLocaleString()
                }
                labelFormatter={(label) =>
                  `Batch ${label}`
                }
              />

              <Legend />

              <Area
                type="monotone"
                dataKey="normal"
                name="Normal Traffic"
                stroke="#7864d7"
                strokeWidth={3}
                fill="url(#normalGradient)"
                animationDuration={500}
                activeDot={{ r: 5 }}
              />

              <Area
                type="monotone"
                dataKey="suspicious"
                name="Suspicious Traffic"
                stroke="#d48b75"
                strokeWidth={3}
                fill="url(#suspiciousGradient)"
                animationDuration={500}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </section>

      <div className="research-banner">
        <ShieldCheck size={26} />

        <div>
          <strong>Controlled research environment.</strong>

          <p>
            This monitoring workspace replays existing
            dataset labels. No live network capture is
            performed.
          </p>
        </div>
      </div>
    </>
  );
}
