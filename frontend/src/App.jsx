import { useState, useEffect } from "react";

import {
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate,
} from "react-router-dom";

import { usePapers } from "./context/PapersContext";
import { useAuth } from "./context/AuthContext";

import {
  searchResearchPapers,
  saveResearchPaper,
  getSavedPapers,
  deleteSavedPaper,
} from "./services/api";

import Navbar from "./components/Navbar";
import ResearchAnalytics from "./components/ResearchAnalytics";

import ResearchLab from "./pages/ResearchLab";
import ResearchAnalysis from "./pages/ResearchAnalysis";
import DiscoverResearch from "./pages/DiscoverResearch";
import SavedPapers from "./pages/SavedPapers";
import Analytics from "./pages/Analytics";
import PaperDetails from "./pages/PaperDetails";
import Settings from "./pages/Settings";

import Login from "./pages/Login";
import Register from "./pages/Register";
import LandingPage from "./pages/LandingPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import DashboardHome from "./pages/DashboardHome";


// ============================================
// PROTECTED ROUTE
// ============================================

function ProtectedRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />

          <p className="text-cyan-400 mt-5 font-semibold">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}


// ============================================
// PUBLIC ROUTE
// ============================================

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}


// ============================================
// MAIN APPLICATION
// ============================================

function App() {
  return (
    <Routes>

      {/* PUBLIC LANDING PAGE */}

      <Route
        path="/"
        element={<LandingPage />}
      />


      {/* LOGIN */}

      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />


      {/* REGISTER */}

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />


      {/* FORGOT PASSWORD */}

      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        }
      />


      {/* RESET PASSWORD */}

      <Route
        path="/reset-password"
        element={
          <PublicRoute>
            <ResetPassword />
          </PublicRoute>
        }
      />


      {/* PROTECTED APPLICATION */}

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <DashboardApp />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}


// ============================================
// AUTHENTICATED DASHBOARD APPLICATION
// ============================================

