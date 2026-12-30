import { Sparkles } from "lucide-react";

export function ChatEmptyState() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Sparkles size={24} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-2xl font-semibold tracking-tight text-text-primary">
        What are you shopping for?
      </h2>
      <p className="mt-3 text-sm leading-6 text-text-secondary">
        Tell ShopPilot what you need, what matters most, and any budget you have
        in mind. You can refine your request as the conversation goes.
      </p>
    </div>
  );
}
