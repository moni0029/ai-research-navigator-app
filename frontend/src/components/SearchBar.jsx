function SearchBar({ query, setQuery, searchPapers }) {
  return (
    <div className="flex justify-center gap-4 mt-10">

      <input
        type="text"
        value={query}
        placeholder="Search Machine Learning, LLM, Computer Vision..."
        onChange={(e) => setQuery(e.target.value)}
        className="w-[500px] p-4 rounded-lg bg-slate-800 text-white placeholder-gray-400 border border-gray-600 focus:outline-none focus:border-cyan-400"
      />

      <button
        onClick={searchPapers}
        className="bg-cyan-500 hover:bg-cyan-600 px-8 rounded-lg font-semibold"
      >
        Search
      </button>

    </div>
  );
}

export default SearchBar;