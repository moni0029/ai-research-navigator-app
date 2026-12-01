import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  FileSearch,
  FlaskConical,
  ChartNoAxesCombined,
  Library,
  BrainCircuit,
  BookOpen,
  Lightbulb,
  Workflow,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
  GraduationCap,
  Target,
  Compass,
} from "lucide-react";

import "./LandingPage.css";

function BrandLogo() {
  return (
    <div className="landing-brand-content">
      <img
        src="/logo.png"
        alt="AI Research Navigator"
        className="landing-logo-image"
      />
      <span>
        AI Research<strong>Navigator</strong>
      </span>
    </div>
  );
}

const navigationTabs = [
  { id: "home", label: "Home" },
  { id: "capabilities", label: "Capabilities" },
  { id: "workflow", label: "Workflow" },
  { id: "why-us", label: "Why Us" },
  { id: "about", label: "About" },
];

const capabilities = [
  {
    icon: FileSearch,
    number: "01",
    title: "Research Discovery",
    description:
      "Find relevant academic publications and explore research across scientific domains.",
    tag: "DISCOVER",
  },
  {
    icon: FlaskConical,
    number: "02",
    title: "AI Research Lab",
    description:
      "Analyze academic literature, compare papers and explore research questions with AI assistance.",
    tag: "INVESTIGATE",
  },
  {
    icon: ChartNoAxesCombined,
    number: "03",
    title: "Research Analytics",
    description:
      "Explore publication trends, research distributions and insights through visual analytics.",
    tag: "ANALYZE",
  },
  {
    icon: Library,
    number: "04",
    title: "Personal Research Library",
    description:
      "Save academic papers, organize your reading and keep important research in one workspace.",
    tag: "ORGANIZE",
  },
];

const workflowSteps = [
  {
    number: "01",
    icon: Search,
    title: "Discover",
    description:
      "Search for academic publications relevant to your topic.",
  },
  {
    number: "02",
    icon: BrainCircuit,
    title: "Analyze",
    description:
      "Review research objectives, methods and findings with AI assistance.",
  },
  {
    number: "03",
    icon: Lightbulb,
    title: "Understand",
    description:
      "Explore connections, limitations and possible research directions.",
  },
  {
    number: "04",
    icon: Library,
    title: "Organize",
    description:
      "Save useful papers and build a structured research library.",
  },
];

