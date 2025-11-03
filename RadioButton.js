// components/RadioButton.js
import React from "react";
import { TouchableOpacity, View, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext"; // ✅ dynamic color
import { useDisplay } from "../context/DisplayContext"; // ✅ brightness support

export default function RadioButton({ selected, onPress }) {
  const { theme } = useTheme();
  const { brightness } = useDisplay();

  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <View
        style={[
          styles.outerCircle,
          {
            borderColor: theme.main,
            shadowColor: theme.accent,
            shadowOpacity: 0.6 * brightness,
          },
        ]}
      >
        {selected && (
          <View
            style={[
              styles.innerCircle,
              {
                backgroundColor: theme.accent,
                opacity: brightness,
              },
            ]}
          />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { padding: 6 },
  outerCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  innerCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});