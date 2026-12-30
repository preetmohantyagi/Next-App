"use client";

import { useRef, useState } from "react";
import { ArrowUp, CornerDownLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ChatInput({ disabled, isSending, onSend, onClearError }) {
  const [value, setValue] = useState("");
  const formRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const message = value.trim();
    if (!message || disabled || isSending) {
      return;
    }

    const sent = await onSend(message);
    if (sent) {
      setValue("");
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-3xl"
    >
      <label htmlFor="chat-message" className="sr-only">
        Message ShopPilot
      </label>
      <div className="flex items-end gap-2 rounded-2xl border border-border bg-surface p-2 shadow-sm focus-within:ring-2 focus-within:ring-primary/20">
        <textarea
          id="chat-message"
          name="message"
          rows={1}
          maxLength={2000}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            onClearError();
          }}
          onKeyDown={handleKeyDown}
          disabled={disabled || isSending}
          placeholder="Ask about something you want to buy…"
          className="max-h-36 min-h-11 flex-1 resize-y rounded-xl bg-transparent px-3 py-2.5 text-sm leading-6 text-text-primary outline-none placeholder:text-text-secondary disabled:cursor-not-allowed"
          aria-describedby="chat-input-hint"
        />
        <Button
          type="submit"
          aria-label="Send message"
          loading={isSending}
          disabled={disabled || !value.trim()}
          className="size-11 shrink-0 rounded-xl px-0 py-0"
        >
          {!isSending && <ArrowUp size={19} aria-hidden="true" />}
        </Button>
      </div>
      <div
        id="chat-input-hint"
        className="flex items-center justify-between gap-3 px-2 pt-2 text-xs text-text-secondary"
      >
        <span>ShopPilot can make mistakes. Check important details.</span>
        <span className="hidden items-center gap-1 sm:inline-flex">
          <CornerDownLeft size={13} aria-hidden="true" />
          Enter to send · Shift+Enter for a new line
        </span>
      </div>
    </form>
  );
}
