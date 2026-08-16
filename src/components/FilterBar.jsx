import {
  RotateCcw,
  SlidersHorizontal,
  X,
  CalendarDays,
} from "lucide-react";
import SearchBar from "@/components/SearchBar";
import SmartSelect from "@/components/SmartSelect";
import { CONTENT_TYPES, PLATFORMS, STATUSES } from "@/data/mockData";

const platformOptions = [
  { value: "all", label: "All platforms" },
  ...PLATFORMS.map((option) => ({
    value: option,
    label: option,
  })),
];

const typeOptions = [
  { value: "all", label: "All types" },
  ...CONTENT_TYPES.map((option) => ({
    value: option,
    label: option,
  })),
];

const statusOptions = [
  { value: "all", label: "All statuses" },
  ...STATUSES.map((option) => ({
    value: option,
    label: option,
  })),
];

export default function FilterBar({
  filters,
  onChange,
  onReset,
  resultCount,
  totalCount,
}) {
  const isDirty =
    Boolean(filters.search) ||
    filters.platform !== "all" ||
    filters.type !== "all" ||
    filters.status !== "all" ||
    Boolean(filters.date);

  const activeFilters = [];

  /* ================= ACTIVE SEARCH ================= */

  if (filters.search) {
    activeFilters.push({
      key: "search",
      label: `Search: ${filters.search}`,
      onRemove: () =>
        onChange({
          ...filters,
          search: "",
        }),
    });
  }

  /* ================= ACTIVE PLATFORM ================= */

  if (filters.platform !== "all") {
    activeFilters.push({
      key: "platform",
      label: filters.platform,
      onRemove: () =>
        onChange({
          ...filters,
          platform: "all",
        }),
    });
  }

  /* ================= ACTIVE TYPE ================= */

  if (filters.type !== "all") {
    activeFilters.push({
      key: "type",
      label: filters.type,
      onRemove: () =>
        onChange({
          ...filters,
          type: "all",
        }),
    });
  }

  /* ================= ACTIVE STATUS ================= */

  if (filters.status !== "all") {
    activeFilters.push({
      key: "status",
      label: filters.status,
      onRemove: () =>
        onChange({
          ...filters,
          status: "all",
        }),
    });
  }

  /* ================= ACTIVE DATE ================= */

  if (filters.date) {
    activeFilters.push({
      key: "date",
      label: filters.date,
      onRemove: () =>
        onChange({
          ...filters,
          date: "",
        }),
    });
  }

  return (
    <section
      className="
        w-full overflow-visible
        rounded-2xl border border-border
        bg-surface shadow-soft
      "
      aria-label="Content filters"
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        className="
          w-full border-b border-border
          bg-gradient-to-r
          from-primary-soft/60
          via-surface
          to-surface
          px-5 py-5
        "
      >
        <div
          className="
            flex flex-col gap-4
            xl:flex-row xl:items-center
            xl:justify-between
          "
        >
          {/* Title */}

          <div className="flex items-center gap-3">
            <div
              className="
                grid size-10 shrink-0
                place-items-center
                rounded-xl
                bg-primary-soft
                text-primary
              "
            >
              <SlidersHorizontal className="size-4.5" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Content filters
              </h3>

              <p className="mt-0.5 text-xs text-muted-foreground">
                Quickly find and manage your content
              </p>
            </div>
          </div>

          {/* Result count + Reset */}

          <div className="flex items-center gap-2">
            <div
              className="
                rounded-full
                border border-border
                bg-background
                px-3.5 py-2
                text-xs font-medium
              "
            >
              <span className="text-foreground">
                {resultCount}
              </span>

              <span className="mx-1 text-muted-foreground">
                /
              </span>

              <span className="text-muted-foreground">
                {totalCount}
              </span>

              <span className="ml-1 text-muted-foreground">
                items
              </span>
            </div>

            <button
              type="button"
              onClick={onReset}
              disabled={!isDirty}
              className="
                inline-flex h-9
                items-center gap-1.5
                rounded-lg
                border border-input
                px-3
                text-xs font-medium
                text-muted-foreground
                transition-all
                hover:bg-muted
                hover:text-foreground
                disabled:pointer-events-none
                disabled:opacity-40
              "
              aria-label="Reset all filters"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* =====================================================
            SEARCH
        ===================================================== */}

        <div className="mt-5 w-full">
          <SearchBar
            value={filters.search}
            onChange={(search) =>
              onChange({
                ...filters,
                search,
              })
            }
            className="w-full"
          />
        </div>
      </div>

      {/* =====================================================
          FILTER AREA
      ===================================================== */}

      <div className="w-full px-5 py-5">
        <div
          className="
            grid w-full
            grid-cols-1
            gap-5
            sm:grid-cols-2
            xl:grid-cols-4
          "
        >
          {/* =================================================
              PLATFORM
          ================================================= */}

          <SmartSelect
            label="Platform"
            value={filters.platform}
            onChange={(platform) =>
              onChange({
                ...filters,
                platform,
              })
            }
            type="platform"
            placeholder="All platforms"
            options={platformOptions}
          />

          {/* =================================================
              CONTENT TYPE
          ================================================= */}

          <SmartSelect
            label="Content type"
            value={filters.type}
            onChange={(type) =>
              onChange({
                ...filters,
                type,
              })
            }
            type="type"
            placeholder="All types"
            options={typeOptions}
          />

          {/* =================================================
              STATUS
          ================================================= */}

          <SmartSelect
            label="Status"
            value={filters.status}
            onChange={(status) =>
              onChange({
                ...filters,
                status,
              })
            }
            type="status"
            placeholder="All statuses"
            options={statusOptions}
          />

          {/* =================================================
              PLANNED DATE
          ================================================= */}

          <div className="w-full">
            <label
              htmlFor="date-filter"
              className="
                mb-2 block
                text-xs font-semibold
                uppercase tracking-wide
                text-muted-foreground
              "
            >
              Planned date
            </label>

            <div className="relative w-full">
              <CalendarDays
                className="
                  pointer-events-none
                  absolute left-3
                  top-1/2
                  size-4
                  -translate-y-1/2
                  text-muted-foreground
                "
              />

              <input
                id="date-filter"
                type="date"
                value={filters.date}
                onChange={(event) =>
                  onChange({
                    ...filters,
                    date: event.target.value,
                  })
                }
                aria-label="Filter by planned date"
                className="
                  h-11 w-full
                  rounded-xl
                  border border-input
                  bg-surface
                  pl-10 pr-3
                  text-sm
                  text-foreground
                  outline-none
                  transition-all duration-200
                  hover:border-border-strong
                  focus:border-ring
                  focus:ring-4
                  focus:ring-ring/10
                "
              />
            </div>
          </div>
        </div>

        {/* =====================================================
            ACTIVE FILTERS
        ===================================================== */}

        {activeFilters.length > 0 ? (
          <div
            className="
              mt-5
              flex flex-wrap
              items-center gap-2
              border-t border-border
              pt-4
            "
          >
            <span
              className="
                mr-1
                text-xs font-medium
                text-muted-foreground
              "
            >
              Active filters:
            </span>

            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={filter.onRemove}
                className="
                  group
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-full
                  border border-primary/15
                  bg-primary-soft
                  px-3 py-1.5
                  text-xs font-medium
                  text-accent-foreground
                  transition-all
                  hover:border-primary/30
                  hover:bg-primary-soft/80
                "
              >
                <span className="max-w-[180px] truncate">
                  {filter.label}
                </span>

                <X
                  className="
                    size-3
                    transition-transform
                    duration-200
                    group-hover:rotate-90
                  "
                />
              </button>
            ))}

            <button
              type="button"
              onClick={onReset}
              className="
                ml-1
                text-xs font-medium
                text-muted-foreground
                underline-offset-2
                hover:text-foreground
                hover:underline
              "
            >
              Clear all
            </button>
          </div>
        ) : (
          <div
            className="
              mt-5
              flex items-center gap-2
              border-t border-border
              pt-4
              text-xs
              text-muted-foreground
            "
          >
            <span
              className="
                size-1.5
                rounded-full
                bg-status-done
              "
            />

            <span>Showing all content</span>
          </div>
        )}
      </div>
    </section>
  );
}