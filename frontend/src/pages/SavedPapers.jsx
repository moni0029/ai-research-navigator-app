import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getAuthToken } from "../services/api";
import "./SavedPapers.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

function SavedPapers({ savedPapers = [], removePaper }) {
  // =========================================
  // SEARCH AND FILTER STATES
  // =========================================

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedAuthor, setSelectedAuthor] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // =========================================
  // COLLECTION STATES
  // =========================================

  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState("all");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [newCollectionDescription, setNewCollectionDescription] =
    useState("");

  const [collectionsLoading, setCollectionsLoading] = useState(true);
  const [collectionError, setCollectionError] = useState("");

  const [paperAssignments, setPaperAssignments] = useState({});

  // =========================================
  // LITERATURE REVIEW STATES
  // =========================================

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
    if (Array.isArray(authors)) {
      return authors.join(", ");
    }

    if (typeof authors === "string") {
      return authors;
    }

    return "Unknown authors";
  };

  const getAuthorArray = (authors) => {
    if (Array.isArray(authors)) {
      return authors;
    }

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
  // PUBLICATION YEARS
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

  // =========================================
  // AUTHORS
  // =========================================

  const authors = useMemo(() => {
    const authorList = savedPapers.flatMap((paper) =>
      getAuthorArray(paper.authors)
    );

    return [...new Set(authorList.filter(Boolean))].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [savedPapers]);

  // =========================================
  // COLLECTION COUNTS
  // =========================================

  const getCollectionCount = (collectionId) => {
    return savedPapers.filter(
      (paper) => getPaperCollectionId(paper) === collectionId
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
          if (getPaperCollectionId(paper) === collection.id) {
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

      await loadCollections();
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
          getPaperCollectionId(paper) === Number(selectedCollection)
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
  // LITERATURE REVIEW PAPER SELECTION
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
        setLiteratureReview(
          JSON.stringify(data, null, 2)
        );
      }
    } catch (error) {
      console.error("Literature review error:", error);
      setReviewError(error.message);
    } finally {
      setReviewLoading(false);
    }
  };

  // =========================================
  // COPY LITERATURE REVIEW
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
  // COLLECTION VIEW TITLE
  // =========================================

  const currentCollection = collections.find(
    (collection) => String(collection.id) === selectedCollection
  );

  // =========================================
  // UI
  // =========================================

  return (
    <div className="saved-library-page min-h-screen bg-slate-950 text-white p-6 md:p-10">

      {/* HEADER */}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 mb-10">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-cyan-400">
            ⭐ Saved Papers
          </h1>

          <p className="text-gray-400 mt-3">
            Manage and organize your personal research collection.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="bg-cyan-500 hover:bg-cyan-600 px-5 py-3 rounded-lg font-semibold text-slate-950 transition"
        >
          ← Back to Dashboard
        </Link>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <p className="text-gray-400">Total Saved Papers</p>

          <h2 className="text-3xl font-bold text-cyan-400 mt-2">
            {savedPapers.length}
          </h2>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <p className="text-gray-400">Matching Papers</p>

          <h2 className="text-3xl font-bold text-green-400 mt-2">
            {filteredPapers.length}
          </h2>
        </div>
      </div>

      {/* LITERATURE REVIEW PANEL */}

      <div className="bg-slate-800 border border-cyan-500/30 rounded-2xl p-6 mb-10">
        <div className="flex flex-col lg:flex-row justify-between gap-5">
          <div>
            <h2 className="text-2xl font-bold text-cyan-300">
              📚 AI Literature Review Generator
            </h2>

            <p className="text-gray-400 mt-2">
              Select multiple saved papers to generate an integrated
              literature review.
            </p>

            <p className="text-gray-500 text-sm mt-2">
              Select between 2 and 20 papers. The AI uses the saved
              paper metadata and abstracts.
            </p>
          </div>

          <div className="flex flex-wrap items-start gap-3">
            <span className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-cyan-300 font-semibold">
              {selectedPaperIds.length} selected
            </span>

            <button
              onClick={selectAllVisiblePapers}
              disabled={filteredPapers.length === 0 || allVisibleSelected}
              className="bg-slate-700 hover:bg-slate-600 disabled:opacity-40 px-4 py-3 rounded-lg font-semibold"
            >
              Select All Visible
            </button>

            <button
              onClick={clearSelection}
              disabled={selectedPaperIds.length === 0}
              className="bg-slate-700 hover:bg-slate-600 disabled:opacity-40 px-4 py-3 rounded-lg font-semibold"
            >
              Clear Selection
            </button>
          </div>
        </div>

        <div className="mt-5">
          <button
            onClick={handleGenerateLiteratureReview}
            disabled={reviewLoading || selectedPaperIds.length < 2}
            className="bg-cyan-500 hover:bg-cyan-600 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 px-6 py-3 rounded-lg font-bold transition"
          >
            {reviewLoading
              ? "Generating Literature Review..."
              : "✨ Generate Literature Review"}
          </button>
        </div>

        {reviewError && (
          <div className="mt-5 bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-lg">
            {reviewError}
          </div>
        )}

        {reviewLoading && (
          <div className="mt-5 bg-slate-900 rounded-xl p-5">
            <p className="text-cyan-300 animate-pulse">
              AI is analyzing your selected research papers. This may
              take a little time...
            </p>
          </div>
        )}

        {literatureReview && (
          <div className="mt-6 bg-slate-900 border border-slate-700 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4 mb-5">
              <h3 className="text-xl font-bold text-green-300">
                Generated Literature Review
              </h3>

              <button
                onClick={handleCopyReview}
                className="bg-green-500 hover:bg-green-600 text-slate-950 px-4 py-2 rounded-lg font-semibold"
              >
                📋 Copy Review
              </button>
            </div>

            {copyMessage && (
              <p className="text-green-300 text-sm mb-4">
                {copyMessage}
              </p>
            )}

            <div className="whitespace-pre-wrap break-words text-gray-300 leading-8">
              {literatureReview}
            </div>
          </div>
        )}
      </div>

      {/* COLLECTIONS SECTION */}

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-cyan-300">
              📁 Research Collections
            </h2>

            <p className="text-gray-400 mt-2">
              Organize your research papers into folders.
            </p>
          </div>

          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 px-5 py-3 rounded-lg font-bold transition"
          >
            + Create Collection
          </button>
        </div>

        {/* CREATE COLLECTION FORM */}

        {showCreateForm && (
          <form
            onSubmit={handleCreateCollection}
            className="bg-slate-900 border border-cyan-500/30 rounded-xl p-5 mb-6"
          >
            <h3 className="text-lg font-bold text-cyan-300 mb-4">
              Create New Collection
            </h3>

            <input
              type="text"
              placeholder="Collection name (e.g. Machine Learning)"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              maxLength={150}
              required
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 mb-4 text-white outline-none focus:border-cyan-400"
            />

            <textarea
              placeholder="Description (optional)"
              value={newCollectionDescription}
              onChange={(e) =>
                setNewCollectionDescription(e.target.value)
              }
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 mb-4 text-white outline-none focus:border-cyan-400"
              rows="2"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 px-5 py-2 rounded-lg font-bold"
              >
                Create
              </button>

              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="bg-slate-700 hover:bg-slate-600 px-5 py-2 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {collectionsLoading && (
          <p className="text-gray-400 py-5">
            Loading collections...
          </p>
        )}

        {!collectionsLoading && collectionError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-lg mb-5">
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

            <button
              onClick={() => setSelectedCollection("all")}
              className={`text-left rounded-xl p-5 border transition ${
                selectedCollection === "all"
                  ? "bg-cyan-500/20 border-cyan-400"
                  : "bg-slate-900 border-slate-700 hover:border-cyan-400"
              }`}
            >
              <div className="text-4xl mb-3">📚</div>

              <h3 className="font-bold text-white">
                All Papers
              </h3>

              <p className="text-gray-400 text-sm mt-2">
                {savedPapers.length} papers
              </p>
            </button>

            <button
              onClick={() => setSelectedCollection("unorganized")}
              className={`text-left rounded-xl p-5 border transition ${
                selectedCollection === "unorganized"
                  ? "bg-cyan-500/20 border-cyan-400"
                  : "bg-slate-900 border-slate-700 hover:border-cyan-400"
              }`}
            >
              <div className="text-4xl mb-3">📂</div>

              <h3 className="font-bold text-white">
                Unorganized
              </h3>

              <p className="text-gray-400 text-sm mt-2">
                {unorganizedCount} papers
              </p>
            </button>

            {collections.map((collection) => (
              <div
                key={collection.id}
                className={`rounded-xl p-5 border transition ${
                  selectedCollection === String(collection.id)
                    ? "bg-cyan-500/20 border-cyan-400"
                    : "bg-slate-900 border-slate-700 hover:border-cyan-400"
                }`}
              >
                <button
                  onClick={() =>
                    setSelectedCollection(String(collection.id))
                  }
                  className="w-full text-left"
                >
                  <div className="text-4xl mb-3">📁</div>

                  <h3 className="font-bold text-white break-words">
                    {collection.name}
                  </h3>

                  <p className="text-gray-400 text-sm mt-2">
                    {getCollectionCount(collection.id)} papers
                  </p>

                  {collection.description && (
                    <p className="text-gray-500 text-xs mt-2 line-clamp-2">
                      {collection.description}
                    </p>
                  )}
                </button>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() =>
                      handleRenameCollection(collection)
                    }
                    className="bg-slate-700 hover:bg-slate-600 text-xs px-3 py-2 rounded-lg"
                  >
                    ✏️ Rename
                  </button>

                  <button
                    onClick={() =>
                      handleDeleteCollection(collection)
                    }
                    className="bg-red-500/20 hover:bg-red-500 text-red-300 hover:text-white text-xs px-3 py-2 rounded-lg"
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SEARCH AND FILTERS */}

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold text-cyan-300 mb-5">
          🔍 Search & Filter Research
        </h2>

        <div className="mb-5">
          <input
            type="text"
            placeholder="Search by paper title, author or abstract..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-5 py-3 text-white outline-none focus:border-cyan-400 transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

          <div>
            <label className="block text-gray-400 text-sm mb-2">
              Publication Year
            </label>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white"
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
            <label className="block text-gray-400 text-sm mb-2">
              Author
            </label>

            <select
              value={selectedAuthor}
              onChange={(e) => setSelectedAuthor(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white"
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
            <label className="block text-gray-400 text-sm mb-2">
              Sort Papers
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={clearFilters}
            disabled={
              !searchTerm &&
              selectedYear === "all" &&
              selectedAuthor === "all" &&
              selectedCollection === "all" &&
              sortBy === "newest"
            }
            className="bg-red-500 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed px-5 py-2 rounded-lg font-semibold transition"
          >
            ✕ Clear Filters
          </button>
        </div>
      </div>

      {/* PAPER RESULTS */}

      <div>
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-white">
            {selectedCollection === "all"
              ? "Your Research Collection"
              : selectedCollection === "unorganized"
                ? "Unorganized Papers"
                : currentCollection?.name || "Collection Papers"}
          </h2>

          <p className="text-gray-400 text-sm">
            Select papers below to include them in your literature review.
          </p>
        </div>

        {savedPapers.length === 0 ? (
          <div className="text-center mt-24">
            <h2 className="text-3xl text-gray-400">
              📭 No Saved Papers Yet
            </h2>

            <p className="mt-4 text-gray-500">
              Search and save your favourite research papers.
            </p>
          </div>
        ) : filteredPapers.length === 0 ? (
          <div className="text-center bg-slate-800 rounded-xl p-12">
            <h2 className="text-2xl text-gray-300">
              🔎 No Matching Papers
            </h2>

            <p className="mt-3 text-gray-500">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 px-5 py-2 rounded-lg font-semibold"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          filteredPapers.map((paper, index) => (
            <div
              key={paper.id || index}
              className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-8 shadow-lg hover:shadow-cyan-500/20 transition"
            >
              {/* PAPER SELECTION */}

              <label className="flex items-center gap-3 mb-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedPaperIds.includes(paper.id)}
                  onChange={() => togglePaperSelection(paper.id)}
                  className="w-5 h-5 accent-cyan-400"
                />

                <span className="text-cyan-300 font-semibold">
                  Include in Literature Review
                </span>
              </label>

              <h2 className="text-xl md:text-2xl font-bold text-cyan-300">
                {paper.title}
              </h2>

              <p className="mt-3 text-gray-300">
                <strong>Authors:</strong> {getAuthors(paper.authors)}
              </p>

              <p className="mt-3 text-gray-300">
                <strong>Published:</strong>{" "}
                {paper.published || "Publication date unavailable"}
              </p>

              {paper.summary && (
                <p className="mt-4 text-gray-400 leading-relaxed">
                  {paper.summary.length > 350
                    ? `${paper.summary.slice(0, 350)}...`
                    : paper.summary}
                </p>
              )}

              {/* MOVE PAPER */}

              <div className="mt-5">
                <label className="block text-gray-400 text-sm mb-2">
                  📁 Move to Collection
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
                  className="w-full sm:w-80 bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-400"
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

              <div className="flex flex-wrap gap-4 mt-6">
                <Link
                  to={`/saved/${paper.id}`}
                  className="bg-purple-500 hover:bg-purple-600 px-5 py-2 rounded-lg font-semibold transition"
                >
                  🔍 View Details
                </Link>

                {(paper.pdf_url || paper.pdf) && (
                  <a
                    href={paper.pdf_url || paper.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 px-5 py-2 rounded-lg font-semibold transition"
                  >
                    📄 Open PDF
                  </a>
                )}

                <button
                  onClick={() => handleRemove(paper)}
                  className="bg-red-500 hover:bg-red-600 px-5 py-2 rounded-lg font-semibold transition"
                >
                  🗑 Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default SavedPapers;