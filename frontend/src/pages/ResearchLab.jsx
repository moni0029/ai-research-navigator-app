import "./ResearchLab.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../services/api";

const TABS = [
  {
    id: "assistant",
    icon: "📄",
    label: "Research Assistant",
    hint: "Analyze research PDFs",
  },
  {
    id: "comparison",
    icon: "⚖️",
    label: "Paper Comparison",
    hint: "Compare research papers",
  },
  {
    id: "gaps",
    icon: "🎯",
    label: "Research Gaps",
    hint: "Discover opportunities",
  },
  {
    id: "literature",
    icon: "📚",
    label: "Literature Review",
    hint: "Generate literature reviews",
  },
  {
    id: "workspace",
    icon: "📊",
    label: "Workspace",
    hint: "Research overview",
  },
];

function ResearchLab() {
  // =========================================================
  // STATE MANAGEMENT
  // =========================================================

  const [activeTab, setActiveTab] = useState("assistant");

  const [savedPapers, setSavedPapers] = useState([]);
  const [selected, setSelected] = useState([]);

  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);

  const [researchGap, setResearchGap] = useState("");
  const [gapLoading, setGapLoading] = useState(false);

  const [literatureReview, setLiteratureReview] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  // PDF assistant

  const [pdfFile, setPdfFile] = useState(null);
  const [pdfData, setPdfData] = useState(null);
  const [pdfUploading, setPdfUploading] = useState(false);

  const [pdfQuestion, setPdfQuestion] = useState("");
  const [pdfAnswer, setPdfAnswer] = useState(null);
  const [pdfAsking, setPdfAsking] = useState(false);

  const [pdfError, setPdfError] = useState("");

  // =========================================================
  // LOAD SAVED PAPERS
  // =========================================================

  useEffect(() => {
    const saved = localStorage.getItem("savedPapers");

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        setSavedPapers(
          Array.isArray(parsed) ? parsed : []
        );
      } catch (error) {
        console.error("Unable to load saved papers:", error);
        setSavedPapers([]);
      }
    }
  }, []);

  // =========================================================
  // HELPER FUNCTIONS
  // =========================================================

  const formatAuthors = (authors) => {
    if (!authors) return "Unknown";

    if (Array.isArray(authors)) {
      return authors.join(", ");
    }

    return String(authors);
  };

  const getPaperTitle = (paper) => {
    return paper.title || "Untitled Paper";
  };

  const isPaperSelected = (paper) => {
    return selected.some(
      (item) => item.title === paper.title
    );
  };

  // =========================================================
  // PAPER SELECTION
  // =========================================================

  const togglePaper = (paper) => {
    const exists = isPaperSelected(paper);

    if (exists) {
      setSelected((previous) =>
        previous.filter(
          (item) => item.title !== paper.title
        )
      );

      return;
    }

    if (selected.length >= 5) {
      alert("You can select a maximum of 5 papers.");
      return;
    }

    setSelected((previous) => [
      ...previous,
      paper,
    ]);
  };

  // =========================================================
  // PDF RESEARCH ASSISTANT
  // =========================================================

  const uploadResearchPDF = async () => {
    if (!pdfFile) {
      setPdfError("Please choose a PDF file first.");
      return;
    }

    if (pdfFile.type !== "application/pdf") {
      setPdfError("Please upload a valid PDF file.");
      return;
    }

    if (pdfFile.size > 10 * 1024 * 1024) {
      setPdfError("PDF size must not exceed 10 MB.");
      return;
    }

    setPdfUploading(true);
    setPdfError("");
    setPdfAnswer(null);
    setPdfData(null);

    try {
      const formData = new FormData();

      formData.append("file", pdfFile);

      const response = await fetch(
        `${API_BASE_URL}/research-assistant/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || `Upload failed (${response.status}).`
        );
      }

      if (!Array.isArray(data.pages) || data.pages.length === 0) {
        throw new Error(
          "No readable text was extracted from the PDF."
        );
      }

      setPdfData(data);

    } catch (error) {
      console.error("PDF upload error:", error);

      setPdfError(
        error.message || "Unable to upload PDF."
      );

    } finally {
      setPdfUploading(false);
    }
  };

  // =========================================================
  // ASK AI ABOUT PDF
  // =========================================================

  const askAboutResearchPDF = async (event) => {
    event.preventDefault();

    if (!pdfData?.pages?.length) {
      setPdfError("Upload a research paper first.");
      return;
    }

    if (!pdfQuestion.trim()) {
      setPdfError("Please enter a question.");
      return;
    }

    setPdfAsking(true);
    setPdfError("");
    setPdfAnswer(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/research-assistant/ask`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            pages: pdfData.pages,
            question: pdfQuestion.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          `Question request failed (${response.status}).`
        );
      }

      setPdfAnswer(data);

    } catch (error) {
      console.error("PDF question error:", error);

      setPdfError(
        error.message || "Unable to answer your question."
      );

    } finally {
      setPdfAsking(false);
    }
  };

  // =========================================================
  // DOWNLOAD RESEARCH NOTE
  // =========================================================

  const downloadResearchNote = () => {
    if (!pdfAnswer?.answer) return;

    const content = [
      "AI RESEARCH NAVIGATOR — RESEARCH NOTE",

      `Paper: ${pdfData?.filename || "Research Paper"}`,

      `Question: ${pdfAnswer.question || pdfQuestion}`,

      "",

      "AI ANSWER",

      pdfAnswer.answer,

      "",

      `Source Pages: ${
        (pdfAnswer.source_pages || []).join(", ") || "Not provided"
      }`,

      "",

      "Verify interpretations against the original paper.",
    ].join("\n");

    const blob = new Blob(
      [content],
      {
        type: "text/plain;charset=utf-8",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "research-note.txt";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);
  };

  // =========================================================
  // COMPARE PAPERS
  // =========================================================

  const comparePapers = async () => {
    if (selected.length < 2) {
      alert("Please select at least 2 papers.");
      return;
    }

    setLoading(true);
    setComparison(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/compare-papers`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(selected),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Comparison failed (${response.status}).`
        );
      }

      const data = await response.json();

      setComparison(data);

    } catch (error) {
      console.error("Comparison error:", error);

      alert(
        error.message ||
        "Unable to compare papers. Check the backend."
      );

    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // GENERATE RESEARCH GAPS
  // =========================================================

  const generateResearchGap = async () => {
    if (selected.length < 1) {
      alert("Please select at least one paper.");
      return;
    }

    setGapLoading(true);
    setResearchGap("");

    try {
      const researchText = selected
        .map((paper, index) => {
          return `
Paper ${index + 1}

Title:
${paper.title || "Unknown"}

Authors:
${formatAuthors(paper.authors)}

Abstract:
${
  paper.summary ||
  paper.abstract ||
  "No abstract available"
}
`;
        })
        .join("\n\n");

      const response = await fetch(
        `${API_BASE_URL}/research-gap`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            text: researchText,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Research gap request failed (${response.status}).`
        );
      }

      const data = await response.json();

      setResearchGap(
        data.gap || "No research gap was generated."
      );

    } catch (error) {
      console.error("Research gap error:", error);

      alert(
        "Unable to generate research gaps. Check the backend."
      );

    } finally {
      setGapLoading(false);
    }
  };

  // =========================================================
  // GENERATE LITERATURE REVIEW
  // =========================================================

  const generateLiteratureReview = async () => {
    if (selected.length < 2) {
      alert("Please select at least 2 papers.");
      return;
    }

    setReviewLoading(true);
    setLiteratureReview("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/literature-review`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(selected),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Literature review failed (${response.status}).`
        );
      }

      const data = await response.json();

      setLiteratureReview(
        data.literature_review ||
        "No literature review was generated."
      );

    } catch (error) {
      console.error("Literature review error:", error);

      alert(
        "Unable to generate literature review. Check the backend."
      );

    } finally {
      setReviewLoading(false);
    }
  };

  // =========================================================
  // DOWNLOAD LITERATURE REVIEW - MARKDOWN
  // =========================================================

  const downloadMarkdown = () => {
    if (!literatureReview) {
      alert("Generate a literature review first.");
      return;
    }

    const titles = selected
      .map((paper) => getPaperTitle(paper))
      .join("\n\n");

    const content = `
# AI Research Literature Review

Generated by AI Research Navigator

## Selected Papers

${titles}

---

${literatureReview}

---

Generated using AI Research Navigator.
`;

    const blob = new Blob(
      [content],
      {
        type: "text/markdown;charset=utf-8",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "AI-Research-Literature-Review.md";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);
  };

  // =========================================================
  // EXPORT LITERATURE REVIEW - PDF
  // =========================================================

  const exportPDF = () => {
    if (!literatureReview) {
      alert("Generate a literature review first.");
      return;
    }

    const escapeHTML = (value) =>
      String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char]);

    const formattedReview = literatureReview
      .split("\n")
      .map((line) => {
        const trimmed = line.trim();

        if (!trimmed) return "";

        if (trimmed.startsWith("### ")) {
          return `<h3>${escapeHTML(trimmed.slice(4))}</h3>`;
        }

        if (trimmed.startsWith("## ")) {
          return `<h2>${escapeHTML(trimmed.slice(3))}</h2>`;
        }

        if (trimmed.startsWith("# ")) {
          return `<h1>${escapeHTML(trimmed.slice(2))}</h1>`;
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return `<p>• ${escapeHTML(trimmed.slice(2))}</p>`;
        }

        return `<p>${escapeHTML(trimmed)}</p>`;
      })
      .join("");

    const printWindow = window.open(
      "",
      "_blank",
      "width=900,height=700"
    );

    if (!printWindow) {
      alert("Allow pop-ups to export the PDF.");
      return;
    }

    const paperTitles = selected
      .map((paper, index) =>
        `${index + 1}. ${escapeHTML(getPaperTitle(paper))}`
      )
      .join("<br>");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>AI Research Literature Review</title>
        <meta charset="UTF-8">

        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 850px;
            margin: 40px auto;
            padding: 30px;
            color: #222;
            line-height: 1.7;
          }

          h1 {
            color: #111827;
            font-size: 28px;
          }

          h2 {
            margin-top: 30px;
            color: #1e40af;
            border-bottom: 1px solid #ddd;
          }

          h3 {
            margin-top: 20px;
            color: #374151;
          }

          .papers {
            background: #f3f4f6;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
          }

          .header {
            text-align: center;
            margin-bottom: 35px;
          }

          .footer {
            margin-top: 40px;
            border-top: 1px solid #ddd;
            padding-top: 15px;
            text-align: center;
            color: #777;
          }

          @media print {
            body {
              margin: 15px;
              padding: 0;
            }
          }
        </style>
      </head>

      <body>

        <div class="header">
          <h1>AI Research Literature Review</h1>
          <p>AI Research Navigator</p>
        </div>

        <div class="papers">
          <h2>Selected Research Papers</h2>
          ${paperTitles}
        </div>

        <div class="review">
          ${formattedReview}
        </div>

        <div class="footer">
          Generated using AI Research Navigator
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>

      </body>
      </html>
    `);

    printWindow.document.close();
  };

  // =========================================================
  // RENDER RESEARCH GAP MARKDOWN
  // =========================================================

  const renderResearchGap = (text) => {
    if (!text) return null;

    return text.split("\n").map((line, index) => {
      const trimmed = line.trim();

      if (!trimmed) {
        return <div key={index} className="h-3" />;
      }

      if (trimmed.startsWith("### ")) {
        return (
          <h4
            key={index}
            className="mt-5 mb-2 text-xl font-bold text-cyan-300"
          >
            {trimmed.slice(4)}
          </h4>
        );
      }

      if (trimmed.startsWith("## ")) {
        return (
          <h3
            key={index}
            className="mt-7 mb-3 text-2xl font-bold text-purple-400"
          >
            {trimmed.slice(3)}
          </h3>
        );
      }

      if (trimmed.startsWith("# ")) {
        return (
          <h2
            key={index}
            className="mt-6 mb-4 text-3xl font-bold text-cyan-400"
          >
            {trimmed.slice(2)}
          </h2>
        );
      }

      if (
        trimmed.startsWith("* ") ||
        trimmed.startsWith("- ")
      ) {
        return (
          <div
            key={index}
            className="mb-3 flex gap-3 leading-7 text-gray-300"
          >
            <span className="font-bold text-orange-400">•</span>
            <span>{trimmed.slice(2)}</span>
          </div>
        );
      }

      const numbered = trimmed.match(/^(\d+)\.\s(.+)$/);

      if (numbered) {
        return (
          <div
            key={index}
            className="mb-3 flex gap-3 leading-7 text-gray-300"
          >
            <span className="font-bold text-cyan-400">
              {numbered[1]}.
            </span>

            <span>{numbered[2]}</span>
          </div>
        );
      }

      return (
        <p
          key={index}
          className="mb-3 leading-8 text-gray-300"
        >
          {trimmed}
        </p>
      );
    });
  };

  // =========================================================
  // REUSABLE PAPER SELECTION PANEL
  // =========================================================

  const renderPaperSelection = () => (
    <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6 md:p-8">

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-2xl font-bold text-cyan-300">
            📚 Select Research Papers
          </h2>

          <p className="mt-2 text-slate-400">
            Select papers from your saved collection.
          </p>
        </div>

        <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 font-bold text-cyan-300">
          {selected.length}/5 Selected
        </span>

      </div>

      {savedPapers.length === 0 ? (

        <div className="rounded-xl border border-slate-700 bg-slate-950 p-10 text-center">

          <div className="mb-4 text-5xl">📭</div>

          <h3 className="text-xl font-bold text-white">
            No Saved Papers
          </h3>

          <p className="mt-3 text-slate-400">
            Save research papers from Discover Research first.
          </p>

          <Link
            to="/discover"
            className="mt-5 inline-block rounded-lg bg-cyan-500 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            Discover Papers →
          </Link>

        </div>

      ) : (

        <div className="space-y-3">

          {savedPapers.map((paper, index) => {
            const isSelected = isPaperSelected(paper);

            return (
              <div
                key={paper.id || paper.title || index}
                onClick={() => togglePaper(paper)}
                className={`cursor-pointer rounded-xl border p-5 transition ${
                  isSelected
                    ? "border-cyan-400 bg-cyan-400/10"
                    : "border-slate-700 bg-slate-950 hover:border-slate-500"
                }`}
              >

                <div className="flex items-start gap-4">

                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => togglePaper(paper)}
                    onClick={(event) => event.stopPropagation()}
                    className="mt-2 h-5 w-5 accent-cyan-400"
                  />

                  <div className="min-w-0 flex-1">

                    <h3 className="text-lg font-bold text-cyan-300">
                      {getPaperTitle(paper)}
                    </h3>

                    <p className="mt-2 text-sm text-slate-400">
                      {formatAuthors(paper.authors)}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Published: {paper.published || "Unknown"}
                    </p>

                  </div>

                  {isSelected && (
                    <span className="text-xl text-cyan-400">
                      ✓
                    </span>
                  )}

                </div>

              </div>
            );
          })}

        </div>

      )}

      {selected.length > 0 && (

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">

          <p className="text-sm text-slate-400">
            {selected.length} paper(s) selected for analysis.
          </p>

          <button
            type="button"
            onClick={() => setSelected([])}
            className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
          >
            Clear Selection
          </button>

        </div>

      )}

    </section>
  );

  // =========================================================
  // MAIN UI
  // =========================================================

  return (

    <main className="research-lab-page min-h-screen bg-slate-950 p-5 text-white md:p-10">

      <div className="mx-auto max-w-7xl">

        {/* ===================================================
            HEADER
        =================================================== */}

        <header className="relative mb-8 overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/50 p-7 shadow-2xl md:p-10">

          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-start">

            <div className="max-w-3xl">

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-bold uppercase tracking-widest text-cyan-200">

                <span className="h-2 w-2 rounded-full bg-emerald-400" />

                AI Powered Research Workspace

              </div>

              <h1 className="text-4xl font-black tracking-tight md:text-5xl">
                Research <span className="text-cyan-300">Lab</span>
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
                Analyze research papers, compare methodologies,
                discover research gaps, and generate structured
                literature reviews using AI.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">

                {[
                  "✦ AI Research",
                  "⌘ Paper Analysis",
                  "▤ Literature Synthesis",
                ].map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200"
                  >
                    {item}
                  </span>
                ))}

              </div>

            </div>

            <Link
              to="/dashboard"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-cyan-400 px-5 py-3 font-bold text-slate-950 shadow-lg transition hover:-translate-y-1 hover:bg-cyan-300"
            >
              ← Back to Dashboard
            </Link>

          </div>

          {/* Header statistics */}

          <div className="relative mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Research Collection
              </p>

              <p className="mt-2 text-2xl font-bold text-white">
                {savedPapers.length}
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Saved papers
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Current Selection
              </p>

              <p className="mt-2 text-2xl font-bold text-cyan-300">
                {selected.length}
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Selected papers
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                AI Research Tools
              </p>

              <p className="mt-2 text-2xl font-bold text-purple-300">
                05
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Research workspaces
              </p>
            </div>

          </div>

        </header>

        {/* ===================================================
            WORKSPACE NAVIGATION
        =================================================== */}

        <nav className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-3 shadow-xl">

          <div className="grid grid-cols-2 gap-2 md:grid-cols-5">

            {TABS.map((tab) => (

              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={activeTab === tab.id}
                className={`rounded-xl border px-3 py-4 text-left transition duration-200 ${
                  activeTab === tab.id
                    ? "border-cyan-400/60 bg-cyan-400/10 text-cyan-200 shadow-lg"
                    : "border-transparent bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:bg-slate-800 hover:text-white"
                }`}
              >

                <span className="block text-2xl">
                  {tab.icon}
                </span>

                <span className="mt-2 block text-sm font-bold">
                  {tab.label}
                </span>

                <span className="mt-1 hidden text-xs text-slate-500 sm:block">
                  {tab.hint}
                </span>

              </button>

            ))}

          </div>

        </nav>

        {/* ===================================================
            SECTION 1 - RESEARCH ASSISTANT
        =================================================== */}

        {activeTab === "assistant" && (

          <section className="space-y-6">

            <div className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-6 md:p-8">

              <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

                <div>

                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Document Intelligence
                  </span>

                  <h2 className="mt-5 text-3xl font-bold text-cyan-300">
                    📄 Research Paper Assistant
                  </h2>

                  <p className="mt-3 text-slate-400">
                    Upload a research paper and ask AI questions
                    about its methodology, findings and limitations.
                  </p>

                </div>

                <div className="rounded-xl border border-emerald-400/20 bg-slate-950 px-4 py-3 text-sm text-emerald-300">
                  ● PDF Analysis
                </div>

              </div>

              {/* PDF Upload */}

              <div className="rounded-xl border border-slate-700 bg-slate-950 p-5">

                <label
                  htmlFor="research-pdf"
                  className="mb-4 block font-semibold text-white"
                >
                  Upload Research Paper (PDF, maximum 10 MB)
                </label>

                <div className="flex flex-col gap-3 md:flex-row">

                  <input
                    id="research-pdf"
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(event) => {
                      setPdfFile(event.target.files?.[0] || null);
                      setPdfData(null);
                      setPdfAnswer(null);
                      setPdfError("");
                    }}
                    className="block w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-gray-300 file:mr-4 file:rounded-md file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:font-semibold file:text-slate-950"
                  />

                  <button
                    type="button"
                    onClick={uploadResearchPDF}
                    disabled={!pdfFile || pdfUploading}
                    className="shrink-0 rounded-lg bg-cyan-500 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {pdfUploading
                      ? "⏳ Processing..."
                      : "⬆ Upload PDF"}
                  </button>

                </div>

                {pdfData && (

                  <div className="mt-5 rounded-xl border border-green-500/30 bg-green-950/30 p-4 text-green-300">

                    <p className="font-bold">
                      ✅ PDF Processed Successfully
                    </p>

                    <p className="mt-2 break-all text-sm text-gray-300">
                      {pdfData.filename}
                    </p>

                    <p className="mt-1 text-sm">
                      {pdfData.page_count} pages extracted.
                    </p>

                  </div>

                )}

                {pdfError && (

                  <div
                    role="alert"
                    className="mt-4 rounded-lg border border-red-500/40 bg-red-950/30 p-4 text-red-300"
                  >
                    {pdfError}
                  </div>

                )}

              </div>

              {/* Ask AI */}

              <form
                onSubmit={askAboutResearchPDF}
                className="mt-5 rounded-xl border border-slate-700 bg-slate-950 p-5"
              >

                <label
                  htmlFor="research-question"
                  className="mb-4 block font-semibold text-white"
                >
                  Ask a Question About Your Research Paper
                </label>

                <textarea
                  id="research-question"
                  value={pdfQuestion}
                  onChange={(event) => setPdfQuestion(event.target.value)}
                  placeholder="e.g. What is the main objective and methodology of this paper?"
                  rows={4}
                  disabled={!pdfData || pdfAsking}
                  className="w-full resize-y rounded-lg border border-slate-700 bg-slate-900 p-4 text-gray-100 outline-none transition focus:border-cyan-400 disabled:opacity-50"
                />

                <div className="mt-4 flex flex-wrap gap-2">

                  {[
                    "What is the main objective?",
                    "Summarize the methodology",
                    "What are the key findings?",
                    "What limitations are stated?",
                    "What future work is suggested?",
                  ].map((suggestion) => (

                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setPdfQuestion(suggestion)}
                      disabled={!pdfData || pdfAsking}
                      className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200 disabled:opacity-40"
                    >
                      {suggestion}
                    </button>

                  ))}

                </div>

                <button
                  type="submit"
                  disabled={!pdfData || !pdfQuestion.trim() || pdfAsking}
                  className="mt-5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-7 py-3 font-bold text-white transition hover:from-blue-500 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {pdfAsking
                    ? "🤖 Asking Gemini..."
                    : "💬 Ask AI"}
                </button>

              </form>

              {/* AI Answer */}

              {pdfAnswer && (

                <div className="mt-6 rounded-xl border border-cyan-500/30 bg-slate-950 p-6">

                  <div className="flex flex-wrap items-center justify-between gap-4">

                    <h3 className="text-xl font-bold text-cyan-300">
                      🤖 AI Research Answer
                    </h3>

                    <button
                      type="button"
                      onClick={downloadResearchNote}
                      className="rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
                    >
                      ↓ Download Research Note
                    </button>

                  </div>

                  <p className="mt-3 text-sm text-slate-400">
                    Question: {pdfAnswer.question || pdfQuestion}
                  </p>

                  <div className="mt-5 whitespace-pre-wrap leading-8 text-gray-200">
                    {pdfAnswer.answer}
                  </div>

                  {Array.isArray(pdfAnswer.source_pages) &&
                    pdfAnswer.source_pages.length > 0 && (

                    <div className="mt-6 border-t border-slate-800 pt-5">

                      <p className="font-semibold text-green-300">
                        📌 Source Pages
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">

                        {pdfAnswer.source_pages.map((page) => (

                          <span
                            key={page}
                            className="rounded-full border border-green-500/30 bg-green-950/30 px-3 py-1 text-sm text-green-200"
                          >
                            Page {page}
                          </span>

                        ))}

                      </div>

                      <p className="mt-3 text-xs text-slate-500">
                        Verify page references against the original paper.
                      </p>

                    </div>

                  )}

                </div>

              )}

            </div>

          </section>

        )}

        {/* ===================================================
            SECTION 2 - PAPER COMPARISON
        =================================================== */}

        {activeTab === "comparison" && (

          <section className="space-y-7">

            {renderPaperSelection()}

            {/* Comparison Actions */}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <button
                type="button"
                onClick={comparePapers}
                disabled={loading || selected.length < 2}
                className="rounded-xl bg-cyan-500 px-6 py-5 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading
                  ? "⏳ Comparing Papers..."
                  : "⚖️ Compare Selected Papers"}
              </button>

              <button
                type="button"
                onClick={() => setComparison(null)}
                disabled={!comparison}
                className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-5 font-bold text-slate-300 transition hover:border-red-400 hover:text-red-300 disabled:opacity-40"
              >
                Clear Comparison Results
              </button>

            </div>

            {/* Comparison Results */}

            {comparison?.papers && (

              <div className="space-y-7">

                <div className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-6">

                  <h2 className="mb-6 text-3xl font-bold text-cyan-300">
                    📊 Comparison Results
                  </h2>

                  <div className="overflow-x-auto">

                    <table className="min-w-full border-collapse">

                      <thead>

                        <tr className="border-b border-slate-700">

                          <th className="p-4 text-left text-cyan-300">
                            Category
                          </th>

                          {comparison.papers.map((paper, index) => (

                            <th
                              key={index}
                              className="min-w-[280px] p-4 text-left text-cyan-300"
                            >
                              Paper {index + 1}
                            </th>

                          ))}

                        </tr>

                      </thead>

                      <tbody>

                        {[
                          {
                            label: "Title",
                            key: "title",
                            fallback: "Unknown",
                          },
                          {
                            label: "Authors",
                            key: "authors",
                            fallback: "Unknown",
                          },
                          {
                            label: "Year",
                            key: "published",
                            fallback: "Unknown",
                          },
                          {
                            label: "Dataset",
                            key: "dataset",
                            fallback: "Not identified",
                          },
                          {
                            label: "Metrics",
                            key: "metrics",
                            fallback: "Not identified",
                          },
                          {
                            label: "Methodology",
                            key: "methodology",
                            fallback: "Not identified",
                          },
                          {
                            label: "Abstract",
                            key: "abstract",
                            fallback: "Not available",
                          },
                        ].map((row) => (

                          <tr
                            key={row.key}
                            className="border-b border-slate-800"
                          >

                            <td className="p-4 font-bold text-cyan-200">
                              {row.label}
                            </td>

                            {comparison.papers.map((paper, index) => (

                              <td
                                key={index}
                                className="p-4 leading-7 text-slate-300"
                              >
                                {row.key === "authors"
                                  ? formatAuthors(paper.authors)
                                  : paper[row.key] || row.fallback}
                              </td>

                            ))}

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                </div>

                {/* Methodology Intelligence */}

                <div>

                  <h2 className="mb-3 text-3xl font-bold text-purple-400">
                    🧠 Methodology Intelligence
                  </h2>

                  <p className="mb-6 text-slate-400">
                    Detailed methodology and evaluation information
                    for each selected research paper.
                  </p>

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                    {comparison.papers.map((paper, index) => (

                      <div
                        key={index}
                        className="rounded-2xl border border-purple-500/30 bg-slate-900 p-6"
                      >

                        <h3 className="text-xl font-bold text-cyan-300">
                          {paper.title || `Paper ${index + 1}`}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                          {paper.published || "Publication year unavailable"}
                        </p>

                        {[
                          {
                            title: "🗂 Dataset",
                            value: paper.dataset,
                            color: "text-green-400",
                          },
                          {
                            title: "🧠 Methodology",
                            value: paper.methodology,
                            color: "text-purple-400",
                          },
                          {
                            title: "📈 Evaluation Metrics",
                            value: paper.metrics,
                            color: "text-yellow-400",
                          },
                          {
                            title: "🔬 Research Context",
                            value: paper.abstract,
                            color: "text-cyan-400",
                          },
                        ].map((item) => (

                          <div key={item.title} className="mt-5">

                            <h4 className={`mb-2 font-bold ${item.color}`}>
                              {item.title}
                            </h4>

                            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 leading-7 text-slate-300 whitespace-pre-wrap">
                              {item.value || "Information not identified."}
                            </div>

                          </div>

                        ))}

                      </div>

                    ))}

                  </div>

                </div>

              </div>

            )}

          </section>

        )}

        {/* ===================================================
            SECTION 3 - RESEARCH GAP ANALYSIS
        =================================================== */}

        {activeTab === "gaps" && (

          <section className="space-y-6">

            <div className="rounded-2xl border border-orange-500/30 bg-slate-900 p-6 md:p-8">

              <span className="rounded-full border border-orange-400/20 bg-orange-400/10 px-3 py-2 text-xs font-bold uppercase tracking-wider text-orange-300">
                AI Research Intelligence
              </span>

              <h2 className="mt-5 text-3xl font-bold text-orange-400">
                🎯 Research Gap Analysis
              </h2>

              <p className="mt-3 max-w-3xl leading-7 text-slate-400">
                Discover unexplored research opportunities by analyzing
                the abstracts of your selected research papers.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-sm text-slate-400">Selected Papers</p>
                  <p className="mt-2 text-2xl font-bold text-cyan-300">
                    {selected.length}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-sm text-slate-400">Analysis Status</p>
                  <p className="mt-2 text-lg font-bold text-orange-300">
                    {researchGap ? "Completed" : "Not Generated"}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-sm text-slate-400">AI Engine</p>
                  <p className="mt-2 text-lg font-bold text-purple-300">
                    Gemini AI
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={generateResearchGap}
                disabled={gapLoading || selected.length === 0}
                className="mt-7 w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-6 py-4 text-lg font-bold text-white transition hover:from-orange-400 hover:to-red-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {gapLoading
                  ? "🔍 Analyzing Research Gaps..."
                  : "🎯 Generate Research Gap Analysis"}
              </button>

              {selected.length === 0 && (

                <p className="mt-4 text-sm text-orange-300">
                  Select research papers in the Paper Comparison section first.
                </p>

              )}

            </div>

            {/* Research Gap Results */}

            {researchGap && (

              <div className="rounded-2xl border border-orange-500/30 bg-slate-900 p-6 md:p-8">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                  <div>
                    <h2 className="text-2xl font-bold text-orange-400">
                      🔬 Research Gap Intelligence
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      AI-generated analysis based on selected papers.
                    </p>
                  </div>

                  <span className="rounded-full bg-green-500/10 px-4 py-2 text-sm text-green-300">
                    ✓ Analysis Complete
                  </span>

                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">

                  {renderResearchGap(researchGap)}

                </div>

              </div>

            )}

          </section>

        )}

        {/* ===================================================
            SECTION 4 - LITERATURE REVIEW
        =================================================== */}

        {activeTab === "literature" && (

          <section className="space-y-6">

            <div className="rounded-2xl border border-purple-500/30 bg-slate-900 p-6 md:p-8">

              <span className="rounded-full border border-purple-400/20 bg-purple-400/10 px-3 py-2 text-xs font-bold uppercase tracking-wider text-purple-300">
                AI Academic Writing
              </span>

              <h2 className="mt-5 text-3xl font-bold text-purple-400">
                📚 Literature Review Generator
              </h2>

              <p className="mt-3 max-w-3xl leading-7 text-slate-400">
                Generate a structured literature review using your
                selected research papers.
              </p>

              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-5">

                <p className="text-sm text-slate-400">
                  Selected Research Papers
                </p>

                <p className="mt-2 text-3xl font-bold text-cyan-300">
                  {selected.length}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Minimum 2 papers required.
                </p>

              </div>

              <button
                type="button"
                onClick={generateLiteratureReview}
                disabled={reviewLoading || selected.length < 2}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 text-lg font-bold text-white transition hover:from-purple-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {reviewLoading
                  ? "📚 Generating Literature Review..."
                  : "✨ Generate AI Literature Review"}
              </button>

              {selected.length < 2 && (

                <p className="mt-4 text-sm text-purple-300">
                  Select at least 2 papers in Paper Comparison first.
                </p>

              )}

            </div>

            {/* Literature Review Result */}

            {literatureReview && (

              <div className="rounded-2xl border border-purple-500/30 bg-slate-900 p-6 md:p-8">

                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

                  <div>

                    <h2 className="text-2xl font-bold text-purple-400">
                      📖 Generated Literature Review
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      Your AI-generated academic literature review.
                    </p>

                  </div>

                  <div className="flex flex-wrap gap-3">

                    <button
                      type="button"
                      onClick={downloadMarkdown}
                      className="rounded-lg bg-slate-700 px-5 py-3 font-semibold text-white transition hover:bg-slate-600"
                    >
                      📄 Download MD
                    </button>

                    <button
                      type="button"
                      onClick={exportPDF}
                      className="rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-500"
                    >
                      📑 Export PDF
                    </button>

                  </div>

                </div>

                <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-6">

                  <pre className="whitespace-pre-wrap font-sans text-base leading-8 text-gray-200">
                    {literatureReview}
                  </pre>

                </div>

              </div>

            )}

          </section>

        )}

        {/* ===================================================
            SECTION 5 - WORKSPACE
        =================================================== */}

        {activeTab === "workspace" && (

          <section className="space-y-6">

            <div className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-6 md:p-8">

              <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                Research Dashboard
              </span>

              <h2 className="mt-4 text-3xl font-bold text-white">
                📊 Research Workspace
              </h2>

              <p className="mt-3 text-slate-400">
                Monitor your research collection, selected papers
                and AI-generated research outputs.
              </p>

              {/* Statistics */}

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                {[
                  {
                    label: "Saved Papers",
                    value: savedPapers.length,
                    icon: "📚",
                    color: "text-cyan-300",
                  },
                  {
                    label: "Selected Papers",
                    value: selected.length,
                    icon: "☑️",
                    color: "text-purple-300",
                  },
                  {
                    label: "Comparison",
                    value: comparison ? "Ready" : "Pending",
                    icon: "⚖️",
                    color: "text-green-300",
                  },
                  {
                    label: "AI Outputs",
                    value: [
                      researchGap,
                      literatureReview,
                      pdfAnswer?.answer,
                    ].filter(Boolean).length,
                    icon: "✨",
                    color: "text-orange-300",
                  },
                ].map((item) => (

                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-5"
                  >

                    <span className="text-3xl">
                      {item.icon}
                    </span>

                    <p className="mt-4 text-sm text-slate-400">
                      {item.label}
                    </p>

                    <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                      {item.value}
                    </p>

                  </div>

                ))}

              </div>

            </div>

            {/* Quick Navigation */}

            <div>

              <h3 className="mb-5 text-2xl font-bold text-white">
                🚀 Quick Access
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                {[
                  {
                    id: "assistant",
                    icon: "📄",
                    title: "Research Assistant",
                    description: "Upload and analyze research papers using AI.",
                    color: "hover:border-cyan-400",
                  },
                  {
                    id: "comparison",
                    icon: "⚖️",
                    title: "Paper Comparison",
                    description: "Compare methodologies and research findings.",
                    color: "hover:border-blue-400",
                  },
                  {
                    id: "gaps",
                    icon: "🎯",
                    title: "Research Gap Analysis",
                    description: "Discover unexplored research opportunities.",
                    color: "hover:border-orange-400",
                  },
                  {
                    id: "literature",
                    icon: "📚",
                    title: "Literature Review",
                    description: "Generate and export literature reviews.",
                    color: "hover:border-purple-400",
                  },
                ].map((item) => (

                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`rounded-xl border border-slate-700 bg-slate-950 p-6 text-left transition ${item.color}`}
                  >

                    <span className="text-3xl">
                      {item.icon}
                    </span>

                    <h4 className="mt-4 text-lg font-bold text-white">
                      {item.title}
                    </h4>

                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {item.description}
                    </p>

                    <span className="mt-4 inline-block text-sm font-bold text-cyan-300">
                      Open Workspace →
                    </span>

                  </button>

                ))}

              </div>

            </div>

            {/* Recently Saved Papers */}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <h3 className="text-xl font-bold text-white">
                  📚 Recently Saved Papers
                </h3>

                <Link
                  to="/discover"
                  className="text-sm font-semibold text-cyan-300 transition hover:text-cyan-200"
                >
                  Discover More →
                </Link>

              </div>

              {savedPapers.length === 0 ? (

                <div className="py-10 text-center">

                  <p className="text-4xl">📭</p>

                  <p className="mt-3 text-slate-400">
                    No saved papers yet.
                  </p>

                </div>

              ) : (

                <div className="mt-5 space-y-3">

                  {savedPapers.slice(0, 5).map((paper, index) => (

                    <div
                      key={paper.id || paper.title || index}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                    >

                      <h4 className="font-semibold text-cyan-300">
                        {getPaperTitle(paper)}
                      </h4>

                      <p className="mt-2 text-sm text-slate-400">
                        {formatAuthors(paper.authors)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Published: {paper.published || "Unknown"}
                      </p>

                    </div>

                  ))}

                </div>

              )}

            </div>

          </section>

        )}

      </div>

    </main>

  );
}

export default ResearchLab;