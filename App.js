// App.js
import * as React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { Animated, Easing } from "react-native";
import { enableScreens } from "react-native-screens";
import { Audio } from "expo-av";
import { useFonts } from "expo-font";
import AppLoading from "expo-app-loading";

import BootScreen from "./screens/BootScreen";
import HomeScreen from "./screens/HomeScreen";
import PlaylistScreen from "./screens/PlaylistScreen";
import SettingsScreen from "./screens/SettingsScreen";
import LivestreamScreen from "./screens/LivestreamScreen";
import RadioPlayerScreen from "./screens/RadioplayerScreen";

import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { SoundProvider } from "./context/SoundContext";
import { DisplayProvider } from "./context/DisplayContext";
import { RadioProvider } from "./context/RadioContext"; // ✅ ADD THIS

enableScreens(true);
const Stack = createStackNavigator();

function ThemedNavigator() {
  const { theme } = useTheme();

  const pipBoyTransition = ({ current, closing, layouts }) => {
    const translateX = current.progress.interpolate({
      inputRange: [0, 1],
      outputRange: closing
        ? [-layouts.screen.width, 0]
        : [layouts.screen.width, 0],
    });

    const opacity = current.progress.interpolate({
      inputRange: [0, 0.3, 1],
      outputRange: [0, 0.85, 1],
    });

    const flashOpacity = current.progress.interpolate({
      inputRange: [0, 0.15, 0.3, 1],
      outputRange: [0, 0.7, 0, 0],
    });

    const background = theme ? theme.background : "rgba(0,255,0,0.05)";
    const overlayColor = theme ? theme.accent + "55" : "rgba(0,255,0,0.25)";

    return {
      cardStyle: {
        transform: [{ translateX }],
        opacity,
        backgroundColor: background,
      },
      overlayStyle: {
        backgroundColor: overlayColor,
        opacity: flashOpacity,
      },
    };
  };

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        gestureDirection: "horizontal",
        cardStyleInterpolator: pipBoyTransition,
        transitionSpec: {
          open: {
            animation: "timing",
            config: {
              duration: 800,
              easing: Easing.out(Easing.poly(4)),
              useNativeDriver: true,
            },
          },
          close: {
            animation: "timing",
            config: {
              duration: 800,
              easing: Easing.out(Easing.poly(4)),
              useNativeDriver: true,
            },
          },
        },
      }}
    >
      <Stack.Screen name="Boot" component={BootScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Playlist" component={PlaylistScreen} />
      <Stack.Screen name="Livestream" component={LivestreamScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="RadioPlayer" component={RadioPlayerScreen} /> {/* optional */}
    </Stack.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    VT323: require("./assets/fonts/VT323-Regular.ttf"),
  });
  if (!fontsLoaded) return <AppLoading />;

  return (
    // ✅ wrap everything in RadioProvider
    <RadioProvider>
      <SoundProvider>
        <DisplayProvider>
          <ThemeProvider>
            <NavigationContainer>
              <ThemedNavigator />
            </NavigationContainer>
          </ThemeProvider>
        </DisplayProvider>
      </SoundProvider>
    </RadioProvider>
  );
}