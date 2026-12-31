import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing } from "../constants/theme.js";
import { formatMinorAmount } from "../utils/format.js";

export function CartItemCard({ item, disabled, onUpdate, onRemove }) {
  const image = typeof item.image === "string" ? item.image.trim() : "";
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.imageBox}>
          {image && !imageFailed ? (
            <Image
              source={{ uri: image }}
              resizeMode="contain"
              style={styles.image}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <Ionicons
              name="image-outline"
              color={colors.secondary}
              size={22}
              accessibilityLabel="No product image"
            />
          )}
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          {item.retailer ? <Text style={styles.retailer}>{item.retailer}</Text> : null}
          <Text style={styles.price}>{formatMinorAmount(item.priceMinor)}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <View style={styles.quantity}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Decrease ${item.name} quantity`}
            accessibilityState={{ disabled: disabled || item.quantity <= 1 }}
            disabled={disabled || item.quantity <= 1}
            onPress={() => onUpdate(item.productId, item.quantity - 1)}
            style={styles.quantityButton}
          >
            <Ionicons name="remove-outline" size={15} color={colors.foreground} />
          </Pressable>
          <Text accessibilityLabel={`Quantity ${item.quantity}`} style={styles.quantityText}>
            {item.quantity}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Increase ${item.name} quantity`}
            accessibilityState={{ disabled: disabled || item.quantity >= 10 }}
            disabled={disabled || item.quantity >= 10}
            onPress={() => onUpdate(item.productId, item.quantity + 1)}
            style={styles.quantityButton}
          >
            <Ionicons name="add-outline" size={15} color={colors.foreground} />
          </Pressable>
        </View>
        <View style={styles.lineTotal}>
          <Text style={styles.totalLabel}>Line total</Text>
          <Text style={styles.totalAmount}>{formatMinorAmount(item.priceMinor * item.quantity)}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.name}`}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() => onRemove(item.productId)}
          style={styles.remove}
        >
          <Ionicons name="trash-outline" size={16} color={colors.error} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  top: {
    flexDirection: "row",
    gap: spacing.md,
  },
  imageBox: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: colors.mutedSurface,
  },
  image: {
    width: "80%",
    height: "80%",
  },
  info: {
    flex: 1,
    justifyContent: "center",
    gap: 4,
  },
  name: {
    color: colors.foreground,
    fontSize: 14,
    fontWeight: "700",
  },
  retailer: {
    color: colors.secondary,
    fontSize: 12,
  },
  price: {
    color: colors.foreground,
    fontSize: 13,
    fontWeight: "700",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  quantity: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  quantityButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  quantityText: {
    minWidth: 20,
    color: colors.foreground,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
  lineTotal: {
    flex: 1,
    alignItems: "flex-end",
  },
  totalLabel: {
    color: colors.secondary,
    fontSize: 10,
  },
  totalAmount: {
    marginTop: 2,
    color: colors.foreground,
    fontSize: 12,
    fontWeight: "700",
  },
  remove: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#fef2f2",
  },
});
