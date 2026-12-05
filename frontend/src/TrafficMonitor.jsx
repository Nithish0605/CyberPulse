
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Activity,
  Play,
  Pause,
  RotateCcw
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
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get(
      "http://127.0.0.1:8000/api/traffic-monitor"
    )
    .then(response => {
      setBatches(response.data.batches);
    })
    .catch(() => {
      setError("Unable to load recorded traffic.");
    });
  }, []);

  useEffect(() => {

    if (!running || batches.length === 0) return;

    const timer = setInterval(() => {
      setPosition(previous =>
        Math.min(previous + 1, batches.length)
      );
    }, 1500);

    return () => clearInterval(timer);

  }, [running, batches.length]);

  const history = batches.slice(0, position);

  const normal = history.reduce(
    (sum, item) => sum + item.normal, 0
  );

  const suspicious = history.reduce(
    (sum, item) => sum + item.suspicious, 0
  );

  const completed = position >= batches.length;

  return (
    <>
      <div className="hero">
        <Activity size={44} />
        <div>
          <h2>Traffic Monitoring</h2>
          <p>
            Recorded network traffic replay simulation
          </p>
        </div>
      </div>

      {error && <div className="message">{error}</div>}

      <div className="monitor-controls">

        <button
          onClick={() => setRunning(true)}
          disabled={running || completed}
        >
          <Play size={17} /> Start Replay
        </button>

        <button onClick={() => setRunning(false)}>
          <Pause size={17} /> Pause
        </button>

        <button onClick={() => {
          setRunning(false);
          setPosition(0);
        }}>
          <RotateCcw size={17} /> Reset
        </button>

        <span>
          {batches.length === 0
            ? "Loading..."
            : completed
            ? "Completed"
            : running
            ? "Replay Running"
            : "Paused"}
        </span>

      </div>

      <div className="stats-grid">

        <div className="stat-card blue">
          <p>Processed Records</p>
          <h2>{(normal + suspicious).toLocaleString()}</h2>
        </div>

        <div className="stat-card green">
          <p>Normal Records</p>
          <h2>{normal.toLocaleString()}</h2>
        </div>

        <div className="stat-card red">
          <p>Suspicious Records</p>
          <h2>{suspicious.toLocaleString()}</h2>
        </div>

        <div className="stat-card purple">
          <p>Replay Progress</p>
          <h2>
            {batches.length
              ? Math.round(position / batches.length * 100)
              : 0}%
          </h2>
        </div>

      </div>

      <div className="chart-card">

        <h3>Recorded Network Traffic Replay</h3>

        <ResponsiveContainer width="100%" height={380}>

          <AreaChart data={history.slice(-20)}>

            <CartesianGrid
              stroke="#263449"
              strokeDasharray="3 3"
            />

            <XAxis dataKey="batch" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip />
            <Legend />

            <Area
              type="monotone"
              dataKey="normal"
              name="Normal"
              stroke="#22c55e"
              fill="#22c55e"
              fillOpacity={0.15}
            />

            <Area
              type="monotone"
              dataKey="suspicious"
              name="Suspicious"
              stroke="#ef4444"
              fill="#ef4444"
              fillOpacity={0.15}
            />

          </AreaChart>

        </ResponsiveContainer>

        <p>
          Recorded dataset simulation.
          No live network capture is performed.
        </p>

      </div>
    </>
  );
}
