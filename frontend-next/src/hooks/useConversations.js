"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  createConversation as createConversationRequest,
  getConversation,
  listConversations,
  sendConversationMessage,
} from "@/services/conversation-api";

function mapMessages(conversation) {
  return conversation.messages.map((message, index) => ({
    id: message._id || `${message.role}-${message.createdAt || index}`,
    role: message.role,
    content: message.content,
    createdAt: message.createdAt || null,
    trace: Array.isArray(message.trace) ? message.trace : [],
  }));
}

function conversationSummary(conversation) {
  return {
    _id: conversation._id,
    title: conversation.title || "New Conversation",
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  };
}

function attachResponseMetadata(messages, result) {
  const nextMessages = [...messages];
  const assistantIndex = nextMessages.reduce(
    (lastIndex, message, index) =>
      message.role === "assistant" ? index : lastIndex,
    -1,
  );
  if (assistantIndex < 0) {
    return nextMessages;
  }

  nextMessages[assistantIndex] = {
    ...nextMessages[assistantIndex],
    intent: typeof result.intent === "string" ? result.intent : undefined,
    requiresClarification: result.requiresClarification === true,
    trace: Array.isArray(result.trace)
      ? result.trace
      : nextMessages[assistantIndex].trace,
  };
  return nextMessages;
}

