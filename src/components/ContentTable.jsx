import { FileSearch } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import PlatformTag from "@/components/PlatformTag";
import { effectiveStatus, formatShort, parseDate } from "@/lib/contentUtils";
import { useApp } from "@/store/AppProvider";

function SkeletonRows({ rows = 6 }) {
  return Array.from({ length: rows }).map((_, index) => (
    <tr key={index} className="border-t border-border">
      {Array.from({ length: 5 }).map((__, cell) => (
        <td key={cell} className="px-5 py-4">
          <div className="h-4 animate-pulse rounded bg-muted" />
        </td>
      ))}
    </tr>
  ));
}

export default function ContentTable({ items, loading, emptyTitle, emptyHint }) {
  const { openPeek } = useApp();

  return (
    <div className="panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="bg-muted/50 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              <th scope="col" className="px-5 py-3 font-semibold">
                Date
              </th>
              <th scope="col" className="px-5 py-3 font-semibold">
                Content
              </th>
              <th scope="col" className="px-5 py-3 font-semibold">
                Platform
              </th>
              <th scope="col" className="px-5 py-3 font-semibold">
                Type
              </th>
              <th scope="col" className="px-5 py-3 font-semibold">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonRows />
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-16">
                  <div className="flex flex-col items-center text-center">
                    <span className="grid size-11 place-items-center rounded-full bg-muted text-muted-foreground">
                      <FileSearch className="size-5" />
                    </span>
                    <p className="mt-3 text-sm font-medium">{emptyTitle ?? "No content found"}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {emptyHint ?? "Try adjusting your search or filters."}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr
                  key={item.id}
                  tabIndex={0}
                  role="button"
                  onClick={() => openPeek(item.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openPeek(item.id);
                    }
                  }}
                  className="cursor-pointer border-t border-border transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset"
                >
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="font-medium">{formatShort(item.plannedDate)}</span>
                    <span className="block text-xs text-muted-foreground">
                      {parseDate(item.plannedDate)?.getFullYear()}
                    </span>
                  </td>
                  <td className="max-w-[320px] px-5 py-4">
                    <span className="block truncate font-medium">{item.content}</span>
                    <span className="block text-xs text-muted-foreground">{item.id}</span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <PlatformTag platform={item.platform} />
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-muted-foreground">{item.type}</td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <StatusBadge status={effectiveStatus(item)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
