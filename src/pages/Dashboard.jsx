import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Clock, Layers, Loader2, Plus } from "lucide-react";
import Layout from "@/components/Layout";
import KpiCard from "@/components/KpiCard";
import UpcomingContent from "@/components/UpcomingContent";
import DelayedContent from "@/components/DelayedContent";
import WeeklyPlan from "@/components/WeeklyPlan";
import { useApp } from "@/store/AppProvider";
import { effectiveStatus, sortByPlannedDate, timingState } from "@/lib/contentUtils";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { items, loading, user } = useApp();

  const { metrics, upcoming, delayed } = useMemo(() => {
    const active = items.filter((item) => effectiveStatus(item) !== "Cancelled");
    const count = (status) => active.filter((item) => effectiveStatus(item) === status).length;
    return {
      metrics: {
        total: active.length,
        done: count("Done"),
        inProgress: count("In Progress"),
        pending: count("Pending") + count("For Approval") + count("Approved"),
        delayed: count("Delayed"),
      },
      upcoming: sortByPlannedDate(
        active.filter((item) => ["upcoming", "due-today"].includes(timingState(item))),
      ),
      delayed: sortByPlannedDate(active.filter((item) => timingState(item) === "delayed")),
    };
  }, [items]);

  return (
    <Layout title="Dashboard" breadcrumb={["Dashboard"]}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {greeting()}, {user.name.split(" ")[0]}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Here's what's happening with your content.
          </p>
        </div>
        <Link
          to="/add"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="size-4" />
          Add Content
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          icon={Layers}
          value={metrics.total}
          label="Total"
          hint="All active content items"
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
          icon={Clock}
          tone="pending"
          value={metrics.pending}
          label="Pending"
          hint="Waiting to start or be approved"
          loading={loading}
        />
        <KpiCard
          icon={AlertTriangle}
          tone="delayed"
          value={metrics.delayed}
          label="Delayed"
          hint="Past the planned date"
          loading={loading}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <UpcomingContent items={upcoming} loading={loading} />
        </div>
        <DelayedContent items={delayed} loading={loading} />
      </div>

      <div className="mt-6">
        <WeeklyPlan items={items} loading={loading} />
      </div>
    </Layout>
  );
}
