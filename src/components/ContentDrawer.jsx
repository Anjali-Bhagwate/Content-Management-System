import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Ban,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ExternalLink,
  FileText,
  Instagram,
  Layers3,
  Link2,
  Loader2,
  Pencil,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

import { toast } from "sonner";

import StatusBadge from "@/components/StatusBadge";
import { useApp } from "@/store/AppProvider";

import {
  CONTENT_TYPES,
  PLATFORMS,
  STATUSES,
} from "@/data/mockData";

import {
  effectiveStatus,
  formatLong,
} from "@/lib/contentUtils";

import { cn } from "@/lib/utils";

/* =========================================================
   FIELD STYLE
========================================================= */

const fieldClass =
  "h-10 w-full rounded-xl border border-input bg-surface px-3 text-sm text-foreground outline-none transition-all duration-200 hover:border-border-strong focus:border-ring focus:ring-2 focus:ring-ring/20";

/* =========================================================
   MODERN SELECT
========================================================= */

function ModernSelect({
  value,
  onChange,
  options,
  placeholder = "Select option",
  status = false,
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event) => {
      if (!event.target.closest("[data-modern-select]")) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const getStatusClasses = (option) => {
    const normalized = String(option).toLowerCase();

    if (
      normalized === "done" ||
      normalized === "published"
    ) {
      return "bg-emerald-500";
    }

    if (
      normalized === "in progress" ||
      normalized === "approved"
    ) {
      return "bg-blue-500";
    }

    if (
      normalized === "pending" ||
      normalized === "for approval"
    ) {
      return "bg-amber-500";
    }

    if (
      normalized === "delayed" ||
      normalized === "cancelled"
    ) {
      return "bg-red-500";
    }

    return "bg-slate-400";
  };

  const getOptionBadge = (option) => {
    const normalized = String(option).toLowerCase();

    if (normalized === "instagram") {
      return {
        text: "IG",
        className: "bg-pink-50 text-pink-600 ring-pink-200",
      };
    }

    if (normalized === "linkedin") {
      return {
        text: "in",
        className: "bg-blue-50 text-blue-600 ring-blue-200",
      };
    }

    if (normalized === "facebook") {
      return {
        text: "f",
        className: "bg-indigo-50 text-indigo-600 ring-indigo-200",
      };
    }

    if (normalized === "youtube") {
      return {
        text: "YT",
        className: "bg-red-50 text-red-600 ring-red-200",
      };
    }

    if (normalized === "post") {
      return {
        text: "P",
        className: "bg-slate-100 text-slate-600 ring-slate-200",
      };
    }

    if (normalized === "reel") {
      return {
        text: "R",
        className: "bg-purple-50 text-purple-600 ring-purple-200",
      };
    }

    if (normalized === "story") {
      return {
        text: "S",
        className: "bg-amber-50 text-amber-600 ring-amber-200",
      };
    }

    if (normalized === "carousel") {
      return {
        text: "C",
        className: "bg-violet-50 text-violet-600 ring-violet-200",
      };
    }

    if (normalized === "video") {
      return {
        text: "V",
        className: "bg-blue-50 text-blue-600 ring-blue-200",
      };
    }

    return {
      text: String(option).slice(0, 1).toUpperCase(),
      className: "bg-muted text-muted-foreground ring-border",
    };
  };

  const selectedBadge = value
    ? getOptionBadge(value)
    : null;

  return (
    <div
      className="relative w-full"
      data-modern-select
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "group flex h-10 w-full items-center justify-between gap-3",
          "rounded-xl border bg-surface px-3.5 text-left text-sm text-foreground",
          "outline-none transition-all duration-200",
          open
            ? "border-primary ring-4 ring-primary/10"
            : "border-input hover:border-border-strong focus:border-ring focus:ring-2 focus:ring-ring/20"
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {status && value ? (
            <span
              className={cn(
                "size-2 shrink-0 rounded-full",
                getStatusClasses(value)
              )}
            />
          ) : selectedBadge ? (
            <span
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-lg text-[10px] font-bold ring-1",
                selectedBadge.className
              )}
            >
              {selectedBadge.text}
            </span>
          ) : null}

          <span
            className={cn(
              "truncate",
              !value && "text-muted-foreground"
            )}
          >
            {value || placeholder}
          </span>
        </span>

        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180 text-primary"
          )}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          className="
            absolute left-0 right-0 top-[calc(100%+7px)] z-[200]
            max-h-64 overflow-y-auto
            rounded-2xl border border-border
            bg-surface p-1.5
            shadow-[0_18px_45px_rgba(15,23,42,0.16)]
            ring-1 ring-black/5
          "
        >
          {options.map((option) => {
            const selected = value === option;
            const badge = getOptionBadge(option);

            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={cn(
                  "flex min-h-11 w-full items-center justify-between gap-3",
                  "rounded-xl px-3 py-2.5 text-left text-sm",
                  "transition-all duration-150",
                  selected
                    ? "bg-primary-soft text-foreground"
                    : "text-foreground hover:bg-muted"
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {status ? (
                    <span
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        getStatusClasses(option)
                      )}
                    />
                  ) : (
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-lg text-[10px] font-bold ring-1",
                        badge.className
                      )}
                    >
                      {badge.text}
                    </span>
                  )}

                  <span className="truncate font-medium">
                    {option}
                  </span>
                </span>

                {selected ? (
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3.5" />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/* =========================================================
   FIELD
========================================================= */

function Field({
  label,
  icon: Icon,
  children,
  className = "",
}) {
  return (
    <div
      className={cn(
        "border-b border-border py-4 last:border-0",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        {Icon ? (
          <Icon className="size-3.5 text-muted-foreground" />
        ) : null}

        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </p>
      </div>

      <div className="mt-2 text-sm">
        {children}
      </div>
    </div>
  );
}

/* =========================================================
   LINK BUTTON
========================================================= */

function LinkButton({
  href,
  label,
  icon: Icon = ExternalLink,
}) {
  if (!href) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-3 py-2.5">
        <Link2 className="size-4 text-muted-foreground" />

        <span className="text-xs text-muted-foreground">
          Not added yet
        </span>
      </div>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="
        group inline-flex w-full items-center justify-between
        rounded-xl border border-border
        bg-muted/20 px-3.5 py-3
        text-sm font-medium
        transition-all duration-200
        hover:border-primary/20
        hover:bg-primary-soft/50
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-ring
      "
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
          <Icon className="size-4" />
        </span>

        <span className="truncate">
          {label}
        </span>
      </span>

      <ArrowUpRight
        className="
          size-4 shrink-0
          text-muted-foreground
          transition-transform
          group-hover:translate-x-0.5
          group-hover:-translate-y-0.5
        "
      />
    </a>
  );
}

/* =========================================================
   CONTENT ID
========================================================= */

function getContentId(item) {
  if (!item) return "";

  return (
    item.id ||
    item.contentId ||
    item.contentID ||
    item.ID ||
    item["Content ID"] ||
    item["ContentID"] ||
    ""
  );
}

/* =========================================================
   INSTAGRAM URL
========================================================= */

function normalizeInstagramUrl(url) {
  if (!url) return "";

  return String(url).trim();
}

/* =========================================================
   INSTAGRAM EMBED URL
========================================================= */

function getInstagramEmbedUrl(url) {
  const cleanUrl = normalizeInstagramUrl(url);

  if (!cleanUrl) return null;

  try {
    const parsed = new URL(cleanUrl);

    const host = parsed.hostname.toLowerCase();

    const allowedHosts = [
      "instagram.com",
      "www.instagram.com",
    ];

    if (!allowedHosts.includes(host)) {
      return null;
    }

    const parts = parsed.pathname
      .split("/")
      .filter(Boolean);

    if (parts.length < 2) {
      return null;
    }

    const type = parts[0].toLowerCase();
    const shortcode = parts[1];

    if (
      type !== "p" &&
      type !== "reel" &&
      type !== "tv"
    ) {
      return null;
    }

    return `https://www.instagram.com/${type}/${shortcode}/embed/`;
  } catch {
    return null;
  }
}

/* =========================================================
   INSTAGRAM PREVIEW
========================================================= */

function InstagramPreview({
  url,
  content,
}) {
  const cleanUrl = normalizeInstagramUrl(url);

  const embedUrl =
    getInstagramEmbedUrl(cleanUrl);

  if (!cleanUrl) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-7 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
          <Instagram className="size-5" />
        </div>

        <p className="mt-3 text-sm font-semibold">
          Not published yet
        </p>

        <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
          Add the published Instagram link to see the live preview here.
        </p>
      </div>
    );
  }

  if (!embedUrl) {
    return (
      <div className="rounded-2xl border border-border bg-muted/20 p-6 text-center">
        <div className="mx-auto grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
          <Instagram className="size-5" />
        </div>

        <p className="mt-3 text-sm font-semibold">
          Preview not available
        </p>

        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          This Instagram URL cannot be embedded.
        </p>

        <div className="mt-4">
          <LinkButton
            href={cleanUrl}
            label="Open on Instagram"
            icon={Instagram}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-border bg-muted/20 px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-lg bg-pink-500/10 text-pink-600">
            <Instagram className="size-3.5" />
          </span>

          <span className="text-xs font-semibold">
            Instagram Preview
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-status-done">
          <span className="size-1.5 rounded-full bg-status-done" />
          Live
        </span>
      </div>

      <iframe
        title={`Instagram preview - ${
          content || "Published content"
        }`}
        src={embedUrl}
        className="h-[520px] w-full border-0"
        loading="lazy"
        allowFullScreen
      />

      <div className="border-t border-border p-3">
        <a
          href={cleanUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-foreground hover:underline"
        >
          Open on Instagram
          <ExternalLink className="size-3.5" />
        </a>
      </div>
    </div>
  );
}

/* =========================================================
   TIMING
========================================================= */

function getTimingState(dateValue) {
  if (!dateValue) return null;

  const target =
    new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(target.getTime())) {
    return null;
  }

  const now = new Date();

  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const difference = Math.round(
    (target.getTime() -
      today.getTime()) /
      86400000,
  );

  if (difference === 0) {
    return {
      label: "Due today",
      tone: "today",
      icon: Clock3,
    };
  }

  if (difference === 1) {
    return {
      label: "Due tomorrow",
      tone: "upcoming",
      icon: Clock3,
    };
  }

  if (difference > 1) {
    return {
      label: `Due in ${difference} days`,
      tone: "upcoming",
      icon: CalendarDays,
    };
  }

  return {
    label: `${Math.abs(difference)} day${
      Math.abs(difference) === 1
        ? ""
        : "s"
    } overdue`,
    tone: "delayed",
    icon: AlertTriangle,
  };
}

/* =========================================================
   LIFECYCLE
========================================================= */

function Lifecycle({
  status,
  published,
}) {
  const normalized =
    String(status || "").toLowerCase();

  const steps = [
    {
      label: "Planned",
      active: true,
    },
    {
      label: "Production",
      active:
        normalized === "in progress" ||
        normalized === "for approval" ||
        normalized === "approved" ||
        normalized === "done",
    },
    {
      label: "Approval",
      active:
        normalized === "for approval" ||
        normalized === "approved" ||
        normalized === "done",
    },
    {
      label: "Published",
      active:
        published ||
        normalized === "done",
    },
  ];

  return (
    <div className="rounded-2xl border border-border bg-muted/20 p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">
            Content journey
          </p>

          <p className="mt-0.5 text-xs text-muted-foreground">
            Current publishing progress
          </p>
        </div>

        <Sparkles className="size-4 text-primary" />
      </div>

      <div className="flex items-start">
        {steps.map((step, index) => (
          <div
            key={step.label}
            className="flex min-w-0 flex-1 items-start"
          >
            <div className="flex min-w-0 flex-col items-center">
              <div
                className={cn(
                  "grid size-7 place-items-center rounded-full border text-[10px] font-bold transition-colors",
                  step.active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface text-muted-foreground",
                )}
              >
                {step.active ? (
                  <CheckCircle2 className="size-3.5" />
                ) : (
                  index + 1
                )}
              </div>

              <span
                className={cn(
                  "mt-1.5 text-center text-[9px] font-medium",
                  step.active
                    ? "text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {step.label}
              </span>
            </div>

            {index <
            steps.length - 1 ? (
              <div
                className={cn(
                  "mt-3 h-px flex-1",
                  steps[index + 1].active
                    ? "bg-primary"
                    : "bg-border",
                )}
              />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   CONTENT DRAWER
========================================================= */

export default function ContentDrawer() {
  const {
    peekItem,
    closePeek,
    editContent,
    deleteContent,
    user,
  } = useApp();

  const [editing, setEditing] =
    useState(false);

  const [draft, setDraft] =
    useState(null);

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const readOnly =
    user?.role === "Client";

  const open = Boolean(peekItem);

  /* =======================================================
     RESET
  ======================================================= */

  useEffect(() => {
    setEditing(false);

    setDraft(
      peekItem
        ? { ...peekItem }
        : null,
    );
  }, [peekItem]);

  /* =======================================================
     ESCAPE
  ======================================================= */

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closePeek();
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [closePeek]);

  /* =======================================================
     DRAFT UPDATE
  ======================================================= */

  const updateDraft = (
    field,
    value,
  ) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  /* =======================================================
     SMART INFO
  ======================================================= */

  const currentStatus = peekItem
    ? effectiveStatus(peekItem)
    : "";

  const timing = useMemo(
    () =>
      peekItem
        ? getTimingState(
            peekItem.plannedDate,
          )
        : null,
    [peekItem],
  );

  const published = Boolean(
    peekItem?.publishedLink?.trim(),
  );

  const isDelayed =
    currentStatus === "Delayed" ||
    timing?.tone === "delayed";

  /* =======================================================
     SAVE
  ======================================================= */

  const save = async () => {
    if (!peekItem || !draft) {
      toast.error("No content selected");
      return;
    }

    const contentId =
      getContentId(peekItem) ||
      getContentId(draft);

    if (!contentId) {
      toast.error("Content ID is missing");

      console.error(
        "Content ID missing:",
        {
          peekItem,
          draft,
        },
      );

      return;
    }

    setSaving(true);

    try {
      const updateData = {
        content: draft.content ?? "",
        platform: draft.platform ?? "",
        type: draft.type ?? "",
        plannedDate:
          draft.plannedDate ?? "",
        status:
          draft.status ?? "Pending",
        creativeLink:
          draft.creativeLink ?? "",
        publishedLink:
          draft.publishedLink ?? "",
        remarks:
          draft.remarks ?? "",

        oldContent:
          peekItem.content ?? "",

        oldPlatform:
          peekItem.platform ?? "",

        oldType:
          peekItem.type ?? "",

        oldPlannedDate:
          peekItem.plannedDate ?? "",

        id: contentId,
        contentId,
      };

      const updated =
        await editContent(
          contentId,
          updateData,
        );

      setDraft((prev) => ({
        ...prev,
        ...(updated ||
          updateData),
        id: contentId,
      }));

      setEditing(false);

      toast.success(
        "Content updated",
      );
    } catch (error) {
      console.error(
        "Update error:",
        error,
      );

      toast.error(
        error?.message ||
          "Failed to update content",
      );
    } finally {
      setSaving(false);
    }
  };

  /* =======================================================
     CANCEL CONTENT
  ======================================================= */

  const cancelContent = async () => {
    if (!peekItem) return;

    const contentId =
      getContentId(peekItem);

    if (!contentId) {
      toast.error(
        "Content ID is missing",
      );
      return;
    }

    try {
      await editContent(
        contentId,
        {
          status: "Cancelled",

          oldContent:
            peekItem.content,

          oldPlatform:
            peekItem.platform,

          oldType:
            peekItem.type,

          oldPlannedDate:
            peekItem.plannedDate,

          id: contentId,
          contentId,
        },
      );

      toast.success(
        "Content cancelled",
      );

      closePeek();
    } catch (error) {
      console.error(
        "Cancel error:",
        error,
      );

      toast.error(
        error?.message ||
          "Failed to cancel content",
      );
    }
  };

  /* =======================================================
     DELETE
  ======================================================= */

  const handleDelete = async () => {
    if (!peekItem) return;

    const contentId =
      getContentId(peekItem);

    if (!contentId) {
      toast.error(
        "Content ID is missing",
      );
      return;
    }

    const confirmed =
      window.confirm(
        `Are you sure you want to permanently delete "${peekItem.content}"?\n\nThis will also delete the row from Google Sheet. This action cannot be undone.`,
      );

    if (!confirmed) return;

    setDeleting(true);

    try {
      await deleteContent(
        contentId,
        peekItem,
      );

      toast.success(
        "Content deleted permanently",
      );

      closePeek();
    } catch (error) {
      console.error(
        "Delete error:",
        error,
      );

      toast.error(
        error?.message ||
          "Failed to delete content",
      );
    } finally {
      setDeleting(false);
    }
  };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <div
      className={cn(
        "fixed inset-0 z-50",
        open
          ? "pointer-events-auto"
          : "pointer-events-none",
      )}
      aria-hidden={!open}
    >
      {/* BACKDROP */}

      <div
        onClick={closePeek}
        className={cn(
          "absolute inset-0 bg-foreground/30 backdrop-blur-[2px] transition-opacity duration-300",
          open
            ? "opacity-100"
            : "opacity-0",
        )}
      />

      {/* DRAWER */}

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Content details"
        className={cn(
          "absolute inset-y-0 right-0 flex w-full flex-col bg-surface shadow-panel transition-transform duration-300 ease-out sm:max-w-lg",
          open
            ? "translate-x-0"
            : "translate-x-full",
        )}
      >
        {peekItem && draft ? (
          <>
            {/* HEADER */}

            <div className="shrink-0 border-b border-border bg-surface">
              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className="
                      grid size-11 shrink-0 place-items-center
                      rounded-2xl
                      bg-primary-soft
                      text-primary
                      ring-1 ring-primary/10
                    "
                  >
                    <FileText className="size-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold tracking-tight">
                        Content Details
                      </h2>

                      {peekItem.platform ? (
                        <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                          {peekItem.platform}
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {getContentId(
                        peekItem,
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closePeek}
                  aria-label="Close content details"
                  className="
                    grid size-9 shrink-0 place-items-center
                    rounded-xl
                    text-muted-foreground
                    transition-all
                    hover:bg-muted
                    hover:text-foreground
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-ring
                  "
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* STATUS STRIP */}

              <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/20 px-5 py-3">
                <div className="flex items-center gap-2">
                  <StatusBadge
                    status={
                      currentStatus
                    }
                  />

                  {published ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-status-done-bg px-2.5 py-1 text-[10px] font-semibold text-status-done">
                      <CheckCircle2 className="size-3" />
                      Published
                    </span>
                  ) : null}
                </div>

                {timing ? (
                  <div
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold",
                      timing.tone ===
                        "delayed"
                        ? "bg-status-delayed-bg text-status-delayed"
                        : timing.tone ===
                            "today"
                          ? "bg-primary-soft text-accent-foreground"
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    <timing.icon className="size-3" />
                    {timing.label}
                  </div>
                ) : null}
              </div>
            </div>

            {/* BODY */}

            <div className="flex-1 overflow-y-auto">
              <div className="space-y-5 px-5 py-5">

                {/* DELAY WARNING */}

                {isDelayed &&
                !editing ? (
                  <div className="flex gap-3 rounded-2xl border border-status-delayed/20 bg-status-delayed-bg/50 p-4">
                    <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-status-delayed-bg text-status-delayed">
                      <AlertTriangle className="size-4" />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-status-delayed">
                        Content needs attention
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        This content has passed its planned date.
                        Consider updating the schedule or moving it
                        forward in the workflow.
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* CONTENT JOURNEY */}

                {!editing ? (
                  <Lifecycle
                    status={
                      currentStatus
                    }
                    published={
                      published
                    }
                  />
                ) : null}

                {/* CONTENT CARD */}

                <div className="rounded-2xl border border-border bg-surface">
                  <div className="flex items-center gap-2 border-b border-border bg-muted/20 px-4 py-3">
                    <Layers3 className="size-4 text-primary" />

                    <p className="text-xs font-semibold">
                      Content information
                    </p>
                  </div>

                  <div className="px-4">

                    {/* CONTENT */}

                    <Field
                      label="Content"
                      icon={FileText}
                    >
                      {editing ? (
                        <input
                          className={
                            fieldClass
                          }
                          value={
                            draft.content ||
                            ""
                          }
                          onChange={(
                            event,
                          ) =>
                            updateDraft(
                              "content",
                              event.target
                                .value,
                            )
                          }
                        />
                      ) : (
                        <p className="font-semibold leading-relaxed text-foreground">
                          {
                            peekItem.content
                          }
                        </p>
                      )}
                    </Field>

                    {/* PLATFORM + TYPE */}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field
                        label="Platform"
                        icon={Layers3}
                      >
                        {editing ? (
                          <ModernSelect
                            value={
                              draft.platform ||
                              ""
                            }
                            onChange={(
                              value,
                            ) =>
                              updateDraft(
                                "platform",
                                value,
                              )
                            }
                            options={
                              PLATFORMS
                            }
                            placeholder="Select platform"
                          />
                        ) : (
                          <p className="font-medium">
                            {
                              peekItem.platform ||
                              "Not specified"
                            }
                          </p>
                        )}
                      </Field>

                      <Field
                        label="Type"
                        icon={FileText}
                      >
                        {editing ? (
                          <ModernSelect
                            value={
                              draft.type ||
                              ""
                            }
                            onChange={(
                              value,
                            ) =>
                              updateDraft(
                                "type",
                                value,
                              )
                            }
                            options={
                              CONTENT_TYPES
                            }
                            placeholder="Select type"
                          />
                        ) : (
                          <p className="font-medium">
                            {
                              peekItem.type ||
                              "Not specified"
                            }
                          </p>
                        )}
                      </Field>
                    </div>

                    {/* DATE + STATUS */}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field
                        label="Planned date"
                        icon={
                          CalendarDays
                        }
                      >
                        {editing ? (
                          <input
                            type="date"
                            className={
                              fieldClass
                            }
                            value={
                              draft.plannedDate ||
                              ""
                            }
                            onChange={(
                              event,
                            ) =>
                              updateDraft(
                                "plannedDate",
                                event.target
                                  .value,
                              )
                            }
                          />
                        ) : (
                          <div>
                            <p className="font-medium">
                              {formatLong(
                                peekItem.plannedDate,
                              )}
                            </p>

                            {timing ? (
                              <p
                                className={cn(
                                  "mt-1 text-xs font-medium",
                                  timing.tone ===
                                    "delayed"
                                    ? "text-status-delayed"
                                    : "text-muted-foreground",
                                )}
                              >
                                {
                                  timing.label
                                }
                              </p>
                            ) : null}
                          </div>
                        )}
                      </Field>

                      <Field
                        label="Status"
                        icon={
                          CheckCircle2
                        }
                      >
                        {editing ? (
                          <ModernSelect
                            value={
                              draft.status ||
                              ""
                            }
                            onChange={(
                              value,
                            ) =>
                              updateDraft(
                                "status",
                                value,
                              )
                            }
                            options={
                              STATUSES
                            }
                            placeholder="Select status"
                            status
                          />
                        ) : (
                          <StatusBadge
                            status={effectiveStatus(
                              peekItem,
                            )}
                          />
                        )}
                      </Field>
                    </div>
                  </div>
                </div>

                {/* CONTENT LINKS */}

                <div className="rounded-2xl border border-border bg-surface">
                  <div className="flex items-center gap-2 border-b border-border bg-muted/20 px-4 py-3">
                    <Link2 className="size-4 text-primary" />

                    <div>
                      <p className="text-xs font-semibold">
                        Content links
                      </p>

                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        Creative and publishing resources
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 p-4">

                    {/* CREATIVE */}

                    <div>
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Creative
                      </p>

                      {editing ? (
                        <input
                          className={
                            fieldClass
                          }
                          placeholder="https://"
                          value={
                            draft.creativeLink ||
                            ""
                          }
                          onChange={(
                            event,
                          ) =>
                            updateDraft(
                              "creativeLink",
                              event.target
                                .value,
                            )
                          }
                        />
                      ) : (
                        <LinkButton
                          href={
                            peekItem.creativeLink
                          }
                          label="View creative"
                          icon={
                            FileText
                          }
                        />
                      )}
                    </div>

                    {/* PUBLISHED */}

                    <div>
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Published post
                      </p>

                      {editing ? (
                        <input
                          className={
                            fieldClass
                          }
                          placeholder="https://www.instagram.com/p/..."
                          value={
                            draft.publishedLink ||
                            ""
                          }
                          onChange={(
                            event,
                          ) =>
                            updateDraft(
                              "publishedLink",
                              event.target
                                .value,
                            )
                          }
                        />
                      ) : (
                        <LinkButton
                          href={
                            peekItem.publishedLink
                          }
                          label="View published post"
                          icon={
                            ExternalLink
                          }
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* INSTAGRAM PREVIEW */}

                {!editing &&
                  String(
                    peekItem.platform ||
                      "",
                  ).toLowerCase() ===
                    "instagram" && (
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">
                            Published preview
                          </p>

                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Live view of the Instagram content
                          </p>
                        </div>

                        <Instagram className="size-4 text-muted-foreground" />
                      </div>

                      <InstagramPreview
                        url={
                          peekItem.publishedLink
                        }
                        content={
                          peekItem.content
                        }
                      />
                    </div>
                  )}

                {/* REMARKS */}

                <div className="rounded-2xl border border-border bg-surface">
                  <div className="border-b border-border bg-muted/20 px-4 py-3">
                    <p className="text-xs font-semibold">
                      Team notes
                    </p>
                  </div>

                  <div className="p-4">
                    {editing ? (
                      <textarea
                        rows={4}
                        className="
                          w-full rounded-xl
                          border border-input
                          bg-surface
                          px-3 py-2.5
                          text-sm
                          outline-none
                          transition-all
                          placeholder:text-muted-foreground
                          hover:border-border-strong
                          focus:border-ring
                          focus:ring-2
                          focus:ring-ring/20
                        "
                        placeholder="Add notes for the team..."
                        value={
                          draft.remarks ||
                          ""
                        }
                        onChange={(
                          event,
                        ) =>
                          updateDraft(
                            "remarks",
                            event.target
                              .value,
                          )
                        }
                      />
                    ) : (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                        {
                          peekItem.remarks ||
                          "No remarks added yet."
                        }
                      </p>
                    )}
                  </div>
                </div>

                {/* LAST UPDATED */}

                {!editing ? (
                  <div className="flex items-center justify-between rounded-xl bg-muted/30 px-4 py-3">
                    <span className="text-xs text-muted-foreground">
                      Last updated
                    </span>

                    <span className="text-xs font-medium text-foreground">
                      {formatLong(
                        peekItem.lastUpdated,
                      )}
                    </span>
                  </div>
                ) : null}

                <div className="h-2" />
              </div>
            </div>

            {/* FOOTER */}

            <div className="shrink-0 border-t border-border bg-surface px-5 py-4">
              {readOnly ? (
                <div className="rounded-xl bg-muted/40 px-4 py-3 text-center">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Read-only access. Contact the content team
                    to request changes.
                  </p>
                </div>
              ) : editing ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    className="
                      inline-flex h-11 flex-1
                      items-center justify-center
                      gap-2 rounded-xl
                      bg-primary
                      px-4
                      text-sm font-semibold
                      text-primary-foreground
                      shadow-sm
                      transition-all
                      hover:-translate-y-0.5
                      hover:shadow-md
                      disabled:pointer-events-none
                      disabled:opacity-60
                    "
                  >
                    {saving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-4" />
                    )}

                    Save changes
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDraft({
                        ...peekItem,
                      });

                      setEditing(false);
                    }}
                    disabled={saving}
                    className="
                      inline-flex h-11
                      items-center justify-center
                      rounded-xl
                      border border-input
                      px-4
                      text-sm font-medium
                      transition-colors
                      hover:bg-muted
                      disabled:opacity-50
                    "
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">

                  {/* EDIT */}

                  <button
                    type="button"
                    onClick={() =>
                      setEditing(true)
                    }
                    className="
                      inline-flex h-11 flex-1
                      items-center justify-center
                      gap-2 rounded-xl
                      bg-primary
                      px-4
                      text-sm font-semibold
                      text-primary-foreground
                      shadow-sm
                      transition-all
                      hover:-translate-y-0.5
                      hover:shadow-md
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-ring
                    "
                  >
                    <Pencil className="size-4" />
                    Edit content
                  </button>

                  {/* CANCEL */}

                  <button
                    type="button"
                    onClick={
                      cancelContent
                    }
                    disabled={
                      peekItem.status ===
                        "Cancelled" ||
                      deleting
                    }
                    className="
                      inline-flex h-11
                      items-center justify-center
                      gap-2 rounded-xl
                      border border-input
                      px-3.5
                      text-sm font-medium
                      text-muted-foreground
                      transition-all
                      hover:border-destructive/30
                      hover:bg-destructive/5
                      hover:text-destructive
                      disabled:pointer-events-none
                      disabled:opacity-40
                    "
                  >
                    <Ban className="size-4" />

                    <span className="hidden sm:inline">
                      Cancel
                    </span>
                  </button>

                  {/* DELETE */}

                  <button
                    type="button"
                    onClick={
                      handleDelete
                    }
                    disabled={
                      deleting
                    }
                    title="Delete permanently"
                    aria-label="Delete permanently"
                    className="
                      inline-flex h-11
                      size-11
                      items-center justify-center
                      rounded-xl
                      border border-destructive/25
                      text-destructive
                      transition-all
                      hover:bg-destructive/10
                      hover:border-destructive/40
                      disabled:opacity-50
                    "
                  >
                    {deleting ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </>
        ) : null}
      </aside>
    </div>
  );
}