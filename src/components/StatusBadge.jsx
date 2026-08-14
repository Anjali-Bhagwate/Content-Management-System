import { cn } from "@/lib/utils";

const STYLES = {
  Pending: "bg-status-pending-bg text-status-pending",
  "In Progress": "bg-status-progress-bg text-status-progress",
  "For Approval": "bg-status-approval-bg text-status-approval",
  Approved: "bg-status-approved-bg text-status-approved",
  Done: "bg-status-done-bg text-status-done",
  Delayed: "bg-status-delayed-bg text-status-delayed",
  Cancelled: "bg-status-cancelled-bg text-status-cancelled",
};

const DOTS = {
  Pending: "bg-status-pending",
  "In Progress": "bg-status-progress",
  "For Approval": "bg-status-approval",
  Approved: "bg-status-approved",
  Done: "bg-status-done",
  Delayed: "bg-status-delayed",
  Cancelled: "bg-status-cancelled",
};

export default function StatusBadge({ status, className, size = "sm" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap",
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm",
        STYLES[status] ?? STYLES.Cancelled,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOTS[status] ?? DOTS.Cancelled)} />
      {status}
    </span>
  );
}
