import ResearchAnalytics from "../components/ResearchAnalytics";
import { usePapers } from "../context/PapersContext";

export default function Analytics() {
  const { papers = [] } = usePapers();

  const hasPapers = papers.length > 0;

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* ==============================
          ANALYTICS HEADER
      ============================== */}

      <section className="border-b border-slate-800 bg-slate-900/70">

        <div className="max-w-[1450px] mx-auto px-5 md:px-10 py-12">

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">

            <div>

              <div className="flex items-center gap-2 mb-4">

                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>

                <span className="text-cyan-400 text-xs font-bold tracking-[3px]">
                  RESEARCH INTELLIGENCE
                </span>

              </div>

              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                Research Analytics
              </h1>

              <p className="text-slate-400 mt-4 max-w-2xl leading-7">
                Explore your research collection through publication
                trends, author contributions, research domains,
                citation metrics and AI-powered insights.
              </p>

            </div>

            {/* Analytics Status */}

            <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-5 min-w-[190px]">

              <div className="text-2xl mb-2">
                📊
              </div>

              <p className="text-white font-semibold">
                Analytics Workspace
              </p>

              <p className="text-slate-400 text-sm mt-2">
                {hasPapers
                  ? `${papers.length} papers available`
                  : "Awaiting research data"}
              </p>

              <div className="flex items-center gap-2 mt-3">

                <span
                  className={`w-2 h-2 rounded-full ${
                    hasPapers ? "bg-green-400" : "bg-yellow-400"
                  }`}
                />

                <span className="text-xs text-slate-400">
                  {hasPapers ? "Data available" : "No data available"}
                </span>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ==============================
          ANALYTICS CONTENT
      ============================== */}

      <section className="max-w-[1450px] mx-auto px-5 md:px-10 py-10">

        {hasPapers ? (

          <ResearchAnalytics papers={papers} />

        ) : (

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">

            <div className="text-5xl mb-6">
              📊
            </div>

            <h2 className="text-2xl font-bold text-white">
              No Research Data Available
            </h2>

            <p className="text-slate-400 mt-4 max-w-lg mx-auto leading-7">
              Research analytics will appear here once academic
              papers are available in your research collection.
              Start by discovering research papers.
            </p>

            <div className="mt-7">

              <a
                href="/discover"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                bg-gradient-to-r from-cyan-500 to-blue-600
                text-white font-semibold hover:opacity-90 transition"
              >
                Discover Research →
              </a>

            </div>

          </div>

        )}

      </section>

    </main>
  );
}