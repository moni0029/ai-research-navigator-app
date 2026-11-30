import { useState } from "react";
import { Search, BookOpen, Sparkles, SlidersHorizontal, ArrowUpRight } from "lucide-react";

import PaperCard from "../components/PaperCard";

const popularTopics = [
  "Artificial Intelligence",
  "Machine Learning",
  "Deep Learning",
  "Computer Vision",
  "Natural Language Processing",
  "Generative AI",
  "Data Science",
  "Robotics",
];

const categories = [
  "All Research",
  "Artificial Intelligence",
  "Computer Science",
  "Machine Learning",
  "Deep Learning",
];

function DiscoverResearch({
  query,
  setQuery,
  searchPapers,
  papers,
  isSearching,
  hasSearched,
  searchError,
  savePaper,
}) {
  const [activeCategory, setActiveCategory] = useState("All Research");

  const handleSearch = (event) => {
    event.preventDefault();
    searchPapers();
  };

  const chooseTopic = (topic) => {
    setQuery(topic);
  };

  return (
    <main className="min-h-screen bg-[#080d1b] px-4 py-8 text-white sm:px-6 lg:px-10">

      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADER */}

        <section className="mb-10">

          <div className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
            <Sparkles size={16} />
            Research Discovery
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Discover Research
            <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Explore ideas. Find knowledge.
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
            Explore academic literature, discover innovative research,
            and find papers that move your ideas forward.
          </p>

        </section>


        {/* SEARCH PANEL */}

        <section className="relative overflow-hidden rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-[#111d35] via-[#101a30] to-[#17132f] p-5 shadow-2xl shadow-cyan-950/20 sm:p-8">

          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

          <div className="relative z-10">

            <div className="mb-5">

              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-300">
                <Search size={17} />
                SEARCH ACADEMIC PAPERS
              </div>

              <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                What would you like to research?
              </h2>

            </div>


            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-3 rounded-2xl border border-slate-600/60 bg-[#080d1b]/80 p-2 sm:flex-row"
            >

              <div className="flex flex-1 items-center gap-3 px-3">

                <Search className="shrink-0 text-cyan-400" size={21} />

                <input
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search AI, machine learning, healthcare..."
                  className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500 sm:text-base"
                />

              </div>


              <button
                type="submit"
                disabled={isSearching}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-7 py-3 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {isSearching ? "Searching..." : "Discover Papers"}

                <ArrowUpRight size={18} />

              </button>

            </form>


            <div className="mt-5">

              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Suggested topics
              </p>

              <div className="flex flex-wrap gap-2">

                {popularTopics.map((topic) => (

                  <button
                    key={topic}
                    type="button"
                    onClick={() => chooseTopic(topic)}
                    className="rounded-full border border-slate-600/60 bg-slate-800/50 px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400/60 hover:bg-cyan-400/10 hover:text-cyan-300"
                  >
                    {topic}
                  </button>

                ))}

              </div>

            </div>

          </div>

        </section>


        {/* DISCOVERY CATEGORIES */}

        <section className="mt-10">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <div>

              <h2 className="text-xl font-bold">
                Explore Research
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Browse research by your area of interest.
              </p>

            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <SlidersHorizontal size={15} />
              Research categories
            </div>

          </div>


          <div className="flex gap-2 overflow-x-auto pb-3">

            {categories.map((category) => (

              <button
                key={category}
                type="button"
                onClick={() => {
                  setActiveCategory(category);

                  if (category !== "All Research") {
                    setQuery(category);
                  }
                }}
                className={`shrink-0 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                  activeCategory === category
                    ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-300"
                    : "border-slate-700 bg-slate-900/60 text-slate-400 hover:border-slate-500 hover:text-white"
                }`}
              >
                {category}
              </button>

            ))}

          </div>

        </section>


        {/* SEARCH RESULTS */}

        <section className="mt-10">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div>

              <div className="flex items-center gap-2">

                <BookOpen className="text-cyan-400" size={21} />

                <h2 className="text-xl font-bold">
                  {hasSearched ? "Research Results" : "Start Discovering"}
                </h2>

              </div>

              <p className="mt-2 text-sm text-slate-400">

                {hasSearched
                  ? `Results for "${query}"`
                  : "Your research papers will appear here after searching."}

              </p>

            </div>

            {hasSearched && (

              <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300">
                {papers.length} Papers Found
              </span>

            )}

          </div>


          {/* ERROR */}

          {searchError && (

            <div
              role="alert"
              className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300"
            >
              {searchError}
            </div>

          )}


          {/* LOADING */}

          {isSearching && (

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center">

              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />

              <h3 className="mt-5 font-semibold text-cyan-300">
                Discovering academic research...
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Searching for relevant research papers.
              </p>

            </div>

          )}


          {/* EMPTY RESULTS */}

          {!isSearching &&
            hasSearched &&
            !searchError &&
            papers.length === 0 && (

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center">

                <BookOpen
                  size={42}
                  className="mx-auto text-slate-600"
                />

                <h3 className="mt-5 text-lg font-semibold">
                  No research papers found
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  Try different keywords or a broader research topic.
                </p>

              </div>

            )}


          {/* RESULTS */}

          {!isSearching &&
            !searchError &&
            papers.length > 0 && (

              <div className="space-y-5">

                {papers.map((paper, index) => (

                  <PaperCard
                    key={paper.id || paper.title || index}
                    paper={paper}
                    savePaper={savePaper}
                  />

                ))}

              </div>

            )}


          {/* INITIAL STATE */}

          {!hasSearched && (

            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/30 px-6 py-14 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10">

                <Search size={30} className="text-cyan-400" />

              </div>

              <h3 className="mt-5 text-lg font-semibold">
                Your next research discovery starts here
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                Enter a research topic above or choose one of the
                suggested topics to discover academic papers.
              </p>

            </div>

          )}

        </section>

      </div>

    </main>
  );
}

export default DiscoverResearch;