import { useState, useEffect, useRef } from "react";

import { useTheme } from "../context/ThemeContext";

import {
  Palette,
  Sun,
  Moon,
  Settings as SettingsIcon,
  Check,
  Monitor,
  Sparkles,
  ShieldCheck,
  User,
  Brain,
  Search,
  FileText,
  Library,
  Bell,
  Lock,
  Info,
  Download,
  Upload,
  RotateCcw,
  ChevronRight,
  Globe,
  Clock,
  Languages,
  SlidersHorizontal,
  BookOpen,
  Database,
  Zap,
  LayoutDashboard,
  Save,
  Eye,
  FileDown,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import "./Settings.css";


const STORAGE_KEY = "researchNavigatorPreferences";


const defaultPreferences = {
  language: "English",
  timezone: "Asia/Kolkata",
  dateFormat: "DD/MM/YYYY",
  landingPage: "Dashboard",

  fontSize: "Medium",
  density: "Comfortable",
  reducedMotion: false,

  aiStyle: "Academic",
  aiLength: "Detailed",
  aiLanguage: "English",
  citationStyle: "IEEE",
  explainTerms: true,
  includeExamples: true,
  evidenceBased: true,

  defaultCategory: "Artificial Intelligence",
  searchResults: "20",
  sortOrder: "Relevance",
  preferredYears: "All Years",
  abstractsOnly: false,

  pdfPreview: true,
  autoOrganize: false,
  exportFormat: "PDF",
  includeMetadata: true,

  defaultCollection: "Unorganized",
  saveSearchHistory: true,
  showAbstracts: true,

  notifySearch: true,
  notifyReports: true,
  notifyDocuments: true,
  notifyUpdates: false,
};


const navigation = [
  {
    group: "WORKSPACE",
    items: [
      {
        id: "general",
        label: "General",
        icon: User,
        description: "Your workspace preferences",
      },
      {
        id: "appearance",
        label: "Appearance",
        icon: Palette,
        description: "Customize your interface",
      },
    ],
  },

  {
    group: "INTELLIGENCE",
    items: [
      {
        id: "ai",
        label: "AI Preferences",
        icon: Brain,
        description: "Configure AI behaviour",
      },
      {
        id: "research",
        label: "Research",
        icon: Search,
        description: "Research discovery settings",
      },
      {
        id: "documents",
        label: "Documents",
        icon: FileText,
        description: "PDF and export preferences",
      },
      {
        id: "library",
        label: "Library",
        icon: Library,
        description: "Manage your research library",
      },
    ],
  },

  {
    group: "SYSTEM",
    items: [
      {
        id: "notifications",
        label: "Notifications",
        icon: Bell,
        description: "Manage notifications",
      },
      {
        id: "privacy",
        label: "Privacy & Data",
        icon: Lock,
        description: "Manage your local preferences",
      },
      {
        id: "about",
        label: "About",
        icon: Info,
        description: "Application information",
      },
    ],
  },
];


function Settings() {

  const {
    theme,
    changeTheme,
    accent,
    changeAccent,
    accentColors,
  } = useTheme();


  const [activeSection, setActiveSection] = useState("general");

  const [preferences, setPreferences] = useState(() => {

    try {

      const saved = localStorage.getItem(STORAGE_KEY);

      return saved
        ? {
            ...defaultPreferences,
            ...JSON.parse(saved),
          }
        : defaultPreferences;

    } catch {

      return defaultPreferences;

    }

  });


  const [saveStatus, setSaveStatus] = useState("saved");

  const [toast, setToast] = useState("");

  const fileInputRef = useRef(null);


  // Automatically save preferences.

  useEffect(() => {

    try {

      setSaveStatus("saving");

      const timer = setTimeout(() => {

        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(preferences)
        );

        setSaveStatus("saved");

      }, 400);

      return () => clearTimeout(timer);

    } catch {

      setSaveStatus("error");

    }

  }, [preferences]);


  // Notification message.

  const showToast = (message) => {

    setToast(message);

    setTimeout(() => {
      setToast("");
    }, 3000);

  };


  // Update preferences.

  const updatePreference = (key, value) => {

    setPreferences((previous) => ({
      ...previous,
      [key]: value,
    }));

  };


  // Export settings.

  const exportSettings = () => {

    const data = {
      application: "AI Research Navigator",
      version: "1.0",
      exportedAt: new Date().toISOString(),
      theme,
      accent,
      preferences,
    };

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "research-navigator-settings.json";

    link.click();

    URL.revokeObjectURL(url);

    showToast("Settings exported successfully.");

  };


  // Import settings.

  const importSettings = async (event) => {

    const file = event.target.files?.[0];

    if (!file) return;

    try {

      const text = await file.text();

      const imported = JSON.parse(text);

      if (
        !imported.preferences ||
        typeof imported.preferences !== "object" ||
        Array.isArray(imported.preferences)
      ) {
        throw new Error("Invalid settings file.");
      }

      setPreferences({
        ...defaultPreferences,
        ...imported.preferences,
      });

      if (
        imported.theme === "dark" ||
        imported.theme === "light"
      ) {
        changeTheme(imported.theme);
      }

      if (
        imported.accent &&
        Object.prototype.hasOwnProperty.call(
          accentColors,
          imported.accent
        )
      ) {
        changeAccent(imported.accent);
      }

      showToast("Settings imported successfully.");

    } catch {

      showToast("Unable to import settings. Invalid file.");

    }

    event.target.value = "";

  };


  // Reset preferences.

  const resetSettings = () => {

    const confirmed = window.confirm(
      "Are you sure you want to restore all settings to their defaults?"
    );

    if (!confirmed) return;

    setPreferences({ ...defaultPreferences });

    changeTheme("dark");
    changeAccent("cyan");

    showToast("Settings restored to defaults.");

  };


  const activeItem = navigation
    .flatMap((group) => group.items)
    .find((item) => item.id === activeSection);


  // Reusable setting row.

  const SettingRow = ({
    title,
    description,
    children,
  }) => (

    <div className="setting-row">

      <div className="setting-row-info">

        <h3>{title}</h3>

        {description && <p>{description}</p>}

      </div>

      <div className="setting-row-control">

        {children}

      </div>

    </div>

  );


  // Reusable select.

  const Select = ({
    value,
    options,
    onChange,
  }) => (

    <select
      className="settings-select"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >

      {options.map((option) => (

        <option key={option} value={option}>
          {option}
        </option>

      ))}

    </select>

  );


  // Reusable toggle.

  const Toggle = ({
    checked,
    onChange,
  }) => (

    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`settings-toggle ${
        checked ? "active" : ""
      }`}
      onClick={() => onChange(!checked)}
    >

      <span />

    </button>

  );


  // Section heading.

  const SectionHeading = ({
    eyebrow,
    title,
    description,
  }) => (

    <div className="settings-content-heading">

      <span>{eyebrow}</span>

      <h2>{title}</h2>

      <p>{description}</p>

    </div>

  );


  // Reusable panel.

  const Panel = ({
    icon: Icon,
    title,
    description,
    children,
  }) => (

    <section className="settings-panel">

      <div className="settings-panel-heading">

        <div className="settings-panel-icon">
          <Icon size={19} />
        </div>

        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>

      </div>

      <div className="settings-panel-body">
        {children}
      </div>

    </section>

  );


  const renderContent = () => {

    switch (activeSection) {


      // GENERAL

      case "general":

        return (

          <>

            <SectionHeading
              eyebrow="WORKSPACE SETTINGS"
              title="General Preferences"
              description="Configure your personal workspace and regional preferences."
            />

            <Panel
              icon={Globe}
              title="Regional Preferences"
              description="Customize your language, location and date settings."
            >

              <SettingRow
                title="Interface Language"
                description="Choose your preferred interface language."
              >

                <Select
                  value={preferences.language}
                  options={[
                    "English",
                    "Hindi",
                    "Spanish",
                    "French",
                    "German",
                  ]}
                  onChange={(v) => updatePreference("language", v)}
                />

              </SettingRow>


              <SettingRow
                title="Timezone"
                description="Used for displaying dates and activity timestamps."
              >

                <Select
                  value={preferences.timezone}
                  options={[
                    "Asia/Kolkata",
                    "UTC",
                    "Europe/London",
                    "Europe/Berlin",
                    "America/New_York",
                  ]}
                  onChange={(v) => updatePreference("timezone", v)}
                />

              </SettingRow>


              <SettingRow
                title="Date Format"
                description="Choose how dates appear in your workspace."
              >

                <Select
                  value={preferences.dateFormat}
                  options={[
                    "DD/MM/YYYY",
                    "MM/DD/YYYY",
                    "YYYY-MM-DD",
                  ]}
                  onChange={(v) => updatePreference("dateFormat", v)}
                />

              </SettingRow>

            </Panel>


            <Panel
              icon={LayoutDashboard}
              title="Workspace Behaviour"
              description="Choose how Research Navigator opens."
            >

              <SettingRow
                title="Default Landing Page"
                description="Select the page to open when entering your workspace."
              >

                <Select
                  value={preferences.landingPage}
                  options={[
                    "Dashboard",
                    "Discover Research",
                    "Research Lab",
                    "Saved Papers",
                    "Analytics",
                  ]}
                  onChange={(v) => updatePreference("landingPage", v)}
                />

              </SettingRow>

            </Panel>

          </>

        );


      // APPEARANCE

      case "appearance":

        return (

          <>

            <SectionHeading
              eyebrow="PERSONALIZATION"
              title="Appearance & Theme"
              description="Create a comfortable and consistent research environment."
            />


            <Panel
              icon={Monitor}
              title="Interface Theme"
              description="Choose your preferred visual appearance."
            >

              <div className="settings-theme-grid">

                <button
                  type="button"
                  className={`settings-theme-card ${
                    theme === "dark" ? "selected" : ""
                  }`}
                  onClick={() => changeTheme("dark")}
                >

                  <div className="theme-preview dark-preview">
                    <div />
                    <div />
                    <div />
                  </div>

                  <div className="theme-card-label">

                    <Moon size={17} />

                    <span>Dark Mode</span>

                    {theme === "dark" && (
                      <Check size={17} />
                    )}

                  </div>

                </button>


                <button
                  type="button"
                  className={`settings-theme-card ${
                    theme === "light" ? "selected" : ""
                  }`}
                  onClick={() => changeTheme("light")}
                >

                  <div className="theme-preview light-preview">
                    <div />
                    <div />
                    <div />
                  </div>

                  <div className="theme-card-label">

                    <Sun size={17} />

                    <span>Light Mode</span>

                    {theme === "light" && (
                      <Check size={17} />
                    )}

                  </div>

                </button>

              </div>

            </Panel>


            <Panel
              icon={Palette}
              title="Accent Colour"
              description="Personalize buttons, highlights and interface elements."
            >

              <div className="accent-selection">

                {Object.entries(accentColors).map(([name, color]) => (

                  <button
                    key={name}
                    type="button"
                    className={`accent-choice ${
                      accent === name ? "selected" : ""
                    }`}
                    style={{
                      "--choice-color": color,
                    }}
                    onClick={() => changeAccent(name)}
                    aria-label={`${name} accent`}
                    title={name}
                  >

                    {accent === name && (
                      <Check size={17} />
                    )}

                    <span>{name}</span>

                  </button>

                ))}

              </div>

            </Panel>


            <Panel
              icon={SlidersHorizontal}
              title="Display Preferences"
              description="Adjust the readability and density of your workspace."
            >

              <SettingRow
                title="Font Size"
                description="Adjust the overall text size."
              >

                <Select
                  value={preferences.fontSize}
                  options={["Small", "Medium", "Large"]}
                  onChange={(v) => updatePreference("fontSize", v)}
                />

              </SettingRow>


              <SettingRow
                title="Interface Density"
                description="Control spacing between interface elements."
              >

                <Select
                  value={preferences.density}
                  options={["Compact", "Comfortable", "Spacious"]}
                  onChange={(v) => updatePreference("density", v)}
                />

              </SettingRow>


              <SettingRow
                title="Reduce Animations"
                description="Minimize interface animations and transitions."
              >

                <Toggle
                  checked={preferences.reducedMotion}
                  onChange={(v) => updatePreference("reducedMotion", v)}
                />

              </SettingRow>

            </Panel>

          </>

        );


      // AI PREFERENCES

      case "ai":

        return (

          <>

            <SectionHeading
              eyebrow="AI INTELLIGENCE"
              title="AI Preferences"
              description="Personalize how your AI research assistant generates and presents information."
            />


            <Panel
              icon={Brain}
              title="AI Response Configuration"
              description="Define your preferred AI response behaviour."
            >

              <SettingRow
                title="Response Style"
                description="Choose the tone of AI-generated responses."
              >

                <Select
                  value={preferences.aiStyle}
                  options={[
                    "Academic",
                    "Professional",
                    "Simple",
                    "Technical",
                    "Conversational",
                  ]}
                  onChange={(v) => updatePreference("aiStyle", v)}
                />

              </SettingRow>


              <SettingRow
                title="Response Length"
                description="Set how detailed AI responses should be."
              >

                <Select
                  value={preferences.aiLength}
                  options={[
                    "Short",
                    "Balanced",
                    "Detailed",
                    "Comprehensive",
                  ]}
                  onChange={(v) => updatePreference("aiLength", v)}
                />

              </SettingRow>


              <SettingRow
                title="Preferred AI Language"
                description="Choose the language for AI-generated content."
              >

                <Select
                  value={preferences.aiLanguage}
                  options={[
                    "English",
                    "Hindi",
                    "Spanish",
                    "French",
                    "German",
                  ]}
                  onChange={(v) => updatePreference("aiLanguage", v)}
                />

              </SettingRow>


              <SettingRow
                title="Citation Style"
                description="Preferred academic citation format."
              >

                <Select
                  value={preferences.citationStyle}
                  options={[
                    "IEEE",
                    "APA",
                    "MLA",
                    "Chicago",
                    "Harvard",
                  ]}
                  onChange={(v) => updatePreference("citationStyle", v)}
                />

              </SettingRow>

            </Panel>


            <Panel
              icon={Sparkles}
              title="AI Assistance"
              description="Customize additional AI research assistance."
            >

              <SettingRow
                title="Explain Technical Terms"
                description="Include explanations of complex technical terminology."
              >

                <Toggle
                  checked={preferences.explainTerms}
                  onChange={(v) => updatePreference("explainTerms", v)}
                />

              </SettingRow>


              <SettingRow
                title="Include Examples"
                description="Ask the AI to include relevant examples where appropriate."
              >

                <Toggle
                  checked={preferences.includeExamples}
                  onChange={(v) => updatePreference("includeExamples", v)}
                />

              </SettingRow>


              <SettingRow
                title="Evidence-Based Answers"
                description="Prefer answers grounded in available research sources."
              >

                <Toggle
                  checked={preferences.evidenceBased}
                  onChange={(v) => updatePreference("evidenceBased", v)}
                />

              </SettingRow>

            </Panel>

          </>

        );


      // RESEARCH

      case "research":

        return (

          <>

            <SectionHeading
              eyebrow="RESEARCH DISCOVERY"
              title="Research Preferences"
              description="Configure your default academic paper discovery experience."
            />


            <Panel
              icon={Search}
              title="Search Configuration"
              description="Customize how research papers are discovered."
            >

              <SettingRow
                title="Default Research Category"
                description="Choose your primary research domain."
              >

                <Select
                  value={preferences.defaultCategory}
                  options={[
                    "Artificial Intelligence",
                    "Machine Learning",
                    "Computer Science",
                    "Deep Learning",
                    "Computer Vision",
                    "Natural Language Processing",
                    "Data Science",
                    "Robotics",
                  ]}
                  onChange={(v) => updatePreference("defaultCategory", v)}
                />

              </SettingRow>


              <SettingRow
                title="Default Search Results"
                description="Preferred number of results per search."
              >

                <Select
                  value={preferences.searchResults}
                  options={["10", "20", "30", "50"]}
                  onChange={(v) => updatePreference("searchResults", v)}
                />

              </SettingRow>


              <SettingRow
                title="Default Sorting"
                description="Choose how research papers are organized."
              >

                <Select
                  value={preferences.sortOrder}
                  options={[
                    "Relevance",
                    "Newest",
                    "Oldest",
                    "Title",
                  ]}
                  onChange={(v) => updatePreference("sortOrder", v)}
                />

              </SettingRow>


              <SettingRow
                title="Publication Period"
                description="Preferred publication year filter."
              >

                <Select
                  value={preferences.preferredYears}
                  options={[
                    "All Years",
                    "Last 3 Years",
                    "Last 5 Years",
                    "Last 10 Years",
                  ]}
                  onChange={(v) => updatePreference("preferredYears", v)}
                />

              </SettingRow>


              <SettingRow
                title="Prefer Papers with Abstracts"
                description="Prioritize papers that provide an abstract."
              >

                <Toggle
                  checked={preferences.abstractsOnly}
                  onChange={(v) => updatePreference("abstractsOnly", v)}
                />

              </SettingRow>

            </Panel>

          </>

        );


      // DOCUMENTS

      case "documents":

        return (

          <>

            <SectionHeading
              eyebrow="DOCUMENT WORKSPACE"
              title="Document Preferences"
              description="Configure document processing, previews and research report exports."
            />


            <Panel
              icon={FileText}
              title="PDF Preferences"
              description="Customize your research document experience."
            >

              <SettingRow
                title="PDF Preview"
                description="Enable document previews where supported."
              >

                <Toggle
                  checked={preferences.pdfPreview}
                  onChange={(v) => updatePreference("pdfPreview", v)}
                />

              </SettingRow>


              <SettingRow
                title="Automatic Organization"
                description="Preference for organizing uploaded documents."
              >

                <Toggle
                  checked={preferences.autoOrganize}
                  onChange={(v) => updatePreference("autoOrganize", v)}
                />

              </SettingRow>


              <SettingRow
                title="Default Export Format"
                description="Choose your preferred research report format."
              >

                <Select
                  value={preferences.exportFormat}
                  options={[
                    "PDF",
                    "DOCX",
                    "TXT",
                  ]}
                  onChange={(v) => updatePreference("exportFormat", v)}
                />

              </SettingRow>


              <SettingRow
                title="Include Document Metadata"
                description="Include titles, authors and publication information in exports."
              >

                <Toggle
                  checked={preferences.includeMetadata}
                  onChange={(v) => updatePreference("includeMetadata", v)}
                />

              </SettingRow>

            </Panel>

          </>

        );


      // LIBRARY

      case "library":

        return (

          <>

            <SectionHeading
              eyebrow="PERSONAL RESEARCH LIBRARY"
              title="Library Preferences"
              description="Personalize how your saved research papers are organized."
            />


            <Panel
              icon={Library}
              title="Library Organization"
              description="Configure your saved paper experience."
            >

              <SettingRow
                title="Default Collection"
                description="Preferred collection for organizing research."
              >

                <Select
                  value={preferences.defaultCollection}
                  options={[
                    "Unorganized",
                    "Artificial Intelligence",
                    "Machine Learning",
                    "Important Papers",
                    "Literature Review",
                  ]}
                  onChange={(v) => updatePreference("defaultCollection", v)}
                />

              </SettingRow>


              <SettingRow
                title="Show Paper Abstracts"
                description="Display paper summaries in the research library."
              >

                <Toggle
                  checked={preferences.showAbstracts}
                  onChange={(v) => updatePreference("showAbstracts", v)}
                />

              </SettingRow>


              <SettingRow
                title="Save Search History"
                description="Remember your previous research searches."
              >

                <Toggle
                  checked={preferences.saveSearchHistory}
                  onChange={(v) => updatePreference("saveSearchHistory", v)}
                />

              </SettingRow>

            </Panel>

          </>

        );


      // NOTIFICATIONS

      case "notifications":

        return (

          <>

            <SectionHeading
              eyebrow="ACTIVITY & UPDATES"
              title="Notifications"
              description="Control which application notifications you want to receive."
            />


            <Panel
              icon={Bell}
              title="Notification Preferences"
              description="Manage research and application notifications."
            >

              <SettingRow
                title="Research Search Completion"
                description="Notify when research searches are completed."
              >

                <Toggle
                  checked={preferences.notifySearch}
                  onChange={(v) => updatePreference("notifySearch", v)}
                />

              </SettingRow>


              <SettingRow
                title="AI Report Generation"
                description="Notify when AI research reports are generated."
              >

                <Toggle
                  checked={preferences.notifyReports}
                  onChange={(v) => updatePreference("notifyReports", v)}
                />

              </SettingRow>


              <SettingRow
                title="Document Processing"
                description="Notify when document processing is completed."
              >

                <Toggle
                  checked={preferences.notifyDocuments}
                  onChange={(v) => updatePreference("notifyDocuments", v)}
                />

              </SettingRow>


              <SettingRow
                title="Application Updates"
                description="Receive information about new application features."
              >

                <Toggle
                  checked={preferences.notifyUpdates}
                  onChange={(v) => updatePreference("notifyUpdates", v)}
                />

              </SettingRow>

            </Panel>

          </>

        );


      // PRIVACY

      case "privacy":

        return (

          <>

            <SectionHeading
              eyebrow="DATA MANAGEMENT"
              title="Privacy & Data"
              description="Manage your locally stored application preferences."
            />


            <Panel
              icon={ShieldCheck}
              title="Preference Storage"
              description="Understand how your settings are stored."
            >

              <div className="settings-information">

                <CheckCircle2 size={21} />

                <div>

                  <strong>Automatic Local Saving</strong>

                  <p>
                    Your application preferences are saved in this
                    browser using local storage.
                  </p>

                </div>

              </div>


              <div className="settings-information">

                <Lock size={21} />

                <div>

                  <strong>Preference Control</strong>

                  <p>
                    Export or restore your preference configuration
                    whenever required.
                  </p>

                </div>

              </div>

            </Panel>


            <Panel
              icon={Database}
              title="Data Management"
              description="Import and export your application preferences."
            >

              <div className="settings-action-grid">

                <button
                  type="button"
                  className="settings-action-button"
                  onClick={exportSettings}
                >

                  <Download size={19} />

                  <span>
                    <strong>Export Settings</strong>
                    <small>Download your settings as JSON.</small>
                  </span>

                </button>


                <button
                  type="button"
                  className="settings-action-button"
                  onClick={() => fileInputRef.current?.click()}
                >

                  <Upload size={19} />

                  <span>
                    <strong>Import Settings</strong>
                    <small>Restore settings from a JSON file.</small>
                  </span>

                </button>


                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  hidden
                  onChange={importSettings}
                />

              </div>

              <button
                type="button"
                className="settings-reset-button"
                onClick={resetSettings}
              >

                <RotateCcw size={17} />

                Restore Default Settings

              </button>

            </Panel>

          </>

        );


      // ABOUT

      case "about":

        return (

          <>

            <SectionHeading
              eyebrow="APPLICATION INFORMATION"
              title="About Research Navigator"
              description="Learn more about your AI-powered academic research workspace."
            />


            <div className="settings-about-card">

              <div className="settings-about-logo">
                <Sparkles size={35} />
              </div>

              <h2>AI Research Navigator</h2>

              <p>
                An intelligent academic research platform
                designed to simplify literature discovery,
                paper analysis and research intelligence.
              </p>

              <span className="settings-version">
                VERSION 1.0
              </span>

            </div>


            <Panel
              icon={Zap}
              title="Technology Stack"
              description="Core technologies used in the application."
            >

              <div className="settings-tech-grid">

                {[
                  ["React", "Frontend Framework"],
                  ["Vite", "Build Tool"],
                  ["Tailwind CSS", "UI Styling"],
                  ["FastAPI", "Backend API"],
                  ["Python", "Backend Language"],
                  ["Machine Learning", "AI Integration"],
                ].map(([name, description]) => (

                  <div className="settings-tech-item" key={name}>

                    <strong>{name}</strong>

                    <span>{description}</span>

                  </div>

                ))}

              </div>

            </Panel>

          </>

        );


      default:
        return null;

    }

  };


  return (

    <main className="settings-page">

      <div className="settings-container">


        {/* PAGE HEADER */}

        <header className="settings-header">

          <div>

            <div className="settings-eyebrow">
              <Sparkles size={15} />
              WORKSPACE CONTROL CENTER
            </div>

            <h1>
              Settings <span>& Preferences</span>
            </h1>

            <p>
              Manage your research environment,
              AI preferences and application experience.
            </p>

          </div>


          <div className="settings-save-status">

            {saveStatus === "saved" ? (
              <CheckCircle2 size={17} />
            ) : saveStatus === "error" ? (
              <AlertCircle size={17} />
            ) : (
              <Save size={17} />
            )}

            <span>
              {saveStatus === "saved"
                ? "All changes saved"
                : saveStatus === "error"
                ? "Unable to save"
                : "Saving changes..."}
            </span>

          </div>

        </header>



        {/* MAIN SETTINGS LAYOUT */}

        <div className="settings-layout">


          {/* SIDEBAR */}

          <aside className="settings-sidebar">

            <div className="settings-sidebar-title">
              SETTINGS MENU
            </div>


            {navigation.map((group) => (

              <div className="settings-nav-group" key={group.group}>

                <div className="settings-nav-group-title">
                  {group.group}
                </div>


                {group.items.map((item) => {

                  const Icon = item.icon;

                  return (

                    <button
                      key={item.id}
                      type="button"
                      className={`settings-nav-item ${
                        activeSection === item.id ? "active" : ""
                      }`}
                      onClick={() => setActiveSection(item.id)}
                    >

                      <Icon size={18} />

                      <span>{item.label}</span>

                      {activeSection === item.id && (
                        <ChevronRight size={16} />
                      )}

                    </button>

                  );

                })}

              </div>

            ))}


            <div className="settings-sidebar-bottom">

              <div className="settings-status-dot" />

              <div>
                <strong>Workspace Active</strong>
                <span>Research Navigator</span>
              </div>

            </div>

          </aside>



          {/* CONTENT */}

          <section className="settings-main">

            <div className="settings-breadcrumb">

              <span>Settings</span>

              <ChevronRight size={14} />

              <strong>{activeItem?.label}</strong>

            </div>


            {renderContent()}


            {/* FOOTER ACTIONS */}

            <div className="settings-content-footer">

              <div>

                <ShieldCheck size={17} />

                <span>
                  Your preferences are saved automatically.
                </span>

              </div>


              <button
                type="button"
                onClick={resetSettings}
              >

                <RotateCcw size={15} />

                Reset Settings

              </button>

            </div>

          </section>

        </div>



        {/* FOOTER */}

        <footer className="settings-footer">

          <span>AI RESEARCH NAVIGATOR</span>

          <span>
            Intelligent tools for the next generation of research.
          </span>

        </footer>


      </div>


      {/* TOAST */}

      {toast && (

        <div className="settings-toast">

          <CheckCircle2 size={18} />

          {toast}

        </div>

      )}

    </main>

  );

}


export default Settings;