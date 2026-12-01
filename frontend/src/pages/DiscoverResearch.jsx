import { useState } from "react";

import {
  Search,
  BookOpen,
  Sparkles,
  ArrowUpRight,
  X,
  FileSearch,
  Microscope,
  BrainCircuit,
} from "lucide-react";

import PaperCard from "../components/PaperCard";


// ============================================
// RESEARCH TOPICS
// ============================================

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


// ============================================
// DISCOVER RESEARCH COMPONENT
// ============================================

function DiscoverResearch({
  query,
  setQuery,
  searchPapers,
  papers = [],
  isSearching,
  hasSearched,
  searchError,
  savePaper,
}) {

  const [selectedTopic, setSelectedTopic] = useState("");

  // ============================================
  // SEARCH HANDLER
  // ============================================

  const handleSearch = (event) => {
    event.preventDefault();

    if (!query?.trim() || isSearching) {
      return;
    }

    searchPapers();
  };


  // ============================================
  // TOPIC SELECTION
  // ============================================

  const chooseTopic = (topic) => {
    setQuery(topic);
    setSelectedTopic(topic);
  };


  // ============================================
  // CLEAR SEARCH
  // ============================================

  const clearSearch = () => {
    setQuery("");
    setSelectedTopic("");
  };


  return (

    <main className="min-h-screen bg-[#080D1B] px-5 py-8 text-white md:px-8 lg:px-10">

      <div className="mx-auto max-w-7xl space-y-10">


        {/* ====================================== */}
        {/* SECTION 1 - PAGE HEADER */}
        {/* ====================================== */}

        <section>

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-cyan-300">

            <Sparkles size={15} />

            Academic Research Discovery

          </div>


          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">

            <div>

              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">

                Discover Academic{" "}

                <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">

                  Research

                </span>

              </h1>


              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">

                Explore scientific publications, discover innovative
                methodologies, and find academic research relevant
                to your interests.

              </p>

            </div>


            <div className="hidden items-center gap-3 rounded-2xl border border-slate-800 bg-[#10182B] px-5 py-4 lg:flex">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10">

                <Microscope size={23} className="text-cyan-400" />

              </div>


              <div>

                <p className="text-sm font-semibold text-white">

                  Research Intelligence

                </p>

                <p className="mt-1 text-xs text-slate-500">

                  Academic discovery workspace

                </p>

              </div>

            </div>

          </div>

        </section>



        {/* ====================================== */}
        {/* SECTION 2 - SEARCH PANEL */}
        {/* ====================================== */}

        <section className="relative overflow-hidden rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-[#111E38] via-[#10182D] to-[#1A1234] p-6 shadow-xl shadow-cyan-950/10 md:p-9">


          {/* Background effects */}

          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />


          <div className="relative z-10">


            <div className="mb-7">

              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-cyan-300">

                <Search size={17} />

                Research Paper Search

              </div>


              <h2 className="mt-3 text-2xl font-bold md:text-3xl">

                What would you like to discover?

              </h2>


              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">

                Search by research topic, scientific concept,
                or academic keywords to discover relevant publications.

              </p>

            </div>



            {/* SEARCH FORM */}

            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-3 rounded-2xl border border-slate-700/80 bg-[#080D1B]/90 p-2 shadow-lg md:flex-row md:items-center"
            >

              <div className="flex min-w-0 flex-1 items-center gap-3 px-4">

                <Search
                  size={22}
                  className="shrink-0 text-cyan-400"
                />


                <input
                  type="search"
                  value={query || ""}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSelectedTopic("");
                  }}
                  placeholder="Search AI, Machine Learning, Healthcare..."
                  aria-label="Search academic research papers"
                  className="min-w-0 flex-1 bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-500 md:text-base"
                />


                {query && (

                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear search"
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-800 hover:text-white"
                  >

                    <X size={18} />

                  </button>

                )}

              </div>



              <button
                type="submit"
                disabled={!query?.trim() || isSearching}
                className="flex shrink-0 items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-7 py-4 font-bold text-white transition duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
              >

                {isSearching ? (

                  <>

                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />

                    Searching...

                  </>

                ) : (

                  <>

                    Discover Papers

                    <ArrowUpRight size={19} />

                  </>

                )}

              </button>

            </form>



            {/* SUGGESTED TOPICS */}

            <div className="mt-7">

              <div className="mb-4 flex items-center justify-between">

                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">

                  Explore Research Topics

                </p>

                <span className="text-xs text-slate-500">

                  Quick search

                </span>

              </div>


              <div className="flex flex-wrap gap-2">

                {popularTopics.map((topic) => (

                  <button
                    key={topic}
                    type="button"
                    onClick={() => chooseTopic(topic)}
                    aria-pressed={selectedTopic === topic}
                    className={`rounded-full border px-4 py-2.5 text-xs font-medium transition duration-200 md:text-sm ${
                      selectedTopic === topic
                        ? "border-cyan-400 bg-cyan-400/15 text-cyan-300"
                        : "border-slate-700 bg-slate-800/50 text-slate-300 hover:border-cyan-400/60 hover:bg-cyan-400/10 hover:text-cyan-300"
                    }`}
                  >

                    {topic}

                  </button>

                ))}

              </div>

            </div>


          </div>

        </section>



        {/* ====================================== */}
        {/* SECTION 3 - SEARCH RESULTS HEADER */}
        {/* ====================================== */}

        <section>


          <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">


            <div>

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10">

                  <BookOpen
                    size={22}
                    className="text-cyan-400"
                  />

                </div>


                <div>

                  <h2 className="text-xl font-bold md:text-2xl">

                    {hasSearched
                      ? "Research Results"
                      : "Discover Publications"}

                  </h2>


                  <p className="mt-1 text-sm text-slate-400">

                    {hasSearched
                      ? `Academic papers related to "${query}"`
                      : "Explore relevant scientific publications and research studies."}

                  </p>

                </div>

              </div>

            </div>



            {hasSearched && !isSearching && !searchError && (

              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2">

                <span className="h-2 w-2 rounded-full bg-cyan-400" />

                <span className="text-sm font-semibold text-cyan-300">

                  {papers.length} Papers Found

                </span>

              </div>

            )}


          </div>



          {/* ====================================== */}
          {/* SEARCH ERROR */}
          {/* ====================================== */}

          {searchError && (

            <div
              role="alert"
              className="mt-7 rounded-2xl border border-red-500/30 bg-red-500/10 p-6"
            >

              <div className="flex items-start gap-4">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10">

                  <X size={22} className="text-red-400" />

                </div>


                <div>

                  <h3 className="font-bold text-red-300">

                    Research Search Failed

                  </h3>


                  <p className="mt-2 text-sm leading-6 text-red-300/80">

                    {searchError}

                  </p>

                </div>

              </div>

            </div>

          )}



          {/* ====================================== */}
          {/* SEARCH LOADING */}
          {/* ====================================== */}

          {isSearching && (

            <div className="mt-7 rounded-2xl border border-slate-800 bg-[#10182B] p-12 text-center">


              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10">

                <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />

              </div>


              <h3 className="mt-6 text-lg font-bold text-white">

                Discovering Academic Research

              </h3>


              <p className="mt-2 text-sm text-slate-400">

                Searching for relevant academic publications.
                Please wait...

              </p>


            </div>

          )}



          {/* ====================================== */}
          {/* EMPTY SEARCH RESULTS */}
          {/* ====================================== */}

          {!isSearching &&
            hasSearched &&
            !searchError &&
            papers.length === 0 && (

              <div className="mt-7 rounded-2xl border border-slate-800 bg-[#10182B] px-6 py-16 text-center">


                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800">

                  <FileSearch
                    size={30}
                    className="text-cyan-400"
                  />

                </div>


                <h3 className="mt-6 text-xl font-bold text-white">

                  No Research Papers Found

                </h3>


                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-400">

                  We couldn't find publications matching your search.
                  Try different keywords or explore another research topic.

                </p>


                <button
                  type="button"
                  onClick={clearSearch}
                  className="mt-6 rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-cyan-300 transition hover:border-cyan-400 hover:bg-cyan-400/10"
                >

                  Try Another Search

                </button>


              </div>

            )}



          {/* ====================================== */}
          {/* RESEARCH PAPER RESULTS */}
          {/* ====================================== */}

          {!isSearching &&
            !searchError &&
            papers.length > 0 && (

              <div className="mt-7 space-y-5">


                {papers.map((paper, index) => (

                  <div
                    key={paper.id || paper.title || index}
                    className="transition duration-300 hover:-translate-y-0.5"
                  >

                    <PaperCard
                      paper={paper}
                      savePaper={savePaper}
                    />

                  </div>

                ))}


              </div>

            )}



          {/* ====================================== */}
          {/* INITIAL EMPTY STATE */}
          {/* ====================================== */}

          {!hasSearched && !isSearching && (

            <div className="mt-7 overflow-hidden rounded-3xl border border-dashed border-slate-700 bg-gradient-to-br from-[#10182B] to-[#0B1120] px-6 py-14 text-center md:py-16">


              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10">

                <BrainCircuit
                  size={36}
                  className="text-cyan-400"
                />

              </div>


              <h3 className="mt-7 text-xl font-bold text-white md:text-2xl">

                Your Research Discovery Starts Here

              </h3>


              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-400">

                Search thousands of research topics, explore
                scientific publications, and discover knowledge
                that supports your academic journey.

              </p>


              <div className="mt-9 flex flex-wrap justify-center gap-8">


                <div className="text-center">

                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10">

                    <Search
                      size={21}
                      className="text-cyan-400"
                    />

                  </div>

                  <p className="mt-3 text-xs font-medium text-slate-400">

                    Discover Papers

                  </p>

                </div>


                <div className="text-center">

                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10">

                    <BookOpen
                      size={21}
                      className="text-purple-400"
                    />

                  </div>

                  <p className="mt-3 text-xs font-medium text-slate-400">

                    Explore Literature

                  </p>

                </div>


                <div className="text-center">

                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10">

                    <Sparkles
                      size={21}
                      className="text-blue-400"
                    />

                  </div>

                  <p className="mt-3 text-xs font-medium text-slate-400">

                    Find New Ideas

                  </p>

                </div>


              </div>


            </div>

          )}


        </section>


      </div>

    </main>

  );

}


export default DiscoverResearch;