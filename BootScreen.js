// screens/BootScreen.js
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Animated,
} from 'react-native';
import { useTerminalStyles } from '../styles/TerminalStyles';
import { useSound } from '../context/SoundContext';
export default function BootScreen({ navigation }) {
  const { styles: term } = useTerminalStyles();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const flickerAnim = useRef(new Animated.Value(1)).current;
  const [bootStep, setBootStep] = useState(0);

  useEffect(() => {
    const sequence = [
      'Initializing broadcast protocols...',
      'Tuning frequency...',
      'Establishing uplink...',
      'Loading archives...',
      'System ready.',
      'Press [ POWER ] to continue',
    ];

    const interval = setInterval(() => {
      setBootStep((prev) => {
        if (prev < sequence.length - 1) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 500);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    const flickerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(flickerAnim, {
          toValue: 0.92,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.timing(flickerAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ])
    );
    flickerLoop.start();

    return () => {
      clearInterval(interval);
      flickerLoop.stop();
    };
  }, [fadeAnim]);

  const handlePowerPress = () => {
    navigation.replace('Home');
  };

  const bootLines = [
    'Initializing broadcast protocols...',
    'Tuning frequency...',
    'Establishing uplink...',
    'Loading archives...',
    'System ready.',
    'Press [ POWER ] to continue',
  ];

  return (
    <ImageBackground
      source={require('../assets/terminal-overlay.png')}
      style={localStyles.background}
      resizeMode="cover"
    >
      <Animated.View
        style={[
          localStyles.flickerOverlay,
          {
            opacity: flickerAnim.interpolate({
              inputRange: [0.9, 1],
              outputRange: [0.95, 1],
            }),
          },
        ]}
      />
      <Animated.View style={[localStyles.container, { opacity: fadeAnim }]}>
        <Text style={term.header}>WASTELAND RADIO</Text>

        <View style={localStyles.bootTextContainer}>
          {bootLines.slice(0, bootStep + 1).map((line, index) => (
            <Text
              key={index}
              style={[
                term.body,
                { textAlign: 'center', opacity: index === bootStep ? 1 : 0.8 },
              ]}
            >
              {line}
            </Text>
          ))}
        </View>

        {bootStep >= bootLines.length - 1 && (
          <TouchableOpacity onPress={handlePowerPress}>
            <Text style={term.button}>[ POWER ]</Text>
          </TouchableOpacity>
        )}

        <View style={localStyles.footerBlock}>
          <Text style={term.footer}>Connecting you to the Wastes...</Text>
          <Text style={term.footer}>Provided by DoomhammerTech, Version 08.15</Text>
        </View>
      </Animated.View>
    </ImageBackground>
  );
}

const localStyles = StyleSheet.create({
  background: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, justifyContent: 'space-between', alignItems: 'center', paddingVertical: 80 },
  bootTextContainer: { alignItems: 'center', gap: 4 },
  footerBlock: { alignItems: 'center', marginBottom: 40, gap: 2 },
  flickerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.03)' },
});
