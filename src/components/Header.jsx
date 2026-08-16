import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Bell, ChevronRight, Menu, Sparkles } from "lucide-react";
import { toast } from "sonner";
import SearchBar from "@/components/SearchBar";
import { useApp } from "@/store/AppProvider";
import { timingState } from "@/lib/contentUtils";

export default function Header({
  title,
  breadcrumb = [],
  onMenuClick,
}) {
  const { user, items } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const delayedCount = items.filter(
    (item) => timingState(item) === "delayed"
  ).length;

  const submit = (event) => {
    event.preventDefault();

    navigate({
      to: "/content",
      search: {
        q: query || undefined,
      },
    });
  };

  const handleNotifications = () => {
    if (delayedCount > 0) {
      toast(
        `${delayedCount} item${
          delayedCount > 1 ? "s" : ""
        } need attention`,
        {
          description:
            "Review your delayed content from the Content page.",
        }
      );
    } else {
      toast("You're all caught up", {
        description:
          "There are no delayed content items right now.",
      });
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">

        {/* Mobile menu */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="
            grid size-9 shrink-0 place-items-center
            rounded-xl border border-border
            bg-surface text-muted-foreground
            shadow-sm transition-all duration-200
            hover:bg-muted hover:text-foreground
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-ring
          "
        >
          <Menu className="size-4" />
        </button>

        {/* Page information */}
        <div className="min-w-0 flex-1">

          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1 text-[11px] font-medium text-muted-foreground sm:flex"
          >
            <span>Portal</span>

            {breadcrumb.map((crumb, index) => (
              <span
                key={`${crumb}-${index}`}
                className="flex items-center gap-1"
              >
                <ChevronRight className="size-3 text-muted-foreground/60" />
                <span className="truncate text-foreground">
                  {crumb}
                </span>
              </span>
            ))}
          </nav>

          {/* Title */}
          <div className="flex items-center gap-2">
            <h1 className="truncate text-base font-semibold tracking-tight">
              {title}
            </h1>

            <Sparkles className="hidden size-3.5 text-primary/60 sm:block" />
          </div>
        </div>

        {/* Search */}
        <form
          onSubmit={submit}
          role="search"
          className="hidden md:block md:w-60 xl:w-80"
        >
          <SearchBar
            value={query}
            onChange={setQuery}
          />
        </form>

        {/* Notifications */}
        <button
          type="button"
          onClick={handleNotifications}
          aria-label={
            delayedCount > 0
              ? `${delayedCount} delayed content ${
                  delayedCount === 1 ? "item" : "items"
                }`
              : "Notifications"
          }
          className="
            relative grid size-9 shrink-0 place-items-center
            rounded-xl border border-border
            bg-surface text-muted-foreground
            shadow-sm transition-all duration-200
            hover:bg-muted hover:text-foreground
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-ring
          "
        >
          <Bell className="size-4" />

          {delayedCount > 0 && (
            <span
              className="
                absolute -right-1 -top-1
                grid min-w-4 h-4 place-items-center
                rounded-full bg-status-delayed
                px-1 text-[9px] font-bold text-white
                ring-2 ring-surface
              "
            >
              {delayedCount > 9 ? "9+" : delayedCount}
            </span>
          )}
        </button>

        {/* User */}
        <div className="flex shrink-0 items-center gap-2.5 border-l border-border pl-3 sm:pl-4">

          {/* Avatar */}
          <div className="relative grid size-9 place-items-center rounded-full bg-primary-soft text-xs font-bold text-accent-foreground ring-2 ring-primary/10">
            {user.initials}

            {/* Online indicator */}
            <span
              className="
                absolute bottom-0 right-0
                size-2.5 rounded-full
                border-2 border-surface
                bg-status-done
              "
            />
          </div>

          {/* User details */}
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-semibold">
              {user.name.split(" ")[0]}
            </p>

            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
              {user.role}
            </p>
          </div>
        </div>

      </div>
    </header>
  );
}