import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../components/AppButton.js";
import { FormField } from "../components/FormField.js";
import { Notice } from "../components/Notice.js";
import { ProductCard } from "../components/ProductCard.js";
import { Screen } from "../components/Screen.js";
import { colors, spacing } from "../constants/theme.js";
import { searchProducts } from "../services/shop-api.js";

export function ProductsScreen({ onDetails, onAddProduct, onUnauthorized }) {
  const [query, setQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [addingProductId, setAddingProductId] = useState(null);
  const [feedback, setFeedback] = useState("");

  async function submitSearch() {
    const normalizedQuery = query.trim();
    if (!normalizedQuery || isLoading) {
      return;
    }
    setIsLoading(true);
    setError("");
    setFeedback("");
    setSearchedQuery(normalizedQuery);
    try {
      const result = await searchProducts(normalizedQuery);
      setProducts(result.products);
      setNotice(result.notice);
    } catch (requestError) {
      setProducts([]);
      setError(requestError.message);
      if (requestError.status === 401) {
        onUnauthorized();
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function addProduct(product) {
    if (addingProductId) {
      return;
    }
    setAddingProductId(product.id);
    setFeedback("");
    setError("");
    try {
      const added = await onAddProduct(product);
      if (added) {
        setFeedback(`${product.name} added to your cart.`);
      }
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.status === 401) {
        onUnauthorized();
      }
    } finally {
      setAddingProductId(null);
    }
  }

  return (
    <Screen>
      <Text style={styles.eyebrow}>PRODUCT DISCOVERY</Text>
      <Text style={styles.title}>Find products that fit</Text>
      <Text style={styles.subtitle}>Search the sample catalog by name or description.</Text>
      <View style={styles.searchCard}>
        <FormField
          label="Search products"
          value={query}
          onChangeText={setQuery}
          placeholder="Try “headphones”"
          accessibilityHint="Enter a product name or description"
        />
        <AppButton
          title="Search"
          loading={isLoading}
          onPress={submitSearch}
        />
      </View>
      <Notice message={error} />
      <Notice message={feedback} kind="success" />
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.emptyText}>Searching products…</Text>
        </View>
      ) : !searchedQuery ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Start with a search</Text>
          <Text style={styles.emptyText}>
            Enter a product name or description to explore matching products.
          </Text>
        </View>
      ) : products.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No products found</Text>
          <Text style={styles.emptyText}>No products matched “{searchedQuery}”. Try another search.</Text>
        </View>
      ) : (
        <View style={styles.results}>
          {notice ? <Notice message={notice} kind="success" /> : null}
          <Text style={styles.resultCount}>
            {products.length} {products.length === 1 ? "result" : "results"} for {searchedQuery}
          </Text>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onDetails={onDetails}
              onAdd={addProduct}
              adding={addingProductId === product.id}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    marginTop: spacing.sm,
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  title: {
    marginTop: spacing.xs,
    color: colors.foreground,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: spacing.xs,
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 21,
  },
  searchCard: {
    gap: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  centered: {
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  empty: {
    minHeight: 140,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  emptyTitle: {
    color: colors.foreground,
    fontSize: 17,
    fontWeight: "700",
  },
  emptyText: {
    marginTop: spacing.xs,
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  results: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  resultCount: {
    color: colors.secondary,
    fontSize: 13,
  },
});
