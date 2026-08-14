import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { formatShort } from "@/lib/contentUtils";
import { useApp } from "@/store/AppProvider";

export default function DelayedContent({ items, loading }) {
  const { openPeek } = useApp();

  return (
    <section className="panel flex h-full flex-col p-5">
      <div className="flex items-center gap-2">
        <AlertTriangle className="size-4 text-status-delayed" />
        <h2 className="text-sm font-semibold tracking-tight">Delayed Content</h2>
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">Past the planned date and not done</p>

      <div className="mt-4 flex-1 space-y-2">
        {loading ? (
          Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-lg bg-muted" />
          ))
        ) : items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-8 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-status-done-bg text-status-done">
              <CheckCircle2 className="size-5" />
            </span>
            <p className="mt-3 text-sm font-medium">Nothing is delayed</p>
            <p className="mt-1 text-sm text-muted-foreground">Every item is on schedule.</p>
          </div>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openPeek(item.id)}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-border px-3.5 py-3 text-left transition-colors hover:border-border-strong hover:bg-muted/50"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.content}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatShort(item.plannedDate)} · {item.platform}
                </p>
              </div>
              <StatusBadge status="Delayed" />
            </button>
          ))
        )}
      </div>

      <Link
        to="/content"
        search={{ status: "Delayed" }}
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-75"
      >
        Review delayed content
        <ArrowRight className="size-3.5" />
      </Link>
    </section>
  );
}
