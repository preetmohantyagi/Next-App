import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../constants/theme.js";

export function Notice({ message, kind = "error" }) {
  if (!message) {
    return null;
  }

  const color = kind === "success" ? colors.success : colors.error;
  return (
    <View accessibilityRole="alert" style={[styles.box, { borderColor: `${color}33` }]}>
      <Text style={[styles.text, { color }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  text: {
    fontSize: 14,
    lineHeight: 21,
  },
});
