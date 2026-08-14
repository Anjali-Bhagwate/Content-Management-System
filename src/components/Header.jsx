import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Bell, ChevronRight, Menu } from "lucide-react";
import { toast } from "sonner";
import SearchBar from "@/components/SearchBar";
import { useApp } from "@/store/AppProvider";
import { timingState } from "@/lib/contentUtils";

export default function Header({ title, breadcrumb = [], onMenuClick }) {
  const { user, items } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const delayedCount = items.filter((item) => timingState(item) === "delayed").length;

  const submit = (event) => {
    event.preventDefault();
    navigate({ to: "/content", search: { q: query || undefined } });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="grid size-9 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
        >
          <Menu className="size-4" />
        </button>

        <div className="min-w-0 flex-1">
          <nav className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
            <span>Portal</span>
            {breadcrumb.map((crumb) => (
              <span key={crumb} className="flex items-center gap-1">
                <ChevronRight className="size-3" />
                <span className="text-foreground">{crumb}</span>
              </span>
            ))}
          </nav>
          <h1 className="truncate text-base font-semibold tracking-tight">{title}</h1>
        </div>

        <form onSubmit={submit} className="hidden md:block md:w-64 xl:w-80">
          <SearchBar value={query} onChange={setQuery} />
        </form>

        <button
          type="button"
          onClick={() =>
            toast(
              delayedCount
                ? `${delayedCount} item${delayedCount > 1 ? "s" : ""} need attention`
                : "You're all caught up",
            )
          }
          aria-label="Notifications"
          className="relative grid size-9 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Bell className="size-4" />
          {delayedCount > 0 ? (
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-status-delayed ring-2 ring-surface" />
          ) : null}
        </button>

        <div className="flex shrink-0 items-center gap-2.5 border-l border-border pl-3">
          <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-accent-foreground">
            {user.initials}
          </span>
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-medium">{user.name.split(" ")[0]}</p>
            <p className="text-[11px] text-muted-foreground">{user.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
