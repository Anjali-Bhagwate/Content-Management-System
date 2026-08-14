import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { MONTHS, addDays, effectiveStatus, isSameDay, parseDate, today } from "@/lib/contentUtils";
import { useApp } from "@/store/AppProvider";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DOT = {
  Pending: "bg-status-pending",
  "In Progress": "bg-status-progress",
  "For Approval": "bg-status-approval",
  Approved: "bg-status-approved",
  Done: "bg-status-done",
  Delayed: "bg-status-delayed",
  Cancelled: "bg-status-cancelled",
};

function startOfWeek(date) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // Monday-first
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function Calendar({ items }) {
  const { openPeek } = useApp();
  const now = today();
  const [view, setView] = useState("month");
  const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [weekStart, setWeekStart] = useState(startOfWeek(now));

  const itemsOn = (date) =>
    items.filter((item) => {
      const planned = parseDate(item.plannedDate);
      return planned && isSameDay(planned, date);
    });

  const monthDays = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const gridStart = startOfWeek(first);
    return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
  }, [cursor]);

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );

  const step = (direction) => {
    if (view === "month") {
      setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + direction, 1));
    } else {
      setWeekStart(addDays(weekStart, direction * 7));
    }
  };

  const goToday = () => {
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
    setWeekStart(startOfWeek(now));
  };

  const label =
    view === "month"
      ? `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`
      : `${weekStart.getDate()} ${MONTHS[weekStart.getMonth()]} – ${addDays(weekStart, 6).getDate()} ${
          MONTHS[addDays(weekStart, 6).getMonth()]
        } ${weekStart.getFullYear()}`;

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous"
            className="grid size-9 place-items-center rounded-lg border border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next"
            className="grid size-9 place-items-center rounded-lg border border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="h-9 rounded-lg border border-input px-3 text-sm font-medium transition-colors hover:bg-muted"
          >
            Today
          </button>
          <p className="ml-2 text-sm font-semibold tracking-tight">{label}</p>
        </div>

        <div className="flex rounded-lg border border-input p-0.5">
          {["month", "week"].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setView(option)}
              className={cn(
                "h-8 rounded-md px-3 text-sm font-medium capitalize transition-colors",
                view === option
                  ? "bg-primary-soft text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option === "month" ? "Month" : "7 days"}
            </button>
          ))}
        </div>
      </div>

      {view === "month" ? (
        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-7 border-b border-border bg-muted/50">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="px-3 py-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {monthDays.map((date) => {
                const dayItems = itemsOn(date);
                const inMonth = date.getMonth() === cursor.getMonth();
                return (
                  <div
                    key={date.toISOString()}
                    className={cn(
                      "min-h-[112px] border-r border-b border-border p-2 last:border-r-0",
                      !inMonth && "bg-muted/30",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-grid size-6 place-items-center rounded-full text-xs font-medium",
                        isSameDay(date, now)
                          ? "bg-primary text-primary-foreground"
                          : inMonth
                            ? "text-foreground"
                            : "text-muted-foreground",
                      )}
                    >
                      {date.getDate()}
                    </span>
                    <div className="mt-1.5 space-y-1">
                      {dayItems.slice(0, 3).map((item) => (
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
                      ))}
                      {dayItems.length > 3 ? (
                        <p className="px-1.5 text-[11px] text-muted-foreground">
                          +{dayItems.length - 3} more
                        </p>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 p-5 md:grid-cols-2 xl:grid-cols-4">
          {weekDays.map((date) => {
            const dayItems = itemsOn(date);
            return (
              <div
                key={date.toISOString()}
                className={cn(
                  "rounded-lg border border-border p-4",
                  isSameDay(date, now) && "border-primary/40 bg-primary-soft/40",
                )}
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {WEEKDAYS[(date.getDay() + 6) % 7]}
                </p>
                <p className="text-sm font-semibold">
                  {date.getDate()} {MONTHS[date.getMonth()]}
                </p>
                <div className="mt-3 space-y-2">
                  {dayItems.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No content planned</p>
                  ) : (
                    dayItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openPeek(item.id)}
                        className="w-full rounded-lg border border-border px-3 py-2 text-left transition-colors hover:bg-muted/60"
                      >
                        <p className="truncate text-sm font-medium">{item.content}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.platform} · {item.type}
                        </p>
                        <div className="mt-2">
                          <StatusBadge status={effectiveStatus(item)} />
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
