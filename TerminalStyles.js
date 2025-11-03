// styles/TerminalStyles.js
import { StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { useDisplay } from "../context/DisplayContext";
import { useMemo } from "react";

export function useTerminalStyles() {
  const { theme } = useTheme();
  const { brightness } = useDisplay();

  const styles = useMemo(() => {
    const t = theme || { main: "#00FF00", accent: "#00AA00", background: "black" };
    const b = brightness || 1;

    // Helper to overdrive accent color at high brightness
    const dynamicShadowColor = b > 1.1 ? t.accent : t.main;

    return StyleSheet.create({
      header: {
        fontFamily: "VT323",
        color: t.main,
        fontSize: 32,
        textAlign: "center",
        marginBottom: 10,
        textDecorationLine: "underline",
        textDecorationColor: t.main,
        textShadowColor: dynamicShadowColor,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 28 * b,           // ✅ boosted glow
        opacity: Math.min(1, 0.6 + 0.6 * b),
      },
      subheader: {
        fontFamily: "VT323",
        color: t.main,
        fontSize: 26,
        textAlign: "center",
        marginBottom: 10,
        textDecorationLine: "underline",
        textDecorationColor: t.main,
        textShadowColor: dynamicShadowColor,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 25 * b,           // ✅ more dramatic
        opacity: Math.min(1, 0.6 + 0.6 * b),
      },
      body: {
        fontFamily: "VT323",
        color: t.main,
        fontSize: 18,
        textShadowColor: dynamicShadowColor,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10 * b,           // ✅ visible at Dim too
        opacity: Math.min(1, 0.5 + 0.7 * b),
      },
      button: {
        fontFamily: "VT323",
        color: t.main,
        fontSize: 20,
        textShadowColor: dynamicShadowColor,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 14 * b,
        opacity: Math.min(1, 0.6 + 0.6 * b),
      },
      footer: {
        fontFamily: "VT323",
        color: t.main,
        fontSize: 18,
        textAlign: "center",
        opacity: Math.min(1, 0.4 + 0.6 * b),
        textShadowColor: dynamicShadowColor,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 6 * b,
      },
    });
  }, [theme, brightness]);

  return { styles };
}