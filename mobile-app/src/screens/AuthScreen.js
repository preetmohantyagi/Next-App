import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "../components/AppButton.js";
import { FormField } from "../components/FormField.js";
import { Notice } from "../components/Notice.js";
import { Screen } from "../components/Screen.js";
import { colors, spacing } from "../constants/theme.js";

export function AuthScreen({
  mode,
  loading,
  error,
  notice,
  onSubmit,
  onSwitchMode,
  onBack,
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const isRegister = mode === "register";

  async function submit() {
    if (isRegister && !name.trim()) {
      return onSubmit({ error: "Enter your name." });
    }
    if (!email.trim() || !password) {
      return onSubmit({ error: "Enter your email and password." });
    }
    return onSubmit({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });
  }

  return (
    <Screen>
      <Text style={styles.back} onPress={onBack} accessibilityRole="button">
        ‹  Back to ShopPilot
      </Text>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>{isRegister ? "GET STARTED" : "WELCOME BACK"}</Text>
        <Text style={styles.title}>{isRegister ? "Create your account" : "Log in"}</Text>
        <Text style={styles.subtitle}>
          {isRegister
            ? "Sign up to save conversations and manage your cart."
            : "Sign in to continue your ShopPilot journey."}
        </Text>
        {notice ? <Notice message={notice} kind="success" /> : null}
        {error ? <Notice message={error} /> : null}
        <View style={styles.fields}>
          {isRegister ? (
            <FormField
              label="Full name"
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              autoCapitalize="words"
            />
          ) : null}
          <FormField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
          />
          <FormField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
          />
          <AppButton
            title={isRegister ? "Create account" : "Log in"}
            loading={loading}
            onPress={submit}
          />
        </View>
        <Text style={styles.switchPrompt}>
          {isRegister ? "Already have an account? " : "New to ShopPilot? "}
          <Text style={styles.switchLink} onPress={onSwitchMode} accessibilityRole="button">
            {isRegister ? "Log in" : "Create account"}
          </Text>
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    marginBottom: spacing.md,
    color: colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  title: {
    marginTop: -spacing.sm,
    color: colors.foreground,
    fontSize: 27,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: -spacing.sm,
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 21,
  },
  fields: {
    gap: spacing.md,
  },
  switchPrompt: {
    color: colors.secondary,
    fontSize: 13,
    textAlign: "center",
  },
  switchLink: {
    color: colors.primary,
    fontWeight: "700",
  },
});
