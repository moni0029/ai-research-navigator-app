import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./LandingPage.css";

// ============================================
// REUSABLE BRAND LOGO
// ============================================

function BrandLogo() {
  return (
    <div className="landing-brand-content">
      <img
        src="/logo.png"
        alt="AI Research Navigator"
        className="landing-logo-image"
      />

      <span>
        AI Research
        <strong>Navigator</strong>
      </span>
    </div>
  );
}

// ============================================
// RESEARCH TOOLS
// ============================================

const researchTools = [
  {
    icon: "📄",
    title: "AI Paper Analysis",
    description:
      "Upload research papers and extract meaningful insights, methodologies, findings and future directions.",
    tag: "AI Powered",
  },
  {
    icon: "🧪",
    title: "Research Lab",
    description:
      "Explore research gaps, compare multiple papers and generate structured literature reviews.",
    tag: "Research Intelligence",
  },
  {
    icon: "📊",
    title: "Research Analytics",
    description:
      "Understand publication trends, research domains and author contributions through visual analytics.",
    tag: "Smart Analytics",
  },
  {
    icon: "📚",
    title: "Personal Research Library",
    description:
      "Save, organize and access your academic research papers in one centralized workspace.",
    tag: "Your Workspace",
  },
];

// ============================================
// FEATURES
// ============================================

const features = [
  {
    icon: "🤖",
    title: "AI-Powered Intelligence",
    description:
      "Use AI to understand academic literature and discover valuable research insights.",
  },
  {
    icon: "🔍",
    title: "Academic Discovery",
    description:
      "Search research literature and discover relevant academic publications.",
  },
  {
    icon: "💡",
    title: "Research Gap Detection",
    description:
      "Identify potential research opportunities from existing literature.",
  },
  {
    icon: "📈",
    title: "Advanced Analytics",
    description:
      "Explore research trends and understand your academic collection.",
  },
  {
    icon: "🗂️",
    title: "Organized Workspace",
    description:
      "Keep your saved papers and research activities organized.",
  },
  {
    icon: "⚡",
    title: "Faster Research Workflow",
    description:
      "Bring important research activities together in one platform.",
  },
];

// ============================================
// HOW IT WORKS
// ============================================

const steps = [
  {
    number: "01",
    title: "Discover",
    description:
      "Search for academic papers and explore relevant research.",
  },
  {
    number: "02",
    title: "Analyze",
    description:
      "Upload papers and use AI to extract important research insights.",
  },
  {
    number: "03",
    title: "Organize",
    description:
      "Save research papers and manage your personal library.",
  },
  {
    number: "04",
    title: "Innovate",
    description:
      "Explore research gaps and identify future research directions.",
  },
];

// ============================================
// LANDING PAGE
// ============================================