export function useConversations() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isCreatingConversation, setIsCreatingConversation] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [chatError, setChatError] = useState("");

  const activeConversationRef = useRef(null);
  const loadedConversationRef = useRef(null);
  const isLoadingMessagesRef = useRef(false);
  const historyRequestRef = useRef(null);
  const createRequestRef = useRef(null);
  const sendInProgressRef = useRef(false);
  const selectionVersionRef = useRef(0);

  const updateMessages = useCallback((value) => {
    setMessages((current) => {
      const next = typeof value === "function" ? value(current) : value;
      return next;
    });
  }, []);

  const handleUnauthorized = useCallback(
    (error) => {
      if (error?.status !== 401) {
        return;
      }

      refreshUser({ force: true }).catch(() => {});
      router.replace("/login");
    },
    [refreshUser, router],
  );

  const selectConversation = useCallback(
    async (conversationId) => {
      if (
        typeof conversationId !== "string" ||
        ((activeConversationRef.current === conversationId &&
          isLoadingMessagesRef.current) ||
          loadedConversationRef.current === conversationId)
      ) {
        return;
      }

      const requestVersion = ++selectionVersionRef.current;
      loadedConversationRef.current = null;
      activeConversationRef.current = conversationId;
      setActiveConversationId(conversationId);
      updateMessages([]);
      setChatError("");
      isLoadingMessagesRef.current = true;
      setIsLoadingMessages(true);

      try {
        const conversation = await getConversation(conversationId);
        if (requestVersion !== selectionVersionRef.current) {
          return;
        }

        updateMessages(mapMessages(conversation));
        loadedConversationRef.current = conversationId;
        setConversations((current) => [
          conversationSummary(conversation),
          ...current.filter((item) => item._id !== conversationId),
        ]);
      } catch (error) {
        if (requestVersion === selectionVersionRef.current) {
          loadedConversationRef.current = null;
          setChatError(error.message);
          handleUnauthorized(error);
        }
      } finally {
        if (requestVersion === selectionVersionRef.current) {
          isLoadingMessagesRef.current = false;
          setIsLoadingMessages(false);
        }
      }
    },
    [handleUnauthorized, updateMessages],
  );

  const refreshConversations = useCallback(
    ({ openNewest = false } = {}) => {
      if (historyRequestRef.current) {
        return historyRequestRef.current;
      }

      setIsLoadingHistory(true);
      setHistoryError("");

      let request;
      request = (async () => {
        try {
          const history = await listConversations();
          setConversations((current) => {
            const activeId = activeConversationRef.current;
            const activeConversation = activeId
              ? current.find((item) => item._id === activeId)
              : null;
            if (
              activeConversation &&
              !history.some((item) => item._id === activeId)
            ) {
              return [activeConversation, ...history];
            }
            return history;
          });

          if (
            openNewest &&
            !activeConversationRef.current &&
            history.length > 0
          ) {
            await selectConversation(history[0]._id);
          }
        } catch (error) {
          setHistoryError(error.message);
          handleUnauthorized(error);
        } finally {
          setIsLoadingHistory(false);
          if (historyRequestRef.current === request) {
            historyRequestRef.current = null;
          }
        }
      })();
      historyRequestRef.current = request;
      return request;
    },
    [handleUnauthorized, selectConversation],
  );

  useEffect(() => {
    refreshConversations({ openNewest: true });
  }, [refreshConversations]);

  const createNewConversation = useCallback(() => {
    if (createRequestRef.current) {
      return createRequestRef.current;
    }

    setIsCreatingConversation(true);
    setHistoryError("");
    setChatError("");

    let request;
    request = (async () => {
      try {
        const conversation = await createConversationRequest();
        const id = conversation._id;
        selectionVersionRef.current += 1;
        activeConversationRef.current = id;
        loadedConversationRef.current = id;
        setActiveConversationId(id);
        updateMessages([]);
        isLoadingMessagesRef.current = false;
        setIsLoadingMessages(false);
        setConversations((current) => [
          conversationSummary(conversation),
          ...current.filter((item) => item._id !== id),
        ]);
        return id;
      } catch (error) {
        setHistoryError(error.message);
        setChatError(error.message);
        handleUnauthorized(error);
        return null;
      } finally {
        setIsCreatingConversation(false);
        createRequestRef.current = null;
      }
    })();
    createRequestRef.current = request;
    return request;
  }, [handleUnauthorized, updateMessages]);

  const sendMessage = useCallback(
    async (value) => {
      const message = value.trim();
      if (!message || message.length > 2000 || sendInProgressRef.current) {
        return false;
      }

      sendInProgressRef.current = true;
      setIsSending(true);
      setChatError("");

      let conversationId = activeConversationRef.current;
      let pendingMessageId;

      try {
        if (!conversationId) {
          conversationId = await createNewConversation();
        }
        if (!conversationId) {
          return false;
        }

        pendingMessageId = `pending-${Date.now()}`;
        if (activeConversationRef.current === conversationId) {
          updateMessages((current) => [
            ...current,
            {
              id: pendingMessageId,
              role: "user",
              content: message,
              createdAt: new Date().toISOString(),
            },
          ]);
        }

        const result = await sendConversationMessage(conversationId, message);
        if (activeConversationRef.current === conversationId) {
          updateMessages(attachResponseMetadata(mapMessages(result.conversation), result));
        }
        setConversations((current) => [
          conversationSummary(result.conversation),
          ...current.filter((item) => item._id !== conversationId),
        ]);
        refreshConversations();
        return true;
      } catch (error) {
        const isCurrentConversation =
          activeConversationRef.current === conversationId;
        if (pendingMessageId && isCurrentConversation) {
          updateMessages((current) =>
            current.filter((messageItem) => messageItem.id !== pendingMessageId),
          );
        }
        if (isCurrentConversation) {
          setChatError(error.message);
        }
        handleUnauthorized(error);
        return false;
      } finally {
        sendInProgressRef.current = false;
        setIsSending(false);
      }
    },
    [
      createNewConversation,
      handleUnauthorized,
      refreshConversations,
      updateMessages,
    ],
  );

  return {
    conversations,
    activeConversationId,
    activeConversation:
      conversations.find((item) => item._id === activeConversationId) || null,
    messages,
    isLoadingHistory,
    isLoadingMessages,
    isCreatingConversation,
    isSending,
    historyError,
    chatError,
    selectConversation,
    createNewConversation,
    refreshConversations,
    sendMessage,
    clearChatError: () => setChatError(""),
  };
}
