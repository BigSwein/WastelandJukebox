// context/DisplayContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const DisplayContext = createContext();

export function DisplayProvider({ children }) {
  const [brightness, setBrightness] = useState(0.8);
  const [scanlinesEnabled, setScanlinesEnabled] = useState(true);

  // === Load saved settings ===
  useEffect(() => {
    (async () => {
      try {
        const storedBrightness = await AsyncStorage.getItem("displayBrightness");
        const storedScan = await AsyncStorage.getItem("scanlinesEnabled");
        if (storedBrightness) setBrightness(parseFloat(storedBrightness));
        if (storedScan) setScanlinesEnabled(JSON.parse(storedScan));
      } catch (e) {
        console.warn("Display settings load failed:", e);
      }
    })();
  }, []);

  // === Brightness control ===
  const changeBrightness = async (value) => {
    const clamped = Math.max(0.3, Math.min(1.5, value));
    setBrightness(clamped);
    try {
      await AsyncStorage.setItem("displayBrightness", clamped.toString());
    } catch (e) {
      console.warn("Brightness save error", e);
    }
  };

  // === Scanline toggle ===
  const toggleScanlines = async () => {
    try {
      const newVal = !scanlinesEnabled;
      setScanlinesEnabled(newVal);
      await AsyncStorage.setItem("scanlinesEnabled", JSON.stringify(newVal));
    } catch (e) {
      console.warn("Scanline save error", e);
    }
  };

  return (
    <DisplayContext.Provider
      value={{
        brightness,
        changeBrightness,
        scanlinesEnabled,
        toggleScanlines,
      }}
    >
      {children}
    </DisplayContext.Provider>
  );
}

export const useDisplay = () => useContext(DisplayContext);