import { useState } from "react";
import {
  Loader2,
  FileText,
  CalendarDays,
  Link2,
  Send,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";

import SmartSelect from "@/components/SmartSelect";

import {
  CONTENT_TYPES,
  PLATFORMS,
  STATUSES,
} from "@/data/mockData";

/* =========================================================
   INPUT STYLE
========================================================= */

const inputClass =
  "h-12 w-full rounded-xl border border-[#E3E1EE] bg-white px-3.5 text-sm text-[#24243A] outline-none transition-all placeholder:text-[#A1A1B2] hover:border-[#C9C5E8] focus:border-[#6558D8] focus:ring-4 focus:ring-[#6558D8]/10";

/* =========================================================
   URL VALIDATION
========================================================= */

function isValidUrl(value) {
  if (!value) return true;

  try {
    const url = new URL(value);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

/* =========================================================
   GET URL DOMAIN
========================================================= */

function getUrlDomain(value) {
  if (!value) return "";

  try {
    return new URL(value).hostname.replace(
      /^www\./,
      "",
    );
  } catch {
    return "";
  }
}

/* =========================================================
   FORM FIELD
========================================================= */

function FormField({
  label,
  htmlFor,
  error,
  hint,
  children,
  className = "",
}) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="text-[13px] font-semibold text-[#292940]"
      >
        {label}
      </label>

      <div className="mt-2">
        {children}
      </div>

      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-500">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[11px] text-[#8B8B9C]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
  icon: Icon,
  title,
  description,
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#EEECFF] text-[#6558D8]">
        <Icon className="size-[18px]" />
      </div>

      <div>
        <h3 className="text-sm font-bold text-[#24243A]">
          {title}
        </h3>

        <p className="mt-0.5 text-xs text-[#858597]">
          {description}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   LINK PREVIEW
========================================================= */

function LinkPreview({ value, type }) {
  if (!value) return null;

  const valid = isValidUrl(value);

  if (!valid) return null;

  const domain = getUrlDomain(value);

  return (
    <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-[#DCD9F5] bg-[#F7F6FF] px-3.5 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-[#6558D8] shadow-sm">
          {type === "published" ? (
            <Send className="size-4" />
          ) : (
            <Link2 className="size-4" />
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5 text-emerald-500" />

            <p className="text-xs font-semibold text-emerald-600">
              Valid link
            </p>
          </div>

          <p className="mt-0.5 truncate text-[11px] text-[#77778A]">
            {domain}
          </p>
        </div>
      </div>

      <a
        href={value}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#6558D8] shadow-sm transition-colors hover:bg-[#EEECFF]"
      >
        Open
        <ExternalLink className="size-3" />
      </a>
    </div>
  );
}

/* =========================================================
   CONTENT FORM
========================================================= */

export default function ContentForm({
  onSubmit,
  onCancel,
  submitting,
}) {
  const [values, setValues] = useState({
    content: "",
    platform: "",
    type: "",
    plannedDate: "",
    status: "Pending",
    creativeLink: "",
    publishedLink: "",
    remarks: "",
  });

  const [errors, setErrors] = useState({});

  /* =======================================================
     SET VALUE
  ======================================================= */

  const set = (key) => (event) => {
    setValues((prev) => ({
      ...prev,
      [key]: event.target.value,
    }));

    setErrors((prev) => ({
      ...prev,
      [key]: undefined,
    }));
  };

  const setSelectValue = (key, value) => {
    setValues((prev) => ({
      ...prev,
      [key]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [key]: undefined,
    }));
  };

  /* =======================================================
     DATE CHECK
  ======================================================= */

  const isPastDate = () => {
    if (!values.plannedDate) return false;

    const selected = new Date(
      `${values.plannedDate}T00:00:00`,
    );

    const current = new Date();

    current.setHours(0, 0, 0, 0);

    return selected < current;
  };

  /* =======================================================
     STATUS SMART SUGGESTION
  ======================================================= */

  const getStatusSuggestion = () => {
    const hasPublishedLink =
      values.publishedLink.trim() !== "";

    if (
      values.status === "Done" &&
      !hasPublishedLink
    ) {
      return {
        type: "warning",
        message:
          "This content is marked as Done, but no published link has been added yet.",
      };
    }

    if (
      hasPublishedLink &&
      values.status !== "Done"
    ) {
      return {
        type: "info",
        message:
          "A published link has been added. If the post is live, consider changing the status to Done.",
      };
    }

    return null;
  };

  /* =======================================================
     VALIDATION
  ======================================================= */

  const validate = () => {
    const next = {};

    if (!values.content.trim()) {
      next.content =
        "Content title is required.";
    } else if (
      values.content.trim().length < 4
    ) {
      next.content =
        "Use at least 4 characters.";
    }

    if (!values.platform) {
      next.platform =
        "Select a platform.";
    }

    if (!values.type) {
      next.type =
        "Select a content type.";
    }

    if (!values.plannedDate) {
      next.plannedDate =
        "Pick a planned date.";
    }

    if (!values.status) {
      next.status =
        "Select a status.";
    }

    if (!isValidUrl(values.creativeLink)) {
      next.creativeLink =
        "Enter a valid https:// URL.";
    }

    if (!isValidUrl(values.publishedLink)) {
      next.publishedLink =
        "Enter a valid https:// URL.";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  /* =======================================================
     SUBMIT
  ======================================================= */

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validate()) return;

    onSubmit({
      ...values,
      content: values.content.trim(),
    });
  };

  const statusSuggestion =
    getStatusSuggestion();

  const pastDate = isPastDate();

  /* =======================================================
     DROPDOWN OPTIONS
  ======================================================= */

  const platformOptions = PLATFORMS.map(
    (option) => ({
      value: option,
      label: option,
    }),
  );

  const typeOptions = CONTENT_TYPES.map(
    (option) => ({
      value: option,
      label: option,
    }),
  );

  const statusOptions = STATUSES.map(
    (option) => ({
      value: option,
      label: option,
    }),
  );

  /* =======================================================
     UI
  ======================================================= */

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="overflow-hidden rounded-2xl border border-[#E5E3F0] bg-[#F8F7FC] shadow-[0_8px_30px_rgba(48,43,91,0.06)]"
    >
      {/* =====================================================
          TOP HEADER
      ===================================================== */}

      <div className="border-b border-[#E7E5F0] bg-white px-6 py-6 sm:px-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#6558D8] text-white shadow-lg shadow-[#6558D8]/20">
              <Sparkles className="size-5" />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#222237]">
                Create New Content
              </h2>

              <p className="mt-1 text-sm text-[#858597]">
                Plan, schedule and publish your next piece of content.
              </p>
            </div>
          </div>

          <div className="hidden rounded-full bg-[#EEECFF] px-3 py-1.5 text-[11px] font-semibold text-[#6558D8] sm:block">
            CONTENT PLANNER
          </div>
        </div>

        {/* Progress */}

        <div className="mt-6 flex items-center">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-[#6558D8] text-[10px] font-bold text-white">
              1
            </span>

            <span className="text-xs font-semibold text-[#6558D8]">
              Details
            </span>
          </div>

          <div className="mx-3 h-px flex-1 bg-[#DDD9F4]" />

          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-[#EEECFF] text-[10px] font-bold text-[#8B87B2]">
              2
            </span>

            <span className="text-xs text-[#9999A8]">
              Schedule
            </span>
          </div>

          <div className="mx-3 h-px flex-1 bg-[#E8E6F0]" />

          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-[#EEECFF] text-[10px] font-bold text-[#8B87B2]">
              3
            </span>

            <span className="hidden text-xs text-[#9999A8] sm:block">
              Publish
            </span>
          </div>
        </div>
      </div>

      {/* =====================================================
          FORM CONTENT
      ===================================================== */}

      <div className="space-y-5 p-5 sm:p-7">

        {/* ===================================================
            CONTENT DETAILS
        =================================================== */}

        <div className="rounded-2xl border border-[#E6E4EF] bg-white p-5">
          <SectionHeader
            icon={FileText}
            title="Content Details"
            description="Tell us what you are planning to publish."
          />

          <div className="grid gap-5 sm:grid-cols-2">

            {/* CONTENT TITLE */}

            <FormField
              label="Content Title"
              htmlFor="content"
              error={errors.content}
              className="sm:col-span-2"
            >
              <input
                id="content"
                className={inputClass}
                placeholder="e.g. 5 Selenium Interview Questions"
                value={values.content}
                onChange={set("content")}
              />
            </FormField>

            {/* PLATFORM */}

            <FormField
              label="Platform"
              htmlFor="platform"
              error={errors.platform}
            >
              <SmartSelect
                value={values.platform}
                onChange={(value) =>
                  setSelectValue(
                    "platform",
                    value,
                  )
                }
                type="platform"
                placeholder="Select platform"
                options={platformOptions}
                error={Boolean(errors.platform)}
              />
            </FormField>

            {/* CONTENT TYPE */}

            <FormField
              label="Content Type"
              htmlFor="type"
              error={errors.type}
            >
              <SmartSelect
                value={values.type}
                onChange={(value) =>
                  setSelectValue(
                    "type",
                    value,
                  )
                }
                type="type"
                placeholder="Select type"
                options={typeOptions}
                error={Boolean(errors.type)}
              />
            </FormField>
          </div>
        </div>

        {/* ===================================================
            SCHEDULE & STATUS
        =================================================== */}

        <div className="rounded-2xl border border-[#E6E4EF] bg-white p-5">
          <SectionHeader
            icon={CalendarDays}
            title="Schedule & Status"
            description="Set when the content is planned and its current stage."
          />

          <div className="grid gap-5 sm:grid-cols-2">

            {/* PLANNED DATE */}

            <FormField
              label="Planned Date"
              htmlFor="plannedDate"
              error={errors.plannedDate}
            >
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8B89A3]" />

                <input
                  id="plannedDate"
                  type="date"
                  className={`${inputClass} pl-10`}
                  value={values.plannedDate}
                  onChange={set("plannedDate")}
                />
              </div>

              {/* SMART DATE WARNING */}

              {pastDate && (
                <div className="mt-2 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />

                  <div>
                    <p className="text-xs font-semibold text-amber-700">
                      Date has already passed
                    </p>

                    <p className="mt-0.5 text-[11px] leading-relaxed text-amber-600">
                      This content is being scheduled for a past date. Consider selecting a future publishing date.
                    </p>
                  </div>
                </div>
              )}
            </FormField>

            {/* STATUS */}

            <FormField
              label="Status"
              htmlFor="status"
              error={errors.status}
            >
              <SmartSelect
                value={values.status}
                onChange={(value) =>
                  setSelectValue(
                    "status",
                    value,
                  )
                }
                type="status"
                placeholder="Select status"
                options={statusOptions}
                error={Boolean(errors.status)}
              />

              {/* STATUS SMART SUGGESTION */}

              {statusSuggestion && (
                <div
                  className={`mt-2 flex items-start gap-2 rounded-xl border px-3 py-2.5 ${
                    statusSuggestion.type ===
                    "warning"
                      ? "border-amber-200 bg-amber-50"
                      : "border-blue-200 bg-blue-50"
                  }`}
                >
                  {statusSuggestion.type ===
                  "warning" ? (
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  ) : (
                    <Info className="mt-0.5 size-4 shrink-0 text-blue-600" />
                  )}

                  <p
                    className={`text-[11px] leading-relaxed ${
                      statusSuggestion.type ===
                      "warning"
                        ? "text-amber-700"
                        : "text-blue-700"
                    }`}
                  >
                    {statusSuggestion.message}
                  </p>
                </div>
              )}
            </FormField>
          </div>
        </div>

        {/* ===================================================
            PUBLISHING
        =================================================== */}

        <div className="rounded-2xl border border-[#E6E4EF] bg-white p-5">
          <SectionHeader
            icon={Link2}
            title="Publishing"
            description="Add your creative and live post links."
          />

          <div className="grid gap-5 sm:grid-cols-2">

            {/* CREATIVE LINK */}

            <FormField
              label="Creative Link"
              htmlFor="creativeLink"
              error={errors.creativeLink}
              hint="Optional — link to the design file."
            >
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8B89A3]" />

                <input
                  id="creativeLink"
                  className={`${inputClass} pl-10`}
                  placeholder="https://drive.google.com/..."
                  value={values.creativeLink}
                  onChange={set("creativeLink")}
                />
              </div>

              <LinkPreview
                value={values.creativeLink}
                type="creative"
              />
            </FormField>

            {/* PUBLISHED LINK */}

            <FormField
              label="Published Link"
              htmlFor="publishedLink"
              error={errors.publishedLink}
              hint="Optional — add once the post is live."
            >
              <div className="relative">
                <Send className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8B89A3]" />

                <input
                  id="publishedLink"
                  className={`${inputClass} pl-10`}
                  placeholder="https://instagram.com/p/..."
                  value={values.publishedLink}
                  onChange={set("publishedLink")}
                />
              </div>

              <LinkPreview
                value={values.publishedLink}
                type="published"
              />
            </FormField>
          </div>
        </div>

        {/* ===================================================
            TEAM REMARKS
        =================================================== */}

        <div className="rounded-2xl border border-[#E6E4EF] bg-white p-5">
          <FormField
            label="Team Remarks"
            htmlFor="remarks"
            hint="Add any notes, instructions or context for your team."
          >
            <textarea
              id="remarks"
              rows={4}
              className="w-full resize-none rounded-xl border border-[#E3E1EE] bg-white px-3.5 py-3 text-sm text-[#24243A] outline-none transition-all placeholder:text-[#A1A1B2] hover:border-[#C9C5D8] focus:border-[#6558D8] focus:ring-4 focus:ring-[#6558D8]/10"
              placeholder="Notes for the team..."
              value={values.remarks}
              onChange={set("remarks")}
            />
          </FormField>
        </div>
      </div>

      {/* =====================================================
          ACTION BAR
      ===================================================== */}

      <div className="flex flex-col-reverse gap-3 border-t border-[#E7E5F0] bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-[#DDDCE8] bg-white px-6 text-sm font-semibold text-[#55556B] transition-all hover:border-[#C8C5D8] hover:bg-[#F8F7FC]"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#6558D8] px-7 text-sm font-semibold text-white shadow-lg shadow-[#6558D8]/20 transition-all hover:bg-[#574BCB] hover:shadow-xl hover:shadow-[#6558D8]/25 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}

          {submitting
            ? "Creating..."
            : "Create Content"}
        </button>
      </div>
    </form>
  );
}