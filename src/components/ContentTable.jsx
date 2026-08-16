import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileSearch,
} from "lucide-react";

import StatusBadge from "@/components/StatusBadge";
import PlatformTag from "@/components/PlatformTag";
import {
  effectiveStatus,
  formatShort,
  parseDate,
} from "@/lib/contentUtils";
import { useApp } from "@/store/AppProvider";

/* -------------------------------------------------------
   Skeleton
------------------------------------------------------- */

function SkeletonRows({ rows = 6 }) {
  return Array.from({ length: rows }).map((_, index) => (
    <tr
      key={index}
      className="border-t border-border"
      aria-hidden="true"
    >
      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="size-10 animate-pulse rounded-xl bg-muted" />
          <div className="space-y-2">
            <div className="h-3.5 w-20 animate-pulse rounded-md bg-muted" />
            <div className="h-3 w-12 animate-pulse rounded-md bg-muted" />
          </div>
        </div>
      </td>

      <td className="px-5 py-5">
        <div className="space-y-2">
          <div className="h-4 w-52 animate-pulse rounded-md bg-muted" />
          <div className="h-3 w-28 animate-pulse rounded-md bg-muted" />
        </div>
      </td>

      <td className="px-5 py-5">
        <div className="h-8 w-24 animate-pulse rounded-full bg-muted" />
      </td>

      <td className="px-5 py-5">
        <div className="h-8 w-20 animate-pulse rounded-lg bg-muted" />
      </td>

      <td className="px-5 py-5">
        <div className="h-8 w-24 animate-pulse rounded-full bg-muted" />
      </td>

      <td className="px-5 py-5">
        <div className="h-8 w-28 animate-pulse rounded-full bg-muted" />
      </td>

      <td className="px-3 py-5">
        <div className="size-8 animate-pulse rounded-lg bg-muted" />
      </td>
    </tr>
  ));
}

/* -------------------------------------------------------
   Date intelligence
------------------------------------------------------- */

function getTimingLabel(dateValue) {
  const date = parseDate(dateValue);

  if (!date) return null;

  const now = new Date();

  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const target = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  const difference = Math.round(
    (target.getTime() - today.getTime()) / 86400000,
  );

  if (difference === 0) {
    return {
      label: "Today",
      className:
        "border-primary/15 bg-primary-soft text-accent-foreground",
    };
  }

  if (difference === 1) {
    return {
      label: "Tomorrow",
      className:
        "border-status-progress/15 bg-status-progress-bg text-status-progress",
    };
  }

  if (difference === -1) {
    return {
      label: "Yesterday",
      className:
        "border-status-delayed/15 bg-status-delayed-bg text-status-delayed",
    };
  }

  if (difference > 1 && difference <= 7) {
    return {
      label: `In ${difference} days`,
      className:
        "border-border bg-muted text-muted-foreground",
    };
  }

  if (difference < -1) {
    return {
      label: `${Math.abs(difference)} days overdue`,
      className:
        "border-status-delayed/15 bg-status-delayed-bg text-status-delayed",
    };
  }

  return null;
}

/* -------------------------------------------------------
   Publication indicator
------------------------------------------------------- */

function PublishedIndicator({ item }) {
  const publishedLink = item.publishedLink?.trim();

  if (publishedLink) {
    return (
      <a
        href={publishedLink}
        target="_blank"
        rel="noreferrer"
        onClick={(event) => event.stopPropagation()}
        className="
          inline-flex items-center gap-1.5
          rounded-full border border-status-done/20
          bg-status-done-bg
          px-3 py-1.5
          text-xs font-semibold text-status-done
          transition-all duration-200
          hover:border-status-done/40
          hover:shadow-sm
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-ring
        "
        aria-label={`Open published link for ${item.content}`}
      >
        <CheckCircle2 className="size-3.5" />
        Published
        <ExternalLink className="size-3" />
      </a>
    );
  }

  return (
    <span
      className="
        inline-flex items-center gap-1.5
        rounded-full border border-border
        bg-muted/60
        px-3 py-1.5
        text-xs font-medium text-muted-foreground
      "
    >
      <Clock3 className="size-3.5" />
      Not published
    </span>
  );
}

