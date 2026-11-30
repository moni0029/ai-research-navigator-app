const AI_KEYWORDS = [
  "Artificial Intelligence",
  "Machine Learning",
  "Deep Learning",
  "Transformer",
  "BERT",
  "GPT",
  "LLM",
  "Large Language Model",
  "Neural Network",
  "CNN",
  "RNN",
  "LSTM",
  "NLP",
  "Natural Language Processing",
  "Computer Vision",
  "Object Detection",
  "Image Segmentation",
  "Classification",
  "Recommendation System",
  "Generative AI",
  "Diffusion Model",
  "Reinforcement Learning",
  "Transfer Learning",
  "Federated Learning",
  "Explainable AI",
  "Graph Neural Network",
  "Healthcare",
  "Agriculture",
  "Finance",
  "Education",
  "Robotics",
  "Cybersecurity",
  "Data Mining",
  "Big Data",
  "Predictive Analytics",
  "Data Science",
  "Autonomous Systems",
  "Speech Recognition",
  "Sentiment Analysis",
  "Information Retrieval",
];

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function TrendingKeywords({ papers }) {
  if (!Array.isArray(papers) || papers.length === 0) {
    return null;
  }

  const keywordCounts = {};

  AI_KEYWORDS.forEach((keyword) => {
    keywordCounts[keyword] = 0;
  });

  // Count how many papers contain each keyword.
  papers.forEach((paper) => {
    const title = paper.title || "";
    const summary = paper.summary || paper.abstract || "";

    const text = normalizeText(`${title} ${summary}`);

    AI_KEYWORDS.forEach((keyword) => {
      const normalizedKeyword = normalizeText(keyword);

      // Match the complete keyword phrase.
      const regex = new RegExp(
        `(^|\\s)${normalizedKeyword.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        )}(?=\\s|$)`,
        "i"
      );

      if (regex.test(text)) {
        keywordCounts[keyword]++;
      }
    });
  });

  // Sort keywords by number of papers containing them.
  const trendingKeywords = Object.entries(keywordCounts)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  const topKeywords = trendingKeywords.slice(0, 15);

  return (
    <div className="bg-slate-900 rounded-2xl p-6 md:p-8 shadow-lg mt-10 border border-slate-800">

      {/* Heading */}

      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-cyan-400">
          🔥 Trending Research Keywords
        </h2>

        <p className="text-gray-400 mt-2">
          Discover frequently occurring research topics across your
          collected academic papers.
        </p>
      </div>

      {/* Keyword Statistics */}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">

        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <p className="text-gray-400 text-sm">
            Papers Analyzed
          </p>

          <p className="text-3xl font-bold text-cyan-400 mt-2">
            {papers.length}
          </p>
        </div>

        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <p className="text-gray-400 text-sm">
            Topics Identified
          </p>

          <p className="text-3xl font-bold text-green-400 mt-2">
            {trendingKeywords.length}
          </p>
        </div>

        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 col-span-2 md:col-span-1">
          <p className="text-gray-400 text-sm">
            Most Popular Topic
          </p>

          <p className="text-xl font-bold text-purple-400 mt-2">
            {topKeywords[0]?.[0] || "N/A"}
          </p>
        </div>

      </div>

      {/* Trending Topics */}

      <div>
        <h3 className="text-xl font-semibold text-white mb-5">
          🚀 Top Research Topics
        </h3>

        {topKeywords.length > 0 ? (

          <div className="flex flex-wrap gap-3">

            {topKeywords.map(([keyword, count], index) => (

              <div
                key={keyword}
                className={`px-5 py-3 rounded-full font-semibold transition-all duration-300 hover:scale-105 ${
                  index === 0
                    ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20"
                    : "bg-slate-800 text-cyan-300 border border-slate-700 hover:border-cyan-400"
                }`}
              >

                {keyword}

                <span className="ml-2 opacity-70">
                  ({count})
                </span>

              </div>

            ))}

          </div>

        ) : (

          <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">

            <div className="text-4xl mb-3">
              🔎
            </div>

            <h4 className="text-white font-semibold">
              No Matching Keywords Found
            </h4>

            <p className="text-gray-400 text-sm mt-2">
              No predefined research keywords were detected in the
              titles and abstracts of the current papers.
            </p>

          </div>

        )}
      </div>

      {/* Explanation */}

      <div className="mt-8 pt-5 border-t border-slate-700">
        <p className="text-gray-500 text-sm">
          Counts represent the number of papers containing each
          keyword, not the total number of keyword occurrences.
          Only the predefined keyword vocabulary is analyzed.
        </p>
      </div>

    </div>
  );
}

export default TrendingKeywords;