import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppButton } from "../components/AppButton.js";
import { CartItemCard } from "../components/CartItemCard.js";
import { FormField } from "../components/FormField.js";
import { Notice } from "../components/Notice.js";
import { Screen } from "../components/Screen.js";
import { colors, spacing } from "../constants/theme.js";
import {
  approveCart,
  clearCart,
  getCart,
  getCartSummary,
  optimizeCart,
  removeCartItem,
  updateCartItem,
} from "../services/shop-api.js";
import { formatMinorAmount, parseBudgetMinor } from "../utils/format.js";

export function CartScreen({ onUnauthorized, onCartCountChange }) {
  const [cart, setCart] = useState(null);
  const [summary, setSummary] = useState(null);
  const [budget, setBudget] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [approvalOpen, setApprovalOpen] = useState(false);
  const mutationRef = useRef(false);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [nextCart, nextSummary] = await Promise.all([
        getCart(),
        getCartSummary(),
      ]);
      setCart(nextCart);
      setSummary(nextSummary);
      onCartCountChange(nextSummary.itemCount);
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.status === 401) {
        onUnauthorized();
      }
    } finally {
      setIsLoading(false);
    }
  }, [onCartCountChange, onUnauthorized]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function runMutation(operation, successMessage = "") {
    if (mutationRef.current) {
      return false;
    }
    mutationRef.current = true;
    setIsMutating(true);
    setError("");
    setNotice("");
    try {
      await operation();
      if (successMessage) {
        setNotice(successMessage);
      }
      await refresh();
      return true;
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.status === 401) {
        onUnauthorized();
      }
      return false;
    } finally {
      mutationRef.current = false;
      setIsMutating(false);
    }
  }

  function confirmClear() {
    Alert.alert(
      "Clear draft cart?",
      "This removes every item from your current draft cart.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear cart",
          style: "destructive",
          onPress: () => runMutation(clearCart, "Your draft cart is empty."),
        },
      ],
    );
  }

  async function submitOptimization() {
    const budgetMinor = parseBudgetMinor(budget);
    if (budgetMinor === null) {
      setError("Enter a budget greater than ₹0 with up to two decimal places.");
      return;
    }
    await runMutation(
      () => optimizeCart(budgetMinor),
      "Optimization was applied to your draft cart. Review the updated items before approving.",
    );
  }

  async function confirmApproval() {
    if (mutationRef.current || isApproved) {
      return;
    }
    mutationRef.current = true;
    setIsMutating(true);
    setError("");
    setNotice("");
    try {
      const approvedCart = await approveCart();
      setCart(approvedCart);
      setNotice("Cart approved. This does not place an order or make a payment.");
      setApprovalOpen(false);
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.status === 401) {
        onUnauthorized();
      }
    } finally {
      mutationRef.current = false;
      setIsMutating(false);
    }
  }

  const items = Array.isArray(cart?.items) ? cart.items : [];
  const isApproved = cart?.status === "APPROVED";

  return (
    <>
      <Screen>
        <Text style={styles.eyebrow}>CART MANAGEMENT</Text>
        <Text style={styles.title}>Your cart</Text>
        <Text style={styles.subtitle}>
          Manage a draft cart. Approval changes its status only; it is not a purchase.
        </Text>
        <Notice message={error} />
        <Notice message={notice} kind="success" />
        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.muted}>Loading your cart…</Text>
          </View>
        ) : (
          <>
            {isApproved ? (
              <View style={styles.approved}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={22}
                  color={colors.success}
                />
                <View style={styles.approvedText}>
                  <Text style={styles.approvedTitle}>Cart approved</Text>
                  <Text style={styles.muted}>
                    The backend marked this cart APPROVED. This is not a
                    purchase, and the approved cart cannot be retrieved after
                    reload with the current backend.
                  </Text>
                </View>
              </View>
            ) : null}
            {items.length > 0 ? (
              <View style={styles.itemList}>
                <View style={styles.itemsHeader}>
                  <Text style={styles.sectionTitle}>Draft items</Text>
                  {!isApproved ? (
                    <AppButton
                      title="Clear"
                      variant="outline"
                      compact
                      disabled={isMutating}
                      onPress={confirmClear}
                    />
                  ) : null}
                </View>
                {items.map((item) => (
                  <CartItemCard
                    key={item.productId}
                    item={item}
                    disabled={isMutating || isApproved}
                    onUpdate={(productId, quantity) =>
                      runMutation(() => updateCartItem(productId, quantity))
                    }
                    onRemove={(productId) =>
                      runMutation(() => removeCartItem(productId))
                    }
                  />
                ))}
              </View>
            ) : (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Your cart is empty</Text>
                <Text style={styles.muted}>
                  Add products from discovery or chat recommendations to get started.
                </Text>
              </View>
            )}

            {summary ? (
              <View style={styles.summary}>
                <Text style={styles.sectionTitle}>Cart summary</Text>
                <SummaryRow label="Items" value={String(summary.itemCount)} />
                <SummaryRow label="Cart total" value={formatMinorAmount(summary.totalMinor)} />
                <SummaryRow label="Budget" value={formatMinorAmount(summary.budgetMinor)} />
                <SummaryRow label="Remaining" value={formatMinorAmount(summary.remainingMinor)} />
              </View>
            ) : null}

            {!isApproved ? (
              <View style={styles.optimizer}>
                <Text style={styles.sectionTitle}>Optimize for a budget</Text>
                <Text style={styles.muted}>
                  Enter an amount in INR. Optimization immediately changes your
                  draft cart; review the result before approving.
                </Text>
                <FormField
                  label="Budget (INR)"
                  value={budget}
                  onChangeText={setBudget}
                  placeholder="For example, 15000.00"
                  keyboardType="decimal-pad"
                />
                <AppButton
                  title="Optimize draft cart"
                  loading={isMutating}
                  disabled={items.length === 0}
                  onPress={submitOptimization}
                />
              </View>
            ) : null}

            {items.length > 0 && !isApproved ? (
              <AppButton
                title="Review and approve"
                disabled={isMutating}
                onPress={() => setApprovalOpen(true)}
              />
            ) : null}
          </>
        )}
      </Screen>
      <Modal
        visible={approvalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setApprovalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Approve this cart?</Text>
            <Text style={styles.muted}>
              This marks the cart APPROVED. It does not place an order or make a payment.
            </Text>
            <AppButton
              title="Approve cart"
              loading={isMutating}
              onPress={confirmApproval}
            />
            <AppButton
              title="Cancel"
              variant="outline"
              disabled={isMutating}
              onPress={() => setApprovalOpen(false)}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

function SummaryRow({ label, value }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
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
    marginTop: 4,
    color: colors.foreground,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 21,
  },
  loading: {
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  muted: {
    color: colors.secondary,
    fontSize: 13,
    lineHeight: 20,
  },
  approved: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "#bbf7d0",
    borderRadius: 14,
    backgroundColor: "#f0fdf4",
  },
  approvedText: {
    flex: 1,
    gap: 3,
  },
  approvedTitle: {
    color: colors.success,
    fontSize: 15,
    fontWeight: "800",
  },
  itemList: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  itemsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: colors.foreground,
    fontSize: 16,
    fontWeight: "800",
  },
  empty: {
    alignItems: "center",
    padding: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  emptyTitle: {
    color: colors.foreground,
    fontSize: 16,
    fontWeight: "700",
  },
  summary: {
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  summaryValue: {
    color: colors.foreground,
    fontSize: 13,
    fontWeight: "700",
  },
  optimizer: {
    gap: spacing.md,
    marginVertical: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: "#0f172a80",
  },
  modal: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  modalTitle: {
    color: colors.foreground,
    fontSize: 20,
    fontWeight: "800",
  },
});
