import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip
);

function YearChart({ papers }) {
  if (!papers || papers.length === 0) {
    return (
      <p className="text-slate-400 text-center py-10">
        No publication data available.
      </p>
    );
  }

  // Extract valid publication years
  const yearCount = {};

  papers.forEach((paper) => {
    const published = paper.published;

    if (!published || typeof published !== "string") {
      return;
    }

    const match = published.match(/\b(19|20)\d{2}\b/);

    if (!match) return;

    const year = match[0];

    yearCount[year] = (yearCount[year] || 0) + 1;
  });

  const labels = Object.keys(yearCount).sort(
    (a, b) => Number(a) - Number(b)
  );

  if (labels.length === 0) {
    return (
      <p className="text-slate-400 text-center py-10">
        No valid publication years found.
      </p>
    );
  }

  const data = {
    labels,

    datasets: [
      {
        label: "Publications",

        data: labels.map((year) => yearCount[year]),

        backgroundColor: "rgba(6, 214, 232, 0.75)",

        hoverBackgroundColor: "#22d3ee",

        borderRadius: 8,

        borderSkipped: false,

        maxBarThickness: 65,
      },
    ],
  };

  const options = {
    responsive: true,

    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false,
      },

      tooltip: {
        backgroundColor: "#0f172a",

        titleColor: "#22d3ee",

        bodyColor: "#ffffff",

        borderColor: "#06b6d4",

        borderWidth: 1,

        padding: 12,
      },
    },

    scales: {
      x: {
        ticks: {
          color: "#cbd5e1",

          font: {
            size: 12,
            weight: "bold",
          },
        },

        grid: {
          display: false,
        },

        border: {
          display: false,
        },
      },

      y: {
        beginAtZero: true,

        ticks: {
          precision: 0,

          color: "#94a3b8",

          stepSize: 1,
        },

        grid: {
          color: "rgba(148, 163, 184, 0.12)",
        },

        border: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="w-full">

      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">

        <div>
          <h3 className="text-lg font-bold text-white">
            Publications by Year
          </h3>

          <p className="text-sm text-slate-400 mt-1">
            Distribution of papers across publication years.
          </p>
        </div>

        <span className="text-xs px-3 py-2 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
          {labels.length} publication years
        </span>

      </div>

      <div className="h-[350px] w-full">
        <Bar data={data} options={options} />
      </div>

    </div>
  );
}

export default YearChart;