function DashboardApp() {

  // SEARCH STATES

  const [query, setQuery] = useState("");

  const [hasSearched, setHasSearched] = useState(false);

  const [isSearching, setIsSearching] = useState(false);

  const [searchError, setSearchError] = useState("");


  // CONTEXT

  const { papers, setPapers } = usePapers();

  const { user } = useAuth();

  const navigate = useNavigate();


  // USER-SPECIFIC STORAGE

  const userStorageId = user?.id ?? user?.email ?? "guest";

  const savedPapersStorageKey = `savedPapers_${userStorageId}`;

  const recentSearchesStorageKey = `recentSearches_${userStorageId}`;


  // ==========================================
  // SAVED PAPERS - POSTGRESQL
  // ==========================================

  const [savedPapers, setSavedPapers] = useState([]);

  const [libraryLoading, setLibraryLoading] = useState(true);

  const [libraryError, setLibraryError] = useState("");


  // ==========================================
  // RECENT SEARCHES
  // ==========================================

  const [recentSearches, setRecentSearches] = useState(() => {

    try {

      const stored = localStorage.getItem(recentSearchesStorageKey);

      return stored ? JSON.parse(stored) : [];

    } catch (error) {

      console.error("Failed to load search history:", error);

      return [];

    }

  });


  // ==========================================
  // LOAD PERSONAL RESEARCH LIBRARY
  // ==========================================

  useEffect(() => {

    if (!userStorageId) return;

    let cancelled = false;

    const loadLibrary = async () => {

      setLibraryLoading(true);

      setLibraryError("");

      try {

        // Read previously saved browser papers.

        const localPapers = JSON.parse(
          localStorage.getItem(savedPapersStorageKey) || "[]"
        );


        // Migrate old browser papers into PostgreSQL.

        for (const paper of localPapers) {

          try {

            await saveResearchPaper(paper);

          } catch (error) {

            if (
              !error.message?.toLowerCase().includes("already saved")
            ) {
              throw error;
            }

          }

        }


        // Load saved papers from PostgreSQL.

        const databasePapers = await getSavedPapers();

        if (!cancelled) {

          setSavedPapers(databasePapers);

          localStorage.removeItem(savedPapersStorageKey);

        }

      } catch (error) {

        console.error("Failed to load research library:", error);

        if (!cancelled) {

          setLibraryError(
            error.message || "Unable to load your library."
          );

        }

      } finally {

        if (!cancelled) {

          setLibraryLoading(false);

        }

      }

    };

    loadLibrary();

    return () => {
      cancelled = true;
    };

  }, [userStorageId, savedPapersStorageKey]);


  // ==========================================
  // HOME NAVIGATION
  // ==========================================

  const goHome = () => {

    setQuery("");

    setPapers([]);

    setHasSearched(false);

    setIsSearching(false);

    setSearchError("");

    if (window.location.pathname !== "/dashboard") {

      navigate("/dashboard");

    } else {

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

    }

  };


  // ==========================================
  // RESEARCH PAPER SEARCH
  // ==========================================

  const searchPapers = async () => {

    if (!query.trim()) {

      alert("Please enter a research topic.");

      return;

    }

    setHasSearched(true);

    setIsSearching(true);

    setSearchError("");

    setPapers([]);

    try {

      const results = await searchResearchPapers(query);

      setPapers(results);


      // Save recent search.

      const newSearch = {

        query: query.trim(),

        resultCount: results.length,

        searchedAt: new Date().toISOString(),

      };


      const updatedSearches = [

        newSearch,

        ...recentSearches.filter(
          (item) =>
            item.query.toLowerCase() !== query.trim().toLowerCase()
        ),

      ].slice(0, 5);


      setRecentSearches(updatedSearches);


      // Save search history.

      try {

        localStorage.setItem(
          recentSearchesStorageKey,
          JSON.stringify(updatedSearches)
        );

      } catch (storageError) {

        console.error(
          "Failed to save search history:",
          storageError
        );

      }


      console.log("Research papers found:", results.length);

    } catch (error) {

      console.error("Failed to fetch papers:", error);

      setPapers([]);

      setSearchError(
        error.message ||
        "Failed to fetch research papers. Please check that the backend is running."
      );

    } finally {

      setIsSearching(false);

    }

  };


  // ==========================================
  // SAVE PAPER - POSTGRESQL
  // ==========================================

  const savePaper = async (paper) => {

    const exists = savedPapers.some(
      (savedPaper) =>
        savedPaper.title === paper.title
    );


    if (exists) {

      alert("Paper already saved!");

      return;

    }


    try {

      const savedPaper = await saveResearchPaper(paper);

      setSavedPapers((previous) => [

        savedPaper,

        ...previous,

      ]);

      alert("Paper saved successfully!");

    } catch (error) {

      console.error("Failed to save paper:", error);

      if (
        error.message?.toLowerCase().includes("already saved")
      ) {

        alert("Paper already saved!");

      } else {

        alert(error.message || "Could not save paper.");

      }

    }

  };


  // ==========================================
  // REMOVE SAVED PAPER - POSTGRESQL
  // ==========================================

  const removePaper = async (paperId) => {

    try {

      await deleteSavedPaper(paperId);

      setSavedPapers((previous) =>
        previous.filter((paper) => paper.id !== paperId)
      );

      alert("Paper removed successfully!");

    } catch (error) {

      console.error("Failed to remove paper:", error);

      alert(error.message || "Could not remove paper.");

    }

  };


  // ==========================================
  // DASHBOARD LAYOUT
  // ==========================================

  return (

    <div className="min-h-screen bg-slate-950 text-white">

      <Navbar onHomeClick={goHome} />

      <Routes>


        {/* ================================== */}
        {/* SCREEN 4 - MAIN DASHBOARD */}
        {/* ================================== */}

        <Route
          path="/dashboard"
          element={

            <DashboardHome

              user={user}

              savedPapers={savedPapers}

              libraryLoading={libraryLoading}

              recentSearches={recentSearches}

              query={query}

              setQuery={setQuery}

              searchPapers={searchPapers}

              hasSearched={hasSearched}

              isSearching={isSearching}

              searchError={searchError}

              papers={papers}

              savePaper={savePaper}

              goHome={goHome}

            />

          }
        />


        {/* ================================== */}
        {/* SCREEN 5 - DISCOVER RESEARCH */}
        {/* ================================== */}

        <Route
          path="/discover"
          element={

            <DiscoverResearch

              query={query}

              setQuery={setQuery}

              searchPapers={searchPapers}

              papers={papers}

              isSearching={isSearching}

              hasSearched={hasSearched}

              searchError={searchError}

              savePaper={savePaper}

            />

          }
        />


        {/* ================================== */}
        {/* ANALYTICS */}
        {/* ================================== */}

        <Route
          path="/analytics"
          element={<Analytics />}
        />


        {/* ================================== */}
        {/* SAVED PAPERS */}
        {/* ================================== */}

        <Route
          path="/saved"
          element={

            <SavedPapers

              savedPapers={savedPapers}

              removePaper={removePaper}

              loading={libraryLoading}

              error={libraryError}

            />

          }
        />


        {/* ================================== */}
        {/* PAPER DETAILS */}
        {/* ================================== */}

        <Route
          path="/saved/:paperId"
          element={<PaperDetails />}
        />


        {/* ================================== */}
        {/* RESEARCH LAB */}
        {/* ================================== */}

        <Route
          path="/research-lab"
          element={<ResearchLab />}
        />


        {/* ================================== */}
        {/* RESEARCH PAPER ANALYSIS */}
        {/* ================================== */}

        <Route
          path="/research-analysis"
          element={<ResearchAnalysis />}
        />


        {/* ================================== */}
        {/* RESEARCH ANALYTICS */}
        {/* ================================== */}

        <Route
          path="/research-analytics"
          element={<ResearchAnalytics />}
        />


        {/* ================================== */}
        {/* SETTINGS */}
        {/* ================================== */}

        <Route
          path="/settings"
          element={<Settings />}
        />


        {/* ================================== */}
        {/* 404 PAGE */}
        {/* ================================== */}

        <Route
          path="*"
          element={

            <div className="mx-auto max-w-3xl px-6 py-24 text-center">

              <h1 className="text-4xl font-bold text-cyan-400">
                404 — Page Not Found
              </h1>

              <p className="mt-4 text-gray-400">
                The page you're looking for doesn't exist.
              </p>

              <button
                type="button"
                onClick={goHome}
                className="mt-6 inline-block rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Back to Home
              </button>

            </div>

          }
        />

      </Routes>

    </div>

  );

}


export default App;