// context/ThemeContext.js
import React, { createContext, useContext, useState } from "react";

const palettes = {
  green: { main: "#00FF00", accent: "#00AA00", background: "black" },
  amber: { main: "#FFB000", accent: "#CC8500", background: "black" },
  blue:  { main: "#00CFFF", accent: "#0077AA", background: "black" },
  red:   { main: "#FF4444", accent: "#AA0000", background: "black" },
};

const defaultTheme = palettes.green;
const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [activeName, setActiveName] = useState("green");

  // Always return a fresh palette object
  const getTheme = (name) => ({ ...(palettes[name] || defaultTheme) });
  const [theme, setTheme] = useState(getTheme(activeName));

  const changeTheme = (name) => {
    if (!palettes[name]) name = "green";
    setActiveName(name);
    setTheme(getTheme(name));
  };

  return (
    <ThemeContext.Provider value={{ theme, activeName, changeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
