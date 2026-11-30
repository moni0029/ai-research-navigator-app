import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Doughnut } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

function ResearchDomainChart({ domains = [] }) {

  const colorMap = {
    "Artificial Intelligence": "#06b6d4",
    "Machine Learning": "#22c55e",
    "Deep Learning": "#facc15",
    "Natural Language Processing": "#a855f7",
    "NLP": "#a855f7",
    "Computer Vision": "#f97316",
    "Generative AI": "#ec4899",
    "Reinforcement Learning": "#14b8a6",
    "Robotics": "#eab308",
    "Healthcare AI": "#6366f1",
    "Cybersecurity": "#ef4444",
  };

  // Use domain information returned by the backend.
  const validDomains = domains.filter(
    (domain) =>
      domain &&
      typeof domain.domain === "string" &&
      Number.isFinite(Number(domain.percentage)) &&
      Number(domain.percentage) > 0
  );

  if (validDomains.length === 0) {
    return (
      <div className="bg-slate-900 rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold text-cyan-400 mb-4">
          🧩 Research Domains
        </h2>

        <p className="text-slate-400">
          Research domain information is not available yet.
        </p>
      </div>
    );
  }

  const labels = validDomains.map(
    (item) => item.domain
  );

  const values = validDomains.map(
    (item) => Number(item.percentage)
  );

  const colors = labels.map(
    (label) => colorMap[label] || "#64748b"
  );

  const data = {
    labels,

    datasets: [
      {
        data: values,
        backgroundColor: colors,
        borderColor: "#1e293b",
        borderWidth: 3,
        hoverOffset: 12,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,

    cutout: "55%",

    plugins: {
      legend: {
        position: "bottom",

        labels: {
          color: "#fff",
          padding: 20,
          usePointStyle: true,
          pointStyle: "circle",

          font: {
            size: 13,
            weight: "600",
          },
        },
      },

      tooltip: {
        backgroundColor: "#0f172a",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#06b6d4",
        borderWidth: 1,

        callbacks: {
          label: function (context) {
            return `${context.label}: ${context.parsed.toFixed(1)}%`;
          },
        },
      },
    },

    animation: {
      animateRotate: true,
      duration: 1200,
    },
  };

  return (
    <div className="bg-slate-900 rounded-2xl p-8 shadow-lg">

      <h2 className="text-3xl font-bold text-cyan-400 mb-8">
        🧩 Research Domains
      </h2>

      <div className="h-[340px] flex justify-center">
        <Doughnut
          data={data}
          options={options}
        />
      </div>

      <p className="text-xs text-slate-500 text-center mt-5">
        Domain distribution is calculated using the backend
        research intelligence service.
      </p>

    </div>
  );
}

export default ResearchDomainChart;