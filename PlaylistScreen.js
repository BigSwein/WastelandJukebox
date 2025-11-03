// screens/PlaylistScreen.js
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Animated,
  ScrollView,
} from "react-native";
import { useTerminalStyles } from "../styles/TerminalStyles";
import { useSound } from "../context/SoundContext";
import { useDisplay } from "../context/DisplayContext";

export default function PlaylistScreen({ navigation }) {
  const { styles: term } = useTerminalStyles();
  const { playClick } = useSound();
  const { brightness, scanlinesEnabled } = useDisplay();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const flickerAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const playlist = [
    "Ain’t That a Kick in the Head – Dean Martin",
    "Johnny Guitar – Peggy Lee",
    "I Don’t Want to Set the World on Fire – The Ink Spots",
    "Rocket 69 – Connie Allen",
    "Crawl Out Through the Fallout – Sheldon Allman",
    "Butcher Pete – Roy Brown",
    "Maybe – The Ink Spots",
    "Uranium Fever – Elton Britt",
    "Into Each Life Some Rain Must Fall – Ella Fitzgerald & The Ink Spots",
    "Orange Colored Sky – Nat King Cole",
    "Atom Bomb Baby – The Five Stars",
    "Anything Goes – Cole Porter",
  ];

  // === animations ===
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flickerAnim, { toValue: 0.93, duration: 120, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ])
    );
    loop.start();

    Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }).start();

    return () => loop.stop();
  }, []);

  // === handlers ===
  const handlePlay = () => {
    playClick();
    setIsPlaying(true);
  };

  const handlePause = () => {
    playClick();
    setIsPlaying(false);
  };

  const handleSelectTrack = (index) => {
    playClick();
    setCurrentIndex(index);
    setIsPlaying(true);
  };

  return (
    <ImageBackground
      source={
        scanlinesEnabled
          ? require("../assets/terminal-overlay.png")
          : require("../assets/terminal-overlay-clean.png")
      }
      style={styles.background}
      resizeMode="cover"
    >
      {/* brightness overlay */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFillObject,
          { backgroundColor: "rgba(255,255,255,0.08)", opacity: brightness * 0.5 },
        ]}
      />

      {/* flicker overlay */}
      <Animated.View
        style={[
          styles.flickerOverlay,
          { opacity: flickerAnim.interpolate({ inputRange: [0.9, 1], outputRange: [0.95, 1] }) },
        ]}
      />

      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* === HEADER === */}
        <Text style={term.subheader}>=== MUSIC ARCHIVE ===</Text>

        {/* === SCROLLABLE SONG LIST === */}
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {playlist.map((track, index) => (
            <TouchableOpacity key={index} onPress={() => handleSelectTrack(index)}>
              <Text
                style={[
                  term.body,
                  styles.trackText,
                  index === currentIndex && styles.activeTrack,
                ]}
              >
                {index === currentIndex ? (isPlaying ? "▶ " : "❚❚ ") : "  "}
                {track}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* === FIXED CONTROL BAR === */}
        <View style={styles.controlBar}>
          <TouchableOpacity onPress={handlePlay}>
            <Text style={term.button}>[ PLAY ]</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handlePause}>
            <Text style={term.button}>[ PAUSE ]</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              playClick();
              navigation.goBack();
            }}
          >
            <Text style={term.button}>[ BACK ]</Text>
          </TouchableOpacity>
        </View>

        {/* === FOOTER === */}
        <View style={styles.footerBlock}>
          <Text style={term.footer}>
            Now Playing: {playlist[currentIndex].toUpperCase()}
          </Text>
          <Text style={term.footer}>Provided by DoomhammerTech, Version 08.15</Text>
        </View>
      </Animated.View>
    </ImageBackground>
  );
}

// === STYLES ===
const styles = StyleSheet.create({
  background: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 40,
  },
  scrollArea: { flex: 1, width: "100%" },
  scrollContent: {
    alignItems: "flex-start",
    justifyContent: "flex-start",
    paddingHorizontal: 20,
    gap: 8,
    paddingVertical: 10,
  },
  trackText: {
    textAlign: "left",
  },
  activeTrack: {
    textDecorationLine: "underline",
  },
  controlBar: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    width: "100%",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: "rgba(0,255,0,0.2)",
  },
  footerBlock: { alignItems: "center", marginBottom: 20, gap: 2 },
  flickerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
});