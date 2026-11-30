import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const ThemeContext = createContext(null);

const ACCENT_COLORS = {
  cyan: "#06d6e8",
  blue: "#3b82f6",
  purple: "#a855f7",
  green: "#22c55e",
  pink: "#ec4899",
  orange: "#f97316",
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("app-theme") || "dark";
  });

  const [accent, setAccent] = useState(() => {
    return localStorage.getItem("app-accent") || "cyan";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);

    localStorage.setItem("app-theme", theme);
  }, [theme]);

  useEffect(() => {
    const accentColor = ACCENT_COLORS[accent] || ACCENT_COLORS.cyan;

    document.documentElement.style.setProperty(
      "--accent",
      accentColor
    );

    document.documentElement.style.setProperty(
      "--accent-hover",
      accentColor
    );

    localStorage.setItem("app-accent", accent);
  }, [accent]);

  const toggleTheme = () => {
    setTheme((current) =>
      current === "dark" ? "light" : "dark"
    );
  };

  const changeTheme = (newTheme) => {
    if (newTheme === "dark" || newTheme === "light") {
      setTheme(newTheme);
    }
  };

  const changeAccent = (newAccent) => {
    if (ACCENT_COLORS[newAccent]) {
      setAccent(newAccent);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        accent,
        toggleTheme,
        changeTheme,
        changeAccent,
        accentColors: ACCENT_COLORS,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
}