import { useMemo, useState } from "react";
import { Link, useSearch } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import Layout from "@/components/Layout";
import FilterBar from "@/components/FilterBar";
import ContentTable from "@/components/ContentTable";
import { useApp } from "@/store/AppProvider";
import { effectiveStatus, sortByPlannedDate } from "@/lib/contentUtils";

export default function ContentPage() {
  const { items, loading } = useApp();
  const search = useSearch({ from: "/content" });

  const [filters, setFilters] = useState({
    search: search.q ?? "",
    platform: "all",
    type: "all",
    status: search.status ?? "all",
    date: "",
  });

  const reset = () =>
    setFilters({ search: "", platform: "all", type: "all", status: "all", date: "" });

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return sortByPlannedDate(
      items.filter((item) => {
        if (query && !`${item.content} ${item.id} ${item.remarks}`.toLowerCase().includes(query))
          return false;
        if (filters.platform !== "all" && item.platform !== filters.platform) return false;
        if (filters.type !== "all" && item.type !== filters.type) return false;
        if (filters.status !== "all" && effectiveStatus(item) !== filters.status) return false;
        if (filters.date && item.plannedDate !== filters.date) return false;
        return true;
      }),
      "desc",
    );
  }, [items, filters]);

  return (
    <Layout title="Content" breadcrumb={["Content"]}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Content</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and track all your content in one place.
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

      <div className="mt-6 space-y-4">
        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={reset}
          resultCount={filtered.length}
          totalCount={items.length}
        />
        <ContentTable items={filtered} loading={loading} />
      </div>
    </Layout>
  );
}
