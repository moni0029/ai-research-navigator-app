import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

export default function AuthorChart({ papers = [] }) {

  // Validate research papers
  if (!Array.isArray(papers) || papers.length === 0) {
    return (
      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
        <h2 className="text-2xl font-bold text-cyan-400 mb-4">
          👨‍🔬 Author Analytics
        </h2>

        <p className="text-gray-400 text-center py-10">
          No research papers available for author analysis.
        </p>
      </div>
    );
  }

  // Calculate unique author contributions
  const authorCount = {};

  papers.forEach((paper) => {

    if (!Array.isArray(paper.authors)) return;

    // Normalize author names
    const uniqueAuthors = new Set(
      paper.authors
        .map((author) => {
          if (typeof author === "string") {
            return author.trim();
          }

          return (
            author?.name ||
            author?.authorName ||
            ""
          ).trim();
        })
        .filter(Boolean)
    );

    // Count each author once per paper
    uniqueAuthors.forEach((author) => {
      const normalizedName = author.toLowerCase();

      if (!authorCount[normalizedName]) {
        authorCount[normalizedName] = {
          name: author,
          count: 0,
        };
      }

      authorCount[normalizedName].count++;
    });
  });

  // Sort and select top 10 authors
  const sortedAuthors = Object.values(authorCount)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Empty author state
  if (sortedAuthors.length === 0) {
    return (
      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">

        <h2 className="text-2xl font-bold text-cyan-400 mb-4">
          👨‍🔬 Author Analytics
        </h2>

        <div className="text-center py-10">
          <div className="text-4xl mb-3">👥</div>

          <h3 className="text-white font-semibold">
            No Author Information Found
          </h3>

          <p className="text-gray-400 text-sm mt-2">
            Author statistics will appear when research papers
            contain author information.
          </p>
        </div>

      </div>
    );
  }

  // Chart data
  const data = {
    labels: sortedAuthors.map((author) => author.name),

    datasets: [
      {
        label: "Number of Papers",

        data: sortedAuthors.map((author) => author.count),

        backgroundColor: "#06b6d4",

        hoverBackgroundColor: "#22d3ee",

        borderRadius: 8,

        borderSkipped: false,

        maxBarThickness: 32,
      },
    ],
  };

  // Chart configuration
  const options = {
    responsive: true,

    maintainAspectRatio: false,

    indexAxis: "y",

    animation: {
      duration: 800,
    },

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

        callbacks: {
          label: (context) =>
            ` ${context.parsed.x} paper(s)`,
        },
      },
    },

    scales: {
      x: {
        beginAtZero: true,

        ticks: {
          color: "#cbd5e1",

          stepSize: 1,

          precision: 0,
        },

        grid: {
          color: "#334155",
        },
      },

      y: {
        ticks: {
          color: "#e2e8f0",

          font: {
            size: 12,
          },
        },

        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="bg-slate-900 rounded-2xl p-6 md:p-8 mt-8 border border-slate-800 shadow-lg">

      {/* Heading */}

      <div className="mb-6">

        <h2 className="text-2xl md:text-3xl font-bold text-cyan-400">
          👨‍🔬 Top Authors
        </h2>

        <p className="text-gray-400 mt-2">
          Identify the most frequently contributing authors
          across your research collection.
        </p>

      </div>

      {/* Author Statistics */}

      <div className="grid grid-cols-2 gap-4 mb-8">

        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">

          <p className="text-gray-400 text-sm">
            Unique Authors
          </p>

          <p className="text-3xl font-bold text-cyan-400 mt-2">
            {Object.keys(authorCount).length}
          </p>

        </div>

        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">

          <p className="text-gray-400 text-sm">
            Papers Analyzed
          </p>

          <p className="text-3xl font-bold text-green-400 mt-2">
            {papers.length}
          </p>

        </div>

      </div>

      {/* Chart */}

      <div
        style={{
          height: `${Math.max(sortedAuthors.length * 48, 250)}px`,
        }}
      >
        <Bar data={data} options={options} />
      </div>

      {/* Footer */}

      <div className="mt-6 pt-4 border-t border-slate-800">

        <p className="text-gray-500 text-sm">
          Author rankings are based on the number of papers
          in which each author appears. The chart displays
          the top 10 authors.
        </p>

      </div>

    </div>
  );
}