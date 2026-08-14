import { RotateCcw } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import { CONTENT_TYPES, PLATFORMS, STATUSES } from "@/data/mockData";

const selectClass =
  "h-10 rounded-lg border border-input bg-surface px-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/20";

export default function FilterBar({ filters, onChange, onReset, resultCount, totalCount }) {
  const set = (key) => (event) => onChange({ ...filters, [key]: event.target.value });
  const isDirty =
    filters.search ||
    filters.platform !== "all" ||
    filters.type !== "all" ||
    filters.status !== "all" ||
    filters.date;

  return (
    <div className="panel p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchBar
          value={filters.search}
          onChange={(search) => onChange({ ...filters, search })}
          className="lg:max-w-xs lg:flex-1"
        />
        <div className="flex flex-wrap items-center gap-2">
          <select
            className={selectClass}
            value={filters.platform}
            onChange={set("platform")}
            aria-label="Filter by platform"
          >
            <option value="all">All platforms</option>
            {PLATFORMS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <select
            className={selectClass}
            value={filters.type}
            onChange={set("type")}
            aria-label="Filter by content type"
          >
            <option value="all">All types</option>
            {CONTENT_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <select
            className={selectClass}
            value={filters.status}
            onChange={set("status")}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            {STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={filters.date}
            onChange={set("date")}
            aria-label="Filter by planned date"
            className={selectClass}
          />
          <button
            type="button"
            onClick={onReset}
            disabled={!isDirty}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-input px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Showing <span className="font-medium text-foreground">{resultCount}</span> of {totalCount}{" "}
        items
      </p>
    </div>
  );
}
