import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Layers3,
  Loader2,
  Plus,
  Sparkles,
} from "lucide-react";

import Layout from "@/components/Layout";
import KpiCard from "@/components/KpiCard";
import UpcomingContent from "@/components/UpcomingContent";
import DelayedContent from "@/components/DelayedContent";
import WeeklyPlan from "@/components/WeeklyPlan";

import { useApp } from "@/store/AppProvider";
import {
  effectiveStatus,
  sortByPlannedDate,
  timingState,
} from "@/lib/contentUtils";

function greeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
}

export default function Dashboard() {
  const { items, loading, user } = useApp();

  const { metrics, upcoming, delayed } = useMemo(() => {
    const active = items.filter(
      (item) => effectiveStatus(item) !== "Cancelled",
    );

    const count = (status) =>
      active.filter(
        (item) => effectiveStatus(item) === status,
      ).length;

    return {
      metrics: {
        total: active.length,
        done: count("Done"),
        inProgress: count("In Progress"),
        pending:
          count("Pending") +
          count("For Approval") +
          count("Approved"),
        delayed: count("Delayed"),
      },

      upcoming: sortByPlannedDate(
        active.filter((item) =>
          ["upcoming", "due-today"].includes(
            timingState(item),
          ),
        ),
      ),

      delayed: sortByPlannedDate(
        active.filter(
          (item) =>
            timingState(item) === "delayed",
        ),
      ),
    };
  }, [items]);

  const firstName =
    user?.name?.split(" ")[0] || "there";

  return (
    <Layout
      title="Dashboard"
      breadcrumb={["Dashboard"]}
    >
      <div className="space-y-7">

        {/* =====================================================
            HERO SECTION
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
          {/* Decorative background */}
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

            {/* Left */}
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
                <Sparkles
                  className="size-3.5"
                  aria-hidden="true"
                />

                Content workspace
              </div>

              <h2
                className="
                  text-2xl
                  font-bold
                  tracking-tight
                  sm:text-3xl
                "
              >
                {greeting()}, {firstName}
              </h2>

              <p
                className="
                  mt-2
                  max-w-xl
                  text-sm
                  leading-6
                  text-muted-foreground
                "
              >
                Keep your content pipeline organized,
                stay ahead of deadlines, and track
                everything from one place.
              </p>
            </div>

            {/* Right */}
            <div className="relative flex shrink-0">
              <Link
                to="/add"
                className="
                  inline-flex
                  h-11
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
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-ring
                  focus-visible:ring-offset-2
                "
              >
                <Plus
                  className="size-4"
                  aria-hidden="true"
                />

                Add Content
              </Link>
            </div>
          </div>
        </section>


        {/* =====================================================
            KPI SECTION
        ===================================================== */}

        <section aria-label="Content overview">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">
                Content overview
              </h3>

              <p className="mt-0.5 text-xs text-muted-foreground">
                A quick snapshot of your publishing pipeline.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">

            <KpiCard
              icon={Layers3}
              value={metrics.total}
              label="Total"
              hint="All active content"
              loading={loading}
            />

            <KpiCard
              icon={CheckCircle2}
              tone="done"
              value={metrics.done}
              label="Done"
              hint="Published and closed"
              loading={loading}
            />

            <KpiCard
              icon={Loader2}
              tone="progress"
              value={metrics.inProgress}
              label="In Progress"
              hint="Currently being produced"
              loading={loading}
            />

            <KpiCard
              icon={Clock3}
              tone="pending"
              value={metrics.pending}
              label="Pending"
              hint="Waiting for action"
              loading={loading}
            />

            <KpiCard
              icon={AlertTriangle}
              tone="delayed"
              value={metrics.delayed}
              label="Delayed"
              hint="Past planned date"
              loading={loading}
            />

          </div>
        </section>


        {/* =====================================================
            CONTENT PIPELINE
        ===================================================== */}

        <section>
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h3 className="text-sm font-semibold">
                Publishing pipeline
              </h3>

              <p className="mt-0.5 text-xs text-muted-foreground">
                Stay on top of upcoming and delayed content.
              </p>
            </div>

            <Link
              to="/content"
              className="
                hidden
                items-center
                gap-1
                text-xs
                font-semibold
                text-accent-foreground
                transition-colors
                hover:text-primary
                sm:inline-flex
              "
            >
              View all
              <ArrowRight
                className="size-3.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">

            {/* Upcoming */}
            <div className="xl:col-span-2">
              <UpcomingContent
                items={upcoming}
                loading={loading}
              />
            </div>

            {/* Delayed */}
            <DelayedContent
              items={delayed}
              loading={loading}
            />

          </div>
        </section>


        {/* =====================================================
            WEEKLY PLAN
        ===================================================== */}

        <section>
          <div className="mb-3">
            <h3 className="text-sm font-semibold">
              Weekly plan
            </h3>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Your planned content across the week.
            </p>
          </div>

          <WeeklyPlan
            items={items}
            loading={loading}
          />
        </section>

      </div>
    </Layout>
  );
}