const advantages = [
  {
    icon: BrainCircuit,
    title: "AI-Assisted Research",
    description:
      "Use AI capabilities to support literature exploration and paper understanding.",
  },
  {
    icon: BookOpen,
    title: "Academic Focus",
    description:
      "A workspace shaped around the needs of students and academic researchers.",
  },
  {
    icon: Workflow,
    title: "Connected Workspace",
    description:
      "Bring discovery, analysis, analytics and research organization together.",
  },
  {
    icon: ShieldCheck,
    title: "Source-Aware Approach",
    description:
      "Keep research material central while using AI-generated interpretations as assistance.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
}) {
  return (
    <div className="landing-section-heading">
      <span className="landing-eyebrow">{eyebrow}</span>

      <h1>
        {title} <span>{highlight}</span>
      </h1>

      <p>{description}</p>
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("home");
  const [query, setQuery] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const handleSearch = (event) => {
    event.preventDefault();

    const searchQuery = query.trim();

    if (!searchQuery) return;

    sessionStorage.setItem(
      "landingResearchQuery",
      searchQuery
    );

    navigate("/register");
  };

  const handleQuickSearch = (topic) => {
    sessionStorage.setItem(
      "landingResearchQuery",
      topic
    );

    navigate("/register");
  };

  const selectTab = (tab) => {
    setActiveTab(tab);
    setMobileMenu(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <main className="landing-page">

      {/* NAVIGATION */}

      <header className="landing-navbar">
        <div className="landing-nav-inner">

          <Link
            to="/"
            className="landing-brand"
            onClick={() => selectTab("home")}
          >
            <BrandLogo />
          </Link>

          <nav
            className={`landing-nav-links ${
              mobileMenu ? "mobile-open" : ""
            }`}
            aria-label="Main navigation"
          >
            {navigationTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`landing-tab-button ${
                  activeTab === tab.id ? "active" : ""
                }`}
                onClick={() => selectTab(tab.id)}
                aria-current={
                  activeTab === tab.id ? "page" : undefined
                }
              >
                {tab.label}
              </button>
            ))}

            <Link
              to="/login"
              onClick={() => setMobileMenu(false)}
            >
              Sign In
            </Link>
          </nav>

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
              Get Started
              <ArrowRight size={16} />
            </Link>
          </div>

          <button
            type="button"
            className="mobile-menu-button"
            onClick={() =>
              setMobileMenu((open) => !open)
            }
            aria-label={
              mobileMenu
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? (
              <X size={23} />
            ) : (
              <Menu size={23} />
            )}
          </button>

        </div>
      </header>

      {/* TAB CONTENT */}

      <div
        className="landing-tab-content"
        key={activeTab}
      >

        {/* HOME */}

        {activeTab === "home" && (
          <section className="landing-hero tab-hero">

            <div className="hero-background-glow glow-one" />
            <div className="hero-background-glow glow-two" />

            <div className="hero-content">

              <div className="hero-badge">
                <span className="hero-badge-dot" />
                INTELLIGENT ACADEMIC RESEARCH PLATFORM
              </div>

              <h1>
                Research with
                <br />
                <span>Intelligence.</span>
                <br />
                Discover with Purpose.
              </h1>

              <p className="hero-description">
                Explore academic literature, analyze research
                papers, uncover meaningful insights and organize
                your research journey with AI-powered assistance.
              </p>

              <form
                className="hero-search"
                onSubmit={handleSearch}
              >
                <Search
                  size={22}
                  className="hero-search-icon"
                />

                <input
                  type="text"
                  value={query}
                  onChange={(event) =>
                    setQuery(event.target.value)
                  }
                  placeholder="Search a research topic..."
                  aria-label="Enter research topic"
                />

                <button type="submit">
                  Explore
                  <ArrowRight size={17} />
                </button>
              </form>

              <div className="hero-search-hint">
                <span>Popular topics:</span>

                {[
                  "Artificial Intelligence",
                  "Machine Learning",
                  "Computer Vision",
                ].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() =>
                      handleQuickSearch(topic)
                    }
                  >
                    {topic}
                  </button>
                ))}
              </div>

              <div className="hero-trust">
                <Sparkles size={17} />
                <span>
                  Discover. Analyze. Understand. Innovate.
                </span>
              </div>

            </div>

            <div className="hero-visual">

              <div className="hero-visual-glow" />

              <div className="visual-main-card">

                <div className="visual-card-header">
                  <div className="visual-window-dots">
                    <span />
                    <span />
                    <span />
                  </div>

                  <span>RESEARCH WORKSPACE</span>
                </div>

                <div className="visual-ai-icon">
                  <BrainCircuit size={39} />
                </div>

                <div className="visual-card-content">
                  <span className="visual-label">
                    INTELLIGENT RESEARCH
                  </span>

                  <h3>
                    From Literature
                    <br />
                    <span>to Insights.</span>
                  </h3>

                  <p>
                    An integrated environment for academic
                    research and discovery.
                  </p>
                </div>

                <div className="visual-feature-list">
                  <div>
                    <FileSearch size={17} />
                    <span>Paper Discovery</span>
                    <ArrowRight size={15} />
                  </div>

                  <div>
                    <BrainCircuit size={17} />
                    <span>AI Paper Analysis</span>
                    <ArrowRight size={15} />
                  </div>

                  <div>
                    <ChartNoAxesCombined size={17} />
                    <span>Research Analytics</span>
                    <ArrowRight size={15} />
                  </div>
                </div>

                <div className="visual-card-footer">
                  <span className="visual-status-dot" />
                  Your Research Workspace
                </div>

              </div>

              <div className="floating-card floating-card-top">
                <div className="floating-icon cyan">
                  <FileSearch size={20} />
                </div>

                <div>
                  <strong>Paper Analysis</strong>
                  <small>Understand research faster</small>
                </div>
              </div>

              <div className="floating-card floating-card-bottom">
                <div className="floating-icon purple">
                  <Lightbulb size={20} />
                </div>

                <div>
                  <strong>Research Insights</strong>
                  <small>Explore new possibilities</small>
                </div>
              </div>

            </div>
          </section>
        )}

        {/* CAPABILITIES */}

        {activeTab === "capabilities" && (
          <section className="landing-section tab-section">

            <SectionHeading
              eyebrow="PLATFORM CAPABILITIES"
              title="A complete toolkit for"
              highlight="academic research."
              description="Explore the dedicated tools that support each stage of your research process."
            />

            <div className="landing-tools-grid">

              {capabilities.map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    className="landing-tool-card"
                    key={item.number}
                  >
                    <div className="tool-card-top">
                      <div className="landing-tool-icon">
                        <Icon size={25} />
                      </div>

                      <span>{item.number}</span>
                    </div>

                    <span className="tool-tag">
                      {item.tag}
                    </span>

                    <h3>{item.title}</h3>

                    <p>{item.description}</p>

                    <Link
                      to="/register"
                      className="tool-card-link"
                    >
                      Explore Platform
                      <ArrowRight size={15} />
                    </Link>
                  </article>
                );
              })}

            </div>

            <div className="tab-bottom-note">
              <Sparkles size={18} />

              <span>
                One connected workspace to move from finding
                papers to organizing research knowledge.
              </span>
            </div>

          </section>
        )}

        {/* WORKFLOW */}

        {activeTab === "workflow" && (
          <section className="landing-section workflow-section tab-section">

            <SectionHeading
              eyebrow="HOW IT WORKS"
              title="A clearer path from"
              highlight="question to insight."
              description="Move through a focused research workflow, one step at a time."
            />

            <div className="workflow-grid">

              {workflowSteps.map((step) => {
                const Icon = step.icon;

                return (
                  <article
                    className="workflow-card"
                    key={step.number}
                  >
                    <div className="workflow-card-top">
                      <span className="workflow-number">
                        {step.number}
                      </span>

                      <Icon size={24} />
                    </div>

                    <h3>{step.title}</h3>

                    <p>{step.description}</p>
                  </article>
                );
              })}

            </div>

            <div className="workflow-summary">

              <div className="workflow-summary-icon">
                <Workflow size={25} />
              </div>

              <div>
                <h3>
                  Your research, organized from start to finish.
                </h3>

                <p>
                  Each step connects with the next, helping you
                  keep your research activity in one place.
                </p>
              </div>

            </div>

          </section>
        )}

        {/* WHY US */}

        {activeTab === "why-us" && (
          <section className="landing-section tab-section advantages-section">

            <div className="advantages-layout">

              <div className="advantages-intro">

                <span className="landing-eyebrow">
                  WHY RESEARCH NAVIGATOR
                </span>

                <h1>
                  Built around
                  <br />
                  <span>your research process.</span>
                </h1>

                <p>
                  Research involves more than finding papers.
                  It requires understanding information,
                  identifying connections and organizing
                  knowledge. Research Navigator brings these
                  activities into one workspace.
                </p>

                <Link
                  to="/register"
                  className="advantages-button"
                >
                  Start Exploring
                  <ArrowRight size={17} />
                </Link>

              </div>

              <div className="advantages-grid">

                {advantages.map((item) => {
                  const Icon = item.icon;

                  return (
                    <article
                      className="advantage-card"
                      key={item.title}
                    >
                      <div className="advantage-icon">
                        <Icon size={23} />
                      </div>

                      <h3>{item.title}</h3>

                      <p>{item.description}</p>
                    </article>
                  );
                })}

              </div>

            </div>

          </section>
        )}

        {/* ABOUT */}

        {activeTab === "about" && (
          <section className="landing-section tab-section about-section">

            <div className="about-panel">

              <div className="about-icon">
                <GraduationCap size={34} />
              </div>

              <span className="landing-eyebrow">
                ABOUT THE PLATFORM
              </span>

              <h1>
                Make research
                <br />
                <span>more connected.</span>
              </h1>

              <p>
                AI Research Navigator is an academic research
                workspace designed to bring literature discovery,
                paper analysis, research analytics and personal
                paper organization together. It aims to make the
                research journey clearer and more manageable
                for students and researchers.
              </p>

              <div className="about-pill-row">
                <span>
                  <Compass size={16} />
                  Discover literature
                </span>

                <span>
                  <BrainCircuit size={16} />
                  Understand papers
                </span>

                <span>
                  <Library size={16} />
                  Organize knowledge
                </span>
              </div>

              <Link
                to="/register"
                className="landing-signup about-cta"
              >
                Get Started
                <ArrowRight size={16} />
              </Link>

            </div>

            <div className="about-side-card">

              <div className="about-side-top">
                <Target size={21} />
                <span>OUR FOCUS</span>
              </div>

              <h3>
                Less scattered research. More meaningful progress.
              </h3>

              <p>
                A single place to explore academic work, reflect
                on findings and keep useful resources close
                at hand.
              </p>

            </div>

          </section>
        )}

      </div>

      {/* FOOTER */}

      <footer className="landing-footer">

        <div className="footer-main">

          <div className="footer-brand">

            <Link
              to="/"
              className="landing-brand"
              onClick={() => selectTab("home")}
            >
              <BrandLogo />
            </Link>

            <p>
              An intelligent academic research environment
              designed to support discovery, analysis and
              organization.
            </p>

          </div>

          <div className="footer-column">

            <h4>Explore</h4>

            {navigationTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}

          </div>

          <div className="footer-column">

            <h4>Account</h4>

            <Link to="/login">Sign In</Link>
            <Link to="/register">Create Account</Link>

          </div>

        </div>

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

    </main>
  );
}