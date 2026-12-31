import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing } from "../constants/theme.js";

export function BrandHeader({ user, onLogin, onLogout, isLoggingOut }) {
  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <View style={styles.mark}>
          <Ionicons name="bag-handle-outline" size={18} color={colors.surface} />
        </View>
        <Text style={styles.name}>ShopPilot</Text>
      </View>
      {user ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          disabled={isLoggingOut}
          onPress={onLogout}
          style={styles.accountButton}
        >
          <Text style={styles.accountText}>
            {isLoggingOut ? "Logging out…" : "Log out"}
          </Text>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open login"
          onPress={onLogin}
          style={styles.accountButton}
        >
          <Text style={styles.accountText}>Login</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  mark: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    color: colors.foreground,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  accountButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  accountText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
});
