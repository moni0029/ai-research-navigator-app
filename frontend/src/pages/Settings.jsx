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
} from "lucide-react";
import "./Settings.css";

function Settings() {
  const {
    theme,
    changeTheme,
    accent,
    changeAccent,
    accentColors,
  } = useTheme();

  return (
    <main className="settings-page">
      <div className="settings-container">

        {/* Header */}
        <header className="settings-header">
          <div className="settings-eyebrow">
            <Sparkles size={14} />
            PERSONALIZATION
          </div>

          <h1>
            Settings <span>& Preferences</span>
          </h1>

          <p>
            Customize your Research Navigator workspace
            and make it feel like yours.
          </p>
        </header>

        {/* Appearance */}
        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-heading-icon">
              <Palette size={21} />
            </div>

            <div>
              <h2>Appearance</h2>
              <p>Personalize the look and feel of your workspace.</p>
            </div>
          </div>

          {/* Theme selection */}
          <div className="settings-option">
            <div className="settings-option-info">
              <h3>Interface Theme</h3>
              <p>Choose the appearance that works best for you.</p>
            </div>

            <div className="theme-options">
              <button
                type="button"
                className={`theme-option ${
                  theme === "dark" ? "selected" : ""
                }`}
                onClick={() => changeTheme("dark")}
                aria-pressed={theme === "dark"}
              >
                <Moon size={18} />
                <span>Dark</span>
                {theme === "dark" && <Check size={16} />}
              </button>

              <button
                type="button"
                className={`theme-option ${
                  theme === "light" ? "selected" : ""
                }`}
                onClick={() => changeTheme("light")}
                aria-pressed={theme === "light"}
              >
                <Sun size={18} />
                <span>Light</span>
                {theme === "light" && <Check size={16} />}
              </button>
            </div>
          </div>

          <div className="settings-divider" />

          {/* Accent selection */}
          <div className="settings-option accent-option">
            <div className="settings-option-info">
              <h3>Accent Colour</h3>
              <p>Choose a highlight colour for your interface.</p>
            </div>

            <div className="settings-accent-colors">
              {Object.entries(accentColors).map(([name, color]) => (
                <button
                  key={name}
                  type="button"
                  className={`settings-color ${
                    accent === name ? "selected" : ""
                  }`}
                  style={{ "--accent-color": color }}
                  onClick={() => changeAccent(name)}
                  title={name}
                  aria-label={`Select ${name} accent`}
                  aria-pressed={accent === name}
                >
                  {accent === name && <Check size={17} />}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Preferences */}
        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-heading-icon purple">
              <SettingsIcon size={21} />
            </div>

            <div>
              <h2>Your Preferences</h2>
              <p>Review your current application settings.</p>
            </div>
          </div>

          <div className="settings-preference-row">
            <div className="settings-preference-label">
              <Monitor size={18} />
              <span>Interface theme</span>
            </div>

            <strong>
              {theme === "dark" ? "Dark Mode" : "Light Mode"}
            </strong>
          </div>

          <div className="settings-preference-row">
            <div className="settings-preference-label">
              <Palette size={18} />
              <span>Accent colour</span>
            </div>

            <strong className="settings-current-accent">
              <span
                style={{
                  backgroundColor: accentColors[accent],
                }}
              />
              {accent
                ? accent.charAt(0).toUpperCase() + accent.slice(1)
                : "Default"}
            </strong>
          </div>

          <div className="settings-note">
            <ShieldCheck size={18} />
            <p>
              Your appearance preferences are saved automatically
              on this device.
            </p>
          </div>
        </section>

        {/* Footer */}
        <div className="settings-footer">
          <Sparkles size={15} />
          <span>AI Research Navigator · Personal Workspace</span>
        </div>

      </div>
    </main>
  );
}

export default Settings;