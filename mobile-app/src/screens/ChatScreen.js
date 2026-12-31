import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppButton } from "../components/AppButton.js";
import { Notice } from "../components/Notice.js";
import { ProductCard } from "../components/ProductCard.js";
import { Screen } from "../components/Screen.js";
import { colors, spacing } from "../constants/theme.js";
import {
  createConversation,
  getConversation,
  listConversations,
  sendConversationMessage,
} from "../services/shop-api.js";
import { isProduct } from "../utils/format.js";

function mapMessages(conversation) {
  return conversation.messages.map((message, index) => ({
    id: message._id || `${message.role}-${message.createdAt || index}`,
    role: message.role,
    content: message.content,
    createdAt: message.createdAt || null,
    trace: Array.isArray(message.trace) ? message.trace : [],
  }));
}

function summary(conversation) {
  return {
    _id: conversation._id,
    title: conversation.title || "New conversation",
  };
}

export function ChatScreen({ onDetails, onAddProduct, onUnauthorized }) {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [addingProductId, setAddingProductId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const scrollRef = useRef(null);
  const activeIdRef = useRef(null);
  const sendingRef = useRef(false);
  const creatingRef = useRef(false);

  const refreshHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    setError("");
    try {
      const history = await listConversations();
      setConversations((current) => {
        const active = current.find((item) => item._id === activeIdRef.current);
        return active && !history.some((item) => item._id === active._id)
          ? [active, ...history]
          : history;
      });
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.status === 401) {
        onUnauthorized();
      }
    } finally {
      setIsLoadingHistory(false);
    }
  }, [onUnauthorized]);

  const selectConversation = useCallback(
    async (conversationId, knownHistory) => {
      if (conversationId === activeIdRef.current && !knownHistory) {
        return;
      }
      activeIdRef.current = conversationId;
      setActiveId(conversationId);
      setMessages([]);
      setIsLoadingMessages(true);
      setError("");
      try {
        const conversation = await getConversation(conversationId);
        if (activeIdRef.current === conversationId) {
          setMessages(mapMessages(conversation));
          setConversations((current) => [
            summary(conversation),
            ...current.filter((item) => item._id !== conversationId),
          ]);
        }
      } catch (requestError) {
        setError(requestError.message);
        if (requestError.status === 401) {
          onUnauthorized();
        }
      } finally {
        if (activeIdRef.current === conversationId) {
          setIsLoadingMessages(false);
        }
      }
    },
    [onUnauthorized],
  );

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  useEffect(() => {
    if (!activeId && !isLoadingHistory && conversations.length > 0) {
      selectConversation(conversations[0]._id);
    }
  }, [activeId, conversations, isLoadingHistory, selectConversation]);

  async function createNewConversation() {
    if (creatingRef.current) {
      return;
    }
    creatingRef.current = true;
    setIsCreating(true);
    setError("");
    try {
      const conversation = await createConversation();
      activeIdRef.current = conversation._id;
      setActiveId(conversation._id);
      setMessages([]);
      setConversations((current) => [
        summary(conversation),
        ...current.filter((item) => item._id !== conversation._id),
      ]);
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.status === 401) {
        onUnauthorized();
      }
    } finally {
      creatingRef.current = false;
      setIsCreating(false);
    }
  }

  async function sendMessage() {
    const text = draft.trim();
    if (!text || text.length > 2000 || sendingRef.current) {
      return;
    }
    sendingRef.current = true;
    setIsSending(true);
    setError("");
    setFeedback("");
    let conversationId = activeIdRef.current;
    const pendingId = `pending-${Date.now()}`;

    try {
      if (!conversationId) {
        const conversation = await createConversation();
        conversationId = conversation._id;
        activeIdRef.current = conversationId;
        setActiveId(conversationId);
        setConversations((current) => [
          summary(conversation),
          ...current.filter((item) => item._id !== conversationId),
        ]);
      }

      setDraft("");
      setMessages((current) => [
        ...current,
        { id: pendingId, role: "user", content: text, createdAt: new Date().toISOString() },
      ]);
      const result = await sendConversationMessage(conversationId, text);
      if (activeIdRef.current === conversationId) {
        const nextMessages = mapMessages(result.conversation);
        const assistantIndex = nextMessages.reduce(
          (index, message, currentIndex) =>
            message.role === "assistant" ? currentIndex : index,
          -1,
        );
        if (assistantIndex >= 0) {
          const hasProductCandidates = Array.isArray(result.products);
          const products = Array.isArray(result.products)
            ? result.products.filter(isProduct)
            : [];
          nextMessages[assistantIndex] = {
            ...nextMessages[assistantIndex],
            products,
            intent: typeof result.intent === "string" ? result.intent : "",
            showProductEmptyState:
              hasProductCandidates &&
              products.length === 0 &&
              ["shopping", "product_comparison"].includes(result.intent) &&
              result.requiresClarification !== true,
          };
        }
        setMessages(nextMessages);
        setConversations((current) => [
          summary(result.conversation),
          ...current.filter((item) => item._id !== conversationId),
        ]);
      }
      refreshHistory();
    } catch (requestError) {
      if (activeIdRef.current === conversationId) {
        setMessages((current) => current.filter((item) => item.id !== pendingId));
        setError(requestError.message);
      }
      if (requestError.status === 401) {
        onUnauthorized();
      }
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  }

  async function addProduct(product) {
    if (addingProductId) {
      return;
    }
    setAddingProductId(product.id);
    setError("");
    setFeedback("");
    try {
      if (await onAddProduct(product)) {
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
    <Screen scroll={false}>
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text style={styles.eyebrow}>SHOPPILOT CHAT</Text>
          <Text style={styles.title}>Shopping assistant</Text>
        </View>
        <AppButton
          title="New chat"
          compact
          loading={isCreating}
          onPress={createNewConversation}
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.history}
      >
        {isLoadingHistory ? (
          <ActivityIndicator color={colors.primary} />
        ) : conversations.length === 0 ? (
          <Text style={styles.historyHint}>Start a new chat to begin.</Text>
        ) : (
          conversations.map((conversation) => (
            <Pressable
              key={conversation._id}
              accessibilityRole="button"
              accessibilityState={{ selected: activeId === conversation._id }}
              onPress={() => selectConversation(conversation._id)}
              style={[
                styles.conversationChip,
                activeId === conversation._id && styles.conversationActive,
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.conversationLabel,
                  activeId === conversation._id && styles.conversationLabelActive,
                ]}
              >
                {conversation.title}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>

      <Notice message={error} />
      <Notice message={feedback} kind="success" />
      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messageContent}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {isLoadingMessages ? (
          <View style={styles.empty}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.emptyText}>Loading conversation…</Text>
          </View>
        ) : messages.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.botIcon}>
              <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>What are you shopping for?</Text>
            <Text style={styles.emptyText}>
              Share what matters to you and ShopPilot can help narrow the search.
            </Text>
          </View>
        ) : (
          messages.map((message) => {
            const isUser = message.role === "user";
            return (
              <View
                key={message.id}
                accessibilityLabel={isUser ? "Your message" : "ShopPilot response"}
                style={[styles.messageRow, isUser && styles.messageRowUser]}
              >
                {!isUser ? (
                  <View style={styles.avatar}>
                    <Ionicons name="chatbubble-ellipses-outline" size={15} color={colors.primary} />
                  </View>
                ) : null}
                <View style={[styles.messageBody, isUser && styles.messageBodyUser]}>
                  <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
                    <Text style={[styles.messageText, isUser && styles.userText]}>{message.content}</Text>
                  </View>
                  {message.products?.length ? (
                    <View style={styles.recommendations}>
                      <Text style={styles.recommendationTitle}>Product recommendations</Text>
                      {message.products.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onDetails={onDetails}
                          onAdd={addProduct}
                          adding={addingProductId === product.id}
                        />
                      ))}
                      <Text style={styles.disclaimer}>
                        Recommendations use the sample catalog and may not be
                        available after reloading this conversation.
                      </Text>
                    </View>
                  ) : message.showProductEmptyState ? (
                    <Text style={styles.emptyProduct}>
                      No product matches yet. Try adjusting your preferences.
                    </Text>
                  ) : null}
                </View>
                {isUser ? (
                  <View style={[styles.avatar, styles.userAvatar]}>
                    <Ionicons name="person-outline" size={15} color={colors.surface} />
                  </View>
                ) : null}
              </View>
            );
          })
        )}
        {isSending ? <Text style={styles.typing}>ShopPilot is thinking…</Text> : null}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          accessibilityLabel="Message ShopPilot"
          value={draft}
          onChangeText={setDraft}
          placeholder="Describe what you need…"
          placeholderTextColor={colors.secondary}
          multiline
          maxLength={2000}
          editable={!isSending}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: !draft.trim() || isSending, busy: isSending }}
          disabled={!draft.trim() || isSending}
          onPress={sendMessage}
          style={[styles.sendButton, (!draft.trim() || isSending) && styles.sendDisabled]}
        >
          <Ionicons name="send" size={18} color={colors.surface} />
        </Pressable>
      </View>
      <Text style={styles.inputHint}>Up to 2,000 characters · Responses depend on the AI service.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  titleText: {
    flex: 1,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  title: {
    marginTop: 4,
    color: colors.foreground,
    fontSize: 22,
    fontWeight: "800",
  },
  history: {
    minHeight: 50,
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  historyHint: {
    color: colors.secondary,
    fontSize: 12,
  },
  conversationChip: {
    maxWidth: 180,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  conversationActive: {
    borderColor: colors.primary,
    backgroundColor: "#eef2ff",
  },
  conversationLabel: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: "600",
  },
  conversationLabelActive: {
    color: colors.primary,
  },
  messages: {
    flex: 1,
    minHeight: 200,
    marginVertical: spacing.sm,
  },
  messageContent: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  empty: {
    flex: 1,
    minHeight: 240,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    gap: spacing.sm,
  },
  botIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  emptyTitle: {
    color: colors.foreground,
    fontSize: 17,
    fontWeight: "700",
  },
  emptyText: {
    color: colors.secondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  messageRowUser: {
    justifyContent: "flex-end",
  },
  avatar: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.surface,
  },
  userAvatar: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  messageBody: {
    flex: 1,
    maxWidth: "86%",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  messageBodyUser: {
    alignItems: "flex-end",
  },
  bubble: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 17,
  },
  assistantBubble: {
    borderTopLeftRadius: 5,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  userBubble: {
    borderTopRightRadius: 5,
    backgroundColor: colors.primary,
  },
  messageText: {
    color: colors.foreground,
    fontSize: 14,
    lineHeight: 21,
  },
  userText: {
    color: colors.surface,
  },
  recommendations: {
    width: "100%",
    gap: spacing.sm,
  },
  recommendationTitle: {
    color: colors.foreground,
    fontSize: 14,
    fontWeight: "700",
  },
  disclaimer: {
    color: colors.secondary,
    fontSize: 11,
    lineHeight: 17,
  },
  emptyProduct: {
    color: colors.secondary,
    fontSize: 12,
    lineHeight: 18,
  },
  typing: {
    color: colors.secondary,
    fontSize: 12,
    fontStyle: "italic",
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    minHeight: 40,
    paddingHorizontal: spacing.sm,
    paddingVertical: 9,
    color: colors.foreground,
    fontSize: 14,
  },
  sendButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: colors.primary,
  },
  sendDisabled: {
    opacity: 0.45,
  },
  inputHint: {
    marginTop: spacing.xs,
    color: colors.secondary,
    fontSize: 10,
    textAlign: "center",
  },
});
