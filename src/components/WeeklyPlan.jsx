import { MONTHS, addDays, isSameDay, parseDate, today } from "@/lib/contentUtils";
import { effectiveStatus } from "@/lib/contentUtils";
import { useApp } from "@/store/AppProvider";
import { cn } from "@/lib/utils";

const DOT = {
  Pending: "bg-status-pending",
  "In Progress": "bg-status-progress",
  "For Approval": "bg-status-approval",
  Approved: "bg-status-approved",
  Done: "bg-status-done",
  Delayed: "bg-status-delayed",
  Cancelled: "bg-status-cancelled",
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function WeeklyPlan({ items, loading }) {
  const { openPeek } = useApp();
  const start = today();

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index);
    return {
      date,
      items: items.filter((item) => {
        const planned = parseDate(item.plannedDate);
        return (
          planned && isSameDay(planned, date) && effectiveStatus(item) !== "Cancelled"
        );
      }),
    };
  });

  return (
    <section className="panel p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold tracking-tight">Next 7 Days</h2>
        <p className="text-xs text-muted-foreground">Planned schedule</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {days.map(({ date, items: dayItems }, index) => (
          <div
            key={date.toISOString()}
            className={cn(
              "rounded-lg border border-border p-3",
              index === 0 && "border-primary/40 bg-primary-soft/40",
            )}
          >
            <p className="text-[11px] font-medium text-muted-foreground">
              {index === 0 ? "Today" : WEEKDAYS[date.getDay()]}
            </p>
            <p className="text-sm font-semibold">
              {date.getDate()} {MONTHS[date.getMonth()]}
            </p>
            <div className="mt-2 space-y-1.5">
              {loading ? (
                <div className="h-6 animate-pulse rounded bg-muted" />
              ) : dayItems.length === 0 ? (
                <p className="text-xs text-muted-foreground">—</p>
              ) : (
                dayItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openPeek(item.id)}
                    className="flex w-full items-start gap-1.5 rounded-md px-1.5 py-1 text-left text-xs transition-colors hover:bg-muted"
                  >
                    <span
                      className={cn(
                        "mt-1 size-1.5 shrink-0 rounded-full",
                        DOT[effectiveStatus(item)],
                      )}
                    />
                    <span className="line-clamp-2 leading-snug">{item.content}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
