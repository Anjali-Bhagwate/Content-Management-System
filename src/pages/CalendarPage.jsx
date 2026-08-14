import Layout from "@/components/Layout";
import Calendar from "@/components/Calendar";
import { useApp } from "@/store/AppProvider";
import { effectiveStatus } from "@/lib/contentUtils";

const LEGEND = [
  ["Pending", "bg-status-pending"],
  ["In Progress", "bg-status-progress"],
  ["For Approval", "bg-status-approval"],
  ["Approved", "bg-status-approved"],
  ["Done", "bg-status-done"],
  ["Delayed", "bg-status-delayed"],
];

export default function CalendarPage() {
  const { items, loading } = useApp();
  const visible = items.filter((item) => effectiveStatus(item) !== "Cancelled");

  return (
    <Layout title="Calendar" breadcrumb={["Calendar"]}>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Calendar</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Content plotted on its planned publishing date.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {LEGEND.map(([label, dot]) => (
          <span key={label} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={`size-1.5 rounded-full ${dot}`} />
            {label}
          </span>
        ))}
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="panel h-[560px] animate-pulse" />
        ) : (
          <Calendar items={visible} />
        )}
      </div>
    </Layout>
  );
}
