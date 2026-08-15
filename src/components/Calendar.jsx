import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Instagram,
} from "lucide-react";

import StatusBadge from "@/components/StatusBadge";

import {
  MONTHS,
  addDays,
  effectiveStatus,
  isSameDay,
  parseDate,
  today,
} from "@/lib/contentUtils";

import { useApp } from "@/store/AppProvider";
import { cn } from "@/lib/utils";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const DOT = {
  Pending: "bg-status-pending",
  "In Progress": "bg-status-progress",
  "For Approval": "bg-status-approval",
  Approved: "bg-status-approved",
  Done: "bg-status-done",
  Delayed: "bg-status-delayed",
  Cancelled: "bg-status-cancelled",
};

/* =========================================================
   START OF WEEK - MONDAY
========================================================= */

function startOfWeek(date) {
  const d = new Date(date);

  const day = (d.getDay() + 6) % 7;

  d.setDate(d.getDate() - day);

  d.setHours(0, 0, 0, 0);

  return d;
}

/* =========================================================
   INSTAGRAM EMBED URL
========================================================= */

function getInstagramEmbedUrl(item) {
  if (!item?.publishedLink) {
    return null;
  }

  const url = String(item.publishedLink).trim();

  if (!url.includes("instagram.com")) {
    return null;
  }

  const match = url.match(
    /instagram\.com\/(p|reel|tv)\/([^/?#]+)/
  );

  if (!match) {
    return null;
  }

  const type = match[1];
  const code = match[2];

  return `https://www.instagram.com/${type}/${code}/embed`;
}

/* =========================================================
   CONTENT PREVIEW CARD
========================================================= */

function ContentPreviewCard({ item, onOpen }) {
  const status = effectiveStatus(item);

  const instagramEmbed =
    getInstagramEmbedUrl(item);

  const isInstagram =
    item.platform?.toLowerCase() === "instagram";

  return (
    <div
      className={cn(
        "group overflow-hidden rounded-xl border border-border bg-background shadow-sm transition-all",
        "hover:-translate-y-0.5 hover:shadow-md"
      )}
    >
      {/* =====================================================
          CARD HEADER
      ===================================================== */}

      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          {isInstagram ? (
            <>
              <Instagram className="size-4 text-pink-500" />

              <span className="text-[11px] font-medium text-muted-foreground">
                Instagram Preview
              </span>
            </>
          ) : (
            <span className="text-[11px] font-medium text-muted-foreground">
              Content Preview
            </span>
          )}
        </div>

        {isInstagram && (
          <Instagram className="size-4 text-pink-500" />
        )}
      </div>

      {/* =====================================================
          PREVIEW AREA
      ===================================================== */}

      <div className="relative bg-muted/30">
        {instagramEmbed ? (
          <div className="aspect-[4/5] overflow-hidden">
            <iframe
              src={instagramEmbed}
              title={`Instagram preview - ${item.content}`}
              className="h-full w-full border-0"
              loading="lazy"
              allowTransparency="true"
            />
          </div>
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center px-5 text-center">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Content Preview
              </p>

              {item.publishedLink ? (
                <a
                  href={item.publishedLink}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(event) =>
                    event.stopPropagation()
                  }
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  View published post

                  <ExternalLink className="size-3" />
                </a>
              ) : (
                <p className="mt-1 text-xs text-muted-foreground">
                  Not published
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================
          CONTENT DETAILS
      ===================================================== */}

      <button
        type="button"
        onClick={() => onOpen(item.id)}
        className="w-full text-left"
      >
        <div className="p-3">
          <p className="line-clamp-2 text-sm font-semibold leading-snug">
            {item.content}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {item.platform || "Platform"} ·{" "}
            {item.type || "Content"}
          </p>

          <div className="mt-3 flex items-center justify-between gap-2">
            <StatusBadge status={status} />

            {item.publishedLink ? (
              <span className="text-[11px] font-medium text-green-600">
                Published
              </span>
            ) : (
              <span className="text-[11px] text-muted-foreground">
                Planned
              </span>
            )}
          </div>
        </div>
      </button>
    </div>
  );
}

/* =========================================================
   CALENDAR
========================================================= */

export default function Calendar({ items }) {
  const { openPeek } = useApp();

  const now = today();

  const [view, setView] = useState("week");

  const [cursor, setCursor] = useState(
    new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    )
  );

  const [weekStart, setWeekStart] =
    useState(startOfWeek(now));

  /* =======================================================
     TODAY FOCUS
  ======================================================= */

  const [todayFocus, setTodayFocus] =
    useState(false);

  /* =======================================================
     GET ITEMS FOR DATE
  ======================================================= */

  const itemsOn = (date) => {
    return items.filter((item) => {
      const planned = parseDate(
        item.plannedDate
      );

      return (
        planned &&
        isSameDay(planned, date)
      );
    });
  };

  /* =======================================================
     MONTH DAYS
  ======================================================= */

  const monthDays = useMemo(() => {
    const first = new Date(
      cursor.getFullYear(),
      cursor.getMonth(),
      1
    );

    const gridStart =
      startOfWeek(first);

    return Array.from(
      { length: 42 },
      (_, index) =>
        addDays(
          gridStart,
          index
        )
    );
  }, [cursor]);

  /* =======================================================
     WEEK DAYS
  ======================================================= */

  const weekDays = useMemo(() => {
    return Array.from(
      { length: 7 },
      (_, index) =>
        addDays(
          weekStart,
          index
        )
    );
  }, [weekStart]);

  /* =======================================================
     PREVIOUS / NEXT
  ======================================================= */

  const step = (direction) => {
    if (todayFocus) {
      setTodayFocus(false);
    }

    if (view === "month") {
      setCursor(
        new Date(
          cursor.getFullYear(),
          cursor.getMonth() + direction,
          1
        )
      );
    } else {
      setWeekStart(
        addDays(
          weekStart,
          direction * 7
        )
      );
    }
  };

  /* =======================================================
     TODAY
  ======================================================= */

  const goToday = () => {
    setCursor(
      new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      )
    );

    setWeekStart(
      startOfWeek(now)
    );

    setTodayFocus(true);
  };

  /* =======================================================
     HEADER LABEL
  ======================================================= */

  const label =
    view === "month"
      ? `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`
      : `${weekStart.getDate()} ${
          MONTHS[weekStart.getMonth()]
        } – ${addDays(
          weekStart,
          6
        ).getDate()} ${
          MONTHS[
            addDays(
              weekStart,
              6
            ).getMonth()
          ]
        } ${weekStart.getFullYear()}`;

  /* =======================================================
     TODAY FOCUS DAYS
  ======================================================= */

  const displayWeekDays =
    todayFocus
      ? [now]
      : weekDays;

  /* =======================================================
     UI
  ======================================================= */

  return (
    <div className="panel overflow-hidden">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">

        <div className="flex items-center gap-2">

          {/* PREVIOUS */}

          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous"
            className="grid size-9 place-items-center rounded-lg border border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
          </button>

          {/* NEXT */}

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next"
            className="grid size-9 place-items-center rounded-lg border border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ChevronRight className="size-4" />
          </button>

          {/* TODAY */}

          <button
            type="button"
            onClick={goToday}
            className="h-9 rounded-lg border border-input px-3 text-sm font-medium transition-colors hover:bg-muted"
          >
            Today
          </button>

          {/* TODAY FOCUS */}

          <button
            type="button"
            onClick={() =>
              setTodayFocus(
                (prev) => !prev
              )
            }
            className={cn(
              "h-9 rounded-lg border px-3 text-sm font-medium transition-colors",
              todayFocus
                ? "border-primary bg-primary-soft text-primary"
                : "border-input hover:bg-muted"
            )}
          >
            ⦿ Today Focus
          </button>

          {/* LABEL */}

          <p className="ml-2 text-sm font-semibold tracking-tight">
            {todayFocus
              ? `${now.getDate()} ${
                  MONTHS[
                    now.getMonth()
                  ]
                } ${now.getFullYear()}`
              : label}
          </p>

        </div>

        {/* VIEW */}

        <div className="flex rounded-lg border border-input p-0.5">

          {["month", "week"].map(
            (option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  setView(option);
                  setTodayFocus(false);
                }}
                className={cn(
                  "h-8 rounded-md px-3 text-sm font-medium capitalize transition-colors",
                  view === option
                    ? "bg-primary-soft text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {option === "month"
                  ? "Month"
                  : "7 Days"}
              </button>
            )
          )}

        </div>

      </div>

      {/* =====================================================
          MONTH VIEW
      ===================================================== */}

      {view === "month" &&
      !todayFocus ? (
        <div className="overflow-x-auto">

          <div className="min-w-[900px]">

            {/* WEEKDAY HEADER */}

            <div className="grid grid-cols-7 border-b border-border bg-muted/50">

              {WEEKDAYS.map(
                (day) => (
                  <div
                    key={day}
                    className="px-3 py-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
                  >
                    {day.slice(0, 3)}
                  </div>
                )
              )}

            </div>

            {/* MONTH GRID */}

            <div className="grid grid-cols-7">

              {monthDays.map(
                (date) => {

                  const dayItems =
                    itemsOn(date);

                  const inMonth =
                    date.getMonth() ===
                    cursor.getMonth();

                  return (
                    <div
                      key={date.toISOString()}
                      className={cn(
                        "min-h-[150px] border-r border-b border-border p-2",
                        !inMonth &&
                          "bg-muted/30"
                      )}
                    >

                      {/* DATE */}

                      <span
                        className={cn(
                          "inline-grid size-6 place-items-center rounded-full text-xs font-medium",
                          isSameDay(
                            date,
                            now
                          )
                            ? "bg-primary text-primary-foreground"
                            : inMonth
                              ? "text-foreground"
                              : "text-muted-foreground"
                        )}
                      >
                        {date.getDate()}
                      </span>

                      {/* CONTENT */}

                      <div className="mt-2 space-y-2">

                        {dayItems
                          .slice(0, 3)
                          .map(
                            (item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() =>
                                  openPeek(
                                    item.id
                                  )
                                }
                                className="flex w-full items-start gap-1.5 rounded-md px-1.5 py-1 text-left text-xs transition-colors hover:bg-muted"
                              >

                                <span
                                  className={cn(
                                    "mt-1 size-1.5 shrink-0 rounded-full",
                                    DOT[
                                      effectiveStatus(
                                        item
                                      )
                                    ]
                                  )}
                                />

                                <span className="line-clamp-2 leading-snug">
                                  {item.content}
                                </span>

                              </button>
                            )
                          )}

                        {dayItems.length > 3 && (
                          <p className="px-1.5 text-[11px] text-muted-foreground">
                            +
                            {dayItems.length - 3}{" "}
                            more
                          </p>
                        )}

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          </div>

        </div>
      ) : (

        /* =====================================================
           7 DAYS / TODAY FOCUS VIEW
        ===================================================== */

        <div className="overflow-x-auto">

          <div
            className={cn(
              "grid gap-0",
              todayFocus
                ? "min-w-[420px] grid-cols-1"
                : "min-w-[1200px] grid-cols-7"
            )}
          >

            {displayWeekDays.map(
              (date) => {

                const dayItems =
                  itemsOn(date);

                const isToday =
                  isSameDay(
                    date,
                    now
                  );

                return (
                  <div
                    key={date.toISOString()}
                    className={cn(
                      "min-h-[620px] border-r border-border p-3",
                      isToday &&
                        "bg-primary-soft/20"
                    )}
                  >

                    {/* DAY HEADER */}

                    <div className="mb-4 border-b border-border pb-3">

                      <p className="text-xs font-medium text-muted-foreground">
                        {
                          WEEKDAYS[
                            (date.getDay() +
                              6) %
                              7
                          ]
                        }
                      </p>

                      <div className="mt-1 flex items-center gap-2">

                        <p className="text-2xl font-semibold">
                          {date.getDate()}
                        </p>

                        <span className="text-sm text-muted-foreground">
                          {
                            MONTHS[
                              date.getMonth()
                            ].slice(0, 3)
                          }
                        </span>

                      </div>

                      {isToday && (
                        <span className="mt-2 inline-flex rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground">
                          TODAY
                        </span>
                      )}

                    </div>

                    {/* CONTENT AREA */}

                    <div className="space-y-3">

                      {dayItems.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                          No content planned
                        </div>
                      ) : (
                        dayItems.map(
                          (item) => (
                            <ContentPreviewCard
                              key={item.id}
                              item={item}
                              onOpen={openPeek}
                            />
                          )
                        )
                      )}

                    </div>

                  </div>
                );
              }
            )}

          </div>

        </div>
      )}

    </div>
  );
}