import { useState } from "react";
import { Loader2 } from "lucide-react";
import { CONTENT_TYPES, PLATFORMS, STATUSES } from "@/data/mockData";

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20";

function isValidUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function FormField({ label, htmlFor, error, hint, children, className = "" }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p className="mt-1.5 text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export default function ContentForm({ onSubmit, onCancel, submitting }) {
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

  const set = (key) => (event) => {
    setValues((prev) => ({ ...prev, [key]: event.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!values.content.trim()) next.content = "Content title is required.";
    else if (values.content.trim().length < 4) next.content = "Use at least 4 characters.";
    if (!values.platform) next.platform = "Select a platform.";
    if (!values.type) next.type = "Select a content type.";
    if (!values.plannedDate) next.plannedDate = "Pick a planned date.";
    if (!values.status) next.status = "Select a status.";
    if (!isValidUrl(values.creativeLink)) next.creativeLink = "Enter a valid https:// URL.";
    if (!isValidUrl(values.publishedLink)) next.publishedLink = "Enter a valid https:// URL.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({ ...values, content: values.content.trim() });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="panel p-6 sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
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

        <FormField label="Platform" htmlFor="platform" error={errors.platform}>
          <select id="platform" className={inputClass} value={values.platform} onChange={set("platform")}>
            <option value="">Select platform</option>
            {PLATFORMS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </FormField>

        <FormField label="Content Type" htmlFor="type" error={errors.type}>
          <select id="type" className={inputClass} value={values.type} onChange={set("type")}>
            <option value="">Select type</option>
            {CONTENT_TYPES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </FormField>

        <FormField label="Planned Date" htmlFor="plannedDate" error={errors.plannedDate}>
          <input
            id="plannedDate"
            type="date"
            className={inputClass}
            value={values.plannedDate}
            onChange={set("plannedDate")}
          />
        </FormField>

        <FormField label="Status" htmlFor="status" error={errors.status}>
          <select id="status" className={inputClass} value={values.status} onChange={set("status")}>
            {STATUSES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Creative Link"
          htmlFor="creativeLink"
          error={errors.creativeLink}
          hint="Optional — link to the design file."
        >
          <input
            id="creativeLink"
            className={inputClass}
            placeholder="https://drive.google.com/..."
            value={values.creativeLink}
            onChange={set("creativeLink")}
          />
        </FormField>

        <FormField
          label="Published Link"
          htmlFor="publishedLink"
          error={errors.publishedLink}
          hint="Optional — add once the post is live."
        >
          <input
            id="publishedLink"
            className={inputClass}
            placeholder="https://instagram.com/p/..."
            value={values.publishedLink}
            onChange={set("publishedLink")}
          />
        </FormField>

        <FormField label="Remarks" htmlFor="remarks" className="sm:col-span-2">
          <textarea
            id="remarks"
            rows={4}
            className="w-full rounded-lg border border-input bg-surface px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            placeholder="Notes for the team..."
            value={values.remarks}
            onChange={set("remarks")}
          />
        </FormField>
      </div>

      <div className="mt-7 flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-input px-5 text-sm font-medium transition-colors hover:bg-muted"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
          Create Content
        </button>
      </div>
    </form>
  );
}
