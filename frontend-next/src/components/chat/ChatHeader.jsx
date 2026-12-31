import Link from "next/link";
import { Menu, Search, Sparkles } from "lucide-react";
import { CartCountLink } from "@/components/cart/CartCountLink";

export function ChatHeader({ title, onOpenSidebar, sidebarOpen }) {
  return (
    <header className="flex min-h-[4.5rem] items-center gap-3 border-b border-border bg-surface px-4 sm:px-6">
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Open conversation history"
        aria-controls="chat-sidebar"
        aria-expanded={sidebarOpen}
        className="grid size-10 shrink-0 place-items-center rounded-lg text-text-secondary hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden"
      >
        <Menu size={20} aria-hidden="true" />
      </button>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <Sparkles size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-text-primary">
          ShopPilot Assistant
        </p>
        <p className="truncate text-xs text-text-secondary">
          {title || "Your AI shopping companion"}
        </p>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <Link
          href="/products"
          aria-label="Discover products"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-3"
        >
          <Search size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Discover products</span>
        </Link>
        <CartCountLink className="px-2 sm:px-3" />
        <span className="hidden rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success lg:inline-flex">
          Ready to help
        </span>
      </div>
    </header>
  );
}
