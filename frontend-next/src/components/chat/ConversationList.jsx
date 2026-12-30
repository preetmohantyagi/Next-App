import { ConversationItem } from "@/components/chat/ConversationItem";

export function ConversationList({
  conversations,
  activeConversationId,
  isLoading,
  error,
  onRetry,
  onSelect,
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
      <div className="mb-3 flex items-center justify-between px-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Recent conversations
        </h2>
        {conversations.length > 0 && (
          <span className="text-xs text-text-secondary">
            {conversations.length}
          </span>
        )}
      </div>

      {error && (
        <div className="mx-1 mb-3 rounded-lg border border-error/20 bg-error/5 p-3">
          <p role="alert" className="text-xs leading-5 text-error">
            {error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 rounded-sm text-xs font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Try again
          </button>
        </div>
      )}

      {isLoading && conversations.length === 0 ? (
        <p role="status" className="px-2 py-4 text-sm text-text-secondary">
          Loading conversations…
        </p>
      ) : conversations.length === 0 && !error ? (
        <p className="px-2 py-4 text-sm leading-5 text-text-secondary">
          Your conversations will appear here.
        </p>
      ) : (
        <ul className="space-y-1">
          {conversations.map((conversation) => (
            <li key={conversation._id}>
              <ConversationItem
                conversation={conversation}
                active={conversation._id === activeConversationId}
                onSelect={onSelect}
                disabled={isLoading}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
