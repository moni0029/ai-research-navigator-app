import { useEffect, useState } from "react";

import { getResearchIntelligence } from "../services/api";

import ResearchDomainChart from "../charts/ResearchDomainChart";
import YearChart from "../charts/YearChart";
import AuthorChart from "../charts/AuthorChart";

import AIInsights from "./AIInsights";
import TrendingKeywords from "./TrendingKeywords";
import CitationAnalytics from "./CitationAnalytics";
import "./ResearchAnalytics.css";


function ResearchAnalytics({ papers }) {

  // =====================================
  // RESEARCH INTELLIGENCE STATE
  // =====================================

  const [intelligence, setIntelligence] = useState(null);

  const [intelligenceLoading, setIntelligenceLoading] = useState(false);

  const [intelligenceError, setIntelligenceError] = useState("");


  // =====================================
  // FETCH BACKEND RESEARCH INTELLIGENCE
  // =====================================

  useEffect(() => {

    let active = true;

    const loadIntelligence = async () => {

      if (!papers || papers.length === 0) {
        setIntelligence(null);
        return;
      }

      try {

        setIntelligenceLoading(true);
        setIntelligenceError("");

        const result = await getResearchIntelligence(papers);

        if (active) {
          setIntelligence(result);
        }

      } catch (error) {

        if (active) {
          setIntelligenceError(
            error.message || "Unable to load research intelligence."
          );
        }

      } finally {

        if (active) {
          setIntelligenceLoading(false);
        }

      }

    };

    loadIntelligence();

    return () => {
      active = false;
    };

  }, [papers]);


  // =====================================
  // EMPTY PAPERS CHECK
  // =====================================

  if (!papers || papers.length === 0) {
    return null;
  }


  // =====================================
  // RESEARCH STATISTICS
  // =====================================

  const totalPapers = papers.length;


  // Publication years

  const years = papers
    .map((paper) => {

      const published = paper.published || "";

      if (typeof published !== "string") {
        return null;
      }

      const match = published.match(/\b(19|20)\d{2}\b/);

      return match ? Number(match[0]) : null;

    })
    .filter((year) => year !== null);


  const latestYear =
    years.length > 0 ? Math.max(...years) : "N/A";

  const oldestYear =
    years.length > 0 ? Math.min(...years) : "N/A";


  // Abstract statistics

  const abstractLengths = papers.map(
    (paper) =>
      typeof paper.summary === "string"
        ? paper.summary.length
        : 0
  );

  const averageLength = Math.round(
    abstractLengths.reduce((sum, length) => sum + length, 0) /
    totalPapers
  );


  // Author statistics

  const totalAuthors = papers.reduce(
    (total, paper) =>
      total +
      (Array.isArray(paper.authors) ? paper.authors.length : 0),
    0
  );

  const averageAuthors = (
    totalAuthors / totalPapers
  ).toFixed(1);


  const uniqueAuthors = new Set(
    papers.flatMap((paper) =>
      Array.isArray(paper.authors)
        ? paper.authors.map((author) =>
            typeof author === "string"
              ? author.trim().toLowerCase()
              : String(author?.name || "").trim().toLowerCase()
          ).filter(Boolean)
        : []
    )
  ).size;


  // =====================================
  // STATISTICS CARDS
  // =====================================

  const statistics = [

    {
      title: "Total Research Papers",
      value: totalPapers,
      description: "Papers in current result set",
      icon: "📄",
      color: "cyan",
    },

    {
      title: "Latest Publication",
      value: latestYear,
      description: "Most recent publication year",
      icon: "🗓️",
      color: "green",
    },

    {
      title: "Oldest Publication",
      value: oldestYear,
      description: "Earliest publication year",
      icon: "📚",
      color: "yellow",
    },

    {
      title: "Average Abstract Length",
      value: averageLength.toLocaleString(),
      description: "Characters per abstract",
      icon: "📝",
      color: "purple",
    },

  ];


  const colorClasses = {

    cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",

    green: "text-green-400 bg-green-500/10 border-green-500/20",

    yellow: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",

    purple: "text-purple-400 bg-purple-500/10 border-purple-500/20",

  };


  // =====================================
  // MAIN RENDER
  // =====================================

  return (

    <div className="research-analytics-page space-y-10">


      {/* =====================================
          OVERVIEW
      ===================================== */}

      <section>

        <div className="mb-7">

          <span className="text-cyan-400 text-xs font-bold tracking-[3px]">
            RESEARCH OVERVIEW
          </span>

          <h2 className="text-2xl md:text-3xl font-extrabold mt-3">
            Research Performance
          </h2>

          <p className="text-slate-400 mt-2">
            A statistical overview of your current research results.
          </p>

        </div>


        {/* Main statistics */}

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

          {statistics.map((item) => (

            <div
              key={item.title}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/40 transition-all duration-300"
            >

              <div className="flex justify-between items-center">

                <span className="text-slate-400 text-sm font-medium">
                  {item.title}
                </span>

                <span
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl border ${colorClasses[item.color]}`}
                >
                  {item.icon}
                </span>

              </div>

              <h3 className="text-3xl font-extrabold text-white mt-6">
                {item.value}
              </h3>

              <p className="text-xs text-slate-500 mt-2">
                {item.description}
              </p>

            </div>

          ))}

        </div>

      </section>


      {/* =====================================
          AUTHOR STATISTICS
      ===================================== */}

      <section className="grid sm:grid-cols-3 gap-5">

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <p className="text-slate-400 text-sm">
            👥 Total Author Entries
          </p>

          <h3 className="text-3xl font-bold text-cyan-400 mt-3">
            {totalAuthors}
          </h3>

        </div>


        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <p className="text-slate-400 text-sm">
            👨‍🔬 Unique Authors
          </p>

          <h3 className="text-3xl font-bold text-purple-400 mt-3">
            {uniqueAuthors}
          </h3>

        </div>


        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <p className="text-slate-400 text-sm">
            📑 Average Authors per Paper
          </p>

          <h3 className="text-3xl font-bold text-green-400 mt-3">
            {averageAuthors}
          </h3>

        </div>

      </section>


      {/* =====================================
          AI INSIGHTS AND AUTHORS
      ===================================== */}

      <section className="grid lg:grid-cols-2 gap-6">

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 min-w-0">

          <h3 className="text-xl font-bold text-cyan-400 mb-6">
            🤖 AI Research Insights
          </h3>

          <AIInsights papers={papers} />

        </div>


        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 min-w-0">

          <h3 className="text-xl font-bold text-purple-400 mb-6">
            👨‍🔬 Author Analytics
          </h3>

          <AuthorChart papers={papers} />

        </div>

      </section>


      {/* =====================================
          PUBLICATION TRENDS
      ===================================== */}

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">

        <div className="mb-6">

          <span className="text-cyan-400 text-xs font-bold tracking-widest">
            TEMPORAL ANALYSIS
          </span>

          <h3 className="text-2xl font-bold mt-2">
            📈 Publication Trends
          </h3>

          <p className="text-slate-400 text-sm mt-2">
            Analyze the distribution of publications across years.
          </p>

        </div>

        <YearChart papers={papers} />

      </section>


      {/* =====================================
          RESEARCH DOMAINS
      ===================================== */}

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">

        <div className="mb-6">

          <span className="text-cyan-400 text-xs font-bold tracking-widest">
            DOMAIN ANALYSIS
          </span>

          <h3 className="text-2xl font-bold mt-2">
            🧠 Research Domain Distribution
          </h3>

          <p className="text-slate-400 text-sm mt-2">
            Research domains identified by the backend intelligence service.
          </p>

        </div>


        {intelligenceLoading ? (

          <div className="text-center py-12 text-cyan-400">
            Analyzing research domains...
          </div>

        ) : intelligenceError ? (

          <div className="text-center py-12 text-red-400">
            {intelligenceError}
          </div>

        ) : (

          <ResearchDomainChart
            domains={intelligence?.domains || []}
          />

        )}

      </section>


      {/* =====================================
          CITATION ANALYTICS
      ===================================== */}

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">

        <div className="mb-6">

          <span className="text-yellow-400 text-xs font-bold tracking-widest">
            CITATION ANALYSIS
          </span>

          <h3 className="text-2xl font-bold mt-2">
            ⭐ Citation Analytics
          </h3>

        </div>

        <CitationAnalytics papers={papers} />

      </section>


      {/* =====================================
          TRENDING KEYWORDS
      ===================================== */}

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">

        <div className="mb-6">

          <span className="text-green-400 text-xs font-bold tracking-widest">
            KEYWORD INTELLIGENCE
          </span>

          <h3 className="text-2xl font-bold mt-2">
            🔥 Trending Research Keywords
          </h3>

        </div>

        <TrendingKeywords papers={papers} />

      </section>


      {/* =====================================
          DATA SCOPE NOTE
      ===================================== */}

      <p className="text-center text-xs text-slate-500 pb-5">

        Analytics are calculated from the currently available research
        paper results. They do not represent the entire academic
        literature database.

      </p>

    </div>

  );

}

export default ResearchAnalytics;