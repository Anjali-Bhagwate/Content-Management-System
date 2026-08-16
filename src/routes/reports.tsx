import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileBarChart2,
  FileCheck2,
  Layers3,
  Sparkles,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";

import Layout from "@/components/Layout";
import { useApp } from "@/store/AppProvider";
import { effectiveStatus, parseDate } from "@/lib/contentUtils";
import { downloadReportPdf } from "@/lib/reportPdf";

const PERIODS = [
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
  { key: "quarterly", label: "Quarterly" },
  { key: "yearly", label: "Yearly" },
];

function startOfWeek(date) {
  const result = new Date(date);
  const day = result.getDay();
  const difference = day === 0 ? 6 : day - 1;

  result.setDate(result.getDate() - difference);
  result.setHours(0, 0, 0, 0);

  return result;
}

function endOfWeek(date) {
  const result = startOfWeek(date);

  result.setDate(result.getDate() + 6);
  result.setHours(23, 59, 59, 999);

  return result;
}

function startOfMonth(date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    1,
    0,
    0,
    0,
    0,
  );
}

function endOfMonth(date) {
  return new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
    23,
    59,
    59,
    999,
  );
}

function startOfQuarter(date) {
  const quarterMonth =
    Math.floor(date.getMonth() / 3) * 3;

  return new Date(
    date.getFullYear(),
    quarterMonth,
    1,
    0,
    0,
    0,
    0,
  );
}

function endOfQuarter(date) {
  const quarterMonth =
    Math.floor(date.getMonth() / 3) * 3;

  return new Date(
    date.getFullYear(),
    quarterMonth + 3,
    0,
    23,
    59,
    59,
    999,
  );
}

function startOfYear(date) {
  return new Date(
    date.getFullYear(),
    0,
    1,
    0,
    0,
    0,
    0,
  );
}

function endOfYear(date) {
  return new Date(
    date.getFullYear(),
    11,
    31,
    23,
    59,
    59,
    999,
  );
}

function getPeriodRange(period) {
  const now = new Date();

  if (period === "weekly") {
    return {
      start: startOfWeek(now),
      end: endOfWeek(now),
    };
  }

  if (period === "monthly") {
    return {
      start: startOfMonth(now),
      end: endOfMonth(now),
    };
  }

  if (period === "quarterly") {
    return {
      start: startOfQuarter(now),
      end: endOfQuarter(now),
    };
  }

  return {
    start: startOfYear(now),
    end: endOfYear(now),
  };
}