/* -------------------------------------------------------
   Main table
------------------------------------------------------- */

export default function ContentTable({
  items,
  loading,
  emptyTitle,
  emptyHint,
}) {
  const { openPeek } = useApp();

  return (
    <section
      className="
        w-full overflow-hidden
        rounded-2xl border border-border
        bg-surface
        shadow-soft
      "
      aria-label="Content list"
    >
      {/* -------------------------------------------------
          Header
      ------------------------------------------------- */}

      <div
        className="
          flex flex-col gap-4
          border-b border-border
          bg-gradient-to-r
          from-surface
          via-surface
          to-primary-soft/20
          px-5 py-5
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              grid size-10 shrink-0 place-items-center
              rounded-xl
              bg-primary-soft
              text-primary
              ring-1 ring-primary/10
            "
          >
            <CalendarDays className="size-4.5" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Content library
            </h3>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Your planned and published content
            </p>
          </div>
        </div>

        {!loading && (
          <div
            className="
              inline-flex w-fit items-center
              rounded-full
              border border-border
              bg-background
              px-3.5 py-1.5
              text-xs
            "
          >
            <span className="font-semibold text-foreground">
              {items.length}
            </span>

            <span className="ml-1 text-muted-foreground">
              {items.length === 1 ? "item" : "items"}
            </span>
          </div>
        )}
      </div>

      {/* -------------------------------------------------
          Table
      ------------------------------------------------- */}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <caption className="sr-only">
            Content items with planned date, platform, type,
            status and publication information.
          </caption>

          {/* Table head */}

          <thead>
            <tr
              className="
                border-b border-border
                bg-muted/40
                text-[11px]
                font-semibold
                uppercase
                tracking-wider
                text-muted-foreground
              "
            >
              <th
                scope="col"
                className="px-5 py-4 font-semibold"
              >
                Planned date
              </th>

              <th
                scope="col"
                className="px-5 py-4 font-semibold"
              >
                Content
              </th>

              <th
                scope="col"
                className="px-5 py-4 font-semibold"
              >
                Platform
              </th>

              <th
                scope="col"
                className="px-5 py-4 font-semibold"
              >
                Type
              </th>

              <th
                scope="col"
                className="px-5 py-4 font-semibold"
              >
                Status
              </th>

              <th
                scope="col"
                className="px-5 py-4 font-semibold"
              >
                Publication
              </th>

              <th
                scope="col"
                className="w-12 px-3 py-4"
              >
                <span className="sr-only">
                  Open
                </span>
              </th>
            </tr>
          </thead>

          {/* Table body */}

          <tbody>
            {loading ? (
              <SkeletonRows />
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-20"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center text-center">
                    <div
                      className="
                        grid size-14 place-items-center
                        rounded-2xl
                        bg-primary-soft
                        text-primary
                        ring-1 ring-primary/10
                      "
                    >
                      <FileSearch className="size-6" />
                    </div>

                    <p className="mt-4 text-sm font-semibold">
                      {emptyTitle ?? "No content found"}
                    </p>

                    <p
                      className="
                        mt-1.5
                        text-sm
                        leading-relaxed
                        text-muted-foreground
                      "
                    >
                      {emptyHint ??
                        "Try adjusting your search or filters to find what you are looking for."}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const timing = getTimingLabel(
                  item.plannedDate,
                );

                const status = effectiveStatus(item);

                const isDelayed =
                  status === "Delayed";

                return (
                  <tr
                    key={item.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open ${item.content}`}
                    onClick={() => openPeek(item.id)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();
                        openPeek(item.id);
                      }
                    }}
                    className={`
                      group
                      cursor-pointer
                      border-t border-border
                      outline-none
                      transition-all
                      duration-200

                      hover:bg-primary-soft/25

                      focus-visible:bg-primary-soft/30
                      focus-visible:ring-2
                      focus-visible:ring-ring/40
                      focus-visible:ring-inset

                      ${
                        isDelayed
                          ? "bg-status-delayed-bg/10"
                          : ""
                      }
                    `}
                  >
                    {/* -------------------------------------
                        DATE
                    ------------------------------------- */}

                    <td className="px-5 py-5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div
                          className={`
                            grid size-10 place-items-center
                            rounded-xl
                            transition-all
                            duration-200

                            ${
                              isDelayed
                                ? "bg-status-delayed-bg text-status-delayed"
                                : "bg-muted text-muted-foreground group-hover:bg-primary-soft group-hover:text-primary"
                            }
                          `}
                        >
                          <CalendarDays className="size-4" />
                        </div>

                        <div>
                          <p className="font-semibold text-foreground">
                            {formatShort(item.plannedDate)}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {parseDate(
                              item.plannedDate,
                            )?.getFullYear()}
                          </p>

                          {timing && (
                            <span
                              className={`
                                mt-1.5
                                inline-flex
                                rounded-full
                                border
                                px-2 py-0.5
                                text-[10px]
                                font-semibold
                                ${timing.className}
                              `}
                            >
                              {timing.label}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* -------------------------------------
                        CONTENT
                    ------------------------------------- */}

                    <td className="max-w-[330px] px-5 py-5">
                      <div className="min-w-0">
                        <p
                          className="
                            truncate
                            font-semibold
                            text-foreground
                            transition-colors
                            group-hover:text-primary
                          "
                          title={item.content}
                        >
                          {item.content}
                        </p>

                        <p
                          className="
                            mt-1
                            truncate
                            text-xs
                            text-muted-foreground
                          "
                          title={item.id}
                        >
                          {item.id}
                        </p>
                      </div>
                    </td>

                    {/* -------------------------------------
                        PLATFORM
                    ------------------------------------- */}

                    <td className="px-5 py-5 whitespace-nowrap">
                      <div className="transition-transform duration-200 group-hover:translate-x-0.5">
                        <PlatformTag
                          platform={item.platform}
                        />
                      </div>
                    </td>

                    {/* -------------------------------------
                        TYPE
                    ------------------------------------- */}

                    <td className="px-5 py-5 whitespace-nowrap">
                      <span
                        className="
                          inline-flex
                          items-center
                          rounded-lg
                          border border-border
                          bg-muted/70
                          px-3 py-1.5
                          text-xs
                          font-medium
                          text-muted-foreground
                          transition-all
                          duration-200
                          group-hover:border-primary/15
                          group-hover:bg-primary-soft
                          group-hover:text-accent-foreground
                        "
                      >
                        {item.type}
                      </span>
                    </td>

                    {/* -------------------------------------
                        STATUS
                    ------------------------------------- */}

                    <td className="px-5 py-5 whitespace-nowrap">
                      <StatusBadge status={status} />
                    </td>

                    {/* -------------------------------------
                        PUBLICATION
                    ------------------------------------- */}

                    <td className="px-5 py-5 whitespace-nowrap">
                      <PublishedIndicator item={item} />
                    </td>

                    {/* -------------------------------------
                        ACTION
                    ------------------------------------- */}

                    <td className="px-3 py-5 text-right">
                      <span
                        className="
                          inline-grid size-9
                          place-items-center
                          rounded-xl
                          text-muted-foreground

                          opacity-40

                          transition-all
                          duration-200

                          group-hover:bg-primary-soft
                          group-hover:text-primary
                          group-hover:opacity-100
                          group-hover:translate-x-0.5

                          group-focus-visible:bg-primary-soft
                          group-focus-visible:text-primary
                          group-focus-visible:opacity-100
                        "
                        aria-hidden="true"
                      >
                        <ArrowUpRight className="size-4" />
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* -------------------------------------------------
          Footer hint
      ------------------------------------------------- */}

      {!loading && items.length > 0 && (
        <div
          className="
            flex flex-col
            gap-2
            border-t border-border
            bg-muted/20
            px-5 py-3.5

            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <p className="text-xs text-muted-foreground">
            Select a row to view content details.
          </p>

          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              Enter
            </span>{" "}
            to open
          </p>
        </div>
      )}
    </section>
  );
}