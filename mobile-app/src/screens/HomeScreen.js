import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppButton } from "../components/AppButton.js";
import { BrandHeader } from "../components/BrandHeader.js";
import { Notice } from "../components/Notice.js";
import { Screen } from "../components/Screen.js";
import { colors, spacing } from "../constants/theme.js";

const features = [
  {
    icon: "search-outline",
    title: "Product discovery",
    description: "Search the sample catalog and review product details.",
  },
  {
    icon: "chatbubble-ellipses-outline",
    title: "Shopping chat",
    description: "Refine what you want with the ShopPilot assistant.",
  },
  {
    icon: "cart-outline",
    title: "Budget-aware cart",
    description: "Manage a draft cart and explore its budget options.",
  },
];

export function HomeScreen({
  user,
  authError,
  onLogin,
  onRegister,
  onLogout,
  isLoggingOut,
  onNavigate,
}) {
  return (
    <Screen>
      <BrandHeader
        user={user}
        onLogin={onLogin}
        onLogout={onLogout}
        isLoggingOut={isLoggingOut}
      />
      {authError ? <Notice message={authError} /> : null}
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>AI-POWERED SHOPPING ASSISTANT</Text>
        <Text style={styles.title}>
          Find what fits.{"\n"}
          <Text style={styles.titleAccent}>Skip the endless search.</Text>
        </Text>
        <Text style={styles.description}>
          Explore products, talk through your priorities, and review a draft cart
          with your budget in view.
        </Text>
        <AppButton
          title="Discover products"
          onPress={() => onNavigate("products")}
        />
        {!user ? (
          <AppButton
            title="Create an account"
            variant="outline"
            onPress={onRegister}
          />
        ) : null}
        <View style={styles.sampleNotice}>
          <Text style={styles.sampleText}>
            Product listings use sample catalog data. Cart approval changes
            status only; it is not a purchase.
          </Text>
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>A clearer shopping journey</Text>
        {features.map(({ icon, title, description }) => (
          <View key={title} style={styles.feature}>
            <View style={styles.featureIcon}>
              <Ionicons name={icon} size={20} color={colors.primary} />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>{title}</Text>
              <Text style={styles.featureDescription}>{description}</Text>
            </View>
            <Ionicons name="arrow-forward-outline" size={17} color={colors.secondary} />
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    padding: spacing.lg,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  title: {
    color: colors.foreground,
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 41,
    letterSpacing: -1,
  },
  titleAccent: {
    color: colors.primary,
  },
  description: {
    color: colors.secondary,
    fontSize: 15,
    lineHeight: 23,
  },
  sampleNotice: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sampleText: {
    color: colors.secondary,
    fontSize: 12,
    lineHeight: 18,
  },
  section: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  sectionTitle: {
    marginBottom: spacing.xs,
    color: colors.foreground,
    fontSize: 20,
    fontWeight: "800",
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  featureIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#eef2ff",
  },
  featureText: {
    flex: 1,
    gap: 3,
  },
  featureTitle: {
    color: colors.foreground,
    fontSize: 14,
    fontWeight: "700",
  },
  featureDescription: {
    color: colors.secondary,
    fontSize: 12,
    lineHeight: 18,
  },
});
