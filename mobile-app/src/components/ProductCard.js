import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppButton } from "./AppButton.js";
import { colors, spacing } from "../constants/theme.js";
import { formatMinorAmount } from "../utils/format.js";

export function ProductCard({ product, onDetails, onAdd, adding = false }) {
  const image = typeof product.image === "string" ? product.image.trim() : "";
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.imageFrame}>
        {image && !imageFailed ? (
          <Image
            accessibilityLabel={`${product.name} product image`}
            source={{ uri: image }}
            resizeMode="contain"
            style={styles.image}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <Ionicons
            name="image-outline"
            color={colors.secondary}
            size={28}
            accessibilityLabel="No product image"
          />
        )}
      </View>
      <View style={styles.content}>
        <View style={styles.tags}>
          {product.category ? <Text style={styles.tag}>{product.category}</Text> : null}
          {product.retailer ? <Text style={styles.retailer}>{product.retailer}</Text> : null}
        </View>
        <Text numberOfLines={2} style={styles.name}>{product.name}</Text>
        {product.description ? (
          <Text numberOfLines={3} style={styles.description}>{product.description}</Text>
        ) : null}
        <Text style={styles.price}>
          {formatMinorAmount(product.priceMinor, product.currency)}
        </Text>
        <View style={styles.actions}>
          <AppButton title="Details" variant="outline" compact onPress={() => onDetails(product)} />
          <AppButton
            title="Add to cart"
            compact
            loading={adding}
            onPress={() => onAdd(product)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  imageFrame: {
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.mutedSurface,
  },
  image: {
    width: "78%",
    height: "78%",
  },
  content: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  tags: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  tag: {
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#eef2ff",
    color: colors.primary,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  retailer: {
    color: colors.secondary,
    fontSize: 11,
  },
  name: {
    color: colors.foreground,
    fontSize: 16,
    fontWeight: "700",
  },
  description: {
    color: colors.secondary,
    fontSize: 13,
    lineHeight: 19,
  },
  price: {
    color: colors.foreground,
    fontSize: 15,
    fontWeight: "800",
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between",
  },
});
