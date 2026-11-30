import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getSavedPaperById,
  getAuthToken,
} from "../services/api";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

function PaperDetails() {
  const { paperId } = useParams();

  // =====================================
  // PAPER STATES
  // =====================================

  const [paper, setPaper] = useState(null);
  const [collections, setCollections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // AI RESULT STATES
  // =====================================

  const [aiSummary, setAiSummary] = useState("");
  const [researchGaps, setResearchGaps] = useState("");

  const [keywords, setKeywords] = useState([]);
  const [methodology, setMethodology] = useState(null);

  const [contributions, setContributions] = useState(null);
  const [futureScope, setFutureScope] = useState(null);
  const [datasetModels, setDatasetModels] = useState(null);

  // =====================================
  // AI LOADING STATES
  // =====================================

  const [summaryLoading, setSummaryLoading] = useState(false);
  const [gapsLoading, setGapsLoading] = useState(false);
  const [keywordsLoading, setKeywordsLoading] = useState(false);
  const [methodologyLoading, setMethodologyLoading] = useState(false);

  const [contributionsLoading, setContributionsLoading] = useState(false);
  const [futureScopeLoading, setFutureScopeLoading] = useState(false);
  const [datasetModelsLoading, setDatasetModelsLoading] = useState(false);

  const [aiError, setAiError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  // =====================================
  // LOAD PAPER DETAILS
  // =====================================

  useEffect(() => {
    const loadPaperDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const paperData = await getSavedPaperById(paperId);
        setPaper(paperData);

        const token = getAuthToken();

        const response = await fetch(
          `${API_BASE_URL}/library/collections`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const collectionData = await response.json();
          setCollections(collectionData);
        }
      } catch (err) {
        setError(err.message || "Unable to load paper details.");
      } finally {
        setLoading(false);
      }
    };

    loadPaperDetails();
  }, [paperId]);

  // =====================================
  // COMMON AI API REQUEST
  // =====================================

  const callAIEndpoint = async (endpoint) => {
    const token = getAuthToken();

    const response = await fetch(
      `${API_BASE_URL}/library/papers/${paperId}/${endpoint}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.detail || "AI request failed.");
    }

    return data;
  };

  // =====================================
  // GENERATE AI PAPER SUMMARY
  // =====================================

  const handleGenerateSummary = async () => {
    try {
      setSummaryLoading(true);
      setAiError("");
      setAiSummary("");

      const data = await callAIEndpoint("ai-summary");

      setAiSummary(
        data.ai_summary || "No summary was returned."
      );
    } catch (err) {
      setAiError(err.message);
    } finally {
      setSummaryLoading(false);
    }
  };

  // =====================================
  // FIND RESEARCH GAPS
  // =====================================

  const handleGenerateResearchGaps = async () => {
    try {
      setGapsLoading(true);
      setAiError("");
      setResearchGaps("");

      const data = await callAIEndpoint("research-gaps");

      setResearchGaps(
        data.research_gap_analysis ||
        "No research gap analysis was returned."
      );
    } catch (err) {
      setAiError(err.message);
    } finally {
      setGapsLoading(false);
    }
  };

  // =====================================
  // EXTRACT AI RESEARCH KEYWORDS
  // =====================================

  const handleExtractKeywords = async () => {
    try {
      setKeywordsLoading(true);
      setAiError("");
      setKeywords([]);
      setCopyMessage("");

      const data = await callAIEndpoint("keywords");

      setKeywords(data.keywords || []);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setKeywordsLoading(false);
    }
  };

  // =====================================
  // COPY EXTRACTED KEYWORDS
  // =====================================

  const handleCopyKeywords = async () => {
    try {
      await navigator.clipboard.writeText(
        keywords.join(", ")
      );

      setCopyMessage("Keywords copied successfully!");

      setTimeout(() => {
        setCopyMessage("");
      }, 2500);
    } catch {
      setAiError("Unable to copy keywords.");
    }
  };

  // =====================================
  // AI METHODOLOGY DETECTION
  // =====================================

  const handleDetectMethodology = async () => {
    try {
      setMethodologyLoading(true);
      setAiError("");
      setMethodology(null);

      const data = await callAIEndpoint("methodology");

      setMethodology(data.methodology_analysis || null);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setMethodologyLoading(false);
    }
  };

  // =====================================
  // CONTRIBUTION ANALYSIS
  // =====================================

  const handleGenerateContributions = async () => {
    try {
      setContributionsLoading(true);
      setAiError("");
      setContributions(null);

      const data = await callAIEndpoint("contributions");

      setContributions(
        data.contribution_analysis || null
      );
    } catch (err) {
      setAiError(err.message);
    } finally {
      setContributionsLoading(false);
    }
  };

  // =====================================
  // FUTURE SCOPE GENERATOR
  // =====================================

  const handleGenerateFutureScope = async () => {
    try {
      setFutureScopeLoading(true);
      setAiError("");
      setFutureScope(null);

      const data = await callAIEndpoint("future-scope");

      setFutureScope(data.future_scope || null);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setFutureScopeLoading(false);
    }
  };

  // =====================================
  // DATASET AND MODEL EXTRACTION
  // =====================================

  const handleExtractDatasetModels = async () => {
    try {
      setDatasetModelsLoading(true);
      setAiError("");
      setDatasetModels(null);

      const data = await callAIEndpoint("dataset-models");

      setDatasetModels(
        data.dataset_model_analysis || null
      );
    } catch (err) {
      setAiError(err.message);
    } finally {
      setDatasetModelsLoading(false);
    }
  };

  // =====================================
  // HELPER FUNCTIONS
  // =====================================

  const getAuthors = (authors) => {
    if (Array.isArray(authors)) {
      return authors.join(", ");
    }

    if (typeof authors === "string") {
      return authors;
    }

    return "Not available";
  };

  const renderTags = (items, color = "cyan") => {
    if (!items || items.length === 0) {
      return (
        <p className="text-gray-400">
          Not specified in the available text.
        </p>
      );
    }

    const colorClasses = {
      cyan: "bg-cyan-500/10 border-cyan-500/30 text-cyan-300",
      emerald: "bg-emerald-500/10 border-emerald-500/30 text-emerald-300",
      purple: "bg-purple-500/10 border-purple-500/30 text-purple-300",
    };

    return (
      <div className="flex flex-wrap gap-3">
        {items.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className={`px-4 py-2 rounded-full border text-sm ${colorClasses[color]}`}
          >
            {item}
          </span>
        ))}
      </div>
    );
  };

  const collection = collections.find(
    (item) => item.id === paper?.collection_id
  );

  const publishedYear = paper?.published
    ? String(paper.published).match(/\d{4}/)?.[0]
    : null;

  const anyAiLoading =
    summaryLoading ||
    gapsLoading ||
    keywordsLoading ||
    methodologyLoading ||
    contributionsLoading ||
    futureScopeLoading ||
    datasetModelsLoading;

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p className="text-xl text-cyan-400">
          Loading paper details...
        </p>
      </div>
    );
  }

  // =====================================
  // ERROR SCREEN
  // =====================================

  if (error || !paper) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-10">
        <h1 className="text-3xl text-red-400 font-bold">
          Paper Not Found
        </h1>

        <p className="text-gray-400 mt-4">
          {error || "This paper could not be found in your library."}
        </p>

        <Link
          to="/saved"
          className="inline-block mt-6 bg-cyan-500 text-slate-950 px-5 py-3 rounded-lg"
        >
          ← Back to Saved Papers
        </Link>
      </div>
    );
  }

  // =====================================
  // MAIN PAGE
  // =====================================

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">

      {/* HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <p className="text-cyan-400 uppercase tracking-widest text-sm font-bold">
            Research Library
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            Paper Details
          </h1>
        </div>

        <Link
          to="/saved"
          className="bg-slate-800 hover:bg-slate-700 px-5 py-3 rounded-lg transition"
        >
          ← Back to Saved Papers
        </Link>
      </div>

      {/* PAPER TITLE */}

      <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6 md:p-8 mb-8">
        <span className="text-cyan-400 text-sm font-semibold">
          RESEARCH PAPER
        </span>

        <h2 className="text-2xl md:text-3xl font-bold text-white mt-4 leading-relaxed">
          {paper.title}
        </h2>

        <div className="mt-6 flex flex-wrap gap-3">
          {publishedYear && (
            <span className="bg-cyan-500/10 text-cyan-300 px-4 py-2 rounded-lg">
              📅 {publishedYear}
            </span>
          )}

          <span className="bg-slate-700 text-gray-300 px-4 py-2 rounded-lg">
            📁 {collection?.name || "Unorganized"}
          </span>
        </div>
      </section>

      {/* PUBLICATION INFORMATION */}

      <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-8">
        <h2 className="text-xl font-bold text-cyan-300 mb-5">
          📋 Publication Information
        </h2>

        <div className="space-y-5">
          <div>
            <p className="text-gray-400 text-sm">Authors</p>
            <p className="text-white mt-2 leading-relaxed">
              {getAuthors(paper.authors)}
            </p>
          </div>

          <div>
            <p className="text-gray-400 text-sm">
              Publication Date
            </p>
            <p className="text-white mt-2">
              {paper.published || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-gray-400 text-sm">Collection</p>
            <p className="text-white mt-2">
              {collection?.name || "Unorganized"}
            </p>
          </div>

          <div>
            <p className="text-gray-400 text-sm">Saved On</p>
            <p className="text-white mt-2">
              {paper.created_at
                ? new Date(paper.created_at).toLocaleDateString()
                : "Not available"}
            </p>
          </div>
        </div>
      </section>

      {/* ABSTRACT */}

      <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-8">
        <h2 className="text-xl font-bold text-cyan-300 mb-5">
          📝 Abstract
        </h2>

        <p className="text-gray-300 leading-8 whitespace-pre-line">
          {paper.summary || "Abstract is not available for this paper."}
        </p>
      </section>

      {/* AI RESEARCH INTELLIGENCE */}

      <section className="bg-slate-800 border border-cyan-500/30 rounded-2xl p-6 md:p-8 mb-8">

        <h2 className="text-2xl font-bold text-cyan-300 mb-3">
          🧠 AI Research Intelligence
        </h2>

        <p className="text-gray-400 mb-6">
          Use Gemini AI to understand this research paper
          and discover potential research opportunities.
        </p>

        {/* IMPORTANT SOURCE LIMITATION */}

        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-200 p-4 rounded-lg mb-6">
          These AI analyses currently use the saved abstract
          and paper metadata. They do not yet analyze the
          complete PDF contents. Verify extracted details
          against the original research paper.
        </div>

        {/* ERROR MESSAGE */}

        {aiError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-lg mb-6">
            {aiError}
          </div>
        )}

        {/* AI BUTTONS */}

        <div className="flex flex-wrap gap-4">

          <button
            onClick={handleGenerateSummary}
            disabled={anyAiLoading}
            className="bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 text-slate-950 font-bold px-5 py-3 rounded-lg transition"
          >
            {summaryLoading
              ? "⏳ Generating Summary..."
              : "✨ Generate AI Summary"}
          </button>

          <button
            onClick={handleGenerateResearchGaps}
            disabled={anyAiLoading}
            className="bg-purple-500 hover:bg-purple-600 disabled:opacity-50 text-white font-bold px-5 py-3 rounded-lg transition"
          >
            {gapsLoading
              ? "⏳ Analyzing Research Gaps..."
              : "🔍 Find Research Gaps"}
          </button>

          <button
            onClick={handleExtractKeywords}
            disabled={anyAiLoading}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold px-5 py-3 rounded-lg transition"
          >
            {keywordsLoading
              ? "⏳ Extracting Keywords..."
              : "🏷️ Extract AI Keywords"}
          </button>

          <button
            onClick={handleDetectMethodology}
            disabled={anyAiLoading}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-slate-950 font-bold px-5 py-3 rounded-lg transition"
          >
            {methodologyLoading
              ? "⏳ Detecting Methodology..."
              : "🔬 Detect Methodology"}
          </button>

          <button
            onClick={handleGenerateContributions}
            disabled={anyAiLoading}
            className="bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-slate-950 font-bold px-5 py-3 rounded-lg transition"
          >
            {contributionsLoading
              ? "⏳ Analyzing Contributions..."
              : "🎯 Analyze Contributions"}
          </button>

          <button
            onClick={handleGenerateFutureScope}
            disabled={anyAiLoading}
            className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-bold px-5 py-3 rounded-lg transition"
          >
            {futureScopeLoading
              ? "⏳ Generating Future Scope..."
              : "🚀 Generate Future Scope"}
          </button>

          <button
            onClick={handleExtractDatasetModels}
            disabled={anyAiLoading}
            className="bg-teal-500 hover:bg-teal-600 disabled:opacity-50 text-slate-950 font-bold px-5 py-3 rounded-lg transition"
          >
            {datasetModelsLoading
              ? "⏳ Extracting Details..."
              : "🧪 Extract Datasets & Models"}
          </button>

        </div>

        {/* =====================================
            AI SUMMARY RESULT
        ===================================== */}

        {aiSummary && (
          <div className="mt-8 bg-slate-900 border border-cyan-500/30 rounded-xl p-6">
            <h3 className="text-xl font-bold text-cyan-300 mb-4">
              ✨ AI Paper Summary
            </h3>

            <div className="text-gray-300 leading-8 whitespace-pre-wrap">
              {aiSummary}
            </div>
          </div>
        )}

        {/* =====================================
            RESEARCH GAP RESULT
        ===================================== */}

        {researchGaps && (
          <div className="mt-8 bg-slate-900 border border-purple-500/30 rounded-xl p-6">
            <h3 className="text-xl font-bold text-purple-300 mb-4">
              🔍 Research Gap Analysis
            </h3>

            <div className="text-gray-300 leading-8 whitespace-pre-wrap">
              {researchGaps}
            </div>
          </div>
        )}

        {/* =====================================
            KEYWORD RESULTS
        ===================================== */}

        {keywords.length > 0 && (
          <div className="mt-8 bg-slate-900 border border-emerald-500/30 rounded-xl p-6">

            <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
              <h3 className="text-xl font-bold text-emerald-300">
                🏷️ Extracted Research Keywords
              </h3>

              <button
                onClick={handleCopyKeywords}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2 rounded-lg transition"
              >
                📋 Copy Keywords
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              {keywords.map((keyword, index) => (
                <span
                  key={`${keyword}-${index}`}
                  className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-2 rounded-full text-sm font-medium"
                >
                  {keyword}
                </span>
              ))}
            </div>

            {copyMessage && (
              <p className="text-emerald-400 text-sm mt-5">
                ✓ {copyMessage}
              </p>
            )}
          </div>
        )}

        {/* =====================================
            METHODOLOGY RESULTS
        ===================================== */}

        {methodology && (
          <div className="mt-8 bg-slate-900 border border-orange-500/30 rounded-xl p-6 md:p-8">

            <h3 className="text-2xl font-bold text-orange-300 mb-6">
              🔬 AI Research Methodology Analysis
            </h3>

            <div className="mb-8">
              <h4 className="text-lg font-semibold text-orange-300 mb-3">
                1. Research Methodology
              </h4>

              <p className="text-gray-300 leading-8 whitespace-pre-wrap">
                {methodology.research_methodology}
              </p>
            </div>

            <div className="mb-8">
              <h4 className="text-lg font-semibold text-orange-300 mb-3">
                2. Algorithms and Models
              </h4>

              {renderTags(
                methodology.algorithms_and_models,
                "cyan"
              )}
            </div>

            <div className="mb-8">
              <h4 className="text-lg font-semibold text-orange-300 mb-3">
                3. Frameworks and Tools
              </h4>

              {renderTags(
                methodology.frameworks_and_tools,
                "emerald"
              )}
            </div>

            <div className="mb-8">
              <h4 className="text-lg font-semibold text-orange-300 mb-3">
                4. Training and Testing Approach
              </h4>

              <p className="text-gray-300 leading-8 whitespace-pre-wrap">
                {methodology.training_and_testing_approach}
              </p>
            </div>

            <div className="mb-8">
              <h4 className="text-lg font-semibold text-orange-300 mb-3">
                5. Evaluation Metrics
              </h4>

              {renderTags(
                methodology.evaluation_metrics,
                "purple"
              )}
            </div>

            <div>
              <h4 className="text-lg font-semibold text-orange-300 mb-3">
                6. Methodology Explanation
              </h4>

              <p className="text-gray-300 leading-8 whitespace-pre-wrap">
                {methodology.methodology_explanation}
              </p>
            </div>

          </div>
        )}

        {/* =====================================
            CONTRIBUTION ANALYSIS RESULTS
        ===================================== */}

        {contributions && (
          <div className="mt-8 bg-slate-900 border border-pink-500/30 rounded-xl p-6 space-y-5">

            <h3 className="text-xl font-bold text-pink-300">
              🎯 Research Contribution Analysis
            </h3>

            <div>
              <h4 className="font-semibold text-pink-200 mb-2">
                Primary Contribution
              </h4>

              <p className="text-gray-300 whitespace-pre-wrap">
                {contributions.primary_contribution}
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-pink-200 mb-2">
                Technical Contributions
              </h4>

              {renderTags(
                contributions.technical_contributions,
                "purple"
              )}
            </div>

            <div>
              <h4 className="font-semibold text-pink-200 mb-2">
                Practical Contributions
              </h4>

              {renderTags(
                contributions.practical_contributions,
                "cyan"
              )}
            </div>

            <div>
              <h4 className="font-semibold text-pink-200 mb-2">
                Novelty Claims
              </h4>

              {renderTags(
                contributions.novelty_claims,
                "emerald"
              )}
            </div>

            <div>
              <h4 className="font-semibold text-pink-200 mb-2">
                Evidence & Caveats
              </h4>

              <p className="text-gray-300 whitespace-pre-wrap">
                {contributions.evidence_and_caveats}
              </p>
            </div>

          </div>
        )}

        {/* =====================================
            FUTURE SCOPE RESULTS
        ===================================== */}

        {futureScope && (
          <div className="mt-8 bg-slate-900 border border-indigo-500/30 rounded-xl p-6 space-y-5">

            <h3 className="text-xl font-bold text-indigo-300">
              🚀 Future Scope & Research Directions
            </h3>

            <div>
              <h4 className="font-semibold text-indigo-200 mb-2">
                Future Work Stated by Authors
              </h4>

              {renderTags(
                futureScope.author_stated_future_work,
                "cyan"
              )}
            </div>

            <div>
              <h4 className="font-semibold text-indigo-200 mb-2">
                Suggested Research Directions
              </h4>

              {renderTags(
                futureScope.suggested_research_directions,
                "emerald"
              )}
            </div>

            <div>
              <h4 className="font-semibold text-indigo-200 mb-2">
                Possible Extensions
              </h4>

              {renderTags(
                futureScope.possible_extensions,
                "purple"
              )}
            </div>

            <div>
              <h4 className="font-semibold text-indigo-200 mb-2">
                Feasibility Notes
              </h4>

              <p className="text-gray-300 whitespace-pre-wrap">
                {futureScope.feasibility_notes}
              </p>
            </div>

          </div>
        )}

        {/* =====================================
            DATASET AND MODEL RESULTS
        ===================================== */}

        {datasetModels && (
          <div className="mt-8 bg-slate-900 border border-teal-500/30 rounded-xl p-6 space-y-5">

            <h3 className="text-xl font-bold text-teal-300">
              🧪 Dataset & Model Extraction
            </h3>

            {/* DATASETS */}

            <div>
              <h4 className="font-semibold text-teal-200 mb-3">
                Datasets
              </h4>

              {datasetModels.datasets?.length > 0 ? (
                <div className="grid gap-3">

                  {datasetModels.datasets.map((item, index) => (
                    <div
                      key={index}
                      className="bg-slate-800 rounded-lg p-4"
                    >
                      <p className="font-semibold text-white">
                        {item.name || "Unnamed dataset"}
                      </p>

                      {item.purpose && (
                        <p className="text-gray-300 mt-1">
                          Purpose: {item.purpose}
                        </p>
                      )}

                      {item.details && (
                        <p className="text-gray-400 mt-1">
                          {item.details}
                        </p>
                      )}
                    </div>
                  ))}

                </div>
              ) : (
                <p className="text-gray-400">
                  No datasets identified in the available text.
                </p>
              )}
            </div>

            {/* ALGORITHMS AND MODELS */}

            <div>
              <h4 className="font-semibold text-teal-200 mb-3">
                Algorithms & Models
              </h4>

              {datasetModels.algorithms_and_models?.length > 0 ? (
                <div className="grid gap-3">

                  {datasetModels.algorithms_and_models.map((item, index) => (
                    <div
                      key={index}
                      className="bg-slate-800 rounded-lg p-4"
                    >
                      <p className="font-semibold text-white">
                        {item.name || "Unnamed model"}
                      </p>

                      {item.role && (
                        <p className="text-gray-300 mt-1">
                          Role: {item.role}
                        </p>
                      )}

                      {item.details && (
                        <p className="text-gray-400 mt-1">
                          {item.details}
                        </p>
                      )}
                    </div>
                  ))}

                </div>
              ) : (
                <p className="text-gray-400">
                  No models identified in the available text.
                </p>
              )}
            </div>

            {/* TOOLS */}

            <div>
              <h4 className="font-semibold text-teal-200 mb-2">
                Tools & Frameworks
              </h4>

              {renderTags(
                datasetModels.tools_and_frameworks,
                "emerald"
              )}
            </div>

            {/* EXPERIMENTAL SETUP */}

            <div>
              <h4 className="font-semibold text-teal-200 mb-2">
                Experimental Setup
              </h4>

              <p className="text-gray-300 whitespace-pre-wrap">
                {datasetModels.experimental_setup}
              </p>
            </div>

            {/* EVALUATION METRICS */}

            <div>
              <h4 className="font-semibold text-teal-200 mb-2">
                Evaluation Metrics
              </h4>

              {renderTags(
                datasetModels.evaluation_metrics,
                "purple"
              )}
            </div>

            {/* REPORTED RESULTS */}

            <div>
              <h4 className="font-semibold text-teal-200 mb-2">
                Reported Results
              </h4>

              <p className="text-gray-300 whitespace-pre-wrap">
                {datasetModels.reported_results}
              </p>
            </div>

            {/* MISSING INFORMATION */}

            <div>
              <h4 className="font-semibold text-teal-200 mb-2">
                Information Not Available
              </h4>

              {renderTags(
                datasetModels.missing_information,
                "cyan"
              )}
            </div>

          </div>
        )}

      </section>

      {/* ORIGINAL RESEARCH PAPER / PDF */}

      {paper.pdf_url && (
        <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6">

          <h2 className="text-xl font-bold text-cyan-300 mb-4">
            📄 Original Research Paper
          </h2>

          <p className="text-gray-400 mb-5">
            Access the original research paper using the link below.
          </p>

          <a
            href={paper.pdf_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-6 py-3 rounded-lg transition"
          >
            Open Research PDF ↗
          </a>

        </section>
      )}

    </div>
  );
}

export default PaperDetails;