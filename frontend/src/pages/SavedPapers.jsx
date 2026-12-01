import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getAuthToken, API_BASE_URL } from "../services/api";
import "./SavedPapers.css";

function SavedPapers({ savedPapers = [], removePaper }) {
  // =========================================
  // STATES
  // =========================================

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedAuthor, setSelectedAuthor] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState("all");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [newCollectionDescription, setNewCollectionDescription] =
    useState("");

  const [collectionsLoading, setCollectionsLoading] = useState(true);
  const [collectionError, setCollectionError] = useState("");

  const [paperAssignments, setPaperAssignments] = useState({});

  const [selectedPaperIds, setSelectedPaperIds] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [literatureReview, setLiteratureReview] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  // =========================================
  // API HELPER
  // =========================================

  const collectionRequest = async (endpoint, options = {}) => {
    const token = getAuthToken();

    if (!token) {
      throw new Error("Please log in again to access your library.");
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.detail || "Something went wrong. Please try again."
      );
    }

    return data;
  };

  // =========================================
  // LOAD COLLECTIONS
  // =========================================

  const loadCollections = async () => {
    try {
      setCollectionsLoading(true);
      setCollectionError("");

      const data = await collectionRequest("/library/collections");

      setCollections(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Collection loading error:", error);
      setCollectionError(error.message);
    } finally {
      setCollectionsLoading(false);
    }
  };

  useEffect(() => {
    loadCollections();
  }, []);

  // =========================================
  // PAPER HELPERS
  // =========================================

  const getAuthors = (authors) => {
    if (Array.isArray(authors)) return authors.join(", ");

    if (typeof authors === "string") return authors;

    return "Unknown authors";
  };

  const getAuthorArray = (authors) => {
    if (Array.isArray(authors)) return authors;

    if (typeof authors === "string") {
      return authors.split(",").map((author) => author.trim());
    }

    return [];
  };

  const getYear = (published) => {
    if (!published) return "";

    const match = String(published).match(/\d{4}/);

    return match ? match[0] : "";
  };

  const getPaperCollectionId = (paper) => {
    if (
      Object.prototype.hasOwnProperty.call(
        paperAssignments,
        paper.id
      )
    ) {
      return paperAssignments[paper.id];
    }

    return paper.collection_id ?? null;
  };

  // =========================================
  // STATISTICS
  // =========================================

  const years = useMemo(() => {
    return [
      ...new Set(
        savedPapers
          .map((paper) => getYear(paper.published))
          .filter(Boolean)
      ),
    ].sort((a, b) => Number(b) - Number(a));
  }, [savedPapers]);

  const authors = useMemo(() => {
    const authorList = savedPapers.flatMap((paper) =>
      getAuthorArray(paper.authors)
    );

    return [...new Set(authorList.filter(Boolean))].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [savedPapers]);

  const getCollectionCount = (collectionId) => {
    return savedPapers.filter(
      (paper) =>
        String(getPaperCollectionId(paper)) === String(collectionId)
    ).length;
  };

  const unorganizedCount = savedPapers.filter(
    (paper) => getPaperCollectionId(paper) === null
  ).length;

  // =========================================
  // CREATE COLLECTION
  // =========================================

  const handleCreateCollection = async (e) => {
    e.preventDefault();

    if (!newCollectionName.trim()) {
      alert("Please enter a collection name.");
      return;
    }

    try {
      const created = await collectionRequest(
        "/library/collections",
        {
          method: "POST",
          body: JSON.stringify({
            name: newCollectionName.trim(),
            description: newCollectionDescription.trim() || null,
          }),
        }
      );

      setCollections((previous) => [created, ...previous]);

      setNewCollectionName("");
      setNewCollectionDescription("");
      setShowCreateForm(false);

      setSelectedCollection(String(created.id));
    } catch (error) {
      alert(error.message);
    }
  };

  // =========================================
  // RENAME COLLECTION
  // =========================================

  const handleRenameCollection = async (collection) => {
    const newName = window.prompt(
      "Enter the new collection name:",
      collection.name
    );

    if (newName === null) return;

    if (!newName.trim()) {
      alert("Collection name cannot be empty.");
      return;
    }

    try {
      const updated = await collectionRequest(
        `/library/collections/${collection.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            name: newName.trim(),
          }),
        }
      );

      setCollections((previous) =>
        previous.map((item) =>
          item.id === collection.id ? updated : item
        )
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // =========================================
  // DELETE COLLECTION
  // =========================================

  const handleDeleteCollection = async (collection) => {
    const confirmed = window.confirm(
      `Delete "${collection.name}"?\n\nThe papers inside will remain saved, but they will become unorganized.`
    );

    if (!confirmed) return;

    try {
      await collectionRequest(
        `/library/collections/${collection.id}`,
        {
          method: "DELETE",
        }
      );

      setCollections((previous) =>
        previous.filter((item) => item.id !== collection.id)
      );

      setPaperAssignments((previous) => {
        const updated = { ...previous };

        savedPapers.forEach((paper) => {
          if (
            String(getPaperCollectionId(paper)) ===
            String(collection.id)
          ) {
            updated[paper.id] = null;
          }
        });

        return updated;
      });

      if (selectedCollection === String(collection.id)) {
        setSelectedCollection("all");
      }
    } catch (error) {
      alert(error.message);
    }
  };

  // =========================================
  // MOVE PAPER TO COLLECTION
  // =========================================

  const handleMovePaper = async (paper, value) => {
    const collectionId =
      value === "unorganized" ? null : Number(value);

    try {
      await collectionRequest(
        `/library/papers/${paper.id}/collection`,
        {
          method: "PATCH",
          body: JSON.stringify({
            collection_id: collectionId,
          }),
        }
      );

      setPaperAssignments((previous) => ({
        ...previous,
        [paper.id]: collectionId,
      }));
    } catch (error) {
      alert(error.message);
    }
  };

  // =========================================
  // SEARCH, FILTER AND SORT
  // =========================================

  const filteredPapers = useMemo(() => {
    let result = [...savedPapers];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();

      result = result.filter((paper) => {
        const title = paper.title || "";
        const authorNames = getAuthors(paper.authors);
        const summary = paper.summary || "";

        return (
          title.toLowerCase().includes(search) ||
          authorNames.toLowerCase().includes(search) ||
          summary.toLowerCase().includes(search)
        );
      });
    }

    if (selectedYear !== "all") {
      result = result.filter(
        (paper) => getYear(paper.published) === selectedYear
      );
    }

    if (selectedAuthor !== "all") {
      result = result.filter((paper) =>
        getAuthorArray(paper.authors).includes(selectedAuthor)
      );
    }

    if (selectedCollection === "unorganized") {
      result = result.filter(
        (paper) => getPaperCollectionId(paper) === null
      );
    } else if (selectedCollection !== "all") {
      result = result.filter(
        (paper) =>
          String(getPaperCollectionId(paper)) === selectedCollection
      );
    }

    if (sortBy === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.published || 0) -
          new Date(a.published || 0)
      );
    } else if (sortBy === "oldest") {
      result.sort(
        (a, b) =>
          new Date(a.published || 0) -
          new Date(b.published || 0)
      );
    } else if (sortBy === "title") {
      result.sort((a, b) =>
        (a.title || "").localeCompare(b.title || "")
      );
    }

    return result;
  }, [
    savedPapers,
    searchTerm,
    selectedYear,
    selectedAuthor,
    selectedCollection,
    sortBy,
    paperAssignments,
  ]);

  // =========================================
  // LITERATURE REVIEW SELECTION
  // =========================================

  const togglePaperSelection = (paperId) => {
    setSelectedPaperIds((previous) =>
      previous.includes(paperId)
        ? previous.filter((id) => id !== paperId)
        : [...previous, paperId]
    );

    setReviewError("");
  };

  const selectAllVisiblePapers = () => {
    const visibleIds = filteredPapers.map((paper) => paper.id);

    setSelectedPaperIds((previous) => [
      ...new Set([...previous, ...visibleIds]),
    ]);

    setReviewError("");
  };

  const clearSelection = () => {
    setSelectedPaperIds([]);
    setReviewError("");
  };

  const allVisibleSelected =
    filteredPapers.length > 0 &&
    filteredPapers.every((paper) =>
      selectedPaperIds.includes(paper.id)
    );

  // =========================================
  // GENERATE LITERATURE REVIEW
  // =========================================

  const handleGenerateLiteratureReview = async () => {
    if (selectedPaperIds.length < 2) {
      setReviewError(
        "Please select at least two research papers."
      );
      return;
    }

    if (selectedPaperIds.length > 20) {
      setReviewError(
        "Please select no more than 20 papers at a time."
      );
      return;
    }

    try {
      setReviewLoading(true);
      setReviewError("");
      setLiteratureReview("");
      setCopyMessage("");

      const data = await collectionRequest(
        "/library/literature-review",
        {
          method: "POST",
          body: JSON.stringify({
            paper_ids: selectedPaperIds,
          }),
        }
      );

      const reviewText =
        data.literature_review ||
        data.review ||
        data.result ||
        data.content ||
        "";

      if (typeof reviewText === "string" && reviewText.trim()) {
        setLiteratureReview(reviewText);
      } else {
        setLiteratureReview(JSON.stringify(data, null, 2));
      }
    } catch (error) {
      console.error("Literature review error:", error);
      setReviewError(error.message);
    } finally {
      setReviewLoading(false);
    }
  };

  // =========================================
  // COPY REVIEW
  // =========================================

  const handleCopyReview = async () => {
    if (!literatureReview) return;

    try {
      await navigator.clipboard.writeText(literatureReview);
      setCopyMessage("Literature review copied!");
    } catch (error) {
      console.error("Copy failed:", error);

      setCopyMessage(
        "Unable to copy automatically. Please select and copy the text."
      );
    }

    setTimeout(() => setCopyMessage(""), 3000);
  };

  // =========================================
  // CLEAR FILTERS
  // =========================================

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedYear("all");
    setSelectedAuthor("all");
    setSortBy("newest");
    setSelectedCollection("all");
  };

  // =========================================
  // REMOVE PAPER
  // =========================================

  const handleRemove = async (paper) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${paper.title}" from your library?`
    );

    if (!confirmed) return;

    try {
      await removePaper(paper.id);

      setSelectedPaperIds((previous) =>
        previous.filter((id) => id !== paper.id)
      );
    } catch (error) {
      console.error("Failed to remove paper:", error);
      alert(error.message || "Unable to remove this paper.");
    }
  };

  // =========================================
  // CURRENT COLLECTION
  // =========================================

  const currentCollection = collections.find(
    (collection) => String(collection.id) === selectedCollection
  );

  const hasActiveFilters =
    searchTerm ||
    selectedYear !== "all" ||
    selectedAuthor !== "all" ||
    selectedCollection !== "all" ||
    sortBy !== "newest";

  // =========================================
  // REUSABLE INPUT STYLES
  // =========================================

  const inputClass =
    "w-full bg-[#080F20] border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20 transition";

  const sectionClass =
    "bg-[#101B30] border border-slate-800 rounded-2xl";

  // =========================================
  // UI
  // =========================================

  return (
    <main className="min-h-screen bg-[#080D1B] text-white">

      <div className="max-w-[1450px] mx-auto px-5 md:px-8 py-10">

        {/* ================================= */}
        {/* 01. PAGE HEADER */}
        {/* ================================= */}

        <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-9">

          <div>

            <div className="flex items-center gap-3 mb-3">

              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-2xl">
                ★
              </div>

              <div>
                <span className="text-cyan-400 text-xs font-bold tracking-[3px]">
                  RESEARCH LIBRARY
                </span>

                <h1 className="text-3xl md:text-4xl font-extrabold mt-1">
                  Saved Papers
                </h1>
              </div>

            </div>

            <p className="text-slate-400 text-sm md:text-base">
              Manage, organize and analyze your academic research collection.
            </p>

          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 bg-[#14243C] hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400 px-5 py-3 rounded-xl font-semibold transition"
          >
            ← Back to Dashboard
          </Link>

        </section>


        {/* ================================= */}
        {/* 02. STATISTICS */}
        {/* ================================= */}

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

          <div className={`${sectionClass} p-5`}>

            <div className="flex justify-between items-center">

              <div>
                <p className="text-slate-400 text-sm">
                  Total Saved Papers
                </p>

                <h2 className="text-3xl font-bold text-cyan-400 mt-2">
                  {savedPapers.length}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-2xl">
                📚
              </div>

            </div>

          </div>

          <div className={`${sectionClass} p-5`}>

            <div className="flex justify-between items-center">

              <div>
                <p className="text-slate-400 text-sm">
                  Research Collections
                </p>

                <h2 className="text-3xl font-bold text-purple-400 mt-2">
                  {collections.length}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-2xl">
                📁
              </div>

            </div>

          </div>

          <div className={`${sectionClass} p-5`}>

            <div className="flex justify-between items-center">

              <div>
                <p className="text-slate-400 text-sm">
                  Selected for Review
                </p>

                <h2 className="text-3xl font-bold text-green-400 mt-2">
                  {selectedPaperIds.length}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center text-2xl">
                ✨
              </div>

            </div>

          </div>

        </section>


        {/* ================================= */}
        {/* 03. AI LITERATURE REVIEW */}
        {/* ================================= */}

        <section className={`${sectionClass} p-6 md:p-7 mb-8`}>

          <div className="flex flex-col lg:flex-row justify-between gap-6">

            <div className="max-w-2xl">

              <span className="text-cyan-400 text-xs font-bold tracking-[2px]">
                AI RESEARCH INTELLIGENCE
              </span>

              <h2 className="text-2xl font-bold mt-3">
                Literature Review Workspace
              </h2>

              <p className="text-slate-400 mt-2 leading-7">
                Generate an integrated literature review using multiple
                research papers from your saved library.
              </p>

              <p className="text-slate-500 text-sm mt-3">
                Select between 2 and 20 papers to begin your analysis.
              </p>

            </div>

            <div className="flex flex-wrap items-start gap-3">

              <div className="bg-[#080F20] border border-cyan-500/30 rounded-xl px-5 py-3">

                <p className="text-xs text-slate-400">
                  PAPERS SELECTED
                </p>

                <p className="text-2xl font-bold text-cyan-400 mt-1">
                  {selectedPaperIds.length}
                  <span className="text-sm text-slate-500 font-normal">
                    /20
                  </span>
                </p>

              </div>

              <button
                onClick={selectAllVisiblePapers}
                disabled={
                  filteredPapers.length === 0 ||
                  allVisibleSelected
                }
                className="bg-[#1C2C46] hover:bg-[#263D5C] disabled:opacity-40 px-4 py-3 rounded-xl text-sm font-semibold transition"
              >
                Select All
              </button>

              <button
                onClick={clearSelection}
                disabled={selectedPaperIds.length === 0}
                className="bg-[#1C2C46] hover:bg-red-500/20 disabled:opacity-40 px-4 py-3 rounded-xl text-sm font-semibold transition"
              >
                Clear
              </button>

            </div>

          </div>

          <div className="border-t border-slate-800 mt-6 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

            <p className="text-slate-500 text-sm">
              AI-powered synthesis of your selected research papers.
            </p>

            <button
              onClick={handleGenerateLiteratureReview}
              disabled={
                reviewLoading ||
                selectedPaperIds.length < 2 ||
                selectedPaperIds.length > 20
              }
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 px-7 py-3 rounded-xl font-bold transition"
            >
              {reviewLoading
                ? "Generating Review..."
                : "✦ Generate Literature Review →"}
            </button>

          </div>

          {reviewError && (

            <div className="mt-5 bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl">
              {reviewError}
            </div>

          )}

          {reviewLoading && (

            <div className="mt-5 bg-[#080F20] rounded-xl p-5 border border-cyan-500/20">

              <p className="text-cyan-300 animate-pulse">
                AI is analyzing your selected research papers. Please wait...
              </p>

            </div>

          )}

          {literatureReview && (

            <div className="mt-7 bg-[#080F20] border border-slate-700 rounded-xl p-6">

              <div className="flex flex-col sm:flex-row justify-between gap-4 mb-5">

                <div>
                  <span className="text-green-400 text-xs font-bold tracking-widest">
                    AI GENERATED OUTPUT
                  </span>

                  <h3 className="text-xl font-bold mt-2">
                    Generated Literature Review
                  </h3>
                </div>

                <button
                  onClick={handleCopyReview}
                  className="bg-green-500 hover:bg-green-600 text-slate-950 px-5 py-2 rounded-xl font-semibold h-fit"
                >
                  📋 Copy Review
                </button>

              </div>

              {copyMessage && (
                <p className="text-green-400 text-sm mb-4">
                  {copyMessage}
                </p>
              )}

              <div className="whitespace-pre-wrap break-words text-slate-300 leading-8">
                {literatureReview}
              </div>

            </div>

          )}

        </section>


        {/* ================================= */}
        {/* 04. RESEARCH COLLECTIONS */}
        {/* ================================= */}

        <section className={`${sectionClass} p-6 md:p-7 mb-8`}>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">

            <div>

              <span className="text-cyan-400 text-xs font-bold tracking-[2px]">
                ORGANIZE YOUR RESEARCH
              </span>

              <h2 className="text-2xl font-bold mt-2">
                Research Collections
              </h2>

              <p className="text-slate-400 text-sm mt-2">
                Organize papers into dedicated research folders.
              </p>

            </div>

            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-5 py-3 rounded-xl font-bold transition"
            >
              + Create Collection
            </button>

          </div>


          {/* CREATE COLLECTION FORM */}

          {showCreateForm && (

            <form
              onSubmit={handleCreateCollection}
              className="bg-[#080F20] border border-cyan-500/30 rounded-xl p-5 mb-6"
            >

              <h3 className="font-bold text-cyan-300 mb-4">
                Create New Collection
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <input
                  type="text"
                  placeholder="Collection name"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  maxLength={150}
                  required
                  className={inputClass}
                />

                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={newCollectionDescription}
                  onChange={(e) =>
                    setNewCollectionDescription(e.target.value)
                  }
                  className={inputClass}
                />

              </div>

              <div className="flex gap-3 mt-5">

                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-6 py-2 rounded-lg font-bold"
                >
                  Create
                </button>

                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="bg-slate-700 hover:bg-slate-600 px-6 py-2 rounded-lg"
                >
                  Cancel
                </button>

              </div>

            </form>

          )}


          {collectionsLoading && (

            <p className="text-slate-400 py-5">
              Loading collections...
            </p>

          )}

          {!collectionsLoading && collectionError && (

            <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl mb-5">

              {collectionError}

              <button
                onClick={loadCollections}
                className="underline ml-3"
              >
                Retry
              </button>

            </div>

          )}


          {/* COLLECTION CARDS */}

          {!collectionsLoading && (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

              {/* ALL PAPERS */}

              <button
                onClick={() => setSelectedCollection("all")}
                className={`text-left p-5 rounded-xl border transition ${
                  selectedCollection === "all"
                    ? "bg-cyan-500/10 border-cyan-400"
                    : "bg-[#080F20] border-slate-700 hover:border-cyan-400/50"
                }`}
              >

                <div className="flex justify-between items-center">

                  <span className="text-2xl">📚</span>

                  <span className="text-xs text-slate-500">
                    LIBRARY
                  </span>

                </div>

                <h3 className="font-bold mt-4">
                  All Papers
                </h3>

                <p className="text-slate-400 text-sm mt-1">
                  {savedPapers.length} papers
                </p>

              </button>


              {/* UNORGANIZED */}

              <button
                onClick={() => setSelectedCollection("unorganized")}
                className={`text-left p-5 rounded-xl border transition ${
                  selectedCollection === "unorganized"
                    ? "bg-cyan-500/10 border-cyan-400"
                    : "bg-[#080F20] border-slate-700 hover:border-cyan-400/50"
                }`}
              >

                <div className="flex justify-between items-center">

                  <span className="text-2xl">📂</span>

                  <span className="text-xs text-slate-500">
                    GENERAL
                  </span>

                </div>

                <h3 className="font-bold mt-4">
                  Unorganized
                </h3>

                <p className="text-slate-400 text-sm mt-1">
                  {unorganizedCount} papers
                </p>

              </button>


              {/* USER COLLECTIONS */}

              {collections.map((collection) => (

                <div
                  key={collection.id}
                  className={`p-5 rounded-xl border transition ${
                    selectedCollection === String(collection.id)
                      ? "bg-cyan-500/10 border-cyan-400"
                      : "bg-[#080F20] border-slate-700 hover:border-cyan-400/50"
                  }`}
                >

                  <button
                    onClick={() =>
                      setSelectedCollection(String(collection.id))
                    }
                    className="w-full text-left"
                  >

                    <div className="flex justify-between items-center">

                      <span className="text-2xl">📁</span>

                      <span className="text-xs text-slate-500">
                        COLLECTION
                      </span>

                    </div>

                    <h3 className="font-bold mt-4 break-words">
                      {collection.name}
                    </h3>

                    <p className="text-slate-400 text-sm mt-1">
                      {getCollectionCount(collection.id)} papers
                    </p>

                    {collection.description && (

                      <p className="text-slate-500 text-xs mt-2 line-clamp-2">
                        {collection.description}
                      </p>

                    )}

                  </button>

                  <div className="flex gap-2 mt-4 pt-3 border-t border-slate-800">

                    <button
                      onClick={() => handleRenameCollection(collection)}
                      className="text-xs text-slate-400 hover:text-cyan-400 transition"
                    >
                      ✏ Rename
                    </button>

                    <button
                      onClick={() => handleDeleteCollection(collection)}
                      className="text-xs text-slate-400 hover:text-red-400 transition"
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>


        {/* ================================= */}
        {/* 05. SEARCH AND FILTERS */}
        {/* ================================= */}

        <section className={`${sectionClass} p-6 md:p-7 mb-8`}>

          <div className="mb-5">

            <span className="text-cyan-400 text-xs font-bold tracking-[2px]">
              FIND YOUR RESEARCH
            </span>

            <h2 className="text-xl font-bold mt-2">
              Search & Filter
            </h2>

          </div>


          {/* SEARCH */}

          <div className="relative mb-5">

            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
              ⌕
            </span>

            <input
              type="text"
              placeholder="Search by paper title, author or abstract..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`${inputClass} pl-12`}
            />

          </div>


          {/* FILTERS */}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

            <div>

              <label className="block text-slate-400 text-xs font-semibold mb-2">
                PUBLICATION YEAR
              </label>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className={inputClass}
              >

                <option value="all">All Years</option>

                {years.map((year) => (

                  <option key={year} value={year}>
                    {year}
                  </option>

                ))}

              </select>

            </div>


            <div>

              <label className="block text-slate-400 text-xs font-semibold mb-2">
                AUTHOR
              </label>

              <select
                value={selectedAuthor}
                onChange={(e) => setSelectedAuthor(e.target.value)}
                className={inputClass}
              >

                <option value="all">All Authors</option>

                {authors.map((author) => (

                  <option key={author} value={author}>
                    {author}
                  </option>

                ))}

              </select>

            </div>


            <div>

              <label className="block text-slate-400 text-xs font-semibold mb-2">
                SORT PAPERS
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={inputClass}
              >

                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title">Title (A–Z)</option>

              </select>

            </div>

          </div>


          <div className="flex justify-between items-center mt-5">

            <p className="text-slate-500 text-sm">
              {filteredPapers.length} matching papers
            </p>

            <button
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              className="text-red-400 hover:text-red-300 disabled:opacity-30 text-sm font-semibold transition"
            >
              ✕ Clear Filters
            </button>

          </div>

        </section>


        {/* ================================= */}
        {/* 06. SAVED RESEARCH LIBRARY */}
        {/* ================================= */}

        <section>

          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">

            <div>

              <span className="text-cyan-400 text-xs font-bold tracking-[2px]">
                YOUR PERSONAL LIBRARY
              </span>

              <h2 className="text-2xl font-bold mt-2">

                {selectedCollection === "all"
                  ? "All Research Papers"
                  : selectedCollection === "unorganized"
                    ? "Unorganized Papers"
                    : currentCollection?.name || "Collection Papers"}

              </h2>

            </div>

            <div className="bg-[#101B30] border border-slate-800 rounded-lg px-4 py-2">

              <span className="text-slate-400 text-sm">
                Showing{" "}
              </span>

              <span className="text-cyan-400 font-bold">
                {filteredPapers.length}
              </span>

              <span className="text-slate-400 text-sm">
                {" "}of {savedPapers.length}
              </span>

            </div>

          </div>


          {/* EMPTY LIBRARY */}

          {savedPapers.length === 0 && (

            <div className={`${sectionClass} p-12 text-center`}>

              <div className="text-5xl mb-5">
                📚
              </div>

              <h3 className="text-2xl font-bold">
                Your Library is Empty
              </h3>

              <p className="text-slate-400 mt-3">
                Discover research papers and save them to build your collection.
              </p>

              <Link
                to="/discover"
                className="inline-block mt-6 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-6 py-3 rounded-xl font-bold"
              >
                Discover Research
              </Link>

            </div>

          )}


          {/* NO MATCHES */}

          {savedPapers.length > 0 && filteredPapers.length === 0 && (

            <div className={`${sectionClass} p-12 text-center`}>

              <div className="text-4xl mb-4">
                🔎
              </div>

              <h3 className="text-xl font-bold">
                No Matching Papers
              </h3>

              <p className="text-slate-400 mt-2">
                Try adjusting your search or filters.
              </p>

              <button
                onClick={clearFilters}
                className="mt-5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-5 py-2 rounded-lg font-semibold"
              >
                Clear Filters
              </button>

            </div>

          )}


          {/* PAPER CARDS */}

          <div className="space-y-4">

            {filteredPapers.map((paper, index) => (

              <article
                key={paper.id || index}
                className={`${sectionClass} p-5 md:p-6 hover:border-cyan-500/40 transition duration-200`}
              >

                {/* TOP ROW */}

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">

                  <label className="flex items-center gap-3 cursor-pointer">

                    <input
                      type="checkbox"
                      checked={selectedPaperIds.includes(paper.id)}
                      onChange={() => togglePaperSelection(paper.id)}
                      className="w-5 h-5 accent-cyan-400"
                    />

                    <span className="text-xs font-semibold text-cyan-400 tracking-wide">
                      INCLUDE IN LITERATURE REVIEW
                    </span>

                  </label>

                  <span className="text-xs text-slate-500 bg-[#080F20] px-3 py-2 rounded-lg border border-slate-800 w-fit">
                    {getYear(paper.published) || "YEAR UNAVAILABLE"}
                  </span>

                </div>


                {/* TITLE */}

                <h3 className="text-lg md:text-xl font-bold text-cyan-300 mt-5 leading-relaxed">
                  {paper.title || "Untitled Research Paper"}
                </h3>


                {/* AUTHORS AND DATE */}

                <div className="flex flex-col md:flex-row gap-3 md:gap-8 mt-4 text-sm">

                  <p className="text-slate-400">
                    <span className="text-slate-200 font-semibold">
                      Authors:
                    </span>{" "}
                    {getAuthors(paper.authors)}
                  </p>

                  <p className="text-slate-400">
                    <span className="text-slate-200 font-semibold">
                      Published:
                    </span>{" "}
                    {paper.published || "Date unavailable"}
                  </p>

                </div>


                {/* ABSTRACT */}

                {paper.summary && (

                  <p className="text-slate-400 text-sm leading-7 mt-4">
                    {paper.summary.length > 350
                      ? `${paper.summary.slice(0, 350)}...`
                      : paper.summary}
                  </p>

                )}


                {/* BOTTOM ACTION AREA */}

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mt-6 pt-5 border-t border-slate-800">


                  {/* COLLECTION SELECTOR */}

                  <div className="w-full lg:w-auto">

                    <label className="block text-xs text-slate-500 font-semibold mb-2">
                      📁 RESEARCH COLLECTION
                    </label>

                    <select
                      value={
                        getPaperCollectionId(paper) === null
                          ? "unorganized"
                          : String(getPaperCollectionId(paper))
                      }
                      onChange={(e) =>
                        handleMovePaper(paper, e.target.value)
                      }
                      className={`${inputClass} lg:w-72`}
                    >

                      <option value="unorganized">
                        Unorganized
                      </option>

                      {collections.map((collection) => (

                        <option
                          key={collection.id}
                          value={collection.id}
                        >
                          {collection.name}
                        </option>

                      ))}

                    </select>

                  </div>


                  {/* ACTION BUTTONS */}

                  <div className="flex flex-wrap gap-2">

                    <Link
                      to={`/saved/${paper.id}`}
                      className="bg-purple-500/15 hover:bg-purple-500 text-purple-300 hover:text-white border border-purple-500/30 px-4 py-2.5 rounded-lg text-sm font-semibold transition"
                    >
                      View Details
                    </Link>

                    {(paper.pdf_url || paper.pdf) && (

                      <a
                        href={paper.pdf_url || paper.pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/30 px-4 py-2.5 rounded-lg text-sm font-semibold transition"
                      >
                        Open PDF ↗
                      </a>

                    )}

                    <button
                      onClick={() => handleRemove(paper)}
                      className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-4 py-2.5 rounded-lg text-sm font-semibold transition"
                    >
                      Remove
                    </button>

                  </div>

                </div>

              </article>

            ))}

          </div>

        </section>


        {/* ================================= */}
        {/* FOOTER */}
        {/* ================================= */}

        <footer className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between gap-3 text-xs text-slate-500">

          <p>
            AI RESEARCH NAVIGATOR
          </p>

          <p>
            Organize research. Discover insights. Advance knowledge.
          </p>

        </footer>

      </div>

    </main>
  );
}

export default SavedPapers;