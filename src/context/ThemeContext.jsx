import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  dark: true,
  toggleDark: () => {},
});

export const ThemeProvider = ({ children }) => {
  const [dark, setDark] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("dark");
      if (stored !== null) {
        setDark(JSON.parse(stored) === true);
      }
    } catch {
      // Ignore storage read errors and fall back to default dark theme.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    if (!hydrated) return;
    try {
      localStorage.setItem("dark", JSON.stringify(dark));
    } catch {
      // Ignore storage write errors.
    }
  }, [dark, hydrated]);

  const toggleDark = () => setDark(prev => !prev);

  return (
    <ThemeContext.Provider value={{ dark, toggleDark }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeContext;
