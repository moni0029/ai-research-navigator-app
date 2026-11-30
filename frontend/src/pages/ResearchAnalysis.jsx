import { useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../services/api";
import "./ResearchAnalysis.css";


const sections = [
  {
    title: "Executive Summary",
    description: "A concise overview of the research paper.",
    icon: "✦",
  },
  {
    title: "Research Objective",
    description: "Understand the main research questions and goals.",
    icon: "🎯",
  },
  {
    title: "Methodology",
    description: "Explore methods, models and experiments.",
    icon: "🔬",
  },
  {
    title: "Key Findings and Contributions",
    description: "Discover the major findings and contributions.",
    icon: "📊",
  },
  {
    title: "Explicitly Stated Limitations",
    description: "Identify limitations acknowledged by the authors.",
    icon: "⚠",
  },
  {
    title: "Future Work",
    description: "Explore possible directions for future research.",
    icon: "🔭",
  },
  {
    title: "Potential Research Gaps",
    description: "Identify opportunities for further investigation.",
    icon: "💡",
  },
  {
    title: "Evidence and Confidence Notes",
    description: "Review supporting evidence and confidence notes.",
    icon: "📚",
  },
];

function renderReport(text) {
  const escapeHtml = (value) =>
    value.replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));

  return escapeHtml(text || "")
    .replace(/^## (.+)$/gm, "<h3>$1</h3>")
    .replace(/^### (.+)$/gm, "<h4>$1</h4>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/^\s*[-*] (.+)$/gm, "<li>$1</li>")
    .replace(/(?:<li>.*<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`)
    .split(/\n{2,}/)
    .map((block) => {
      const trimmed = block.trim();

      if (!trimmed) return "";

      if (/^<h[34]>/.test(trimmed) || /^<ul>/.test(trimmed)) {
        return trimmed;
      }

      return `<p>${trimmed.replace(/\n/g, "<br />")}</p>`;
    })
    .join("");
}

export default function ResearchAnalysis() {
  const [file, setFile] = useState(null);
  const [pdfData, setPdfData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  async function uploadPdf() {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("The PDF must be 10 MB or smaller.");
      return;
    }

    setUploading(true);
    setError("");
    setReport(null);
    setPdfData(null);

    try {
      const form = new FormData();
      form.append("file", file);

      const response = await fetch(
        `${API_BASE_URL}/research-assistant/upload`,
        {
          method: "POST",
          body: form,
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
          "No readable text was extracted from this PDF."
        );
      }

      setPdfData(data);
    } catch (err) {
      setError(err.message || "Unable to upload this PDF.");
    } finally {
      setUploading(false);
    }
  }

  async function analyzePaper() {
    if (!pdfData?.pages?.length) {
      setError("Upload a PDF before starting the analysis.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setReport(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/research-assistant/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            filename:
              pdfData.filename ||
              file?.name ||
              "research-paper.pdf",
            pages: pdfData.pages,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || `Analysis failed (${response.status}).`
        );
      }

      setReport(data);
    } catch (err) {
      setError(err.message || "Unable to analyze this paper.");
    } finally {
      setAnalyzing(false);
    }
  }

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0] || null;

    setFile(selectedFile);
    setPdfData(null);
    setReport(null);
    setError("");
  }

  function downloadReport() {
    if (!report?.report) return;

    const content = `# Research Paper Analysis

File: ${report.filename}
Pages processed: ${report.page_count}

${report.report}

---
${report.note || ""}
`;

    const blob = new Blob([content], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${(
      report.filename || "research-paper"
    ).replace(/\.pdf$/i, "")}-analysis.md`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="analysis-page">

      {/* HERO SECTION */}

      <section className="analysis-hero">

        <div className="analysis-hero-content">

          <div className="analysis-eyebrow">
            <span className="analysis-status-dot" />
            AI RESEARCH INTELLIGENCE
            <span className="analysis-version">02 / 08</span>
          </div>

          <h1>
            AI Paper
            <span> Analysis</span>
          </h1>

          <p>
            Transform academic papers into structured insights.
            Understand research objectives, methodologies, findings,
            limitations and opportunities with AI.
          </p>

          <div className="analysis-hero-tags">
            <span>✦ AI-powered insights</span>
            <span>⌕ Research gaps</span>
            <span>◈ Evidence-aware reports</span>
          </div>

        </div>

        <Link to="/research-lab" className="analysis-back">
          ← Research Lab
        </Link>

      </section>


      {/* UPLOAD SECTION */}

      <section className="analysis-card">

        <div className="analysis-card-heading">

          <div>
            <span className="analysis-kicker">
              STEP 01 / DOCUMENT
            </span>

            <h2>Upload your research paper</h2>

            <p>
              Upload a PDF document to extract its content and
              prepare it for AI analysis.
            </p>
          </div>

          <div className="analysis-limit">
            <span>PDF</span>
            <span>MAX 10 MB</span>
            <span>UP TO 40 PAGES</span>
          </div>

        </div>


        <label className="analysis-upload-zone">

          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
          />

          <div className="analysis-upload-icon">
            ⇧
          </div>

          <h3>
            {file
              ? "PDF selected successfully"
              : "Drop your research paper here"}
          </h3>

          <p>
            {file
              ? file.name
              : "Choose a PDF document from your computer"}
          </p>

          <span className="analysis-browse-button">
            Browse PDF
          </span>

          <small>
            Supported format: PDF · Maximum file size: 10 MB
          </small>

        </label>


        {file && (
          <div className="analysis-file-preview">

            <div className="analysis-file-icon">
              PDF
            </div>

            <div className="analysis-file-info">
              <strong>{file.name}</strong>
              <span>
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>

            <button
              type="button"
              className="analysis-remove-file"
              onClick={() => {
                setFile(null);
                setPdfData(null);
                setReport(null);
                setError("");
              }}
            >
              Remove
            </button>

          </div>
        )}


        <div className="analysis-upload-actions">

          <button
            className="analysis-button secondary"
            onClick={uploadPdf}
            disabled={!file || uploading}
          >
            {uploading
              ? "Extracting text..."
              : "↑ Upload & Extract Text"}
          </button>

          <span>
            Your PDF text is processed by the research assistant.
          </span>

        </div>


        {pdfData && (
          <div className="analysis-success">

            <div className="analysis-success-icon">
              ✓
            </div>

            <div>
              <strong>Document ready for analysis</strong>

              <p>
                {pdfData.filename} · {pdfData.page_count} page(s)
                extracted successfully.
              </p>
            </div>

            <span className="analysis-ready-badge">
              READY
            </span>

          </div>
        )}


        {error && (
          <div className="analysis-error" role="alert">
            <span>⚠</span>
            {error}
          </div>
        )}


        <div className="analysis-generate-area">

          <div>
            <span className="analysis-kicker">
              STEP 02 / INTELLIGENCE
            </span>

            <h3>Generate your research report</h3>

            <p>
              Let AI examine the extracted research paper and
              generate a structured research brief.
            </p>
          </div>

          <button
            className="analysis-button primary"
            onClick={analyzePaper}
            disabled={!pdfData || analyzing}
          >
            {analyzing ? (
              <>
                <span className="analysis-spinner" />
                Analyzing paper...
              </>
            ) : (
              <>✦ Generate AI Report →</>
            )}
          </button>

        </div>

        {analyzing && (
          <div className="analysis-progress">
            <div className="analysis-progress-bar" />
          </div>
        )}

      </section>


      {/* REPORT STRUCTURE */}

      <section className="analysis-card">

        <div className="analysis-card-heading">

          <div>
            <span className="analysis-kicker">
              WHAT YOU GET / 08 SECTIONS
            </span>

            <h2>Inside your research report</h2>

            <p>
              A structured breakdown designed to help you
              understand and evaluate academic research.
            </p>
          </div>

          <span className="analysis-section-count">
            08 INSIGHTS
          </span>

        </div>


        <div className="analysis-section-grid">

          {sections.map((section, index) => (

            <article
              className="analysis-section-tile"
              key={section.title}
            >

              <div className="analysis-tile-top">
                <span className="analysis-section-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="analysis-section-icon">
                  {section.icon}
                </span>
              </div>

              <h3>{section.title}</h3>

              <p>{section.description}</p>

            </article>

          ))}

        </div>

      </section>


      {/* GENERATED REPORT */}

      {report && (

        <section className="analysis-card analysis-report">

          <div className="analysis-card-heading">

            <div>
              <span className="analysis-kicker">
                STEP 03 / GENERATED REPORT
              </span>

              <h2>{report.filename || "Research Paper Report"}</h2>

              <p>
                {report.page_count} page(s) processed successfully.
              </p>
            </div>

            <button
              className="analysis-button secondary"
              onClick={downloadReport}
            >
              ↓ Download Markdown
            </button>

          </div>


          <div className="analysis-report-label">
            <span>✦</span>
            AI-GENERATED RESEARCH BRIEF
          </div>


          <div
            className="analysis-report-body"
            dangerouslySetInnerHTML={{
              __html: renderReport(report.report),
            }}
          />


          {report.note && (
            <div className="analysis-disclaimer">

              <div className="analysis-disclaimer-icon">
                i
              </div>

              <div>
                <strong>Evidence and confidence note</strong>

                <p>{report.note}</p>
              </div>

            </div>
          )}

        </section>

      )}


      {/* FOOTER */}

      <footer className="analysis-footer">

        <div>
          <strong>AI RESEARCH NAVIGATOR</strong>

          <p>
            Intelligent tools for the next generation of research.
          </p>
        </div>

        <span>
          AI-generated analysis is a research aid. Always verify
          findings against the original paper.
        </span>

      </footer>

    </main>
  );
}