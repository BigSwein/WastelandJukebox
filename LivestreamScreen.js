// screens/LivestreamScreen.js
import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Animated,
  TouchableOpacity,
} from "react-native";
import { useTerminalStyles } from "../styles/TerminalStyles";
import { useSound } from "../context/SoundContext";
import { useTheme } from "../context/ThemeContext";
import { useDisplay } from "../context/DisplayContext";
import { useRadio } from "../context/RadioContext";

export default function LivestreamScreen({ navigation }) {
  const { styles: term } = useTerminalStyles();
  const { playClick } = useSound();
  const { theme } = useTheme();
  const { scanlinesEnabled } = useDisplay();
  const { source } = useRadio();

  const flickerAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const flickerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(flickerAnim, { toValue: 0.93, duration: 120, useNativeDriver: true }),
        Animated.timing(flickerAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ])
    );
    flickerLoop.start();

    Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }).start();

    return () => flickerLoop.stop();
  }, []);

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
      <Animated.View
        style={[
          styles.flickerOverlay,
          { opacity: flickerAnim.interpolate({ inputRange: [0.9, 1], outputRange: [0.95, 1] }) },
        ]}
      />

      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <Text style={term.subheader}>=== SELECT TRANSMISSION MODE ===</Text>

        <TouchableOpacity
          onPress={() => {
            playClick();
            navigation.navigate("RadioPlayer");
          }}
        >
          <Text style={term.button}>[ START {source.toUpperCase()} STREAM ]</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            playClick();
            navigation.goBack();
          }}
        >
          <Text style={term.button}>[ BACK ]</Text>
        </TouchableOpacity>

        <View style={styles.footerBlock}>
          <Text style={term.footer}>Active Source: {source}</Text>
          <Text style={term.footer}>Connecting you to the Wastes...</Text>
          <Text style={term.footer}>Provided by DoomhammerTech, Version 08.15</Text>
        </View>
      </Animated.View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  container: { flex: 1, justifyContent: "space-between", alignItems: "center", paddingVertical: 40 },
  footerBlock: { alignItems: "center", marginBottom: 20, gap: 2 },
  flickerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(255,255,255,0.03)" },
});