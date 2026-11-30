import { Link } from "react-router-dom";

function DashboardHome({
  user,
  savedPapers,
  libraryLoading,
  recentSearches,
  query,
  setQuery,
  searchPapers,
  hasSearched,
  isSearching,
  searchError,
  papers,
  savePaper,
  goHome,
}) {
  const displayName =
    user?.full_name ||
    user?.name ||
    user?.email?.split("@")[0] ||
    "Researcher";

  const tools = [
    {
      icon: "📄",
      title: "Paper Analysis",
      description: "Upload and analyze academic papers using AI.",
      path: "/research-analysis",
      color: "cyan",
      label: "Analyze Papers",
    },
    {
      icon: "🧪",
      title: "AI Research Lab",
      description: "Explore research gaps, literature and insights.",
      path: "/research-lab",
      color: "purple",
      label: "Explore Lab",
    },
    {
      icon: "📊",
      title: "Research Analytics",
      description: "Understand publication trends and research patterns.",
      path: "/research-analytics",
      color: "green",
      label: "View Analytics",
    },
    {
      icon: "⭐",
      title: "Research Library",
      description: "Manage your saved academic research papers.",
      path: "/saved",
      color: "orange",
      label: "Open Library",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080D1B] text-white px-5 py-8 md:px-8 lg:px-10">

      <div className="max-w-7xl mx-auto space-y-10">

        {/* WELCOME SECTION */}

        {!hasSearched && (
          <>
            <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-[#111E38] via-[#11172D] to-[#1C1235] p-7 md:p-12">

              <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

              <div className="absolute -bottom-24 right-40 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl" />

              <div className="relative z-10 max-w-3xl">

                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-cyan-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
                  Your AI Research Workspace
                </span>

                <h1 className="mt-7 text-3xl font-extrabold leading-tight md:text-5xl">
                  Welcome back,{" "}
                  <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    {displayName}
                  </span>
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-8 text-slate-400 md:text-lg">
                  Discover academic knowledge, analyze research papers,
                  identify research gaps, and accelerate your research
                  journey with artificial intelligence.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">

                  <Link
                    to="/research-analysis"
                    className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 font-bold text-white transition hover:scale-105"
                  >
                    Start Research →
                  </Link>

                  <Link
                    to="/research-lab"
                    className="rounded-xl border border-slate-600 bg-white/5 px-6 py-3 font-semibold text-white transition hover:border-cyan-400"
                  >
                    Explore AI Lab
                  </Link>

                </div>

              </div>

              <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 text-8xl opacity-20 xl:block">
                🔬
              </div>

            </section>


            {/* STATISTICS */}

            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {[
                {
                  title: "Saved Papers",
                  value: libraryLoading ? "..." : savedPapers.length,
                  icon: "📚",
                  color: "cyan",
                  subtitle: "Your research collection",
                },
                {
                  title: "AI Research Tools",
                  value: "04",
                  icon: "🤖",
                  color: "purple",
                  subtitle: "Intelligent tools available",
                },
                {
                  title: "Recent Searches",
                  value: recentSearches.length,
                  icon: "🔎",
                  color: "green",
                  subtitle: "Your recent activity",
                },
                {
                  title: "Workspace",
                  value: "Active",
                  icon: "⚡",
                  color: "orange",
                  subtitle: "Ready for research",
                },
              ].map((stat) => (

                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-800 bg-[#10182B] p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30"
                >

                  <div className="flex items-center justify-between">

                    <span className="text-sm font-medium text-slate-400">
                      {stat.title}
                    </span>

                    <span className="text-2xl">
                      {stat.icon}
                    </span>

                  </div>

                  <h2 className="mt-5 text-3xl font-extrabold text-white">
                    {stat.value}
                  </h2>

                  <p className="mt-2 text-xs text-slate-500">
                    {stat.subtitle}
                  </p>

                </div>

              ))}

            </section>


            {/* RESEARCH SEARCH */}

            <section className="rounded-3xl border border-slate-800 bg-[#10182B] p-6 md:p-9">

              <div className="mb-6">

                <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                  Research Discovery
                </span>

                <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                  What are you researching today?
                </h2>

                <p className="mt-3 text-sm text-slate-400">
                  Search academic papers and discover new research directions.
                </p>

              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  searchPapers();
                }}
                className="flex flex-col gap-3 md:flex-row"
              >

                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search AI, Machine Learning, Computer Vision..."
                  className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-[#080E1D] px-5 py-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10"
                />

                <button
                  type="submit"
                  disabled={isSearching}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-4 font-bold text-white transition hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50"
                >
                  {isSearching ? "Searching..." : "Search Papers →"}
                </button>

              </form>

              <div className="mt-6 flex flex-wrap items-center gap-2">

                <span className="mr-2 text-xs font-semibold text-slate-500">
                  POPULAR TOPICS
                </span>

                {[
                  "Artificial Intelligence",
                  "Machine Learning",
                  "Deep Learning",
                  "Computer Vision",
                  "NLP",
                ].map((topic) => (

                  <button
                    key={topic}
                    type="button"
                    onClick={() => setQuery(topic)}
                    className="rounded-full border border-slate-700 px-4 py-2 text-xs text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300"
                  >
                    {topic}
                  </button>

                ))}

              </div>

            </section>


            {/* RESEARCH TOOLS */}

            <section>

              <div className="mb-7">

                <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                  Intelligent Research
                </span>

                <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                  Your Research Toolkit
                </h2>

                <p className="mt-2 text-slate-400">
                  Everything you need to simplify your research workflow.
                </p>

              </div>


              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {tools.map((tool) => (

                  <Link
                    key={tool.title}
                    to={tool.path}
                    className="group rounded-2xl border border-slate-800 bg-[#10182B] p-6 transition duration-300 hover:-translate-y-2 hover:border-cyan-400/40 hover:shadow-xl hover:shadow-cyan-500/5"
                  >

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-3xl transition group-hover:scale-110">
                      {tool.icon}
                    </div>

                    <h3 className="mt-6 text-lg font-bold text-white">
                      {tool.title}
                    </h3>

                    <p className="mt-3 min-h-12 text-sm leading-6 text-slate-400">
                      {tool.description}
                    </p>

                    <div className="mt-6 font-semibold text-cyan-400 transition group-hover:text-purple-400">
                      {tool.label} →
                    </div>

                  </Link>

                ))}

              </div>

            </section>


            {/* RECENT ACTIVITY */}

            <section className="rounded-3xl border border-slate-800 bg-[#10182B] p-6 md:p-8">

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>

                  <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                    Your Research History
                  </span>

                  <h2 className="mt-3 text-2xl font-bold">
                    Recent Research Activity
                  </h2>

                </div>

                <span className="text-sm text-slate-500">
                  Last 5 searches
                </span>

              </div>


              {recentSearches.length > 0 ? (

                <div className="mt-7 space-y-3">

                  {recentSearches.map((item, index) => (

                    <div
                      key={`${item.query}-${index}`}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#080E1D] p-5 sm:flex-row sm:items-center"
                    >

                      <div className="flex items-center gap-4">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-xl">
                          🔎
                        </div>

                        <div>

                          <h3 className="font-semibold text-white">
                            {item.query}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {item.resultCount} papers found ·{" "}
                            {new Date(item.searchedAt).toLocaleDateString()}
                          </p>

                        </div>

                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setQuery(item.query);
                          window.scrollTo({
                            top: 0,
                            behavior: "smooth",
                          });
                        }}
                        className="text-left text-sm font-semibold text-cyan-400 hover:text-purple-400 sm:text-right"
                      >
                        Reuse Search →
                      </button>

                    </div>

                  ))}

                </div>

              ) : (

                <div className="mt-7 rounded-xl border border-dashed border-slate-700 p-10 text-center">

                  <div className="text-4xl">
                    📚
                  </div>

                  <h3 className="mt-4 font-semibold">
                    No research activity yet
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Your recent searches will appear here.
                  </p>

                </div>

              )}

            </section>

          </>
        )}


        {/* SEARCH RESULTS */}

        {hasSearched && (

          <section>

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

              <div>

                <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                  Research Discovery
                </span>

                <h1 className="mt-3 text-3xl font-extrabold">
                  Research Papers
                </h1>

                <p className="mt-2 text-slate-400">
                  Search topic:{" "}
                  <span className="text-cyan-300">
                    {query}
                  </span>
                </p>

              </div>

              <button
                type="button"
                onClick={goHome}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-cyan-300 transition hover:bg-slate-800"
              >
                ← New Search
              </button>

            </div>


            {searchError && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-300"
              >
                {searchError}
              </div>
            )}


            {isSearching && (

              <div className="rounded-2xl border border-slate-800 bg-[#10182B] p-12 text-center">

                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />

                <p className="mt-5 font-semibold text-cyan-300">
                  Searching academic papers...
                </p>

              </div>

            )}


            {!isSearching && !searchError && papers.length === 0 && (

              <div className="rounded-2xl border border-slate-800 bg-[#10182B] p-12 text-center">

                <div className="text-5xl">
                  📄
                </div>

                <h2 className="mt-5 text-xl font-bold">
                  No papers found
                </h2>

                <p className="mt-2 text-slate-400">
                  Try a broader topic or different keywords.
                </p>

              </div>

            )}


            {!isSearching && papers.length > 0 && (

              <div className="space-y-5">

                <p className="text-sm text-slate-400">
                  Found {papers.length} research paper(s).
                </p>

                {papers.map((paper, index) => (

                  <div key={paper.id || paper.title || index}>
                    {/* Paper cards are rendered by the parent component. */}
                    <div className="rounded-xl border border-slate-800 bg-[#10182B] p-5">
                      <h3 className="font-bold text-white">
                        {paper.title || "Untitled research paper"}
                      </h3>
                      <p className="mt-2 text-sm text-slate-400">
                        {paper.abstract || paper.summary || "No abstract available."}
                      </p>
                      <button
                        type="button"
                        onClick={() => savePaper(paper)}
                        className="mt-4 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
                      >
                        + Save Paper
                      </button>
                    </div>
                  </div>

                ))}

              </div>

            )}

          </section>

        )}

      </div>

    </main>
  );
}

export default DashboardHome;