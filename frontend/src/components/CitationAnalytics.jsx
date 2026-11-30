function CitationAnalytics({ papers }) {
  if (!Array.isArray(papers) || papers.length === 0) {
    return null;
  }

  // Use actual citation data only.
  const papersWithCitations = papers.map((paper) => ({
    ...paper,
    citations:
      Number.isFinite(Number(paper.citations)) &&
      paper.citations !== null &&
      paper.citations !== ""
        ? Number(paper.citations)
        : null,
  }));

  // Only papers with verified citation counts.
  const verifiedPapers = papersWithCitations.filter(
    (paper) => paper.citations !== null
  );

  const totalCitations = verifiedPapers.reduce(
    (sum, paper) => sum + paper.citations,
    0
  );

  const avgCitations =
    verifiedPapers.length > 0
      ? Math.round(totalCitations / verifiedPapers.length)
      : 0;

  const sortedPapers = [...verifiedPapers].sort(
    (a, b) => b.citations - a.citations
  );

  const topPaper = sortedPapers[0];

  const topFive = sortedPapers.slice(0, 5);

  const formatAuthors = (authors) => {
    if (!Array.isArray(authors)) return "Author information unavailable";

    return authors
      .map((author) =>
        typeof author === "string" ? author : author?.name || ""
      )
      .filter(Boolean)
      .join(", ");
  };

  return (
    <div className="bg-slate-900 rounded-2xl p-6 md:p-8 shadow-lg mt-10 border border-slate-800">

      {/* Heading */}

      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-cyan-400">
          📈 Citation Analytics
        </h2>

        <p className="text-gray-400 mt-2">
          Explore citation performance and identify influential research papers.
        </p>
      </div>

      {/* Statistics Cards */}

      <div className="grid md:grid-cols-3 gap-6">

        {/* Total Citations */}

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-gray-400">
            Total Citations
          </h3>

          <p className="text-4xl font-bold text-cyan-400 mt-3">
            {verifiedPapers.length > 0
              ? totalCitations.toLocaleString()
              : "N/A"}
          </p>

          <p className="text-gray-500 text-sm mt-2">
            Across papers with citation data
          </p>
        </div>

        {/* Average Citations */}

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-gray-400">
            Average Citations
          </h3>

          <p className="text-4xl font-bold text-green-400 mt-3">
            {verifiedPapers.length > 0
              ? avgCitations.toLocaleString()
              : "N/A"}
          </p>

          <p className="text-gray-500 text-sm mt-2">
            Average per paper with citation data
          </p>
        </div>

        {/* Most Influential Paper */}

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-gray-400">
            Most Influential Paper
          </h3>

          {topPaper ? (
            <>
              <p className="text-yellow-400 font-semibold mt-3 leading-6">
                {topPaper.title?.length > 65
                  ? `${topPaper.title.substring(0, 65)}...`
                  : topPaper.title || "Untitled paper"}
              </p>

              <p className="text-cyan-400 mt-2">
                {topPaper.citations.toLocaleString()} citations
              </p>
            </>
          ) : (
            <p className="text-gray-500 mt-3">
              Citation information unavailable.
            </p>
          )}
        </div>

      </div>

      {/* Citation Ranking */}

      <div className="mt-10">

        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

          <h3 className="text-xl md:text-2xl font-bold text-cyan-300">
            🏆 Top Cited Papers
          </h3>

          <span className="text-sm text-gray-400">
            {verifiedPapers.length} papers with citation data
          </span>

        </div>

        {topFive.length > 0 ? (

          <div className="space-y-4">

            {topFive.map((paper, index) => (

              <div
                key={paper.id || paper.title || index}
                className="bg-slate-800 rounded-xl p-5 flex flex-col md:flex-row justify-between md:items-center gap-4 border border-slate-700 hover:border-cyan-500 transition"
              >

                <div className="min-w-0">

                  <p className="font-semibold text-white leading-6">
                    {index + 1}.{" "}
                    {paper.title?.length > 90
                      ? `${paper.title.substring(0, 90)}...`
                      : paper.title || "Untitled paper"}
                  </p>

                  <p className="text-gray-400 text-sm mt-2 break-words">
                    {formatAuthors(paper.authors)}
                  </p>

                </div>

                <div className="text-cyan-400 font-bold text-xl whitespace-nowrap">
                  ⭐ {paper.citations.toLocaleString()}
                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">

            <div className="text-4xl mb-3">
              📚
            </div>

            <h4 className="text-white font-semibold text-lg">
              Citation Data Not Available
            </h4>

            <p className="text-gray-400 mt-2">
              Citation statistics will appear here when verified citation
              information is available from the research data provider.
            </p>

          </div>

        )}

      </div>

      {/* Data Transparency */}

      <div className="mt-8 border-t border-slate-700 pt-5">

        <p className="text-gray-500 text-sm">
          Showing citation information for {verifiedPapers.length} of{" "}
          {papers.length} research papers. Missing citation counts are not
          estimated or replaced with artificial values.
        </p>

      </div>

    </div>
  );
}

export default CitationAnalytics;