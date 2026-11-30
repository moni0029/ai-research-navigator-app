import ResearchAnalytics from "../components/ResearchAnalytics";
import { usePapers } from "../context/PapersContext";

export default function Analytics() {
  const { papers } = usePapers();

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* Analytics Header */}
      <section className="border-b border-slate-800 bg-slate-900/80">

        <div className="max-w-[1450px] mx-auto px-6 md:px-10 py-12">

          <div className="flex flex-wrap items-center justify-between gap-6">

            <div>

              <span className="text-cyan-400 text-xs font-bold tracking-[3px]">
                RESEARCH INTELLIGENCE
              </span>

              <h1 className="text-3xl md:text-5xl font-extrabold mt-4">
                Research Analytics
              </h1>

              <p className="text-slate-400 mt-4 max-w-2xl leading-7">
                Explore publication trends, research domains,
                author distributions, citation information,
                and AI-generated research insights.
              </p>

            </div>

            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5">

              <div className="text-3xl">📊</div>

              <p className="text-cyan-300 text-sm font-semibold mt-2">
                Analytics Workspace
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* Analytics Content */}
      <section className="max-w-[1450px] mx-auto px-6 md:px-10 py-10">

        {papers.length === 0 ? (

          <div className="bg-slate-900 rounded-2xl p-12 text-center border border-slate-800">

            <div className="text-5xl mb-5">📈</div>

            <h2 className="text-2xl font-bold text-cyan-400">
              No Analytics Yet
            </h2>

            <p className="mt-4 text-slate-400">
              Search research papers from the Dashboard to generate
              analytics.
            </p>

          </div>

        ) : (

          <ResearchAnalytics papers={papers} />

        )}

      </section>

    </main>
  );
}