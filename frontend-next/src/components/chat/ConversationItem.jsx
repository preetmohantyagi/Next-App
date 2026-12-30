import { MessageSquare } from "lucide-react";

function formatDate(value) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function ConversationItem({
  conversation,
  active,
  onSelect,
  disabled,
}) {
  const title =
    conversation.title && conversation.title !== "New Conversation"
      ? conversation.title
      : "New conversation";

  return (
    <button
      type="button"
      onClick={() => onSelect(conversation._id)}
      disabled={disabled}
      aria-current={active ? "page" : undefined}
      className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait ${
        active
          ? "bg-primary/10 text-primary"
          : "text-text-secondary hover:bg-slate-100 hover:text-text-primary"
      }`}
    >
      <MessageSquare
        size={17}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{title}</span>
        <span className="mt-1 block text-xs text-text-secondary">
          {formatDate(conversation.updatedAt || conversation.createdAt)}
        </span>
      </span>
    </button>
  );
}
