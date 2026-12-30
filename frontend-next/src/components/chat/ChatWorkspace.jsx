"use client";

import { useState } from "react";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { ChatInput } from "@/components/chat/ChatInput";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { useConversations } from "@/hooks/useConversations";

export function ChatWorkspace() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const {
    conversations,
    activeConversationId,
    activeConversation,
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
    clearChatError,
  } = useConversations();

  const inputDisabled =
    isCreatingConversation ||
    isLoadingMessages ||
    (isLoadingHistory && !activeConversationId);

  return (
    <div className="flex h-dvh min-h-[32rem] overflow-hidden bg-background">
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close conversation history"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/30 md:hidden"
        />
      )}
      <ChatSidebar
        open={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        isLoadingHistory={isLoadingHistory}
        isCreatingConversation={isCreatingConversation}
        isSending={isSending}
        historyError={historyError}
        onRetryHistory={() => refreshConversations()}
        onNewConversation={async () => {
          const id = await createNewConversation();
          if (id) {
            setIsSidebarOpen(false);
          }
        }}
        onSelectConversation={selectConversation}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          title={activeConversation?.title}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          sidebarOpen={isSidebarOpen}
        />
        <ChatMessages
          messages={messages}
          isLoadingMessages={isLoadingMessages}
          isLoadingHistory={isLoadingHistory}
          isSending={isSending}
        />
        <div className="shrink-0 border-t border-border bg-background px-3 py-3 sm:px-6 sm:py-4">
          {chatError && (
            <div className="mx-auto mb-3 flex max-w-3xl items-start justify-between gap-3 rounded-xl border border-error/20 bg-error/5 px-3 py-2.5">
              <p role="alert" aria-live="assertive" className="text-sm text-error">
                {chatError}
              </p>
              <button
                type="button"
                onClick={clearChatError}
                aria-label="Dismiss message error"
                className="rounded-sm px-1 text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
              >
                ×
              </button>
            </div>
          )}
          <ChatInput
            disabled={inputDisabled}
            isSending={isSending}
            onSend={sendMessage}
            onClearError={clearChatError}
          />
        </div>
      </main>
    </div>
  );
}
