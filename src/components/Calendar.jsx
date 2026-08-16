import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Sparkles,
} from "lucide-react";

import {
  MONTHS,
  addDays,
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

/* =========================================================
   START OF WEEK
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
   CLEAN CONTENT PREVIEW CARD
========================================================= */

function ContentPreviewCard({ item, onOpen }) {
  const instagramEmbed = getInstagramEmbedUrl(item);

  const isPublished = Boolean(item.publishedLink);

  return (
    <article
      className="
        group
        overflow-hidden
        rounded-2xl
        border
        border-border
        bg-surface
        shadow-sm
        transition-all
        duration-200
        hover:-translate-y-0.5
        hover:shadow-md
      "
    >
      {/* =====================================================
          PREVIEW
      ===================================================== */}

      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-label={`Open ${item.content}`}
        className="block w-full text-left"
      >
        <div
          className="
            relative
            h-[250px]
            w-full
            overflow-hidden
            bg-muted/20
          "
        >
          {instagramEmbed ? (
            /*
              Instagram embed is cropped so that the card
              focuses mainly on the actual content preview.
            */
            <div className="absolute inset-0 overflow-hidden bg-white">
              <iframe
                src={instagramEmbed}
                title={`Preview of ${item.content}`}
                loading="lazy"
                scrolling="no"
                className="
                  absolute
                  left-1/2
                  top-1/2
                  block
                  h-[520px]
                  w-[110%]
                  -translate-x-1/2
                  -translate-y-[43%]
                  scale-[0.94]
                  border-0
                "
              />
            </div>
          ) : (
            /* No preview available */
            <div
              className="
                flex
                h-full
                w-full
                items-center
                justify-center
                bg-gradient-to-br
                from-primary-soft/40
                via-surface
                to-muted/30
              "
            >
              <div className="flex flex-col items-center justify-center text-center">
                <div
                  className="
                    grid
                    size-11
                    place-items-center
                    rounded-2xl
                    bg-primary-soft
                    text-primary
                  "
                >
                  <Sparkles className="size-5" />
                </div>

                <p className="mt-3 text-xs font-medium text-muted-foreground">
                  Content preview
                </p>

                <p className="mt-1 text-[11px] text-muted-foreground/70">
                  Preview not available
                </p>
              </div>
            </div>
          )}
        </div>

        {/* =====================================================
            CONTENT DETAILS
        ===================================================== */}

        <div className="p-3.5">

          {/* TITLE */}

          <h3
            className="
              line-clamp-2
              min-h-[40px]
              text-sm
              font-semibold
              leading-5
              text-foreground
            "
          >
            {item.content}
          </h3>

          {/* PLATFORM + TYPE */}

          <p
            className="
              mt-1.5
              truncate
              text-[11px]
              text-muted-foreground
            "
          >
            {item.platform || "Platform"}
            <span className="mx-1.5 text-border-strong">
              •
            </span>
            {item.type || "Content"}
          </p>

          {/* =================================================
              PUBLICATION STATUS
          ================================================= */}

          <div className="mt-3">
            {isPublished ? (
              <span
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  text-[11px]
                  font-medium
                  text-status-done
                "
              >
                <span className="size-1.5 rounded-full bg-status-done" />
                Published
              </span>
            ) : (
              <span
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  text-[11px]
                  font-medium
                  text-muted-foreground
                "
              >
                <span className="size-1.5 rounded-full bg-muted-foreground/40" />
                Not published yet
              </span>
            )}
          </div>
        </div>
      </button>
    </article>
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

  const [todayFocus, setTodayFocus] =
    useState(false);

  /* =======================================================
     ITEMS FOR DATE
  ======================================================= */

  const itemsOn = (date) => {
    return items.filter((item) => {
      const planned = parseDate(item.plannedDate);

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

    const gridStart = startOfWeek(first);

    return Array.from(
      { length: 42 },
      (_, index) =>
        addDays(gridStart, index)
    );
  }, [cursor]);

  /* =======================================================
     WEEK DAYS
  ======================================================= */

  const weekDays = useMemo(() => {
    return Array.from(
      { length: 7 },
      (_, index) =>
        addDays(weekStart, index)
    );
  }, [weekStart]);

  /* =======================================================
     NAVIGATION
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
     DISPLAY DAYS
  ======================================================= */

  const displayWeekDays =
    todayFocus
      ? [now]
      : weekDays;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="panel overflow-hidden">

      {/* =====================================================
          CALENDAR HEADER
      ===================================================== */}

      <div
        className="
          flex
          flex-wrap
          items-center
          justify-between
          gap-3
          border-b
          border-border
          px-5
          py-4
        "
      >
        <div className="flex items-center gap-2">

          {/* PREVIOUS */}

          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous"
            className="
              grid
              size-9
              place-items-center
              rounded-lg
              border
              border-input
              text-muted-foreground
              transition-all
              hover:bg-muted
              hover:text-foreground
              active:scale-95
            "
          >
            <ChevronLeft className="size-4" />
          </button>

          {/* NEXT */}

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next"
            className="
              grid
              size-9
              place-items-center
              rounded-lg
              border
              border-input
              text-muted-foreground
              transition-all
              hover:bg-muted
              hover:text-foreground
              active:scale-95
            "
          >
            <ChevronRight className="size-4" />
          </button>

          {/* TODAY */}

          <button
            type="button"
            onClick={goToday}
            aria-label="Focus on today"
            className={cn(
              `
                inline-flex
                h-9
                items-center
                gap-1.5
                rounded-lg
                border
                px-3
                text-sm
                font-medium
                transition-all
              `,
              todayFocus
                ? "border-primary bg-primary-soft text-primary"
                : "border-input text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <CalendarDays className="size-3.5" />
            Today
          </button>

          {/* DATE */}

          <p className="ml-2 text-sm font-semibold tracking-tight">
            {todayFocus
              ? `${now.getDate()} ${
                  MONTHS[now.getMonth()]
                } ${now.getFullYear()}`
              : label}
          </p>
        </div>

        {/* =================================================
            VIEW SWITCHER
        ================================================= */}

        <div className="flex rounded-xl border border-input bg-muted/30 p-1">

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
                  `
                    h-8
                    rounded-lg
                    px-3.5
                    text-sm
                    font-medium
                    capitalize
                    transition-all
                  `,
                  view === option
                    ? "bg-surface text-foreground shadow-sm"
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

            {/* WEEKDAYS */}

            <div className="grid grid-cols-7 border-b border-border bg-muted/40">

              {WEEKDAYS.map(
                (day) => (
                  <div
                    key={day}
                    className="
                      px-3
                      py-2.5
                      text-[11px]
                      font-semibold
                      uppercase
                      tracking-wider
                      text-muted-foreground
                    "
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
                        `
                          min-h-[150px]
                          border-r
                          border-b
                          border-border
                          p-2.5
                        `,
                        !inMonth &&
                          "bg-muted/30"
                      )}
                    >

                      {/* DATE */}

                      <span
                        className={cn(
                          `
                            inline-grid
                            size-7
                            place-items-center
                            rounded-full
                            text-xs
                            font-medium
                          `,
                          isSameDay(
                            date,
                            now
                          )
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : inMonth
                              ? "text-foreground"
                              : "text-muted-foreground"
                        )}
                      >
                        {date.getDate()}
                      </span>

                      {/* CONTENT */}

                      <div className="mt-2 space-y-1.5">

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
                                className="
                                  flex
                                  w-full
                                  items-start
                                  gap-1.5
                                  rounded-lg
                                  px-2
                                  py-1.5
                                  text-left
                                  text-xs
                                  transition-colors
                                  hover:bg-muted
                                  focus-visible:outline-none
                                  focus-visible:ring-2
                                  focus-visible:ring-ring
                                "
                              >
                                <span
                                  className="
                                    mt-1.5
                                    size-1.5
                                    shrink-0
                                    rounded-full
                                    bg-primary
                                  "
                                />

                                <span className="line-clamp-2 leading-snug">
                                  {item.content}
                                </span>
                              </button>
                            )
                          )}

                        {dayItems.length > 3 && (
                          <p className="px-2 text-[11px] font-medium text-muted-foreground">
                            +{dayItems.length - 3} more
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
           7 DAYS / TODAY FOCUS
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
                      `
                        min-h-[620px]
                        border-r
                        border-border
                        p-3
                      `,
                      isToday &&
                        "bg-primary-soft/10"
                    )}
                  >

                    {/* DAY HEADER */}

                    <div className="mb-4 border-b border-border pb-3">

                      <p className="text-xs font-medium text-muted-foreground">
                        {
                          WEEKDAYS[
                            (date.getDay() + 6) %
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
                        <span
                          className="
                            mt-2
                            inline-flex
                            rounded-full
                            bg-primary
                            px-2.5
                            py-1
                            text-[10px]
                            font-semibold
                            text-primary-foreground
                          "
                        >
                          TODAY
                        </span>
                      )}
                    </div>

                    {/* CONTENT */}

                    <div className="space-y-3">

                      {dayItems.length === 0 ? (
                        <div
                          className="
                            rounded-xl
                            border
                            border-dashed
                            border-border
                            bg-muted/20
                            p-6
                            text-center
                            text-xs
                            text-muted-foreground
                          "
                        >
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