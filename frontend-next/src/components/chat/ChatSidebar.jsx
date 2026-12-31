"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Plus, Search, ShoppingBag, X } from "lucide-react";
import { CartCountLink } from "@/components/cart/CartCountLink";
import { Button } from "@/components/ui/button";
import { ConversationList } from "@/components/chat/ConversationList";
import { useAuth } from "@/hooks/useAuth";
import { useDialogFocus } from "@/components/ui/useDialogFocus";

export function ChatSidebar({
  open,
  onClose,
  conversations,
  activeConversationId,
  isLoadingHistory,
  isCreatingConversation,
  isSending,
  historyError,
  onRetryHistory,
  onNewConversation,
  onSelectConversation,
}) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const closeButtonRef = useRef(null);
  const sidebarRef = useDialogFocus({
    open,
    onClose,
    initialFocusRef: closeButtonRef,
  });
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setLogoutError("");
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace("/login");
    } catch {
      setLogoutError("We couldn't log you out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  const sidebarPosition = open
    ? "fixed inset-y-0 left-0 z-40 flex w-[min(20rem,85vw)] md:relative md:inset-auto md:z-auto md:w-72"
    : "hidden md:relative md:flex md:w-72";

  return (
    <aside
      ref={sidebarRef}
      id="chat-sidebar"
      role={open ? "dialog" : undefined}
      aria-modal={open ? true : undefined}
      aria-label={open ? "Conversation navigation" : "Chat sidebar"}
      tabIndex={open ? -1 : undefined}
      className={`${sidebarPosition} shrink-0 flex-col border-r border-border bg-surface`}
    >
      <div className="flex min-h-[4.5rem] items-center justify-between border-b border-border px-4">
        <Link
          href="/"
          aria-label="ShopPilot home"
          className="inline-flex items-center gap-2 rounded-lg text-base font-semibold tracking-tight text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-white">
            <ShoppingBag size={16} aria-hidden="true" />
          </span>
          ShopPilot
        </Link>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close conversation history"
          className="grid size-9 place-items-center rounded-lg text-text-secondary hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="p-3">
        <Button
          type="button"
          onClick={onNewConversation}
          loading={isCreatingConversation}
          disabled={isSending || isLoadingHistory}
          className="w-full justify-center"
        >
          {!isCreatingConversation && <Plus size={17} aria-hidden="true" />}
          New chat
        </Button>
        <Link
          href="/products"
          onClick={onClose}
          className="mt-2 flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-text-secondary hover:bg-slate-100 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Search size={17} aria-hidden="true" />
          Discover products
        </Link>
        <CartCountLink className="mt-1 w-full justify-start px-3" />
      </div>

      <ConversationList
        conversations={conversations}
        activeConversationId={activeConversationId}
        isLoading={isLoadingHistory}
        error={historyError}
        onRetry={onRetryHistory}
        onSelect={(id) => {
          onSelectConversation(id);
          onClose();
        }}
      />

      <div className="border-t border-border p-3">
        {logoutError && (
          <p
            role="alert"
            aria-live="assertive"
            className="mb-2 rounded-lg bg-error/5 px-2.5 py-2 text-xs leading-5 text-error"
          >
            {logoutError}
          </p>
        )}
        <div className="flex items-center gap-2 rounded-xl px-2 py-2">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-semibold text-text-primary"
          >
            {(user?.fullName || user?.email || "A").charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-text-primary">
            {user?.fullName || user?.email || "Account"}
          </span>
          <Button
            type="button"
            variant="ghost"
            aria-label="Log out"
            title="Log out"
            loading={isLoggingOut}
            onClick={handleLogout}
            className="size-9 shrink-0 px-0 py-0"
          >
            {!isLoggingOut && <LogOut size={17} aria-hidden="true" />}
          </Button>
        </div>
      </div>
    </aside>
  );
}
