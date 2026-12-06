import { API_BASE_URL } from "./config";
import { ShieldCheck, ShieldAlert, Download, Activity } from "lucide-react";

const API = API_BASE_URL;

export default function SecurityAnalytics({
  statistics,
  models,
  reports
}) {
  const normal = statistics?.normal_records || 0;
  const suspicious = statistics?.suspicious_records || 0;
  const total = normal + suspicious;

  const normalPercent = total
    ? (normal / total * 100).toFixed(2)
    : "0.00";

  const suspiciousPercent = total
    ? (suspicious / total * 100).toFixed(2)
    : "0.00";

  const downloadSummary = () => {
    const content = [
      "CYBERPULSE - SECURITY ANALYTICS REPORT",
      "Dataset: CIC-IDS2017",
      "Analysis type: Recorded dataset",
      "",
      `Total records: ${total}`,
      `Normal records: ${normal}`,
      `Suspicious records: ${suspicious}`,
      `Normal percentage: ${normalPercent}%`,
      `Suspicious percentage: ${suspiciousPercent}%`,
      "",
      "MODEL PERFORMANCE",
      "Initial random-split benchmark",
      "",
      ...models.map(model =>
        `${model.Model}: Accuracy ${(model.Accuracy * 100).toFixed(2)}%, F1 ${(model["F1 Score"] * 100).toFixed(2)}%`
      )
    ].join("\n");

    const blob = new Blob([content], {
      type: "text/plain"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "CyberPulse_Security_Report.txt";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <div className="hero">
        <ShieldAlert size={44} />
        <div>
          <h2>Security Analytics</h2>
          <p>
            Recorded network traffic security summary
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <Activity size={26} />
          <p>Analyzed Records</p>
          <h2>{total.toLocaleString()}</h2>
        </div>

        <div className="stat-card green">
          <ShieldCheck size={26} />
          <p>Normal Traffic</p>
          <h2>{normalPercent}%</h2>
        </div>

        <div className="stat-card red">
          <ShieldAlert size={26} />
          <p>Suspicious Traffic</p>
          <h2>{suspiciousPercent}%</h2>
        </div>

        <div className="stat-card purple">
          <Activity size={26} />
          <p>Trained Classifiers</p>
          <h2>{models.length}</h2>
        </div>
      </div>

      <div className="chart-card">
        <h3>Security Analysis Summary</h3>

        <p>Dataset: CIC-IDS2017</p>
        <p>Total normal records: {normal.toLocaleString()}</p>
        <p>Total suspicious records: {suspicious.toLocaleString()}</p>

        <p>
          Results represent recorded dataset labels,
          not current network threats.
        </p>

        <div className="monitor-controls">
          <button onClick={downloadSummary}>
            <Download size={18} />
            Download Security Report
          </button>
        </div>
      </div>

      <div className="chart-card">
        <h3>Explainable AI and Evaluation Reports</h3>

        <div className="reports-grid">
          {reports
            .filter(report =>
              /shap|confusion|roc|precision_recall/.test(
                report.name
              )
            )
            .map(report => (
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
                  View Report
                </a>
              </div>
            ))}
        </div>
      </div>
    </>
  );
}
