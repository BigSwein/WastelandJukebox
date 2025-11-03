// components/LocalPlayer.js
import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ImageBackground, ScrollView } from "react-native";
import * as FileSystem from "expo-file-system";
import { Audio } from "expo-av";
import * as Speech from "expo-speech";
import { useTheme } from "../context/ThemeContext";
import { useDisplay } from "../context/DisplayContext";
import { useSound } from "../context/SoundContext";
import { useTerminalStyles } from "../styles/TerminalStyles";

export default function LocalPlayer({ navigation }) {
  const { theme } = useTheme();
  const { brightness, scanlinesEnabled } = useDisplay();
  const { playClick } = useSound();
  const { styles: term } = useTerminalStyles();

  const [tracks, setTracks] = useState([]);
  const [sound, setSound] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hostEnabled, setHostEnabled] = useState(true);

  // load sample tracks for Snack
  useEffect(() => {
    // in a real app, you’d scan FileSystem.documentDirectory + "Music"
    setTracks([
      { name: "Sample Track 1", uri: require("../assets/sounds/sample1.mp3") },
      { name: "Sample Track 2", uri: require("../assets/sounds/sample2.mp3") },
      { name: "Sample Track 3", uri: require("../assets/sounds/sample3.mp3") },
    ]);
  }, []);

  const playTrack = async (index) => {
    if (!tracks[index]) return;
    try {
      if (sound) await sound.unloadAsync();
      const { sound: newSound } = await Audio.Sound.createAsync(tracks[index].uri);
      setSound(newSound);
      await newSound.playAsync();
      setIsPlaying(true);
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) handleTrackEnd();
      });
    } catch (e) {
      console.warn("Playback error:", e);
    }
  };

  const handleTrackEnd = () => {
    if (hostEnabled) {
      const line = `And that was ${tracks[currentIndex].name}. Stay tuned for more tunes from the wastes.`;
      Speech.speak(line, { onDone: nextTrack });
    } else nextTrack();
  };

  const nextTrack = () => {
    const next = (currentIndex + 1) % tracks.length;
    setCurrentIndex(next);
    playTrack(next);
  };

  const pauseTrack = async () => {
    playClick();
    if (sound) {
      await sound.pauseAsync();
      setIsPlaying(false);
    }
  };

  const resumeTrack = async () => {
    playClick();
    if (sound) {
      await sound.playAsync();
      setIsPlaying(true);
    }
  };

  const stopPlayback = async () => {
    if (sound) await sound.unloadAsync();
    setSound(null);
    setIsPlaying(false);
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
      <View style={styles.container}>
        <Text style={term.subheader}>=== LOCAL ARCHIVE ===</Text>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {tracks.map((track, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                playClick();
                setCurrentIndex(index);
                playTrack(index);
              }}
            >
              <Text
                style={[
                  term.body,
                  { textDecorationLine: index === currentIndex ? "underline" : "none" },
                ]}
              >
                {index === currentIndex && isPlaying ? "▶ " : "  "}
                {track.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.controlBar}>
          <TouchableOpacity onPress={resumeTrack}>
            <Text style={term.button}>[ PLAY ]</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={pauseTrack}>
            <Text style={term.button}>[ PAUSE ]</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={nextTrack}>
            <Text style={term.button}>[ NEXT ]</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              playClick();
              stopPlayback();
              navigation.goBack();
            }}
          >
            <Text style={term.button}>[ BACK ]</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => {
            playClick();
            setHostEnabled(!hostEnabled);
          }}
        >
          <Text style={term.button}>[ HOST: {hostEnabled ? "ON" : "OFF"} ]</Text>
        </TouchableOpacity>

        <View style={styles.footerBlock}>
          <Text style={term.footer}>
            Now Playing: {tracks[currentIndex]?.name || "N/A"}
          </Text>
          <Text style={term.footer}>Provided by DoomhammerTech, Version 08.15</Text>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  container: { flex: 1, justifyContent: "space-between", alignItems: "center", paddingVertical: 40 },
  scrollArea: { flex: 1, width: "100%" },
  scrollContent: { alignItems: "flex-start", gap: 10, paddingHorizontal: 20 },
  controlBar: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    width: "100%",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: "rgba(0,255,0,0.2)",
  },
  footerBlock: { alignItems: "center", marginBottom: 20, gap: 2 },
});