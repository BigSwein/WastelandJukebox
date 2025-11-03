// screens/HomeScreen.js
import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
  Animated,
  ScrollView,
} from "react-native";
import { useTerminalStyles } from "../styles/TerminalStyles";
import { useSound } from "../context/SoundContext";
import { useDisplay } from "../context/DisplayContext";
import { Audio } from "expo-av";

export default function HomeScreen({ navigation }) {
  const { styles: term } = useTerminalStyles();
  const { playClick } = useSound();
  const { brightness, scanlinesEnabled } = useDisplay();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [shuttingDown, setShuttingDown] = useState(false);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start();
  }, []);

  const playPowerDown = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require("../assets/sounds/powerdown.mp3"),
        { volume: 0.3 }
      );
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate((s) => {
        if (s.didJustFinish) sound.unloadAsync();
      });
    } catch (e) {
      console.warn("Power down sound failed", e);
    }
  };

  const handleExit = async () => {
    setShuttingDown(true);
    playPowerDown();
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 1000,
      useNativeDriver: true,
    }).start(() => {
      navigation.replace("Boot");
      setTimeout(() => setShuttingDown(false), 1000);
    });
  };

  if (shuttingDown) {
    return (
      <View style={[styles.background, { backgroundColor: "black" }]}>
        <Text style={[term.subheader, { color: "#00FF00" }]}>
          Powering down...
        </Text>
      </View>
    );
  }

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
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* Fixed Header */}
        <Text style={term.header}>WASTELAND RADIO</Text>

        {/* Scrollable middle */}
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            onPress={() => {
              playClick();
              navigation.navigate("Livestream");
            }}
          >
            <Text style={term.button}>[ LIVESTREAM ]</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              playClick();
              navigation.navigate("Playlist");
            }}
          >
            <Text style={term.button}>[ MUSIC ARCHIVE ]</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              playClick();
              navigation.navigate("Settings");
            }}
          >
            <Text style={term.button}>[ SETTINGS ]</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              playClick();
              handleExit();
            }}
          >
            <Text style={[term.button, { color: "#FF3333" }]}>[ EXIT ]</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Fixed Footer */}
        <View style={styles.footerBlock}>
          <Text style={term.footer}>Connecting you to the Wastes...</Text>
          <Text style={term.footer}>Provided by DoomhammerTech, Version 08.15</Text>
        </View>
      </Animated.View>
    </ImageBackground>
  );
}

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
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    paddingVertical: 40,
  },
  footerBlock: { alignItems: "center", marginBottom: 20, gap: 2 },
});