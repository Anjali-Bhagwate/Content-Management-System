import {
  useEffect,
  useState,
} from "react";

import {
  Ban,
  ExternalLink,
  Loader2,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import { toast } from "sonner";

import StatusBadge
  from "@/components/StatusBadge";

import PlatformTag
  from "@/components/PlatformTag";

import { useApp }
  from "@/store/AppProvider";

import {
  CONTENT_TYPES,
  PLATFORMS,
  STATUSES,
} from "@/data/mockData";

import {
  effectiveStatus,
  formatLong,
} from "@/lib/contentUtils";

import { cn }
  from "@/lib/utils";


const fieldClass =
  "h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/20";


// =====================================================
// FIELD
// =====================================================

function Field({
  label,
  children,
}) {

  return (
    <div className="border-b border-border py-4 last:border-0">

      <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </p>

      <div className="mt-1.5 text-sm">
        {children}
      </div>

    </div>
  );
}


// =====================================================
// LINK BUTTON
// =====================================================

function LinkButton({
  href,
  label,
}) {

  if (!href) {

    return (
      <span className="text-sm text-muted-foreground">
        Not added yet
      </span>
    );
  }


  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-primary-soft"
    >

      {label}

      <ExternalLink className="size-3.5" />

    </a>
  );
}


// =====================================================
// CONTENT DRAWER
// =====================================================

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
    user.role === "Client";


  const open =
    Boolean(peekItem);


  // =====================================================
  // RESET WHEN ITEM CHANGES
  // =====================================================

  useEffect(() => {

    setEditing(false);

    setDraft(
      peekItem
        ? { ...peekItem }
        : null
    );

  }, [peekItem]);


  // =====================================================
  // ESCAPE
  // =====================================================

  useEffect(() => {

    const onKey =
      (event) => {

        if (
          event.key === "Escape"
        ) {
          closePeek();
        }
      };


    window.addEventListener(
      "keydown",
      onKey
    );


    return () =>
      window.removeEventListener(
        "keydown",
        onKey
      );

  }, [closePeek]);


  // =====================================================
  // SAVE / UPDATE
  // =====================================================

  const save =
    async () => {

      if (!peekItem || !draft) {
        return;
      }


      setSaving(true);


      try {

        await editContent(
          peekItem.id,
          {
            content:
              draft.content,

            platform:
              draft.platform,

            type:
              draft.type,

            plannedDate:
              draft.plannedDate,

            status:
              draft.status,

            creativeLink:
              draft.creativeLink,

            publishedLink:
              draft.publishedLink,

            remarks:
              draft.remarks,
          }
        );


        setEditing(false);


        toast.success(
          "Content updated"
        );

      } catch (error) {

        console.error(
          "Update error:",
          error
        );


        toast.error(
          "Failed to update content"
        );

      } finally {

        setSaving(false);
      }
    };


  // =====================================================
  // CANCEL CONTENT
  // =====================================================

  const cancelContent =
    async () => {

      if (!peekItem) {
        return;
      }


      try {

        await editContent(
          peekItem.id,
          {
            status:
              "Cancelled",
          }
        );


        toast.success(
          "Content cancelled"
        );


        closePeek();

      } catch (error) {

        console.error(
          "Cancel error:",
          error
        );


        toast.error(
          "Failed to cancel content"
        );
      }
    };


  // =====================================================
  // DELETE CONTENT
  // =====================================================

  const handleDelete =
    async () => {

      if (!peekItem) {
        return;
      }


      const confirmed =
        window.confirm(
          `Are you sure you want to permanently delete "${peekItem.content}"?\n\nThis will also delete the row from Google Sheet. This action cannot be undone.`
        );


      if (!confirmed) {
        return;
      }


      setDeleting(true);


      try {

        /*
         * IMPORTANT:
         * Send both ID and complete item.
         *
         * ID handles new records.
         * Complete item allows the backend
         * to find old records whose frontend
         * ID was different.
         */

        await deleteContent(
          peekItem.id,
          peekItem
        );


        toast.success(
          "Content deleted permanently"
        );

      } catch (error) {

        console.error(
          "Delete error:",
          error
        );


        toast.error(
          error.message ||
          "Failed to delete content"
        );

      } finally {

        setDeleting(false);
      }
    };


  // =====================================================
  // UI
  // =====================================================

  return (

    <div
      className={cn(
        "fixed inset-0 z-50",

        open
          ? "pointer-events-auto"
          : "pointer-events-none"
      )}

      aria-hidden={!open}
    >


      {/* BACKDROP */}

      <div
        onClick={closePeek}
        className={cn(
          "absolute inset-0 bg-foreground/25 transition-opacity duration-200",

          open
            ? "opacity-100"
            : "opacity-0"
        )}
      />


      {/* DRAWER */}

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Content Details"

        className={cn(
          "absolute inset-y-0 right-0 flex w-full flex-col bg-surface shadow-panel transition-transform duration-300 ease-out sm:max-w-md",

          open
            ? "translate-x-0"
            : "translate-x-full"
        )}
      >


        {peekItem && draft ? (

          <>

            {/* HEADER */}

            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">

              <div>

                <h2 className="text-sm font-semibold tracking-tight">
                  Content Details
                </h2>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  {peekItem.id}
                </p>

              </div>


              <button
                type="button"
                onClick={closePeek}
                aria-label="Close details"
                className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >

                <X className="size-4" />

              </button>

            </div>


            {/* CONTENT */}

            <div className="flex-1 overflow-y-auto px-5 pb-6">


              {/* CONTENT */}

              <Field label="Content">

                {editing ? (

                  <input
                    className={fieldClass}
                    value={draft.content}

                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        content:
                          e.target.value,
                      })
                    }
                  />

                ) : (

                  <p className="text-base font-semibold tracking-tight">
                    {peekItem.content}
                  </p>

                )}

              </Field>


              {/* PLATFORM + TYPE */}

              <div className="grid grid-cols-2 gap-x-5">


                <Field label="Platform">

                  {editing ? (

                    <select
                      className={fieldClass}
                      value={draft.platform}

                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          platform:
                            e.target.value,
                        })
                      }
                    >

                      {PLATFORMS.map(
                        (option) => (

                          <option
                            key={option}
                            value={option}
                          >
                            {option}
                          </option>

                        )
                      )}

                    </select>

                  ) : (

                    <PlatformTag
                      platform={
                        peekItem.platform
                      }
                    />

                  )}

                </Field>


                <Field label="Type">

                  {editing ? (

                    <select
                      className={fieldClass}
                      value={draft.type}

                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          type:
                            e.target.value,
                        })
                      }
                    >

                      {CONTENT_TYPES.map(
                        (option) => (

                          <option
                            key={option}
                            value={option}
                          >
                            {option}
                          </option>

                        )
                      )}

                    </select>

                  ) : (

                    peekItem.type

                  )}

                </Field>


                {/* PLANNED DATE */}

                <Field label="Planned Date">

                  {editing ? (

                    <input
                      type="date"
                      className={fieldClass}
                      value={
                        draft.plannedDate
                      }

                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          plannedDate:
                            e.target.value,
                        })
                      }
                    />

                  ) : (

                    formatLong(
                      peekItem.plannedDate
                    )

                  )}

                </Field>


                {/* STATUS */}

                <Field label="Status">

                  {editing ? (

                    <select
                      className={fieldClass}
                      value={draft.status}

                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          status:
                            e.target.value,
                        })
                      }
                    >

                      {STATUSES.map(
                        (option) => (

                          <option
                            key={option}
                            value={option}
                          >
                            {option}
                          </option>

                        )
                      )}

                    </select>

                  ) : (

                    <StatusBadge
                      status={
                        effectiveStatus(
                          peekItem
                        )
                      }
                    />

                  )}

                </Field>

              </div>


              {/* CREATIVE LINK */}

              <Field label="Creative Link">

                {editing ? (

                  <input
                    className={fieldClass}
                    placeholder="https://"
                    value={
                      draft.creativeLink
                    }

                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        creativeLink:
                          e.target.value,
                      })
                    }
                  />

                ) : (

                  <LinkButton
                    href={
                      peekItem.creativeLink
                    }
                    label="View Creative"
                  />

                )}

              </Field>


              {/* PUBLISHED LINK */}

              <Field label="Published Link">

                {editing ? (

                  <input
                    className={fieldClass}
                    placeholder="https://"
                    value={
                      draft.publishedLink
                    }

                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        publishedLink:
                          e.target.value,
                      })
                    }
                  />

                ) : (

                  <LinkButton
                    href={
                      peekItem.publishedLink
                    }
                    label="View Published Post"
                  />

                )}

              </Field>


              {/* REMARKS */}

              <Field label="Remarks">

                {editing ? (

                  <textarea
                    rows={3}
                    className="w-full rounded-lg border border-input bg-surface px-3 py-2 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/20"

                    value={
                      draft.remarks
                    }

                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        remarks:
                          e.target.value,
                      })
                    }
                  />

                ) : (

                  <p className="text-muted-foreground">

                    {
                      peekItem.remarks ||
                      "No remarks added."
                    }

                  </p>

                )}

              </Field>


              {/* LAST UPDATED */}

              <Field label="Last Updated">

                <span className="text-muted-foreground">

                  {formatLong(
                    peekItem.lastUpdated
                  )}

                </span>

              </Field>

            </div>


            {/* FOOTER */}

            <div className="flex items-center gap-2 border-t border-border px-5 py-4">


              {/* CLIENT */}

              {readOnly ? (

                <p className="text-xs text-muted-foreground">
                  Read-only access. Contact the content team to request changes.
                </p>

              ) : editing ? (

                <>

                  {/* SAVE */}

                  <button
                    type="button"
                    onClick={save}
                    disabled={saving}

                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                  >

                    {saving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : null}

                    Save changes

                  </button>


                  {/* CANCEL EDIT */}

                  <button
                    type="button"

                    onClick={() => {

                      setDraft({
                        ...peekItem,
                      });

                      setEditing(false);

                    }}

                    className="inline-flex h-10 items-center justify-center rounded-lg border border-input px-4 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    Cancel
                  </button>

                </>

              ) : (

                <>

                  {/* EDIT */}

                  <button
                    type="button"

                    onClick={() =>
                      setEditing(true)
                    }

                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >

                    <Pencil className="size-4" />

                    Edit content

                  </button>


                  {/* CANCEL ITEM */}

                  <button
                    type="button"

                    onClick={
                      cancelContent
                    }

                    disabled={
                      peekItem.status ===
                      "Cancelled"
                    }

                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-input px-4 text-sm font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive disabled:pointer-events-none disabled:opacity-40"
                  >

                    <Ban className="size-4" />

                    Cancel item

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

                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-destructive/30 px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-50"
                  >

                    {deleting ? (

                      <Loader2 className="size-4 animate-spin" />

                    ) : (

                      <Trash2 className="size-4" />

                    )}

                  </button>

                </>

              )}

            </div>

          </>

        ) : null}

      </aside>

    </div>
  );
}