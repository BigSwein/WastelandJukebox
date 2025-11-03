// screens/SettingsScreen.js
import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Animated,
  ScrollView,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import { useTerminalStyles } from "../styles/TerminalStyles";
import { useSound } from "../context/SoundContext";
import { useDisplay } from "../context/DisplayContext";
import { useRadio } from "../context/RadioContext";

export default function SettingsScreen({ navigation }) {
  const { changeTheme, activeName, theme } = useTheme();
  const { styles: term } = useTerminalStyles();
  const {
    playClick,
    soundEnabled,
    setSoundEnabled,
    ambientVolume,
    changeAmbientVolume,
  } = useSound();
  const { brightness, changeBrightness, scanlinesEnabled, toggleScanlines } = useDisplay();
  const { source, changeSource } = useRadio();

  const flickerAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [localTheme, setLocalTheme] = useState(activeName);
  const [localBrightness, setLocalBrightness] = useState(brightness < 0.7 ? "Dim" : "Normal");
  const [localAmbient, setLocalAmbient] = useState(ambientVolume);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }).start();
    const flickerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(flickerAnim, { toValue: 0.93, duration: 120, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ])
    );
    flickerLoop.start();
    return () => flickerLoop.stop();
  }, []);

  const safeTheme = theme || { main: "#00FF00" };

  const cycleTheme = () => {
    playClick();
    const themes = ["green", "amber", "blue", "red"];
    const next = (themes.indexOf(localTheme) + 1) % themes.length;
    setLocalTheme(themes[next]);
    changeTheme(themes[next]);
  };

  const cycleBrightness = () => {
    playClick();
    const next = localBrightness === "Normal" ? "Dim" : "Normal";
    setLocalBrightness(next);
    changeBrightness(next === "Dim" ? 0.5 : 0.9);
  };

  const cycleAmbient = () => {
    playClick();
    const levels = ["QUIET", "NORMAL", "LOUD"];
    const next = (levels.indexOf(localAmbient) + 1) % levels.length;
    setLocalAmbient(levels[next]);
    changeAmbientVolume(levels[next]);
  };

  const toggleSound = () => {
    playClick();
    setSoundEnabled(!soundEnabled);
  };

  const cycleScanlines = () => {
    playClick();
    toggleScanlines();
  };

  const cycleSource = () => {
    playClick();
    const next = source === "LOCAL" ? "YOUTUBE" : "LOCAL";
    changeSource(next);
  };

  return (
    <ImageBackground
      source={
        scanlinesEnabled
          ? require("../assets/terminal-overlay.png")
          : require("../assets/terminal-overlay-clean.png")
      }
      style={localStyles.background}
      resizeMode="cover"
    >
      {/* CRT flicker overlay */}
      <Animated.View
        style={[
          localStyles.flickerOverlay,
          { opacity: flickerAnim.interpolate({ inputRange: [0.9, 1], outputRange: [0.95, 1] }) },
        ]}
      />

      <Animated.View style={[localStyles.container, { opacity: fadeAnim }]}>
        <Text style={term.subheader}>=== SETTINGS ===</Text>

        <ScrollView
          style={localStyles.scrollArea}
          contentContainerStyle={localStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity onPress={cycleTheme}>
            <Text style={term.button}>[ CRT COLOR: {localTheme.toUpperCase()} ]</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={cycleBrightness}>
            <Text style={term.button}>[ BRIGHTNESS: {localBrightness.toUpperCase()} ]</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={cycleAmbient}>
            <Text style={term.button}>[ STATIC: {localAmbient.toUpperCase()} ]</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={toggleSound}>
            <Text style={term.button}>[ UI SOUNDS: {soundEnabled ? "ON" : "OFF"} ]</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={cycleScanlines}>
            <Text style={term.button}>[ SCANLINES: {scanlinesEnabled ? "ON" : "OFF"} ]</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={cycleSource}>
            <Text style={term.button}>[ MUSIC SOURCE: {source.toUpperCase()} ]</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              playClick();
              navigation.goBack();
            }}
          >
            <Text style={term.button}>[ BACK ]</Text>
          </TouchableOpacity>
        </ScrollView>

        <View style={localStyles.footerBlock}>
          <Text style={term.footer}>Connecting you to the Wastes...</Text>
          <Text style={term.footer}>Provided by DoomhammerTech, Version 08.15</Text>
        </View>
      </Animated.View>
    </ImageBackground>
  );
}

const localStyles = StyleSheet.create({
  background: { flex: 1 },
  container: { flex: 1, justifyContent: "space-between", alignItems: "center", paddingVertical: 40 },
  scrollArea: { flex: 1, width: "100%" },
  scrollContent: { alignItems: "center", gap: 20, paddingVertical: 20 },
  footerBlock: { alignItems: "center", marginBottom: 20, gap: 2 },
  flickerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(255,255,255,0.03)" },
});

