import { useEffect, useState } from "react";

import { getResearchIntelligence } from "../services/api";

import ResearchDomainChart from "../charts/ResearchDomainChart";
import YearChart from "../charts/YearChart";
import AuthorChart from "../charts/AuthorChart";

import AIInsights from "./AIInsights";
import TrendingKeywords from "./TrendingKeywords";
import CitationAnalytics from "./CitationAnalytics";

import "./ResearchAnalytics.css";


function ResearchAnalytics({ papers = [] }) {

  // =========================================
  // NAVIGATION STATE
  // =========================================

  const [activeTab, setActiveTab] = useState("overview");


  // =========================================
  // RESEARCH INTELLIGENCE STATE
  // =========================================

  const [intelligence, setIntelligence] = useState(null);

  const [intelligenceLoading, setIntelligenceLoading] = useState(false);

  const [intelligenceError, setIntelligenceError] = useState("");

  const [retryCount, setRetryCount] = useState(0);


  // =========================================
  // FETCH BACKEND RESEARCH INTELLIGENCE
  // =========================================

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

  }, [papers, retryCount]);


  // =========================================
  // EMPTY PAPERS CHECK
  // =========================================

  if (!papers || papers.length === 0) {
    return null;
  }


  // =========================================
  // RESEARCH STATISTICS
  // =========================================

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


  const validAbstracts = abstractLengths.filter((length) => length > 0);

  const averageLength = validAbstracts.length > 0

    ? Math.round(
        validAbstracts.reduce((sum, length) => sum + length, 0) /
        validAbstracts.length
      )

    : "N/A";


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

        ? paper.authors

            .map((author) =>

              typeof author === "string"

                ? author.trim().toLowerCase()

                : String(author?.name || "")
                    .trim()
                    .toLowerCase()

            )

            .filter(Boolean)

        : []

    )

  ).size;


  // =========================================
  // NAVIGATION CONFIGURATION
  // =========================================

  const tabs = [

    {
      id: "overview",
      label: "Overview",
      icon: "▦",
      description: "Research performance and statistics"
    },

    {
      id: "insights",
      label: "AI Insights",
      icon: "✧",
      description: "AI-generated research intelligence"
    },

    {
      id: "authors",
      label: "Author Analytics",
      icon: "♙",
      description: "Author contributions and distribution"
    },

    {
      id: "trends",
      label: "Publication Trends",
      icon: "↗",
      description: "Publication activity over time"
    },

    {
      id: "domains",
      label: "Domain Analysis",
      icon: "◈",
      description: "Research domain distribution"
    },

    {
      id: "citations",
      label: "Citation Analysis",
      icon: "☆",
      description: "Citation impact and metrics"
    }

  ];


  // =========================================
  // STATISTICS CONFIGURATION
  // =========================================

  const statistics = [

    {
      title: "Total Research Papers",
      value: totalPapers,
      description: "Papers in current result set",
      icon: "📄",
      color: "cyan"
    },

    {
      title: "Latest Publication",
      value: latestYear,
      description: "Most recent publication year",
      icon: "🗓️",
      color: "green"
    },

    {
      title: "Oldest Publication",
      value: oldestYear,
      description: "Earliest publication year",
      icon: "📚",
      color: "yellow"
    },

    {
      title: "Average Abstract Length",
      value:
        typeof averageLength === "number"
          ? averageLength.toLocaleString()
          : averageLength,
      description: "Characters per available abstract",
      icon: "📝",
      color: "purple"
    }

  ];


  const colorClasses = {

    cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",

    green: "text-green-400 bg-green-500/10 border-green-500/20",

    yellow: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",

    purple: "text-purple-400 bg-purple-500/10 border-purple-500/20"

  };


  // =========================================
  // SECTION HEADER COMPONENT
  // =========================================

  const SectionHeader = ({ eyebrow, title, description }) => (

    <div className="mb-8">

      <span className="text-cyan-400 text-xs font-bold tracking-[3px] uppercase">
        {eyebrow}
      </span>

      <h2 className="text-2xl md:text-3xl font-extrabold mt-3 text-white">
        {title}
      </h2>

      {description && (

        <p className="text-slate-400 mt-3 leading-7">
          {description}
        </p>

      )}

    </div>

  );


  // =========================================
  // STATISTICS CARD COMPONENT
  // =========================================

  const StatCard = ({ item }) => (

    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6
    hover:border-cyan-500/40 transition duration-300">

      <div className="flex justify-between items-center">

        <span className="text-slate-400 text-sm font-medium">
          {item.title}
        </span>

        <span
          className={`w-11 h-11 rounded-xl flex items-center
          justify-center text-xl border ${colorClasses[item.color]}`}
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

  );


  // =========================================
  // AUTHOR STATISTICS CARD
  // =========================================

  const AuthorStatCard = ({ title, value, color }) => (

    <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-6">

      <p className="text-slate-400 text-sm">
        {title}
      </p>

      <h3 className={`text-3xl font-bold mt-4 ${color}`}>
        {value}
      </h3>

    </div>

  );


  // =========================================
  // PANEL WRAPPER
  // =========================================

  const Panel = ({ children }) => (

    <div className="bg-slate-900 border border-slate-800
    rounded-2xl p-6 md:p-8">

      {children}

    </div>

  );


  // =========================================
  // MAIN RENDER
  // =========================================

  return (

    <div className="research-analytics-page space-y-8">


      {/* =====================================
          ANALYTICS NAVIGATION
      ===================================== */}

      <section className="bg-slate-900 border border-slate-800
      rounded-2xl p-4 md:p-6">

        <div className="mb-5">

          <h2 className="text-lg font-bold text-white">
            Analytics Navigation
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Select a research category to explore detailed insights.
          </p>

        </div>


        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">

          {tabs.map((tab) => {

            const isActive = activeTab === tab.id;

            return (

              <button

                key={tab.id}

                type="button"

                onClick={() => setActiveTab(tab.id)}

                aria-pressed={isActive}

                className={`group text-left rounded-xl p-4 border
                transition-all duration-200 min-h-[105px]

                ${
                  isActive

                    ? "bg-cyan-500/10 border-cyan-400 shadow-lg shadow-cyan-500/5"

                    : "bg-slate-800/60 border-slate-700 hover:border-cyan-500/50 hover:bg-slate-800"
                }`}

              >

                <div className={`text-xl mb-3

                ${
                  isActive
                    ? "text-cyan-400"
                    : "text-slate-400 group-hover:text-cyan-400"
                }`}>

                  {tab.icon}

                </div>


                <p className={`text-sm font-bold

                ${
                  isActive
                    ? "text-cyan-300"
                    : "text-slate-200"
                }`}>

                  {tab.label}

                </p>


                <div className="mt-2">

                  {isActive ? (

                    <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                      Active Section
                    </span>

                  ) : (

                    <span className="text-[10px] text-slate-500">
                      Explore →
                    </span>

                  )}

                </div>

              </button>

            );

          })}

        </div>

      </section>


      {/* =====================================
          ACTIVE SECTION INFORMATION
      ===================================== */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="text-xs text-slate-500 uppercase tracking-widest">
            Research Intelligence / {tabs.find(tab => tab.id === activeTab)?.label}
          </p>

          <h2 className="text-xl font-bold text-white mt-2">
            {tabs.find(tab => tab.id === activeTab)?.label}
          </h2>

        </div>


        <div className="flex items-center gap-2 px-4 py-2
        bg-slate-900 border border-slate-800 rounded-full">

          <span className="w-2 h-2 rounded-full bg-green-400"></span>

          <span className="text-xs text-slate-400">
            {totalPapers} papers in current dataset
          </span>

        </div>

      </div>


      {/* =====================================
          SECTION 1: OVERVIEW
      ===================================== */}

      {activeTab === "overview" && (

        <div className="space-y-8">

          <SectionHeader

            eyebrow="Research Overview"

            title="Research Performance"

            description="A statistical overview of your currently available research collection."

          />


          {/* Main Statistics */}

          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

            {statistics.map((item) => (

              <StatCard
                key={item.title}
                item={item}
              />

            ))}

          </div>


          {/* Author Summary */}

          <Panel>

            <SectionHeader

              eyebrow="Research Contributors"

              title="Author Overview"

              description="A summary of the researchers contributing to your current paper collection."

            />


            <div className="grid sm:grid-cols-3 gap-5">

              <AuthorStatCard

                title="Total Author Entries"

                value={totalAuthors}

                color="text-cyan-400"

              />


              <AuthorStatCard

                title="Unique Authors"

                value={uniqueAuthors}

                color="text-purple-400"

              />


              <AuthorStatCard

                title="Average Authors per Paper"

                value={averageAuthors}

                color="text-green-400"

              />

            </div>

          </Panel>


          {/* Dataset Information */}

          <div className="bg-cyan-500/5 border border-cyan-500/20
          rounded-2xl p-6">

            <h3 className="text-cyan-300 font-bold">
              Research Dataset Summary
            </h3>

            <p className="text-slate-400 text-sm mt-3 leading-7">

              These statistics are calculated from the research papers
              currently available in your collection. They represent
              the current dataset, not the entire academic literature
              database.

            </p>

          </div>

        </div>

      )}


      {/* =====================================
          SECTION 2: AI INSIGHTS
      ===================================== */}

      {activeTab === "insights" && (

        <div className="space-y-8">

          <SectionHeader

            eyebrow="Artificial Intelligence"

            title="AI Research Insights"

            description="Explore research patterns, important keywords, dominant topics and emerging research directions."

          />


          <Panel>

            <div className="flex items-center gap-3 mb-6">

              <div className="w-11 h-11 rounded-xl bg-cyan-500/10
              flex items-center justify-center text-xl">
                🤖
              </div>

              <div>

                <h3 className="text-lg font-bold text-cyan-400">
                  AI Research Intelligence
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  Analysis based on the current research collection
                </p>

              </div>

            </div>


            {intelligenceLoading ? (

              <div className="py-12 text-center">

                <div className="w-10 h-10 border-4 border-cyan-500/20
                border-t-cyan-400 rounded-full animate-spin mx-auto"></div>

                <p className="text-cyan-400 mt-5">
                  Analyzing research patterns...
                </p>

              </div>

            ) : intelligenceError ? (

              <div className="bg-red-500/5 border border-red-500/20
              rounded-xl p-6">

                <p className="text-red-400 font-semibold">
                  Unable to load research intelligence
                </p>

                <p className="text-slate-400 text-sm mt-2">
                  {intelligenceError}
                </p>

                <button

                  type="button"

                  onClick={() => setRetryCount(count => count + 1)}

                  className="mt-5 px-5 py-2 rounded-lg bg-red-500/10
                  text-red-300 border border-red-500/20
                  hover:bg-red-500/20 transition"

                >
                  Retry Analysis

                </button>

              </div>

            ) : (

              <AIInsights papers={papers} />

            )}

          </Panel>


          <Panel>

            <h3 className="text-xl font-bold text-green-400 mb-6">
              🔥 Trending Research Keywords
            </h3>

            <TrendingKeywords papers={papers} />

          </Panel>

        </div>

      )}


      {/* =====================================
          SECTION 3: AUTHOR ANALYTICS
      ===================================== */}

      {activeTab === "authors" && (

        <div className="space-y-8">

          <SectionHeader

            eyebrow="Research Contributors"

            title="Author Analytics"

            description="Understand author participation and contributions across your research collection."

          />


          {/* Author Metrics */}

          <div className="grid sm:grid-cols-3 gap-5">

            <AuthorStatCard

              title="Total Author Entries"

              value={totalAuthors}

              color="text-cyan-400"

            />

            <AuthorStatCard

              title="Unique Authors"

              value={uniqueAuthors}

              color="text-purple-400"

            />

            <AuthorStatCard

              title="Average Authors per Paper"

              value={averageAuthors}

              color="text-green-400"

            />

          </div>


          {/* Author Chart */}

          <Panel>

            <h3 className="text-xl font-bold text-purple-400 mb-3">
              👨‍🔬 Author Contributions
            </h3>

            <p className="text-sm text-slate-400 mb-8">
              Authors ranked according to their contributions
              in the available research papers.
            </p>

            <AuthorChart papers={papers} />

          </Panel>

        </div>

      )}


      {/* =====================================
          SECTION 4: PUBLICATION TRENDS
      ===================================== */}

      {activeTab === "trends" && (

        <div className="space-y-8">

          <SectionHeader

            eyebrow="Temporal Analysis"

            title="Publication Trends"

            description="Analyze publication activity and understand how research output is distributed across different years."

          />


          <Panel>

            <h3 className="text-xl font-bold text-cyan-400 mb-3">
              📈 Publications by Year
            </h3>

            <p className="text-sm text-slate-400 mb-8">
              Distribution of available research papers across
              their publication years.
            </p>

            <YearChart papers={papers} />

          </Panel>

        </div>

      )}


      {/* =====================================
          SECTION 5: DOMAIN ANALYSIS
      ===================================== */}

      {activeTab === "domains" && (

        <div className="space-y-8">

          <SectionHeader

            eyebrow="Research Classification"

            title="Research Domain Analysis"

            description="Explore the distribution of research topics and academic domains identified by the backend intelligence service."

          />


          <Panel>

            <h3 className="text-xl font-bold text-cyan-400 mb-3">
              🧠 Research Domain Distribution
            </h3>

            <p className="text-sm text-slate-400 mb-8">
              Research domain classification based on available
              backend intelligence results.
            </p>


            {intelligenceLoading ? (

              <div className="py-12 text-center">

                <div className="w-10 h-10 border-4 border-cyan-500/20
                border-t-cyan-400 rounded-full animate-spin mx-auto"></div>

                <p className="text-cyan-400 mt-5">
                  Analyzing research domains...
                </p>

              </div>

            ) : intelligenceError ? (

              <div className="text-center py-12">

                <p className="text-red-400">
                  {intelligenceError}
                </p>

                <button

                  type="button"

                  onClick={() => setRetryCount(count => count + 1)}

                  className="mt-4 text-cyan-400 hover:text-cyan-300"

                >
                  Retry Analysis →

                </button>

              </div>

            ) : intelligence?.domains?.length > 0 ? (

              <ResearchDomainChart
                domains={intelligence.domains}
              />

            ) : (

              <div className="text-center py-12">

                <div className="text-4xl mb-4">
                  🧠
                </div>

                <h4 className="text-white font-semibold">
                  Domain Information Unavailable
                </h4>

                <p className="text-slate-500 text-sm mt-2">
                  No research domain information was returned
                  for the current dataset.
                </p>

              </div>

            )}

          </Panel>


          <p className="text-xs text-slate-500 leading-6">
            Domain classifications are based on the backend
            research intelligence service and should be interpreted
            as automated classifications rather than independently
            verified academic categories.
          </p>

        </div>

      )}


      {/* =====================================
          SECTION 6: CITATION ANALYSIS
      ===================================== */}

      {activeTab === "citations" && (

        <div className="space-y-8">

          <SectionHeader

            eyebrow="Research Impact"

            title="Citation Analysis"

            description="Explore citation information and identify influential papers within your research collection."

          />


          <Panel>

            <h3 className="text-xl font-bold text-yellow-400 mb-3">
              ⭐ Citation Analytics
            </h3>

            <p className="text-sm text-slate-400 mb-8">
              Citation metrics and influential research papers
              based on available citation information.
            </p>

            <CitationAnalytics papers={papers} />

          </Panel>

        </div>

      )}


      {/* =====================================
          FOOTER
      ===================================== */}

      <div className="border-t border-slate-800 pt-6 pb-4">

        <p className="text-center text-xs text-slate-500 leading-6">

          Research Analytics is calculated from the currently
          available research paper dataset. AI-generated insights
          and automated classifications should not be interpreted
          as independently verified academic conclusions.

        </p>

      </div>

    </div>

  );

}

export default ResearchAnalytics;