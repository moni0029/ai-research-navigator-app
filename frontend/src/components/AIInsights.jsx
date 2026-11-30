import { useEffect, useState } from "react";
import { getResearchIntelligence } from "../services/api";

export default function AIInsights({ papers }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchInsights() {
      if (!Array.isArray(papers) || papers.length === 0) {
        setInsights(null);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getResearchIntelligence(papers);

        if (!cancelled) {
          setInsights(data);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Research Intelligence Error:", err);
          setError(err.message || "Unable to generate research intelligence.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInsights();

    return () => {
      cancelled = true;
    };
  }, [papers]);

  if (!papers || papers.length === 0) return null;

  if (loading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-cyan-400">
          🤖 AI Research Intelligence
        </h2>
        <p className="text-gray-400 mt-5">
          🧠 Analyzing research papers...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-slate-900 border border-red-900 rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-cyan-400">
          🤖 AI Research Intelligence
        </h2>
        <p className="text-red-400 mt-4">{error}</p>
      </div>
    );
  }

  if (!insights) return null;

  const domains = insights.domains || [];
  const trendingTopics = insights.trending_topics || [];
  const keyPhrases = insights.key_phrases || [];
  const emergingTopics = insights.emerging_topics || [];

  const Section = ({ title, icon, children }) => (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h3 className="text-lg font-semibold text-cyan-400 mb-4">
        {icon} {title}
      </h3>
      {children}
    </div>
  );

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">
      <h2 className="text-2xl md:text-3xl font-bold text-cyan-400 mb-3">
        🤖 AI Research Intelligence
      </h2>

      <p className="text-gray-400 mb-8">
        Research analysis based on {insights.papers_analyzed ?? papers.length} papers.
      </p>

      <div className="grid sm:grid-cols-2 gap-5">

        <Section title="Dominant Research Area" icon="🎯">
          <p className="text-white text-xl font-bold">
            {insights.top_research_area || "Not identified"}
          </p>
        </Section>

        <Section title="Research Domains" icon="🧠">
          {domains.length > 0 ? (
            <div className="space-y-3">
              {domains.slice(0, 5).map((domain) => (
                <div key={domain.domain}>
                  <div className="flex justify-between gap-3 text-sm mb-1">
                    <span className="text-gray-200">{domain.domain}</span>
                    <span className="text-cyan-400">
                      {domain.percentage}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 rounded-full"
                      style={{ width: `${Math.min(domain.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No research domains detected.</p>
          )}
        </Section>

        <Section title="Trending Research Topics" icon="🔥">
          {trendingTopics.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {trendingTopics.slice(0, 10).map((item) => (
                <span
                  key={item.keyword}
                  className="px-3 py-2 bg-slate-700 rounded-lg text-cyan-300 text-sm"
                >
                  {item.keyword} ({item.count})
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No trending topics detected.</p>
          )}
        </Section>

        <Section title="Important Research Phrases" icon="💡">
          {keyPhrases.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {keyPhrases.slice(0, 10).map((item) => (
                <span
                  key={item.phrase}
                  className="px-3 py-2 bg-slate-700 rounded-lg text-green-300 text-sm"
                >
                  {item.phrase} ({item.count})
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No repeated phrases detected.</p>
          )}
        </Section>

        <Section title="Emerging Topics" icon="📈">
          {emergingTopics.length > 0 ? (
            <div className="space-y-3">
              {emergingTopics.map((item) => (
                <div key={item.keyword} className="flex justify-between gap-3">
                  <span className="text-gray-200">{item.keyword}</span>
                  <span className="text-green-400">
                    +{item.growth}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">
              Not enough temporal data to identify emerging topics.
            </p>
          )}
        </Section>

      </div>

      <p className="text-xs text-gray-500 mt-6">
        These results are calculated using keyword frequency and predefined
        domain matching. They are not independently verified AI predictions
        or confirmed research gaps.
      </p>
    </div>
  );
}