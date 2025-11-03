// context/SoundContext.js
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { Audio } from "expo-av";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SoundContext = createContext();

export function SoundProvider({ children }) {
  const humSound = useRef(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ambientVolume, setAmbientVolume] = useState("NORMAL"); // ✅ new volume level

  // ===== Load saved preferences =====
  useEffect(() => {
    (async () => {
      try {
        const storedSound = await AsyncStorage.getItem("soundEnabled");
        if (storedSound !== null) setSoundEnabled(JSON.parse(storedSound));

        const storedVol = await AsyncStorage.getItem("ambientVolume");
        if (storedVol) setAmbientVolume(storedVol);
      } catch (e) {
        console.warn("Failed to load sound settings:", e);
      }
    })();
  }, []);

  // ===== Persist preferences =====
  useEffect(() => {
    AsyncStorage.setItem("soundEnabled", JSON.stringify(soundEnabled)).catch((e) =>
      console.warn("Failed to save soundEnabled:", e)
    );
  }, [soundEnabled]);

  useEffect(() => {
    AsyncStorage.setItem("ambientVolume", ambientVolume).catch((e) =>
      console.warn("Failed to save ambientVolume:", e)
    );
  }, [ambientVolume]);

  // ===== Determine actual volume =====
  const getVolume = () => {
    switch (ambientVolume) {
      case "QUIET":
        return 0.04;
      case "LOUD":
        return 0.15;
      default:
        return 0.08;
    }
  };

  // ===== Handle ambient hum =====
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { sound } = await Audio.Sound.createAsync(
          require("../assets/sounds/radio_hum.mp3"),
          { isLooping: true, volume: getVolume() }
        );
        humSound.current = sound;
        if (mounted && soundEnabled) await sound.playAsync();
      } catch (e) {
        console.warn("Hum load error", e);
      }
    })();

    return () => {
      mounted = false;
      if (humSound.current) humSound.current.unloadAsync();
    };
  }, []);

  // ===== Pause / Resume when toggled =====
  useEffect(() => {
    if (!humSound.current) return;
    (async () => {
      try {
        if (soundEnabled) {
          const status = await humSound.current.getStatusAsync();
          if (!status.isPlaying) await humSound.current.playAsync();
        } else {
          await humSound.current.pauseAsync();
        }
      } catch (e) {
        console.warn("Hum control error", e);
      }
    })();
  }, [soundEnabled]);

  // ===== Fade when volume changes =====
  useEffect(() => {
    if (!humSound.current) return;
    (async () => {
      try {
        const newVol = getVolume();
        const { volume } = await humSound.current.getStatusAsync();
        const steps = 10;
        const diff = newVol - volume;
        for (let i = 1; i <= steps; i++) {
          await humSound.current.setVolumeAsync(volume + (diff * i) / steps);
          await new Promise((r) => setTimeout(r, 50));
        }
      } catch (e) {
        console.warn("Fade volume error", e);
      }
    })();
  }, [ambientVolume]);

  // ===== One-shot click sound =====
  const playClick = async () => {
    if (!soundEnabled) return;
    try {
      const { sound } = await Audio.Sound.createAsync(
        require("../assets/sounds/ui_click.mp3"),
        { volume: 0.3 }
      );
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate((s) => {
        if (s.didJustFinish) sound.unloadAsync();
      });
    } catch (e) {
      console.warn("Click playback error", e);
    }
  };

  // ===== Adjust ambient volume (called from Settings) =====
  const changeAmbientVolume = async (level) => {
    setAmbientVolume(level);
  };

  return (
    <SoundContext.Provider
      value={{
        playClick,
        soundEnabled,
        setSoundEnabled,
        ambientVolume,
        changeAmbientVolume,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export const useSound = () => useContext(SoundContext);