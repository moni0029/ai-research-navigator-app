import { API_BASE_URL } from "../services/api";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";

function PaperCard({ paper, savePaper }) {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const [similarPapers, setSimilarPapers] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [showSimilar, setShowSimilar] = useState(false);

  const [gap, setGap] = useState("");
  const [loadingGap, setLoadingGap] = useState(false);
  const [showGap, setShowGap] = useState(false);
  const [gapExpanded, setGapExpanded] = useState(false);

  const [showChat, setShowChat] = useState(false);
  const [question, setQuestion] = useState("");
  const [paperChats, setPaperChats] = useState({});
  const currentChat = paperChats[paper.title] || [];
  const [chatLoading, setChatLoading] = useState(false);

  const messagesEndRef = useRef(null);

  // ==========================
  // AUTO-SCROLL CHAT
  // ==========================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [currentChat, chatLoading]);

  // ==========================
  // AI SUMMARY
  // ==========================

  const summarizePaper = async () => {
    if (summary !== "") {
      setShowSummary(!showSummary);
      return;
    }

    setLoading(true);
    setShowSummary(true);

    try {
      const res = await fetch(`${API_BASE_URL}/summarize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: paper.summary,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.detail || `AI Summary failed: ${res.status}`
        );
      }

      setSummary(data.summary || "No summary was generated.");
    } catch (err) {
      console.error("AI Summary Error:", err);
      setSummary(`Failed to generate AI summary: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // SIMILAR PAPERS
  // ==========================

  const fetchSimilarPapers = async () => {
    if (showSimilar) {
      setShowSimilar(false);
      return;
    }

    setLoadingSimilar(true);
    setShowSimilar(true);

    try {
      const res = await fetch(
        `${API_BASE_URL}/semantic?title=${encodeURIComponent(
          paper.title
        )}`
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.detail || `Similar Papers failed: ${res.status}`
        );
      }

      setSimilarPapers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Similar Papers Error:", err);
      setSimilarPapers([]);
      alert(`Unable to fetch similar papers: ${err.message}`);
    } finally {
      setLoadingSimilar(false);
    }
  };

  // ==========================
  // CHAT WITH PAPER
  // ==========================

  const askQuestion = async () => {
    if (!question.trim() || chatLoading) return;

    const userQuestion = question.trim();

    setQuestion("");
    setChatLoading(true);

    // Add user message immediately.
    setPaperChats((prev) => ({
      ...prev,
      [paper.title]: [
        ...(prev[paper.title] || []),
        {
          sender: "user",
          text: userQuestion,
        },
      ],
    }));

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paper: paper.summary,
          question: userQuestion,
        }),
      });

      // Safely read the backend response.
      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            `Chat request failed with status ${response.status}`
        );
      }

      if (!data.answer || !data.answer.trim()) {
        throw new Error("The AI returned an empty response.");
      }

      // Add Gemini response.
      setPaperChats((prev) => ({
        ...prev,
        [paper.title]: [
          ...(prev[paper.title] || []),
          {
            sender: "ai",
            text: data.answer,
          },
        ],
      }));
    } catch (error) {
      console.error("Chat with Paper Error:", error);

      // Show the actual error instead of a generic message.
      setPaperChats((prev) => ({
        ...prev,
        [paper.title]: [
          ...(prev[paper.title] || []),
          {
            sender: "ai",
            text: `Error: ${error.message}`,
          },
        ],
      }));
    } finally {
      setChatLoading(false);
    }
  };

  // ==========================
  // RESEARCH GAP
  // ==========================

  const fetchResearchGap = async () => {
    if (gap !== "") {
      setShowGap(!showGap);
      return;
    }

    setLoadingGap(true);
    setShowGap(true);

    try {
      const res = await fetch(`${API_BASE_URL}/research-gap`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: paper.summary,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.detail || `Research Gap failed: ${res.status}`
        );
      }

      setGap(data.gap || "No research gap was generated.");
    } catch (err) {
      console.error("Research Gap Error:", err);
      setGap(`Failed to generate research gap: ${err.message}`);
    } finally {
      setLoadingGap(false);
    }
  };

  // ==========================
  // COMPONENT UI
  // ==========================

  return (
    <div className="bg-slate-800 rounded-xl p-8 shadow-lg hover:shadow-cyan-500/20 transition mb-8">

      {/* TITLE */}

      <h2 className="text-3xl font-bold text-cyan-400 mb-4">
        {paper.title}
      </h2>

      {/* AUTHORS */}

      <p className="mb-3">
        <strong>Authors:</strong>{" "}
        {Array.isArray(paper.authors)
          ? paper.authors.join(", ")
          : paper.authors || "Unknown"}
      </p>

      {/* PUBLISHED */}

      <p className="mb-5">
        <strong>Published:</strong> {paper.published || "Unknown"}
      </p>

      {/* ABSTRACT */}

      <p className="text-gray-300 leading-8 mb-6">
        {paper.summary?.slice(0, 450)}
        {paper.summary?.length > 450 ? "..." : ""}
      </p>

      {/* BUTTONS */}

      <div className="flex flex-wrap gap-4 mt-6">

        {/* OPEN PDF */}

        <a
          href={paper.pdf || paper.pdf_url || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-cyan-500 hover:bg-cyan-600 px-5 py-2 rounded-lg font-semibold"
        >
          📄 Open PDF
        </a>

        {/* SAVE PAPER */}

        <button
          onClick={() => savePaper(paper)}
          className="bg-yellow-500 hover:bg-yellow-600 px-5 py-2 rounded-lg font-semibold text-black"
        >
          ⭐ Save Paper
        </button>

        {/* AI SUMMARY */}

        <button
          onClick={summarizePaper}
          disabled={loading}
          className="bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-lg font-semibold disabled:opacity-50"
        >
          🧠 AI Summary
        </button>

        {/* SIMILAR PAPERS */}

        <button
          onClick={fetchSimilarPapers}
          disabled={loadingSimilar}
          className="bg-green-600 hover:bg-green-700 px-5 py-2 rounded-lg font-semibold disabled:opacity-50"
        >
          🔍 Similar Papers
        </button>

        {/* RESEARCH GAP */}

        <button
          onClick={fetchResearchGap}
          disabled={loadingGap}
          className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-lg font-semibold disabled:opacity-50"
        >
          🚀 Research Gap
        </button>

        {/* CHAT WITH PAPER */}

        <button
          onClick={() => setShowChat(!showChat)}
          className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg font-semibold"
        >
          💬 Chat with Paper
        </button>

      </div>

      {/* ================= AI SUMMARY ================= */}

      {showSummary && (
        <div className="mt-6 bg-slate-900 p-6 rounded-xl border border-cyan-500">

          <h3 className="text-xl font-bold text-cyan-400 mb-4">
            🧠 AI Summary
          </h3>

          {loading ? (
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-4 border-cyan-400 border-t-transparent"></div>
              <span>Generating AI Summary...</span>
            </div>
          ) : (
            <>
              <div className="text-gray-300 leading-8">
                <ReactMarkdown>
                  {expanded
                    ? summary
                    : summary.slice(0, 300)}
                </ReactMarkdown>
              </div>

              {summary.length > 300 && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="mt-4 text-cyan-400 hover:text-cyan-300"
                >
                  {expanded ? "Show Less ▲" : "Show More ▼"}
                </button>
              )}
            </>
          )}

        </div>
      )}

      {/* ================= SIMILAR PAPERS ================= */}

      {showSimilar && (
        <div className="mt-6 bg-slate-900 p-6 rounded-xl border border-green-500">

          <h3 className="text-xl font-bold text-green-400 mb-5">
            🔍 Similar Papers
          </h3>

          {loadingSimilar ? (
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-4 border-green-400 border-t-transparent"></div>
              <span>Finding similar papers...</span>
            </div>
          ) : (
            <div className="space-y-4">

              {similarPapers.map((item, index) => (
                <div
                  key={index}
                  className="bg-slate-800 rounded-lg p-5 border border-slate-700 hover:border-green-400 transition"
                >

                  <h4 className="text-lg font-semibold text-cyan-300">
                    {item.title}
                  </h4>

                  <p className="text-gray-400 mt-2">
                    <strong>👥 Authors:</strong>{" "}
                    {item.authors?.slice(0, 4).join(", ")}
                    {item.authors?.length > 4 && " et al."}
                  </p>

                  <p className="text-gray-400">
                    <strong>📅 Year:</strong> {item.year || "N/A"}
                  </p>

                  <p className="text-gray-400">
                    <strong>⭐ Citations:</strong>{" "}
                    {item.citations ?? 0}
                  </p>

                  <p className="text-gray-300 mt-3">
                    {item.abstract
                      ? item.abstract.slice(0, 180) + "..."
                      : "No abstract available."}
                  </p>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-4 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg"
                  >
                    🔗 View on Semantic Scholar
                  </a>

                </div>
              ))}

              {similarPapers.length === 0 && (
                <p className="text-gray-400">
                  No similar papers found.
                </p>
              )}

            </div>
          )}

        </div>
      )}

      {/* ================= RESEARCH GAP ================= */}

      {showGap && (
        <div className="mt-6 bg-slate-900 p-6 rounded-xl border border-red-500">

          {loadingGap ? (
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-4 border-red-400 border-t-transparent"></div>
              <span>Analyzing research paper...</span>
            </div>
          ) : (
            <>

              <h3 className="text-3xl font-bold text-red-400 mb-6">
                🚀 Research Gap Analysis
              </h3>

              <div className="prose prose-invert max-w-none text-gray-300 leading-8">

                <ReactMarkdown
                  components={{
                    h1: ({ children }) => (
                      <h1 className="text-3xl font-bold text-red-400 mb-4 mt-6">
                        {children}
                      </h1>
                    ),

                    h2: ({ children }) => (
                      <h2 className="text-2xl font-bold text-cyan-400 mb-3 mt-5">
                        {children}
                      </h2>
                    ),

                    h3: ({ children }) => (
                      <h3 className="text-xl font-semibold text-green-400 mb-2 mt-4">
                        {children}
                      </h3>
                    ),

                    p: ({ children }) => (
                      <p className="mb-4 text-gray-300 leading-8">
                        {children}
                      </p>
                    ),

                    ul: ({ children }) => (
                      <ul className="list-disc ml-6 mb-4">
                        {children}
                      </ul>
                    ),

                    li: ({ children }) => (
                      <li className="mb-2">
                        {children}
                      </li>
                    ),

                    strong: ({ children }) => (
                      <strong className="text-yellow-300">
                        {children}
                      </strong>
                    ),
                  }}
                >
                  {gapExpanded ? gap : gap.slice(0, 700)}
                </ReactMarkdown>

              </div>

              {gap.length > 700 && (
                <button
                  onClick={() => setGapExpanded(!gapExpanded)}
                  className="mt-4 text-red-400 hover:text-red-300"
                >
                  {gapExpanded ? "Show Less ▲" : "Show More ▼"}
                </button>
              )}

            </>
          )}

        </div>
      )}

      {/* ================= CHAT WITH PAPER ================= */}

      {showChat && (
        <div className="mt-6 bg-slate-900 p-6 rounded-xl border border-blue-500">

          <h3 className="text-2xl font-bold text-blue-400 mb-5">
            💬 Chat with Paper
          </h3>

          {/* CHAT MESSAGES */}

          <div className="space-y-5 max-h-80 overflow-y-auto mb-5">

            {currentChat.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.sender === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >

                <div
                  className={`max-w-[80%] rounded-2xl px-5 py-4 shadow-md ${
                    msg.sender === "user"
                      ? "bg-cyan-600 text-white"
                      : "bg-slate-700 text-gray-200"
                  }`}
                >

                  <div className="font-semibold mb-2">
                    {msg.sender === "user" ? "👤 You" : "🤖 AI"}
                  </div>

                  {msg.sender === "ai" ? (
                    <ReactMarkdown>
                      {msg.text}
                    </ReactMarkdown>
                  ) : (
                    <p>{msg.text}</p>
                  )}

                </div>

              </div>
            ))}

            {/* LOADING INDICATOR */}

            {chatLoading && (
              <div className="flex items-center gap-3 text-gray-400">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-400 border-t-transparent"></div>
                <p>AI is thinking...</p>
              </div>
            )}

            <div ref={messagesEndRef} />

          </div>

          {/* CHAT INPUT */}

          <div className="flex gap-3">

            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  askQuestion();
                }
              }}
              placeholder="Ask anything about this paper..."
              disabled={chatLoading}
              className="flex-1 bg-slate-800 rounded-xl px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            />

            <button
              onClick={askQuestion}
              disabled={chatLoading || !question.trim()}
              className="bg-blue-600 hover:bg-blue-700 px-6 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {chatLoading ? "Sending..." : "Send"}
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default PaperCard;