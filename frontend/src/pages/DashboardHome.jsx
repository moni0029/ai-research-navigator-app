import { Link } from "react-router-dom";

function DashboardHome({
  user,
  savedPapers = [],
  libraryLoading = false,
  recentSearches = [],
  query,
  setQuery,
  searchPapers,
  hasSearched,
  isSearching,
  searchError,
  papers = [],
  savePaper,
  goHome,
}) {

  // USER INFORMATION
  const displayName =
    user?.full_name ||
    user?.name ||
    user?.email?.split("@")[0] ||
    "Researcher";

  // CURRENT DATE
  const currentDate = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

  // DATE FORMATTER
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-[#080D1B] text-white px-5 py-8 md:px-8 lg:px-10">

      <div className="mx-auto max-w-7xl space-y-9">

        {/* ===================================== */}
        {/* DASHBOARD HOME */}
        {/* ===================================== */}

        {!hasSearched && (
          <>

            {/* WELCOME SECTION */}

            <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-[#111E38] via-[#11172D] to-[#1C1235] p-7 md:p-10">

              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

              <div className="absolute -bottom-20 right-40 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

              <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">

                <div className="max-w-2xl">

                  <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-cyan-300">

                    <span className="h-2 w-2 rounded-full bg-cyan-400" />

                    Research Workspace

                  </span>

                  <h1 className="mt-6 text-3xl font-extrabold leading-tight md:text-4xl">

                    Welcome back,{" "}

                    <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">

                      {displayName}

                    </span>

                  </h1>

                  <p className="mt-4 text-base leading-7 text-slate-400">

                    Your research journey, organized in one place.
                    Continue exploring academic knowledge and
                    advancing your research.

                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">

                    <Link
                      to="/research-analysis"
                      className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 font-bold text-white transition hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/20"
                    >
                      Start Research →
                    </Link>

                    <Link
                      to="/research-lab"
                      className="rounded-xl border border-slate-600 bg-white/5 px-6 py-3 font-semibold text-white transition hover:border-cyan-400 hover:bg-white/10"
                    >
                      Open Research Lab
                    </Link>

                  </div>

                </div>

                {/* DATE */}

                <div className="hidden text-right md:block">

                  <p className="text-xs font-bold tracking-widest text-slate-500">
                    TODAY
                  </p>

                  <p className="mt-2 whitespace-nowrap text-base font-semibold text-cyan-300">
                    {currentDate}
                  </p>

                </div>

              </div>

            </section>


            {/* ===================================== */}
            {/* RESEARCH OVERVIEW */}
            {/* ===================================== */}

            <section>

              <div className="mb-6">

                <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">

                  YOUR WORKSPACE

                </span>

                <h2 className="mt-2 text-2xl font-bold">

                  Research Overview

                </h2>

                <p className="mt-2 text-sm text-slate-400">

                  A quick overview of your research activity.

                </p>

              </div>


              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                {/* SAVED PAPERS */}

                <div className="rounded-2xl border border-slate-800 bg-[#10182B] p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40">

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-sm font-medium text-slate-400">

                        Saved Papers

                      </p>

                      <h3 className="mt-4 text-4xl font-extrabold text-white">

                        {libraryLoading ? (
                          <span className="text-2xl text-cyan-400">
                            Loading...
                          </span>
                        ) : (
                          savedPapers.length
                        )}

                      </h3>

                    </div>

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-3xl">

                      📚

                    </div>

                  </div>

                  <p className="mt-4 text-sm text-slate-500">

                    Papers in your research library.

                  </p>

                  <Link
                    to="/saved"
                    className="mt-5 inline-block text-sm font-semibold text-cyan-400 transition hover:text-purple-400"
                  >

                    View Research Library →

                  </Link>

                </div>


                {/* RECENT SEARCHES */}

                <div className="rounded-2xl border border-slate-800 bg-[#10182B] p-6 transition duration-300 hover:-translate-y-1 hover:border-purple-400/40">

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-sm font-medium text-slate-400">

                        Recent Searches

                      </p>

                      <h3 className="mt-4 text-4xl font-extrabold text-white">

                        {recentSearches.length}

                      </h3>

                    </div>

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/10 text-3xl">

                      🔎

                    </div>

                  </div>

                  <p className="mt-4 text-sm text-slate-500">

                    Searches available in your recent history.

                  </p>

                </div>

              </div>

            </section>


            {/* ===================================== */}
            {/* RECENT RESEARCH ACTIVITY */}
            {/* ===================================== */}

            <section className="rounded-3xl border border-slate-800 bg-[#10182B] p-6 md:p-8">

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>

                  <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">

                    RESEARCH HISTORY

                  </span>

                  <h2 className="mt-3 text-2xl font-bold">

                    Recent Research Activity

                  </h2>

                  <p className="mt-2 text-sm text-slate-400">

                    Keep track of your recently explored research topics.

                  </p>

                </div>

                <span className="rounded-full border border-slate-700 bg-slate-800/50 px-4 py-2 text-xs font-medium text-slate-400">

                  Latest {Math.min(recentSearches.length, 5)} searches

                </span>

              </div>


              {/* LOADING STATE */}

              {libraryLoading && recentSearches.length === 0 && (

                <div className="mt-7 flex justify-center py-10">

                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />

                </div>

              )}


              {/* SEARCH HISTORY */}

              {!libraryLoading && recentSearches.length > 0 && (

                <div className="mt-7 space-y-3">

                  {recentSearches.slice(0, 5).map((item, index) => (

                    <div
                      key={`${item.query}-${index}`}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#080E1D] p-5 transition hover:border-cyan-400/30 sm:flex-row sm:items-center"
                    >

                      <div className="flex items-center gap-4">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-xl">

                          🔎

                        </div>

                        <div>

                          <h3 className="font-semibold text-white">

                            {item.query || "Untitled search"}

                          </h3>

                          <p className="mt-1 text-xs text-slate-500">

                            {item.resultCount ?? 0} papers found

                            {" · "}

                            {formatDate(item.searchedAt)}

                          </p>

                        </div>

                      </div>

                      <span className="text-xs font-medium text-cyan-400">

                        Previous Search

                      </span>

                    </div>

                  ))}

                </div>

              )}


              {/* EMPTY STATE */}

              {!libraryLoading && recentSearches.length === 0 && (

                <div className="mt-7 rounded-2xl border border-dashed border-slate-700 bg-[#080E1D]/50 px-6 py-12 text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-3xl">

                    📚

                  </div>

                  <h3 className="mt-5 text-lg font-bold text-white">

                    No research activity yet

                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">

                    Your recent research searches will appear here.
                    Start exploring academic papers to build your
                    research history.

                  </p>

                  <Link
                    to="/research-analysis"
                    className="mt-6 inline-block rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:scale-105"
                  >

                    Start Exploring →

                  </Link>

                </div>

              )}

            </section>

          </>
        )}


        {/* ===================================== */}
        {/* SEARCH RESULTS */}
        {/* PRESERVE EXISTING FUNCTIONALITY */}
        {/* ===================================== */}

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

                ← Back to Dashboard

              </button>

            </div>


            {/* ERROR STATE */}

            {searchError && (

              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-300"
              >

                {searchError}

              </div>

            )}


            {/* SEARCH LOADING */}

            {isSearching && (

              <div className="rounded-2xl border border-slate-800 bg-[#10182B] p-12 text-center">

                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />

                <p className="mt-5 font-semibold text-cyan-300">

                  Searching academic papers...

                </p>

                <p className="mt-2 text-sm text-slate-500">

                  Discovering relevant research publications.

                </p>

              </div>

            )}


            {/* NO RESULTS */}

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


            {/* RESEARCH PAPERS */}

            {!isSearching && !searchError && papers.length > 0 && (

              <div className="space-y-5">

                <p className="text-sm text-slate-400">

                  Found {papers.length} research paper(s).

                </p>

                {papers.map((paper, index) => (

                  <div
                    key={paper.id || paper.title || index}
                    className="rounded-xl border border-slate-800 bg-[#10182B] p-6"
                  >

                    <h3 className="font-bold text-white">

                      {paper.title || "Untitled research paper"}

                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-400">

                      {paper.abstract ||
                        paper.summary ||
                        "No abstract available."}

                    </p>

                    <button
                      type="button"
                      onClick={() => savePaper(paper)}
                      className="mt-5 text-sm font-semibold text-cyan-400 transition hover:text-cyan-300"
                    >

                      + Save Paper

                    </button>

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