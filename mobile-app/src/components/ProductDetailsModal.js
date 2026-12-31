import { useEffect, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppButton } from "./AppButton.js";
import { Notice } from "./Notice.js";
import { colors, spacing } from "../constants/theme.js";
import { formatMinorAmount } from "../utils/format.js";

export function ProductDetailsModal({ product, onClose, onAdd, adding }) {
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => {
    setError("");
    setImageFailed(false);
  }, [product?.id]);

  if (!product) {
    return null;
  }

  async function addProduct() {
    setError("");
    try {
      await onAdd(product);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const image = typeof product.image === "string" ? product.image.trim() : "";
  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ScrollView contentContainerStyle={styles.root}>
        <View style={styles.heading}>
          <Text style={styles.headingText}>Product details</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close product details"
            onPress={onClose}
            style={styles.close}
          >
            <Ionicons name="close" color={colors.foreground} size={20} />
          </Pressable>
        </View>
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
              size={32}
              accessibilityLabel="No product image"
            />
          )}
        </View>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>
          {formatMinorAmount(product.priceMinor, product.currency)}
        </Text>
        {product.category ? (
          <Text style={styles.attribute}>Category · {product.category}</Text>
        ) : null}
        {product.retailer ? (
          <Text style={styles.attribute}>Retailer · {product.retailer}</Text>
        ) : null}
        {product.description ? (
          <Text style={styles.description}>{product.description}</Text>
        ) : null}
        <Notice message={error} />
        <View style={styles.actions}>
          <AppButton title="Add to cart" loading={adding} onPress={addProduct} />
          <AppButton title="Close" variant="outline" onPress={onClose} />
        </View>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headingText: {
    color: colors.foreground,
    fontSize: 19,
    fontWeight: "800",
  },
  close: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  imageBox: {
    height: 220,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: colors.mutedSurface,
  },
  image: {
    width: "80%",
    height: "80%",
  },
  name: {
    color: colors.foreground,
    fontSize: 22,
    fontWeight: "800",
  },
  price: {
    marginTop: spacing.xs,
    color: colors.primary,
    fontSize: 19,
    fontWeight: "800",
  },
  attribute: {
    marginTop: spacing.sm,
    color: colors.secondary,
    fontSize: 14,
  },
  description: {
    marginTop: spacing.md,
    color: colors.foreground,
    fontSize: 15,
    lineHeight: 23,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});
