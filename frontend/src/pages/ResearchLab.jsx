import "./ResearchLab.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../services/api";

function ResearchLab() {
  // ---------------------------------------------------------
  // State
  // ---------------------------------------------------------

  const [savedPapers, setSavedPapers] = useState([]);
  const [selected, setSelected] = useState([]);

  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);

  const [researchGap, setResearchGap] = useState("");
  const [gapLoading, setGapLoading] = useState(false);

  const [literatureReview, setLiteratureReview] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  // PDF research assistant
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfData, setPdfData] = useState(null);
  const [pdfUploading, setPdfUploading] = useState(false);
  const [pdfQuestion, setPdfQuestion] = useState("");
  const [pdfAnswer, setPdfAnswer] = useState(null);
  const [pdfAsking, setPdfAsking] = useState(false);
  const [pdfError, setPdfError] = useState("");

  const downloadResearchNote = () => {
    if (!pdfAnswer?.answer) return;

    const content = [
      "AI RESEARCH NAVIGATOR — RESEARCH NOTE",
      `Paper: ${pdfData?.filename || "Uploaded research paper"}`,
      `Question: ${pdfAnswer.question || pdfQuestion}`,
      "",
      "AI ANSWER",
      pdfAnswer.answer,
      "",
      `Source pages supplied: ${(pdfAnswer.source_pages || []).join(", ") || "Not provided"}`,
      "",
      "Note: Verify interpretations and page references against the original paper.",
    ].join("\\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "research-note.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // ---------------------------------------------------------
  // PDF Research Assistant
  // ---------------------------------------------------------

  const uploadResearchPDF = async () => {
    if (!pdfFile) {
      setPdfError("Please choose a PDF file first.");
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
        { method: "POST", body: formData }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || `Upload failed (${response.status}).`);
      }

      if (!Array.isArray(data.pages) || data.pages.length === 0) {
        throw new Error("The PDF was uploaded, but no readable page text was returned.");
      }

      setPdfData(data);
    } catch (error) {
      console.error("PDF upload error:", error);
      setPdfError(error.message || "Unable to upload the PDF. Check that the backend is running.");
    } finally {
      setPdfUploading(false);
    }
  };

  const askAboutResearchPDF = async (event) => {
    event.preventDefault();

    if (!pdfData?.pages?.length) {
      setPdfError("Upload a research paper before asking a question.");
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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pages: pdfData.pages,
            question: pdfQuestion.trim(),
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || `Question request failed (${response.status}).`);
      }

      setPdfAnswer(data);
    } catch (error) {
      console.error("PDF question error:", error);
      setPdfError(error.message || "Unable to answer this question. Check the backend and AI service.");
    } finally {
      setPdfAsking(false);
    }
  };

  // ---------------------------------------------------------
  // Load Saved Papers
  // ---------------------------------------------------------

  useEffect(() => {
    const saved = localStorage.getItem("savedPapers");

    if (saved) {
      try {
        const parsedPapers = JSON.parse(saved);

        setSavedPapers(
          Array.isArray(parsedPapers)
            ? parsedPapers
            : []
        );
      } catch (error) {
        console.error(
          "Unable to load saved papers:",
          error
        );

        setSavedPapers([]);
      }
    }
  }, []);

  // ---------------------------------------------------------
  // Helper
  // ---------------------------------------------------------

  const formatAuthors = (authors) => {
    if (!authors) {
      return "Unknown";
    }

    if (Array.isArray(authors)) {
      return authors.join(", ");
    }

    return String(authors);
  };

  // ---------------------------------------------------------
  // Select / Unselect Paper
  // ---------------------------------------------------------

  const togglePaper = (paper) => {
    const exists = selected.some(
      (item) => item.title === paper.title
    );

    if (exists) {
      setSelected(
        selected.filter(
          (item) => item.title !== paper.title
        )
      );
    } else {
      if (selected.length >= 5) {
        alert(
          "You can compare a maximum of 5 papers."
        );
        return;
      }

      setSelected([
        ...selected,
        paper
      ]);
    }
  };

  // ---------------------------------------------------------
  // Compare Papers
  // ---------------------------------------------------------

  const comparePapers = async () => {
    if (selected.length < 2) {
      alert(
        "Please select at least 2 papers."
      );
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
          "Comparison request failed."
        );
      }

      const data = await response.json();

      setComparison(data);

    } catch (error) {
      console.error(
        "Comparison error:",
        error
      );

      alert(
        "Unable to compare papers. Make sure the backend is running."
      );

    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------
  // Research Gap Analysis
  // ---------------------------------------------------------

  const generateResearchGap = async () => {
    if (selected.length < 1) {
      alert(
        "Please select at least 1 paper."
      );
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
${
  Array.isArray(paper.authors)
    ? paper.authors.join(", ")
    : paper.authors || "Unknown"
}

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
          `Research gap request failed: ${response.status}`
        );
      }

      const data = await response.json();

      setResearchGap(
        data.gap ||
        "No research gap was generated."
      );

    } catch (error) {
      console.error(
        "Research Gap error:",
        error
      );

      alert(
        "Unable to generate research gaps. Make sure the backend is running."
      );

    } finally {
      setGapLoading(false);
    }
  };

  // ---------------------------------------------------------
  // Generate AI Literature Review
  // ---------------------------------------------------------

  const generateLiteratureReview = async () => {
    if (selected.length < 2) {
      alert(
        "Please select at least 2 papers."
      );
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
          `Literature review request failed: ${response.status}`
        );
      }

      const data = await response.json();

      setLiteratureReview(
        data.literature_review ||
        "No literature review was generated."
      );

    } catch (error) {
      console.error(
        "Literature review error:",
        error
      );

      alert(
        "Unable to generate literature review. Make sure the backend is running and the AI service is available."
      );

    } finally {
      setReviewLoading(false);
    }
  };

  // ---------------------------------------------------------
  // Download Literature Review as Markdown
  // ---------------------------------------------------------

  const downloadMarkdown = () => {
    if (!literatureReview) {
      alert(
        "Please generate a literature review first."
      );
      return;
    }

    const selectedTitles = selected
      .map(
        (paper) =>
          paper.title ||
          "Untitled Paper"
      )
      .join(", ");

    const reportContent = `# AI Research Literature Review

Generated by AI Research Navigator

## Selected Papers

${selectedTitles}

---

${literatureReview}

---

Generated using AI Research Navigator.
`;

    const blob = new Blob(
      [reportContent],
      {
        type: "text/markdown;charset=utf-8",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      "AI-Research-Literature-Review.md";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ---------------------------------------------------------
  // Export Literature Review as PDF
  // ---------------------------------------------------------

  const exportPDF = () => {
    if (!literatureReview) {
      alert(
        "Please generate a literature review first."
      );
      return;
    }

    const selectedTitles = selected
      .map((paper, index) => {
        return `${index + 1}. ${
          paper.title ||
          "Untitled Paper"
        }`;
      })
      .join("<br>");

    const printWindow = window.open(
      "",
      "_blank",
      "width=900,height=700"
    );

    if (!printWindow) {
      alert(
        "Please allow pop-ups in your browser to export the PDF."
      );
      return;
    }

    const formattedReview =
      literatureReview
        .replace(
          /^### (.*)$/gm,
          "<h3>$1</h3>"
        )
        .replace(
          /^## (.*)$/gm,
          "<h2>$1</h2>"
        )
        .replace(
          /^# (.*)$/gm,
          "<h1>$1</h1>"
        )
        .replace(
          /\*\*(.*?)\*\*/g,
          "<strong>$1</strong>"
        )
        .replace(
          /\n\n/g,
          "</p><p>"
        )
        .replace(
          /\n/g,
          "<br>"
        );

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>

      <head>

        <title>
          AI Research Literature Review
        </title>

        <meta charset="UTF-8">

        <style>

          body {
            font-family: Arial, Helvetica, sans-serif;
            max-width: 850px;
            margin: 50px auto;
            padding: 0 40px;
            color: #222;
            line-height: 1.7;
          }

          h1 {
            color: #111827;
            font-size: 30px;
            margin-bottom: 10px;
          }

          h2 {
            color: #1f2937;
            margin-top: 30px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 6px;
          }

          h3 {
            color: #374151;
            margin-top: 20px;
          }

          p {
            font-size: 15px;
          }

          .header {
            text-align: center;
            margin-bottom: 40px;
          }

          .header h1 {
            margin-bottom: 5px;
          }

          .subtitle {
            color: #6b7280;
            font-size: 14px;
          }

          .papers {
            background: #f3f4f6;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
          }

          .papers h2 {
            border: none;
            margin-top: 0;
          }

          .review {
            text-align: justify;
          }

          .footer {
            margin-top: 50px;
            padding-top: 15px;
            border-top: 1px solid #ddd;
            color: #6b7280;
            font-size: 12px;
            text-align: center;
          }

          @media print {

            body {
              margin: 20px;
              padding: 0;
            }

            .no-print {
              display: none;
            }

          }

        </style>

      </head>

      <body>

        <div class="header">

          <h1>
            AI Research Literature Review
          </h1>

          <div class="subtitle">
            AI Research Navigator
          </div>

        </div>

        <div class="papers">

          <h2>
            Selected Research Papers
          </h2>

          ${selectedTitles}

        </div>

        <div class="review">

          <p>
            ${formattedReview}
          </p>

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
// ---------------------------------------------------------
// Format Research Gap Markdown
// ---------------------------------------------------------

const renderResearchGap = (text) => {
  if (!text) {
    return null;
  }

  return text
    .split("\n")
    .map((line, index) => {
      const trimmed = line.trim();

      // Empty line
      if (!trimmed) {
        return (
          <div
            key={index}
            className="h-3"
          />
        );
      }

      // Main heading: # Heading
      if (
        trimmed.startsWith("# ") &&
        !trimmed.startsWith("## ")
      ) {
        return (
          <h2
            key={index}
            className="text-3xl font-bold text-cyan-400 mt-6 mb-4"
          >
            {trimmed.substring(2)}
          </h2>
        );
      }

      // Section heading: ## Heading
      if (trimmed.startsWith("## ")) {
        return (
          <h3
            key={index}
            className="text-2xl font-bold text-purple-400 mt-7 mb-3"
          >
            {trimmed.substring(3)}
          </h3>
        );
      }

      // Subheading: ### Heading
      if (trimmed.startsWith("### ")) {
        return (
          <h4
            key={index}
            className="text-xl font-bold text-cyan-300 mt-5 mb-2"
          >
            {trimmed.substring(4)}
          </h4>
        );
      }

      // Bullet point: * text
      if (
        trimmed.startsWith("* ") ||
        trimmed.startsWith("- ")
      ) {
        return (
          <div
            key={index}
            className="flex gap-3 mb-3 text-gray-300 leading-7"
          >
            <span className="text-orange-400 font-bold">
              •
            </span>

            <span>
              {trimmed.substring(2)}
            </span>
          </div>
        );
      }

      // Numbered list: 1. text
      if (/^\d+\.\s/.test(trimmed)) {
        const match = trimmed.match(
          /^(\d+)\.\s(.+)$/
        );

        return (
          <div
            key={index}
            className="flex gap-3 mb-3 text-gray-300 leading-7"
          >
            <span className="text-cyan-400 font-bold">
              {match[1]}.
            </span>

            <span>
              {match[2]}
            </span>
          </div>
        );
      }

      // Normal paragraph
      return (
        <p
          key={index}
          className="text-gray-300 leading-8 mb-3"
        >
          {trimmed}
        </p>
      );
    });
};
  // ---------------------------------------------------------
  // Main UI
  // ---------------------------------------------------------

  return (
    <div className="research-lab-page min-h-screen bg-slate-950 text-white p-10">

      <div className="max-w-7xl mx-auto">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="relative mb-10 overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/50 p-7 shadow-2xl shadow-cyan-950/20 md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-start">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
                AI-powered research workspace
              </div>
              <h1 className="text-4xl font-black tracking-tight text-white md:text-5xl">
                Research <span className="text-cyan-300">Lab</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
                Move from reading papers to discovering evidence. Analyze documents,
                compare studies, and organize literature-review insights in one workspace.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-sm">
                <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-slate-200">✦ Paper analysis</span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-slate-200">⌘ Evidence-led Q&A</span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-slate-200">▤ Literature synthesis</span>
              </div>
            </div>

            <Link
  to="/dashboard"
  className="relative inline-flex shrink-0 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-400 px-5 py-3 font-bold text-slate-950 shadow-lg shadow-cyan-900/30 transition hover:-translate-y-0.5 hover:bg-cyan-300"
>
  ← Back to Dashboard
</Link>
          </div>

          <div className="relative mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
              <p className="mt-2 text-xl font-bold text-white">Research intelligence</p>
              <p className="mt-1 text-sm text-slate-400">Explore papers and relationships</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Document assistant</p>
              <p className="mt-2 text-xl font-bold text-white">PDF + Gemini</p>
              <p className="mt-1 text-sm text-slate-400">Ask questions grounded in excerpts</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Research workflow</p>
              <p className="mt-2 text-xl font-bold text-white">Compare · Synthesize</p>
              <p className="mt-1 text-sm text-slate-400">Build a stronger literature review</p>
            </div>
          </div>
        </div>

        {/* =================================================
            PDF RESEARCH ASSISTANT
        ================================================= */}

        <section className="mb-10 rounded-2xl border border-cyan-500/40 bg-slate-900 p-7 shadow-xl shadow-cyan-950/20">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Document intelligence
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-cyan-200">
                📄 Research Paper Assistant
              </h2>
              <p className="mt-2 max-w-2xl leading-6 text-slate-400">
                Upload a paper, ask a focused question, and inspect the source pages supplied to the AI.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-slate-300">
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
              PDF analysis ready
            </div>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-950 p-5">
            <label htmlFor="research-pdf" className="mb-3 block font-semibold text-gray-200">
              Upload a research paper (PDF, maximum 10 MB)
            </label>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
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
                {pdfUploading ? "⏳ Processing PDF..." : "⬆ Upload PDF"}
              </button>
            </div>

            {pdfData && (
              <div className="mt-4 rounded-lg border border-green-500/30 bg-green-950/30 p-4 text-green-300">
                <p className="font-semibold">✅ PDF processed successfully</p>
                <p className="mt-1 break-all text-sm text-gray-300">{pdfData.filename}</p>
                <p className="mt-1 text-sm">{pdfData.page_count} page(s) extracted and ready for questions.</p>
              </div>
            )}

            {pdfError && (
              <div role="alert" className="mt-4 rounded-lg border border-red-500/40 bg-red-950/30 p-4 text-red-300">
                {pdfError}
              </div>
            )}
          </div>

          <form onSubmit={askAboutResearchPDF} className="mt-5 rounded-xl border border-slate-700 bg-slate-950 p-5">
            <label htmlFor="research-question" className="mb-3 block font-semibold text-gray-200">
              Ask a question about the uploaded paper
            </label>
            <textarea
              id="research-question"
              value={pdfQuestion}
              onChange={(event) => setPdfQuestion(event.target.value)}
              placeholder="e.g. What is the main objective and methodology of this paper?"
              rows={3}
              disabled={!pdfData || pdfAsking}
              className="w-full resize-y rounded-lg border border-slate-700 bg-slate-900 p-4 text-gray-100 outline-none transition focus:border-cyan-400 disabled:opacity-50"
            />
            <div className="mt-3 flex flex-wrap gap-2">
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
                  className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400/60 hover:bg-cyan-400/10 hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={!pdfData || !pdfQuestion.trim() || pdfAsking}
              className="mt-4 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 font-bold text-white transition hover:from-blue-500 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pdfAsking ? "🤖 Asking Gemini..." : "💬 Ask AI"}
            </button>
          </form>

          {pdfAnswer && (
            <div className="mt-5 rounded-xl border border-cyan-500/30 bg-slate-950 p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-xl font-bold text-cyan-300">🤖 AI Answer</h3>
                <button
                  type="button"
                  onClick={downloadResearchNote}
                  className="rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
                >
                  ↓ Download research note
                </button>
              </div>
              <p className="mt-2 text-sm text-gray-400">
                Question: {pdfAnswer.question || pdfQuestion}
              </p>
              <div className="mt-4 whitespace-pre-wrap leading-8 text-gray-200">
                {pdfAnswer.answer}
              </div>
              {Array.isArray(pdfAnswer.source_pages) && pdfAnswer.source_pages.length > 0 && (
                <div className="mt-5 border-t border-slate-800 pt-4">
                  <p className="text-sm font-semibold text-green-300">📌 Source pages supplied to the AI</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {pdfAnswer.source_pages.map((pageNumber) => (
                      <span key={pageNumber} className="rounded-full border border-green-500/30 bg-green-950/30 px-3 py-1 text-sm text-green-200">
                        Page {pageNumber}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Verify these pages against the paper; page references indicate the excerpts supplied to the model, not independent verification of every claim.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>


        {/* =================================================
            PAPER SELECTION
        ================================================= */}

        <div className="bg-slate-900 rounded-xl p-7 border border-slate-700">

          <div className="flex justify-between items-center mb-6">

            <div>

              <h2 className="text-2xl font-bold text-cyan-300">
                ⚖️ Multi-Paper Comparison
              </h2>

              <p className="text-gray-400 mt-2">
                Select 2–5 saved papers for research analysis.
              </p>

            </div>

            <span className="text-cyan-400 font-bold">
              {selected.length}/5 selected
            </span>

          </div>


          {/* =================================================
              NO SAVED PAPERS
          ================================================= */}

          {savedPapers.length === 0 ? (

            <div className="text-center py-16">

              <p className="text-xl text-gray-400">
                📭 No saved papers available.
              </p>

              <Link to="/discover">
                className="inline-block mt-5 bg-cyan-500 text-slate-950 px-5 py-3 rounded-lg font-semibold"
                Search Papers
              </Link>

            </div>

          ) : (

            <div className="space-y-4">

              {savedPapers.map(
                (paper, index) => {

                  const isSelected =
                    selected.some(
                      (item) =>
                        item.title ===
                        paper.title
                    );

                  return (

                    <div
                      key={
                        paper.id ||
                        paper.title ||
                        index
                      }
                      onClick={() =>
                        togglePaper(paper)
                      }
                      className={`cursor-pointer rounded-xl p-5 border transition ${
                        isSelected
                          ? "border-cyan-400 bg-slate-800"
                          : "border-slate-700 bg-slate-800 hover:border-slate-500"
                      }`}
                    >

                      <div className="flex items-start gap-4">

                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            togglePaper(
                              paper
                            )
                          }
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                          className="mt-2 w-5 h-5"
                        />

                        <div className="flex-1">

                          <h3 className="text-xl font-semibold text-cyan-300">
                            {paper.title ||
                              "Untitled Paper"}
                          </h3>

                          <p className="text-gray-400 mt-2">
                            {formatAuthors(
                              paper.authors
                            )}
                          </p>

                          <p className="text-gray-500 mt-1">
                            Published:{" "}
                            {paper.published ||
                              "Unknown"}
                          </p>

                        </div>

                      </div>

                    </div>

                  );
                }
              )}

            </div>
          )}


          {/* =================================================
              ACTION BUTTONS
          ================================================= */}

          {savedPapers.length > 0 && (

            <div className="mt-8">

              {/* Compare */}

              <button
                onClick={comparePapers}
                disabled={
                  loading ||
                  selected.length < 2
                }
                className="w-full bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-700 disabled:text-gray-500 text-slate-950 py-4 rounded-xl font-bold text-lg transition"
              >
                {loading
                  ? "🔄 Analyzing Papers..."
                  : "⚖️ Compare Selected Papers"}
              </button>


              {/* Research Gap */}

              <button
                onClick={generateResearchGap}
                disabled={
                  gapLoading ||
                  selected.length < 1
                }
                className="mt-4 w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {gapLoading
                  ? "🔍 Analyzing Research Gaps..."
                  : "🎯 Identify Research Gaps"}
              </button>


              {/* Literature Review */}

              <button
                onClick={
                  generateLiteratureReview
                }
                disabled={
                  reviewLoading ||
                  selected.length < 2
                }
                className="mt-4 w-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 disabled:text-gray-500 text-white py-4 rounded-xl font-bold text-lg transition"
              >
                {reviewLoading
                  ? "📚 Generating Literature Review..."
                  : "📚 Generate Literature Review"}
              </button>

            </div>

          )}

        </div>


        {/* =================================================
            COMPARISON RESULTS
        ================================================= */}

        {comparison &&
          comparison.papers && (

            <div className="mt-10">

              <h2 className="text-3xl font-bold text-cyan-400 mb-6">
                📊 Comparison Results
              </h2>

              <div className="overflow-x-auto bg-slate-900 rounded-xl border border-slate-700">

                <table className="min-w-full">

                  <thead>

                    <tr className="border-b border-slate-700">

                      <th className="text-left p-5 text-cyan-300">
                        Category
                      </th>

                      {comparison.papers.map(
                        (paper, index) => (

                          <th
                            key={index}
                            className="text-left p-5 text-cyan-300 min-w-[300px]"
                          >
                            Paper {index + 1}
                          </th>

                        )
                      )}

                    </tr>

                  </thead>


                  <tbody>

                    {/* TITLE */}

                    <tr className="border-b border-slate-800">

                      <td className="p-5 font-bold">
                        Title
                      </td>

                      {comparison.papers.map(
                        (paper, index) => (

                          <td
                            key={index}
                            className="p-5 text-gray-300"
                          >
                            {paper.title ||
                              "Unknown"}
                          </td>

                        )
                      )}

                    </tr>


                    {/* AUTHORS */}

                    <tr className="border-b border-slate-800">

                      <td className="p-5 font-bold">
                        Authors
                      </td>

                      {comparison.papers.map(
                        (paper, index) => (

                          <td
                            key={index}
                            className="p-5 text-gray-300"
                          >
                            {formatAuthors(
                              paper.authors
                            )}
                          </td>

                        )
                      )}

                    </tr>


                    {/* YEAR */}

                    <tr className="border-b border-slate-800">

                      <td className="p-5 font-bold">
                        Year
                      </td>

                      {comparison.papers.map(
                        (paper, index) => (

                          <td
                            key={index}
                            className="p-5 text-gray-300"
                          >
                            {paper.published ||
                              "Unknown"}
                          </td>

                        )
                      )}

                    </tr>


                    {/* DATASET */}

                    <tr className="border-b border-slate-800">

                      <td className="p-5 font-bold">
                        Dataset
                      </td>

                      {comparison.papers.map(
                        (paper, index) => (

                          <td
                            key={index}
                            className="p-5 text-gray-300"
                          >
                            {paper.dataset ||
                              "Not identified"}
                          </td>

                        )
                      )}

                    </tr>


                    {/* METRICS */}

                    <tr className="border-b border-slate-800">

                      <td className="p-5 font-bold">
                        Metrics
                      </td>

                      {comparison.papers.map(
                        (paper, index) => (

                          <td
                            key={index}
                            className="p-5 text-gray-300"
                          >
                            {paper.metrics ||
                              "Not identified"}
                          </td>

                        )
                      )}

                    </tr>


                    {/* METHODOLOGY */}

                    <tr className="border-b border-slate-800">

                      <td className="p-5 font-bold">
                        Methodology
                      </td>

                      {comparison.papers.map(
                        (paper, index) => (

                          <td
                            key={index}
                            className="p-5 text-gray-300 leading-7"
                          >
                            {paper.methodology ||
                              "Not identified"}
                          </td>

                        )
                      )}

                    </tr>


                    {/* ABSTRACT */}

                    <tr>

                      <td className="p-5 font-bold">
                        Abstract
                      </td>

                      {comparison.papers.map(
                        (paper, index) => (

                          <td
                            key={index}
                            className="p-5 text-gray-300 leading-7"
                          >
                            {paper.abstract ||
                              "Not available"}
                          </td>

                        )
                      )}

                    </tr>

                  </tbody>

                </table>

              </div>

            </div>

          )}


        {/* =================================================
            METHODOLOGY INTELLIGENCE
        ================================================= */}

        {comparison &&
          comparison.papers &&
          comparison.papers.length > 0 && (

            <div className="mt-12">

              <div className="mb-8">

                <h2 className="text-4xl font-bold text-purple-400">
                  🧠 Methodology Intelligence
                </h2>

                <p className="text-gray-400 mt-3 text-lg">
                  Structured analysis of the research methodologies,
                  datasets and evaluation strategies used across
                  the selected papers.
                </p>

              </div>


              {/* METHODOLOGY CARDS */}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {comparison.papers.map(
                  (paper, index) => (

                    <div
                      key={index}
                      className="bg-slate-900 rounded-2xl border border-purple-500/40 p-7 shadow-lg hover:border-purple-400 transition"
                    >

                      <div className="flex items-start gap-4 mb-7">

                        <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center text-xl font-bold">
                          {index + 1}
                        </div>

                        <div>

                          <h3 className="text-xl font-bold text-cyan-300">
                            {paper.title ||
                              `Paper ${index + 1}`}
                          </h3>

                          <p className="text-gray-500 mt-1">
                            {paper.published ||
                              "Publication year unavailable"}
                          </p>

                        </div>

                      </div>


                      {/* Dataset */}

                      <div className="mb-6">

                        <h4 className="text-sm uppercase tracking-wider text-green-400 font-bold mb-2">
                          🗂 Dataset
                        </h4>

                        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">

                          <p className="text-gray-300 leading-7">
                            {paper.dataset ||
                              "Dataset information was not identified."}
                          </p>

                        </div>

                      </div>


                      {/* Methodology */}

                      <div className="mb-6">

                        <h4 className="text-sm uppercase tracking-wider text-purple-400 font-bold mb-2">
                          🧠 Methodology
                        </h4>

                        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">

                          <p className="text-gray-300 leading-7 whitespace-pre-wrap">
                            {paper.methodology ||
                              "Methodology information was not identified."}
                          </p>

                        </div>

                      </div>


                      {/* Metrics */}

                      <div className="mb-6">

                        <h4 className="text-sm uppercase tracking-wider text-yellow-400 font-bold mb-2">
                          📈 Evaluation Metrics
                        </h4>

                        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">

                          <p className="text-gray-300 leading-7">
                            {paper.metrics ||
                              "Evaluation metrics were not identified."}
                          </p>

                        </div>

                      </div>


                      {/* Research Context */}

                      <div>

                        <h4 className="text-sm uppercase tracking-wider text-cyan-400 font-bold mb-2">
                          🔬 Research Context
                        </h4>

                        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">

                          <p className="text-gray-400 leading-7">
                            {paper.abstract ||
                              "Research context was not identified."}
                          </p>

                        </div>

                      </div>

                    </div>

                  )
                )}

              </div>


              {/* METHODOLOGY COMPARISON MATRIX */}

              <div className="mt-10">

                <h3 className="text-3xl font-bold text-cyan-400 mb-6">
                  🔍 Methodology Comparison Matrix
                </h3>

                <div className="overflow-x-auto bg-slate-900 rounded-2xl border border-slate-700">

                  <table className="min-w-full">

                    <thead>

                      <tr className="border-b border-slate-700">

                        <th className="text-left p-5 text-cyan-300">
                          Research Component
                        </th>

                        {comparison.papers.map(
                          (paper, index) => (

                            <th
                              key={index}
                              className="text-left p-5 text-cyan-300 min-w-[300px]"
                            >
                              Paper {index + 1}
                            </th>

                          )
                        )}

                      </tr>

                    </thead>


                    <tbody>

                      <tr className="border-b border-slate-800">

                        <td className="p-5 font-bold text-green-400">
                          🗂 Dataset
                        </td>

                        {comparison.papers.map(
                          (paper, index) => (

                            <td
                              key={index}
                              className="p-5 text-gray-300 leading-7"
                            >
                              {paper.dataset ||
                                "Not identified"}
                            </td>

                          )
                        )}

                      </tr>


                      <tr className="border-b border-slate-800">

                        <td className="p-5 font-bold text-purple-400">
                          🧠 Methodology
                        </td>

                        {comparison.papers.map(
                          (paper, index) => (

                            <td
                              key={index}
                              className="p-5 text-gray-300 leading-7"
                            >
                              {paper.methodology ||
                                "Not identified"}
                            </td>

                          )
                        )}

                      </tr>


                      <tr className="border-b border-slate-800">

                        <td className="p-5 font-bold text-yellow-400">
                          📈 Metrics
                        </td>

                        {comparison.papers.map(
                          (paper, index) => (

                            <td
                              key={index}
                              className="p-5 text-gray-300 leading-7"
                            >
                              {paper.metrics ||
                                "Not identified"}
                            </td>

                          )
                        )}

                      </tr>


                      <tr>

                        <td className="p-5 font-bold text-cyan-400">
                          🔬 Research Context
                        </td>

                        {comparison.papers.map(
                          (paper, index) => (

                            <td
                              key={index}
                              className="p-5 text-gray-300 leading-7"
                            >
                              {paper.abstract ||
                                "Not available"}
                            </td>

                          )
                        )}

                      </tr>

                    </tbody>

                  </table>

                </div>

              </div>

            </div>

          )}


        {/* =================================================
            RESEARCH GAP INTELLIGENCE
        ================================================= */}

        {researchGap && (

          <div className="mt-12">

            <div className="bg-slate-900 rounded-2xl border border-orange-500/50 p-8 shadow-lg">

              <div className="mb-6">

                <h2 className="text-4xl font-bold text-orange-400">
                  🔬 Research Gap Intelligence
                </h2>

                <p className="text-gray-400 mt-3 text-lg">
                  Evidence-based research-gap analysis generated
                  from the selected paper abstracts.
                </p>

              </div>


              <div className="bg-slate-950 rounded-xl p-7 border border-slate-800">

  <div className="max-w-none">
    {renderResearchGap(researchGap)}
  </div>

</div>

            </div>

          </div>

        )}


        {/* =================================================
            AI LITERATURE REVIEW
        ================================================= */}

        {literatureReview && (

          <div className="mt-10">

            <div className="bg-slate-900 rounded-xl border border-purple-500 p-8">

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-6">

                <div>

                  <h2 className="text-3xl font-bold text-purple-400">
                    📚 AI Literature Review
                  </h2>

                  <p className="text-gray-400 mt-2">
                    Generated from the research papers you selected.
                  </p>

                </div>


                <div className="flex gap-3">

                  <button
                    onClick={downloadMarkdown}
                    className="bg-slate-700 hover:bg-slate-600 text-white px-5 py-3 rounded-lg font-semibold transition"
                  >
                    📄 Download MD
                  </button>


                  <button
                    onClick={exportPDF}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg font-semibold transition"
                  >
                    📑 Export PDF
                  </button>

                </div>

              </div>


              <div className="bg-slate-950 rounded-xl p-7 border border-slate-800">

                <pre className="whitespace-pre-wrap text-gray-200 leading-8 font-sans text-base">
                  {literatureReview}
                </pre>

              </div>

            </div>

          </div>

        )}

      </div>

    </div>
  );
}

export default ResearchLab;