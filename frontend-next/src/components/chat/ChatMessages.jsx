"use client";

import { useEffect, useRef } from "react";
import { ChatEmptyState } from "@/components/chat/ChatEmptyState";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { TypingIndicator } from "@/components/chat/TypingIndicator";

export function ChatMessages({
  messages,
  isLoadingMessages,
  isLoadingHistory,
  isSending,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, isSending]);

  if (isLoadingMessages) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-1 items-center justify-center text-sm text-text-secondary"
      >
        Loading conversation…
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        {isLoadingHistory ? (
          <p role="status" className="text-sm text-text-secondary">
            Loading your conversations…
          </p>
        ) : (
          <ChatEmptyState />
        )}
      </div>
    );
  }

  return (
    <div
      role="log"
      aria-label="Conversation messages"
      aria-relevant="additions text"
      className="flex-1 space-y-6 overflow-y-auto px-4 py-6 sm:px-8"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isSending && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