function LandingPage() {
  const [query, setQuery] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const placeholders = [
    "Artificial Intelligence in Healthcare",
    "Deep Learning for Medical Imaging",
    "Explainable AI and Machine Learning",
    "Natural Language Processing",
  ];

  // ANIMATED SEARCH PLACEHOLDER

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex(
        (previous) => (previous + 1) % placeholders.length
      );
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  // HANDLE SEARCH

  const handleSearch = (event) => {
    event.preventDefault();

    if (!query.trim()) return;

    sessionStorage.setItem(
      "landingResearchQuery",
      query.trim()
    );

    window.location.href = "/register";
  };

  return (
    <div className="landing-page">

      {/* ================================= */}
      {/* NAVIGATION */}
      {/* ================================= */}

      <header className="landing-navbar">

        <div className="landing-nav-inner">

          {/* BRAND LOGO */}

          <Link to="/" className="landing-brand">
            <BrandLogo />
          </Link>

          {/* NAVIGATION LINKS */}

          <nav className="landing-nav-links">

            <a href="#home">Home</a>

            <a href="#tools">Research Tools</a>

            <a href="#features">Features</a>

            <a href="#how-it-works">How It Works</a>

            <a href="#about">About</a>

          </nav>

          {/* AUTH BUTTONS */}

          <div className="landing-nav-actions">

            <Link
              to="/login"
              className="landing-login"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="landing-signup"
            >
              Get Started <span>→</span>
            </Link>

          </div>

        </div>

      </header>

      {/* ================================= */}
      {/* HERO SECTION */}
      {/* ================================= */}

      <section className="landing-hero" id="home">

        <div className="hero-background-glow glow-one" />

        <div className="hero-background-glow glow-two" />

        <div className="hero-content">

          <div className="hero-badge">

            <span className="hero-badge-dot" />

            AI-POWERED ACADEMIC RESEARCH PLATFORM

          </div>

          <h1>
            Research Smarter.
            <br />
            Discover <span>More.</span>
            <br />
            Innovate Faster.
          </h1>

          <p className="hero-description">
            Your intelligent research companion.
            Discover academic literature, analyze research papers,
            identify research gaps and accelerate your research
            journey with AI.
          </p>

          {/* SEARCH BAR */}

          <form
            className="hero-search"
            onSubmit={handleSearch}
          >

            <span className="hero-search-icon">⌕</span>

            <input
              type="text"
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder={`Try "${placeholders[placeholderIndex]}"`}
              aria-label="Enter research topic"
            />

            <button type="submit">
              Explore Research <span>→</span>
            </button>

          </form>

          {/* POPULAR TOPICS */}

          <div className="hero-search-hint">

            <span>Popular:</span>

            {[
              "Artificial Intelligence",
              "Machine Learning",
              "Computer Vision",
            ].map((topic) => (

              <button
                key={topic}
                type="button"
                onClick={() => setQuery(topic)}
              >
                {topic}
              </button>

            ))}

          </div>

          <div className="hero-trust">

            <div className="trust-icon">✦</div>

            <p>
              Discover. Analyze. Organize. Innovate.
            </p>

          </div>

        </div>

        {/* HERO VISUAL */}

        <div className="hero-visual">

          <div className="visual-orbit orbit-one" />

          <div className="visual-orbit orbit-two" />

          <div className="visual-main-card">

            <div className="visual-card-top">

              <div className="visual-window-dots">
                <span />
                <span />
                <span />
              </div>

              <span>RESEARCH INTELLIGENCE</span>

            </div>

            <div className="visual-ai-icon">
              <span>✧</span>
            </div>

            <h3>
              Your Research
              <br />
              <span>Starts Here.</span>
            </h3>

            <p>
              Transform academic literature
              into meaningful insights.
            </p>

            <div className="visual-progress">
              <span />
            </div>

            <div className="visual-status">
              <span>●</span>
              AI Workspace Ready
            </div>

          </div>

          <div className="floating-card floating-card-top">

            <span>📄</span>

            <div>
              <strong>Paper Analysis</strong>
              <small>AI Research Insights</small>
            </div>

          </div>

          <div className="floating-card floating-card-bottom">

            <span>📊</span>

            <div>
              <strong>Research Analytics</strong>
              <small>Intelligent Insights</small>
            </div>

          </div>

        </div>

      </section>

      {/* ================================= */}
      {/* RESEARCH TOOLS */}
      {/* ================================= */}

      <section
        className="landing-section tools-section"
        id="tools"
      >

        <div className="landing-section-heading">

          <span className="landing-eyebrow">
            YOUR RESEARCH TOOLKIT
          </span>

          <h2>
            Everything You Need
            <br />
            to <span>Research Better.</span>
          </h2>

          <p>
            Powerful AI-driven tools designed to simplify
            your academic research workflow.
          </p>

        </div>

        <div className="landing-tools-grid">

          {researchTools.map((tool, index) => (

            <div
              className="landing-tool-card"
              key={tool.title}
              style={{
                animationDelay: `${index * 100}ms`,
              }}
            >

              <div className="tool-card-top">

                <div className="landing-tool-icon">
                  {tool.icon}
                </div>

                <span>{tool.tag}</span>

              </div>

              <h3>{tool.title}</h3>

              <p>{tool.description}</p>

              <Link to="/register">
                Explore Tool <span>→</span>
              </Link>

            </div>

          ))}

        </div>

      </section>

      {/* ================================= */}
      {/* FEATURES */}
      {/* ================================= */}

      <section
        className="landing-section features-section"
        id="features"
      >

        <div className="landing-section-heading">

          <span className="landing-eyebrow">
            WHY RESEARCH NAVIGATOR
          </span>

          <h2>
            Built for the
            <span> Modern Researcher.</span>
          </h2>

          <p>
            Everything comes together in one intelligent
            academic research environment.
          </p>

        </div>

        <div className="landing-features-grid">

          {features.map((feature) => (

            <div
              className="landing-feature-card"
              key={feature.title}
            >

              <span className="feature-icon">
                {feature.icon}
              </span>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

            </div>

          ))}

        </div>

      </section>

      {/* ================================= */}
      {/* HOW IT WORKS */}
      {/* ================================= */}

      <section
        className="landing-section workflow-section"
        id="how-it-works"
      >

        <div className="landing-section-heading">

          <span className="landing-eyebrow">
            SIMPLE RESEARCH WORKFLOW
          </span>

          <h2>
            From Discovery to
            <span> Innovation.</span>
          </h2>

          <p>
            Four simple steps to make your research
            workflow more organized and productive.
          </p>

        </div>

        <div className="workflow-grid">

          {steps.map((step) => (

            <div
              className="workflow-card"
              key={step.number}
            >

              <span className="workflow-number">
                {step.number}
              </span>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

            </div>

          ))}

        </div>

      </section>

      {/* ================================= */}
      {/* ABOUT */}
      {/* ================================= */}

      <section
        className="landing-about-section"
        id="about"
      >

        <div className="about-content">

          <span className="landing-eyebrow">
            ABOUT THE PLATFORM
          </span>

          <h2>
            Making Academic Research
            <span> More Intelligent.</span>
          </h2>

          <p>
            AI Research Navigator brings research discovery,
            paper analysis, AI-powered intelligence and
            research organization into a unified platform.
            It is designed to help students, researchers
            and academics work more efficiently.
          </p>

          <Link
            to="/register"
            className="landing-about-button"
          >
            Start Your Research Journey →
          </Link>

        </div>

        <div className="about-decoration">

          <div className="about-decoration-icon">✧</div>

          <span>AI</span>

          <strong>Research Intelligence</strong>

        </div>

      </section>

      {/* ================================= */}
      {/* FINAL CTA */}
      {/* ================================= */}

      <section className="landing-cta">

        <span className="landing-eyebrow">
          YOUR NEXT RESEARCH JOURNEY STARTS HERE
        </span>

        <h2>
          Turn Research Into
          <span> Discovery.</span>
        </h2>

        <p>
          Explore academic knowledge and make
          your research workflow smarter.
        </p>

        <Link to="/register">
          Get Started for Free <span>→</span>
        </Link>

      </section>

      {/* ================================= */}
      {/* FOOTER */}
      {/* ================================= */}

      <footer className="landing-footer">

        <div className="footer-main">

          {/* FOOTER BRAND */}

          <div className="footer-brand">

            <Link
              to="/"
              className="landing-brand"
            >
              <BrandLogo />
            </Link>

            <p>
              Your intelligent companion for academic
              research, discovery and innovation.
            </p>

          </div>

          {/* PLATFORM */}

          <div className="footer-column">

            <h4>Platform</h4>

            <a href="#tools">Research Tools</a>

            <a href="#features">Features</a>

            <a href="#how-it-works">How It Works</a>

          </div>

          {/* COMPANY */}

          <div className="footer-column">

            <h4>Company</h4>

            <a href="#about">About Us</a>

            <a href="mailto:contact@airesearchnavigator.com">
              Contact
            </a>

          </div>

          {/* GET STARTED */}

          <div className="footer-column">

            <h4>Get Started</h4>

            <Link to="/login">
              Login
            </Link>

            <Link to="/register">
              Create Account
            </Link>

          </div>

        </div>

        {/* FOOTER BOTTOM */}

        <div className="footer-bottom">

          <p>
            © {new Date().getFullYear()} AI Research Navigator.
            All rights reserved.
          </p>

          <span>
            Designed for Research. Powered by AI.
          </span>

        </div>

      </footer>

    </div>
  );
}

export default LandingPage;