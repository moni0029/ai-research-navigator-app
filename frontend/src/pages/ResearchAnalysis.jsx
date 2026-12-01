import { useState, useRef } from "react";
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
    icon: "⚠️",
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
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef(null);

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0] || null;

    setError("");
    setPdfData(null);
    setReport(null);

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a valid PDF document.");
      setFile(null);
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("The PDF must be 10 MB or smaller.");
      setFile(null);
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];

    if (!droppedFile) return;

    handleFileChange({
      target: {
        files: [droppedFile],
        value: "",
      },
    });
  }

  function removeFile() {
    setFile(null);
    setPdfData(null);
    setReport(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function uploadPdf() {
    if (!file) {
      setError("Please choose a PDF file first.");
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

      if (!data.report) {
        throw new Error("The AI did not return a research report.");
      }

      setReport(data);

    } catch (err) {
      setError(err.message || "Unable to analyze this paper.");
    } finally {
      setAnalyzing(false);
    }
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

      {/* HERO */}

      <section className="analysis-hero">

        <div className="analysis-hero-content">

          <div className="analysis-eyebrow">
            <span className="analysis-status-dot" />
            AI RESEARCH INTELLIGENCE
            <span className="analysis-version">
              MODULE 02 / 08
            </span>
          </div>

          <h1>
            AI Paper
            <span> Analysis</span>
          </h1>

          <p>
            Transform academic research into meaningful insights.
            Analyze objectives, methodologies, findings,
            limitations and future research opportunities
            with AI-powered intelligence.
          </p>

          <div className="analysis-hero-tags">
            <span>✦ AI-powered insights</span>
            <span>⌕ Research gap detection</span>
            <span>◈ Evidence-aware reports</span>
          </div>

        </div>

        <Link to="/research-lab" className="analysis-back">
          ← Back to Research Lab
        </Link>

      </section>


      {/* WORKFLOW */}

      <section className="analysis-workflow">

        <div className="workflow-step active">
          <span>01</span>
          <div>
            <strong>Upload Document</strong>
            <small>Select research PDF</small>
          </div>
        </div>

        <div className="workflow-line" />

        <div className={`workflow-step ${pdfData ? "active" : ""}`}>
          <span>02</span>
          <div>
            <strong>Extract Content</strong>
            <small>Prepare document</small>
          </div>
        </div>

        <div className="workflow-line" />

        <div className={`workflow-step ${report ? "active" : ""}`}>
          <span>03</span>
          <div>
            <strong>AI Analysis</strong>
            <small>Generate insights</small>
          </div>
        </div>

      </section>


      {/* UPLOAD CARD */}

      <section className="analysis-card">

        <div className="analysis-card-heading">

          <div>
            <span className="analysis-kicker">
              STEP 01 / DOCUMENT
            </span>

            <h2>Upload Research Paper</h2>

            <p>
              Upload an academic paper in PDF format
              to extract its content and prepare it for AI analysis.
            </p>
          </div>

          <div className="analysis-limit">
            <span>PDF FORMAT</span>
            <span>MAX 10 MB</span>
          </div>

        </div>


        {/* DROP ZONE */}

        <label
          className={`analysis-upload-zone ${
            dragging ? "dragging" : ""
          } ${file ? "has-file" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
          />

          <div className="analysis-upload-icon">
            ⇧
          </div>

          <h3>
            {file
              ? "Your document is selected"
              : "Drag and drop your research paper"}
          </h3>

          <p>
            {file
              ? file.name
              : "Upload your academic research PDF to get started"}
          </p>

          <span className="analysis-browse-button">
            Browse PDF
          </span>

          <small>
            PDF documents only · Maximum file size: 10 MB
          </small>

        </label>


        {/* FILE PREVIEW */}

        {file && (

          <div className="analysis-file-preview">

            <div className="analysis-file-icon">
              PDF
            </div>

            <div className="analysis-file-info">

              <strong>{file.name}</strong>

              <span>
                {(file.size / (1024 * 1024)).toFixed(2)} MB
                · PDF Document
              </span>

            </div>

            <span className="analysis-file-status">
              {pdfData ? "EXTRACTED" : "SELECTED"}
            </span>

            <button
              type="button"
              className="analysis-remove-file"
              onClick={removeFile}
            >
              Remove
            </button>

          </div>

        )}


        {/* UPLOAD ACTION */}

        <div className="analysis-upload-actions">

          <button
            type="button"
            className="analysis-button secondary"
            onClick={uploadPdf}
            disabled={!file || uploading}
          >
            {uploading
              ? "Extracting document..."
              : "↑ Upload & Extract Text"}
          </button>

          <span>
            Your PDF is processed by the research assistant.
          </span>

        </div>


        {/* SUCCESS */}

        {pdfData && (

          <div className="analysis-success">

            <div className="analysis-success-icon">
              ✓
            </div>

            <div>
              <strong>Document successfully processed</strong>

              <p>
                {pdfData.filename} · {pdfData.page_count}
                {" "}page(s) extracted successfully.
              </p>
            </div>

            <span className="analysis-ready-badge">
              READY
            </span>

          </div>

        )}


        {/* ERROR */}

        {error && (

          <div className="analysis-error" role="alert">
            <span>⚠</span>
            {error}
          </div>

        )}


        {/* AI GENERATION */}

        <div className="analysis-generate-area">

          <div>

            <span className="analysis-kicker">
              STEP 02 / INTELLIGENCE
            </span>

            <h3>Generate AI Research Report</h3>

            <p>
              Let AI examine your extracted document and
              generate a structured research analysis.
            </p>

          </div>

          <button
            type="button"
            className="analysis-button primary"
            onClick={analyzePaper}
            disabled={!pdfData || analyzing}
          >

            {analyzing ? (
              <>
                <span className="analysis-spinner" />
                Analyzing...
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
              AI ANALYSIS FRAMEWORK
            </span>

            <h2>Inside Your Research Report</h2>

            <p>
              Eight structured dimensions designed to
              help you understand and evaluate academic research.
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

              <h2>Research Analysis Results</h2>

              <p>
                Your AI-generated research report is ready.
              </p>

            </div>

            <button
              type="button"
              className="analysis-button secondary"
              onClick={downloadReport}
            >
              ↓ Download Report
            </button>

          </div>


          {/* DOCUMENT INFORMATION */}

          <div className="analysis-result-meta">

            <div>
              <span>DOCUMENT</span>
              <strong>{report.filename}</strong>
            </div>

            <div>
              <span>PAGES PROCESSED</span>
              <strong>{report.page_count}</strong>
            </div>

            <div>
              <span>STATUS</span>
              <strong className="result-ready">
                ✓ Completed
              </strong>
            </div>

          </div>


          {/* REPORT */}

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


          {/* DISCLAIMER */}

          {report.note && (

            <div className="analysis-disclaimer">

              <div className="analysis-disclaimer-icon">
                i
              </div>

              <div>
                <strong>Evidence and Confidence Notes</strong>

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
          AI-generated analysis is a research aid.
          Always verify findings against the original paper.
        </span>

      </footer>

    </main>
  );
}