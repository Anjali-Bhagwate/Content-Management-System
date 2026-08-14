import { cn } from "@/lib/utils";

const TONES = {
  neutral: "bg-secondary text-secondary-foreground",
  done: "bg-status-done-bg text-status-done",
  progress: "bg-status-progress-bg text-status-progress",
  pending: "bg-status-pending-bg text-status-pending",
  delayed: "bg-status-delayed-bg text-status-delayed",
};

export default function KpiCard({ icon: Icon, value, label, hint, tone = "neutral", loading }) {
  return (
    <div className="panel p-5 transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {loading ? (
            <div className="mt-2 h-8 w-12 animate-pulse rounded-md bg-muted" />
          ) : (
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
          )}
        </div>
        <span className={cn("grid size-9 place-items-center rounded-lg", TONES[tone])}>
          <Icon className="size-[18px]" strokeWidth={2} />
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
