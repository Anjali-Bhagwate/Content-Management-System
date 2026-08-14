import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import PlatformTag from "@/components/PlatformTag";
import { effectiveStatus, formatShort, timingState } from "@/lib/contentUtils";
import { useApp } from "@/store/AppProvider";

export default function UpcomingContent({ items, loading }) {
  const { openPeek } = useApp();
  const visible = items.slice(0, 6);

  return (
    <section className="panel overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Upcoming Content</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Scheduled for today and the days ahead
          </p>
        </div>
        <Link
          to="/content"
          className="inline-flex items-center gap-1 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-75"
        >
          View all
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-y border-border bg-muted/50 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Date
              </th>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Content
              </th>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Platform
              </th>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Type
              </th>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <tr key={index} className="border-b border-border last:border-0">
                  {Array.from({ length: 5 }).map((__, cell) => (
                    <td key={cell} className="px-5 py-4">
                      <div className="h-4 animate-pulse rounded bg-muted" />
                    </td>
                  ))}
                </tr>
              ))
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center">
                  <span className="mx-auto grid size-11 place-items-center rounded-full bg-muted text-muted-foreground">
                    <CalendarCheck className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-medium">Nothing scheduled ahead</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add content to start filling your calendar.
                  </p>
                </td>
              </tr>
            ) : (
              visible.map((item) => (
                <tr
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openPeek(item.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openPeek(item.id);
                    }
                  }}
                  className="cursor-pointer border-b border-border transition-colors outline-none last:border-0 hover:bg-muted/50 focus-visible:bg-muted/50"
                >
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-medium">{formatShort(item.plannedDate)}</span>
                    {timingState(item) === "due-today" ? (
                      <span className="ml-2 rounded-full bg-primary-soft px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground">
                        Today
                      </span>
                    ) : null}
                  </td>
                  <td className="max-w-[170px] px-4 py-3.5">
                    <span className="block truncate font-medium">{item.content}</span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <PlatformTag platform={item.platform} />
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-muted-foreground">
                    {item.type}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <StatusBadge status={effectiveStatus(item)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