function formatRangeDate(date) {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getPeriodLabel(period) {
  const { start, end } =
    getPeriodRange(period);

  if (period === "weekly") {
    return `${formatRangeDate(start)} – ${formatRangeDate(end)}`;
  }

  if (period === "monthly") {
    return start.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  }

  if (period === "quarterly") {
    const quarter =
      Math.floor(start.getMonth() / 3) + 1;

    const startMonth =
      start.toLocaleDateString("en-IN", {
        month: "short",
      });

    const endMonth =
      end.toLocaleDateString("en-IN", {
        month: "short",
      });

    return `Q${quarter} ${start.getFullYear()} · ${startMonth} – ${endMonth}`;
  }

  return String(start.getFullYear());
}

function getPeriodTitle(period) {
  if (period === "weekly") {
    return "Weekly Report";
  }

  if (period === "monthly") {
    return "Monthly Report";
  }

  if (period === "quarterly") {
    return "Quarterly Report";
  }

  return "Yearly Report";
}

function isInsidePeriod(date, period) {
  if (!date) return false;

  const target = parseDate(date);

  if (!target) return false;

  const { start, end } =
    getPeriodRange(period);

  return target >= start && target <= end;
}

function getStatusTone(status) {
  if (status === "Done") {
    return "bg-status-done-bg text-status-done";
  }

  if (status === "In Progress") {
    return "bg-status-progress-bg text-status-progress";
  }

  if (
    status === "Pending" ||
    status === "For Approval" ||
    status === "Approved"
  ) {
    return "bg-status-pending-bg text-status-pending";
  }

  if (status === "Delayed") {
    return "bg-status-delayed-bg text-status-delayed";
  }

  return "bg-muted text-muted-foreground";
}

function formatDate(date) {
  const parsed = parseDate(date);

  if (!parsed) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function Reports() {
  const { items, loading } = useApp();

  const [period, setPeriod] =
    useState("monthly");

  const report = useMemo(() => {
    const active = items.filter(
      (item) =>
        effectiveStatus(item) !== "Cancelled",
    );

    const periodItems = active.filter((item) =>
      isInsidePeriod(
        item.plannedDate,
        period,
      ),
    );

    const countStatus = (status) =>
      periodItems.filter(
        (item) =>
          effectiveStatus(item) === status,
      ).length;

    const published = countStatus("Done");

    const inProgress =
      countStatus("In Progress");

    const pending =
      countStatus("Pending") +
      countStatus("For Approval") +
      countStatus("Approved");

    const delayed = countStatus("Delayed");

    const platformMap = {};

    periodItems.forEach((item) => {
      const platform =
        item.platform || "Other";

      platformMap[platform] =
        (platformMap[platform] || 0) + 1;
    });

    const platforms = Object.entries(
      platformMap,
    )
      .map(([name, count]) => ({
        name,
        count,
        percentage:
          periodItems.length > 0
            ? Math.round(
                (count / periodItems.length) *
                  100,
              )
            : 0,
      }))
      .sort(
        (a, b) => b.count - a.count,
      );

    const typeMap = {};

    periodItems.forEach((item) => {
      const type = item.type || "Other";

      typeMap[type] =
        (typeMap[type] || 0) + 1;
    });

    const types = Object.entries(typeMap)
      .map(([name, count]) => ({
        name,
        count,
      }))
      .sort(
        (a, b) => b.count - a.count,
      );

    const activities = [...periodItems]
      .sort((a, b) => {
        const first = parseDate(
          a.plannedDate,
        );

        const second = parseDate(
          b.plannedDate,
        );

        if (!first || !second) {
          return 0;
        }

        return second - first;
      })
      .slice(0, 8);

    return {
      total: periodItems.length,
      published,
      inProgress,
      pending,
      delayed,
      platforms,
      types,
      activities,
    };
  }, [items, period]);

  const completionRate =
    report.total > 0
      ? Math.round(
          (report.published /
            report.total) *
            100,
        )
      : 0;

  const periodTitle =
    getPeriodTitle(period);

  const periodLabel =
    getPeriodLabel(period);

  const handleGenerate = () => {
    downloadReportPdf(
      period,
      periodTitle,
      periodLabel,
      report,
      completionRate,
    );
  };

  return (
    <Layout
      title="Reports"
      breadcrumb={["Reports"]}
    >
      <div className="space-y-7">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <section
          className="
            relative
            overflow-hidden
            rounded-2xl
            border
            border-border
            bg-surface
            px-6
            py-7
            shadow-soft
            sm:px-8
          "
        >
          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              -right-20
              -top-24
              size-72
              rounded-full
              bg-primary-soft
              opacity-70
              blur-3xl
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              -bottom-24
              left-1/3
              size-52
              rounded-full
              bg-accent
              opacity-60
              blur-3xl
            "
          />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

            <div>
              <div
                className="
                  mb-3
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-primary/15
                  bg-primary-soft
                  px-3
                  py-1.5
                  text-xs
                  font-semibold
                  text-accent-foreground
                "
              >
                <FileBarChart2 className="size-3.5" />
                Content reporting
              </div>

              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {periodTitle}
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Review your content activity,
                publishing progress, and
                performance for the selected
                reporting period.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              className="
                inline-flex
                h-11
                shrink-0
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-primary
                px-5
                text-sm
                font-semibold
                text-primary-foreground
                shadow-sm
                transition-all
                hover:-translate-y-0.5
                hover:opacity-90
                hover:shadow-md
              "
            >
              <ArrowDownToLine className="size-4" />
              Download Report
            </button>
          </div>
        </section>

        {/* =====================================================
            PERIOD SELECTOR
        ===================================================== */}

        <section
          className="
            flex
            flex-col
            gap-4
            rounded-2xl
            border
            border-border
            bg-surface
            p-4
            shadow-soft
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
              <CalendarDays className="size-4.5" />
            </div>

            <div>
              <p className="text-sm font-semibold">
                Report period
              </p>

              <p className="text-xs text-muted-foreground">
                {periodLabel}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex">
            {PERIODS.map((option) => {
              const active =
                period === option.key;

              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() =>
                    setPeriod(option.key)
                  }
                  aria-pressed={active}
                  className={`
                    rounded-xl
                    px-4
                    py-2.5
                    text-xs
                    font-semibold
                    transition-all
                    ${
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    }
                  `}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* =====================================================
            SELECTED PERIOD BANNER
        ===================================================== */}

        <section className="flex flex-col gap-3 rounded-2xl border border-primary/15 bg-primary-soft/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <FileCheck2 className="size-4" />
            </div>

            <div>
              <p className="text-sm font-semibold">
                {periodTitle}
              </p>

              <p className="text-xs text-muted-foreground">
                Showing content from{" "}
                <span className="font-medium text-foreground">
                  {periodLabel}
                </span>
              </p>
            </div>
          </div>

          <span className="w-fit rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            {report.total}{" "}
            {report.total === 1
              ? "item"
              : "items"}
          </span>
        </section>

        {/* =====================================================
            SUMMARY
        ===================================================== */}

        <section aria-label="Report summary">
          <div className="mb-3">
            <h3 className="text-sm font-semibold">
              Report overview
            </h3>

            <p className="mt-0.5 text-xs text-muted-foreground">
              A quick snapshot for{" "}
              {periodLabel}.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">

            <ReportCard
              icon={Layers3}
              label="Total content"
              value={report.total}
              hint="Content planned"
            />

            <ReportCard
              icon={CheckCircle2}
              label="Published"
              value={report.published}
              hint={`${completionRate}% completion`}
              tone="done"
            />

            <ReportCard
              icon={Activity}
              label="In progress"
              value={report.inProgress}
              hint="Currently being produced"
              tone="progress"
            />

            <ReportCard
              icon={Clock3}
              label="Pending"
              value={report.pending}
              hint="Waiting for action"
              tone="pending"
            />

            <ReportCard
              icon={TriangleAlert}
              label="Delayed"
              value={report.delayed}
              hint="Needs attention"
              tone="delayed"
            />

          </div>
        </section>

        {/* =====================================================
            PERFORMANCE
        ===================================================== */}

        <section className="grid gap-6 lg:grid-cols-3">

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold">
                  Completion rate
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  Published vs total content
                </p>
              </div>

              <div className="grid size-9 place-items-center rounded-xl bg-status-done-bg text-status-done">
                <TrendingUp className="size-4" />
              </div>
            </div>

            <div className="mt-6 flex items-end justify-between">
              <span className="text-4xl font-bold tracking-tight">
                {completionRate}%
              </span>

              <span className="text-xs text-muted-foreground">
                {report.published} of{" "}
                {report.total}
              </span>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-status-done transition-all duration-500"
                style={{
                  width: `${completionRate}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft lg:col-span-2">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold">
                  Platform activity
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  Content distribution by platform
                </p>
              </div>

              <div className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
                <BarChart3 className="size-4" />
              </div>
            </div>

            {report.platforms.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="mt-5 space-y-4">
                {report.platforms.map(
                  (platform) => (
                    <div key={platform.name}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium">
                          {platform.name}
                        </span>

                        <span className="text-muted-foreground">
                          {platform.count} ·{" "}
                          {platform.percentage}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500"
                          style={{
                            width: `${platform.percentage}%`,
                          }}
                        />
                      </div>
                    </div>
                  ),
                )}
              </div>
            )}
          </div>
        </section>

        {/* =====================================================
            CONTENT TYPE + HIGHLIGHTS
        ===================================================== */}

        <section className="grid gap-6 lg:grid-cols-2">

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold">
                  Content type breakdown
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  What type of content was created
                </p>
              </div>

              <div className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
                <Layers3 className="size-4" />
              </div>
            </div>

            {report.types.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="mt-5 space-y-3">
                {report.types.map(
                  (type) => (
                    <div
                      key={type.name}
                      className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3"
                    >
                      <span className="text-sm font-medium">
                        {type.name}
                      </span>

                      <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold">
                        {type.count}
                      </span>
                    </div>
                  ),
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold">
                  Report highlights
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  Key takeaways from this period
                </p>
              </div>

              <div className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
                <Sparkles className="size-4" />
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <Highlight
                icon={CheckCircle2}
                text={`${report.published} content item${
                  report.published === 1
                    ? ""
                    : "s"
                } published`}
                tone="done"
              />

              <Highlight
                icon={Activity}
                text={`${report.inProgress} item${
                  report.inProgress === 1
                    ? ""
                    : "s"
                } currently in progress`}
                tone="progress"
              />

              <Highlight
                icon={Clock3}
                text={`${report.pending} item${
                  report.pending === 1
                    ? ""
                    : "s"
                } waiting for action`}
                tone="pending"
              />

              <Highlight
                icon={TriangleAlert}
                text={`${report.delayed} delayed item${
                  report.delayed === 1
                    ? ""
                    : "s"
                } need attention`}
                tone="delayed"
              />
            </div>
          </div>
        </section>

        {/* =====================================================
            ACTIVITY
        ===================================================== */}

        <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">

          <div className="flex flex-col gap-3 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold">
                Content activity
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                Content included in this{" "}
                {period} report
              </p>
            </div>

            <Link
              to="/content"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent-foreground hover:text-primary"
            >
              View all content
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-muted-foreground">
              Loading report...
            </div>
          ) : report.activities.length === 0 ? (
            <div className="p-10">
              <EmptyState />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-5 py-3">
                      Date
                    </th>

                    <th className="px-5 py-3">
                      Content
                    </th>

                    <th className="px-5 py-3">
                      Platform
                    </th>

                    <th className="px-5 py-3">
                      Type
                    </th>

                    <th className="px-5 py-3">
                      Status
                    </th>

                    <th className="px-5 py-3 text-right">
                      Link
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {report.activities.map(
                    (item) => {
                      const status =
                        effectiveStatus(item);

                      return (
                        <tr
                          key={item.id}
                          className="border-b border-border last:border-b-0 transition-colors hover:bg-muted/30"
                        >
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className="font-medium">
                              {formatDate(
                                item.plannedDate,
                              )}
                            </span>
                          </td>

                          <td className="max-w-[300px] px-5 py-4">
                            <span className="block truncate font-medium">
                              {item.content}
                            </span>

                            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                              {item.id}
                            </span>
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                            {item.platform ||
                              "—"}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                            {item.type || "—"}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap">
                            <span
                              className={`
                                inline-flex
                                rounded-full
                                px-2.5
                                py-1
                                text-xs
                                font-semibold
                                ${getStatusTone(
                                  status,
                                )}
                              `}
                            >
                              {status}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right">
                            {item.creativeUrl ||
                            item.publishedUrl ? (
                              <a
                                href={
                                  item.publishedUrl ||
                                  item.creativeUrl
                                }
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                              >
                                Open
                                <ArrowRight className="size-3" />
                              </a>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                —
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    },
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <FileCheck2 className="size-4 text-primary" />

            <p className="text-xs text-muted-foreground">
              Report generated from your current
              content data.
            </p>
          </div>

          <span className="text-xs font-medium text-foreground">
            {periodTitle} · {periodLabel}
          </span>
        </div>

      </div>
    </Layout>
  );
}

/* =============================================================
   REPORT CARD
============================================================= */

function ReportCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}) {
  const iconClasses = {
    done: "bg-status-done-bg text-status-done",
    progress:
      "bg-status-progress-bg text-status-progress",
    pending:
      "bg-status-pending-bg text-status-pending",
    delayed:
      "bg-status-delayed-bg text-status-delayed",
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span
          className={`
            grid
            size-10
            place-items-center
            rounded-xl
            ${
              iconClasses[tone] ||
              "bg-primary-soft text-primary"
            }
          `}
        >
          <Icon className="size-4.5" />
        </span>

        <BarChart3 className="size-4 text-muted-foreground/50" />
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 text-3xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {hint}
      </p>
    </div>
  );
}

/* =============================================================
   HIGHLIGHT
============================================================= */

function Highlight({
  icon: Icon,
  text,
  tone,
}) {
  const classes = {
    done: "bg-status-done-bg text-status-done",
    progress:
      "bg-status-progress-bg text-status-progress",
    pending:
      "bg-status-pending-bg text-status-pending",
    delayed:
      "bg-status-delayed-bg text-status-delayed",
  };

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-lg ${classes[tone]}`}
      >
        <Icon className="size-4" />
      </span>

      <span className="text-sm text-foreground">
        {text}
      </span>
    </div>
  );
}

/* =============================================================
   EMPTY STATE
============================================================= */

function EmptyState() {
  return (
    <div className="mt-5 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
      <p className="text-sm font-medium">
        No content for this period
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        Try another reporting period.
      </p>
    </div>
  );
}

export const Route = createFileRoute("/reports")({
  component: Reports,
});