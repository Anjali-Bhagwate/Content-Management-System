import { useEffect, useState } from "react";

import {
  Ban,
  ExternalLink,
  Loader2,
  Pencil,
  Trash2,
  X,
  Instagram,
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


// =====================================================
// FIELD STYLE
// =====================================================

const fieldClass =
  "h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/20";


// =====================================================
// FIELD COMPONENT
// =====================================================

function Field({ label, children }) {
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

function LinkButton({ href, label }) {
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
// GET CONTENT ID
// =====================================================

function getContentId(item) {
  if (!item) {
    return "";
  }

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


// =====================================================
// NORMALIZE INSTAGRAM URL
// =====================================================

function normalizeInstagramUrl(url) {
  if (!url) {
    return "";
  }

  return String(url).trim();
}


// =====================================================
// INSTAGRAM EMBED URL
// =====================================================

function getInstagramEmbedUrl(url) {
  const cleanUrl = normalizeInstagramUrl(url);

  if (!cleanUrl) {
    return null;
  }

  try {
    const parsed = new URL(cleanUrl);

    const host =
      parsed.hostname.toLowerCase();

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

    const type =
      parts[0].toLowerCase();

    const shortcode =
      parts[1];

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


// =====================================================
// INSTAGRAM PREVIEW
// =====================================================

function InstagramPreview({
  url,
  content,
}) {
  const cleanUrl =
    normalizeInstagramUrl(url);

  const embedUrl =
    getInstagramEmbedUrl(cleanUrl);


  // ===================================================
  // NO PUBLISHED LINK
  // ===================================================

  if (!cleanUrl) {
    return (
      <div className="rounded-xl border border-border bg-muted/30 p-6 text-center">

        <Instagram className="mx-auto size-8 text-muted-foreground" />

        <p className="mt-3 text-sm font-medium">
          Not published yet
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          Add the published Instagram link to see the preview.
        </p>

      </div>
    );
  }


  // ===================================================
  // LINK EXISTS BUT CANNOT BE EMBEDDED
  // ===================================================

  if (!embedUrl) {
    return (
      <div className="rounded-xl border border-border bg-muted/30 p-5 text-center">

        <Instagram className="mx-auto size-7 text-muted-foreground" />

        <p className="mt-2 text-sm font-medium">
          Preview not available
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          This Instagram URL cannot be embedded.
        </p>

        <div className="mt-3">
          <LinkButton
            href={cleanUrl}
            label="Open on Instagram"
          />
        </div>

      </div>
    );
  }


  // ===================================================
  // PUBLISHED INSTAGRAM CONTENT
  // ===================================================

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white">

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
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-foreground hover:underline"
        >
          Open on Instagram

          <ExternalLink className="size-3.5" />
        </a>

      </div>

    </div>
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


  // ===================================================
  // STATE
  // ===================================================

  const [editing, setEditing] =
    useState(false);

  const [draft, setDraft] =
    useState(null);

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);


  // ===================================================
  // READ ONLY
  // ===================================================

  const readOnly =
    user?.role === "Client";


  const open =
    Boolean(peekItem);


  // ===================================================
  // RESET WHEN ITEM CHANGES
  // ===================================================

  useEffect(() => {

    setEditing(false);

    setDraft(
      peekItem
        ? { ...peekItem }
        : null
    );

  }, [peekItem]);


  // ===================================================
  // ESCAPE KEY
  // ===================================================

  useEffect(() => {

    const handleEscape = (event) => {

      if (event.key === "Escape") {
        closePeek();
      }

    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {

      window.removeEventListener(
        "keydown",
        handleEscape
      );

    };

  }, [closePeek]);


  // ===================================================
  // UPDATE FIELD
  // ===================================================

  const updateDraft = (
    field,
    value
  ) => {

    setDraft((prev) => ({
      ...prev,
      [field]: value,
    }));

  };


  // ===================================================
  // SAVE / UPDATE CONTENT
  // ===================================================

  const save = async () => {

    if (!peekItem || !draft) {

      toast.error(
        "No content selected"
      );

      return;
    }


    // Resolve ID from every possible field name.

    const contentId =
      getContentId(peekItem) ||
      getContentId(draft);


    console.log(
      "Updating content:",
      {
        contentId,
        peekItem,
        draft,
      }
    );


    if (!contentId) {

      toast.error(
        "Content ID is missing"
      );

      console.error(
        "Content ID missing:",
        {
          peekItem,
          draft,
        }
      );

      return;
    }


    setSaving(true);


    try {

      const updateData = {

        // ==========================================
        // NEW VALUES
        // ==========================================

        content:
          draft.content ?? "",

        platform:
          draft.platform ?? "",

        type:
          draft.type ?? "",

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


        // ==========================================
        // OLD VALUES
        // Used to locate the correct row
        // ==========================================

        oldContent:
          peekItem.content ?? "",

        oldPlatform:
          peekItem.platform ?? "",

        oldType:
          peekItem.type ?? "",

        oldPlannedDate:
          peekItem.plannedDate ?? "",


        // ==========================================
        // ID
        // ==========================================

        id: contentId,

        contentId: contentId,
      };


      console.log(
        "Sending update:",
        updateData
      );


      // Keep existing editContent signature.

      const updated =
        await editContent(
          contentId,
          updateData
        );


      // Update local drawer immediately.

      setDraft((prev) => ({
        ...prev,
        ...(updated || updateData),
        id: contentId,
      }));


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
        error?.message ||
        "Failed to update content"
      );

    } finally {

      setSaving(false);

    }

  };


  // ===================================================
  // CANCEL CONTENT
  // ===================================================

  const cancelContent =
    async () => {

      if (!peekItem) {
        return;
      }


      const contentId =
        getContentId(peekItem);


      if (!contentId) {

        toast.error(
          "Content ID is missing"
        );

        return;
      }


      try {

        await editContent(
          contentId,
          {
            status:
              "Cancelled",

            oldContent:
              peekItem.content,

            oldPlatform:
              peekItem.platform,

            oldType:
              peekItem.type,

            oldPlannedDate:
              peekItem.plannedDate,

            id: contentId,

            contentId: contentId,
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
          error?.message ||
          "Failed to cancel content"
        );

      }

    };


  // ===================================================
  // DELETE
  // ===================================================

  const handleDelete =
    async () => {

      if (!peekItem) {
        return;
      }


      const contentId =
        getContentId(peekItem);


      if (!contentId) {

        toast.error(
          "Content ID is missing"
        );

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

        await deleteContent(
          contentId,
          peekItem
        );


        toast.success(
          "Content deleted permanently"
        );


        closePeek();

      } catch (error) {

        console.error(
          "Delete error:",
          error
        );

        toast.error(
          error?.message ||
          "Failed to delete content"
        );

      } finally {

        setDeleting(false);

      }

    };


  // ===================================================
  // UI
  // ===================================================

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
                  {getContentId(peekItem)}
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


            {/* BODY */}

            <div className="flex-1 overflow-y-auto px-5 pb-6">


              {/* CONTENT */}

              <Field label="Content">

                {editing ? (

                  <input
                    className={fieldClass}
                    value={
                      draft.content || ""
                    }
                    onChange={(event) =>
                      updateDraft(
                        "content",
                        event.target.value
                      )
                    }
                  />

                ) : (

                  <p className="font-medium text-foreground">
                    {peekItem.content}
                  </p>

                )}

              </Field>


              {/* PLATFORM + TYPE */}

              <div className="grid grid-cols-2 gap-4">

                {/* PLATFORM */}

                <Field label="Platform">

                  {editing ? (

                    <select
                      className={fieldClass}
                      value={
                        draft.platform || ""
                      }
                      onChange={(event) =>
                        updateDraft(
                          "platform",
                          event.target.value
                        )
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

                    <p>
                      {peekItem.platform ||
                        "Not specified"}
                    </p>

                  )}

                </Field>


                {/* TYPE */}

                <Field label="Type">

                  {editing ? (

                    <select
                      className={fieldClass}
                      value={
                        draft.type || ""
                      }
                      onChange={(event) =>
                        updateDraft(
                          "type",
                          event.target.value
                        )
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

                    <p>
                      {peekItem.type ||
                        "Not specified"}
                    </p>

                  )}

                </Field>

              </div>


              {/* DATE + STATUS */}

              <div className="grid grid-cols-2 gap-4">

                {/* DATE */}

                <Field label="Planned Date">

                  {editing ? (

                    <input
                      type="date"
                      className={fieldClass}
                      value={
                        draft.plannedDate || ""
                      }
                      onChange={(event) =>
                        updateDraft(
                          "plannedDate",
                          event.target.value
                        )
                      }
                    />

                  ) : (

                    <p>
                      {formatLong(
                        peekItem.plannedDate
                      )}
                    </p>

                  )}

                </Field>


                {/* STATUS */}

                <Field label="Status">

                  {editing ? (

                    <select
                      className={fieldClass}
                      value={
                        draft.status || ""
                      }
                      onChange={(event) =>
                        updateDraft(
                          "status",
                          event.target.value
                        )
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
                      draft.creativeLink || ""
                    }
                    onChange={(event) =>
                      updateDraft(
                        "creativeLink",
                        event.target.value
                      )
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
                    placeholder="https://www.instagram.com/p/..."
                    value={
                      draft.publishedLink || ""
                    }
                    onChange={(event) =>
                      updateDraft(
                        "publishedLink",
                        event.target.value
                      )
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


              {/* PUBLISHED PREVIEW */}

              {!editing &&
                String(
                  peekItem.platform || ""
                ).toLowerCase() ===
                  "instagram" && (

                  <Field label="Published Preview">

                    <InstagramPreview
                      url={
                        peekItem.publishedLink
                      }
                      content={
                        peekItem.content
                      }
                    />

                  </Field>

                )}


              {/* REMARKS */}

              <Field label="Remarks">

                {editing ? (

                  <textarea
                    rows={3}
                    className="w-full rounded-lg border border-input bg-surface px-3 py-2 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/20"
                    value={
                      draft.remarks || ""
                    }
                    onChange={(event) =>
                      updateDraft(
                        "remarks",
                        event.target.value
                      )
                    }
                  />

                ) : (

                  <p className="text-muted-foreground">
                    {peekItem.remarks ||
                      "No remarks added."}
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

                    {saving && (
                      <Loader2 className="size-4 animate-spin" />
                    )}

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
                    disabled={saving}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-input px-4 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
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
                        "Cancelled" ||
                      deleting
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
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-destructive/30 px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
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