/**
 * Data access layer.
 *
 * Components never fetch directly.
 * All data comes through these functions.
 */

import { CURRENT_USER } from "@/data/mockData";

import {
  addDays,
  effectiveStatus,
  isSameDay,
  parseDate,
  sortByPlannedDate,
  timingState,
  toISODate,
  today,
} from "@/lib/contentUtils";


// =====================================================
// GOOGLE APPS SCRIPT WEB APP URL
// =====================================================

export const API_BASE_URL =
  "https://script.google.com/macros/s/AKfycbyUqn1yKJrjMz2WZmHQ_ON35BrsDp3Q9VwJ_vbOoqAKSfvKPPoBVjwxiwP6zE__FhSk/exec";


// =====================================================
// GET ALL CONTENT
// =====================================================

export async function getContent() {
  const response = await fetch(
    `${API_BASE_URL}?action=content&_=${Date.now()}`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      "Failed to fetch content from Google Sheet"
    );
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(
      result.error || "Failed to load content"
    );
  }

  return result.data;
}


// =====================================================
// GET SINGLE CONTENT BY ID
// =====================================================

export async function getContentById(id) {
  const items = await getContent();

  return (
    items.find(
      (item) => item.id === id
    ) ?? null
  );
}


// =====================================================
// CREATE CONTENT
// =====================================================

export async function createContent(data) {
  const id = `CNT-${Date.now()}-${Math.floor(
    Math.random() * 1000
  )}`;

  const payload = {
    action: "create",

    id,

    content: data.content || "",

    platform: data.platform || "",

    type: data.type || "",

    plannedDate: data.plannedDate || "",

    status: data.status || "Pending",

    creativeLink:
      data.creativeLink ?? "",

    publishedLink:
      data.publishedLink ?? "",

    remarks:
      data.remarks ?? "",
  };

  try {
    // Send to Google Apps Script
    await postMutation(payload);

    /*
     * Google Apps Script has already completed the
     * write when the POST request resolves.
     *
     * Fetch fresh data once so the UI gets the
     * actual Google Sheet record.
     */
    const items = await getContent();

    const created = items.find(
      (item) => item.id === id
    );

    if (!created) {
      throw new Error(
        "Content was created but could not be verified in Google Sheet"
      );
    }

    return created;

  } catch (error) {
    console.error(
      "Create content error:",
      error
    );

    throw new Error(
      error.message ||
      "Failed to create content"
    );
  }
}


// =====================================================
// UPDATE CONTENT
// =====================================================

export async function updateContent(
  id,
  data
) {
  if (!id) {
    throw new Error(
      "Content ID is required"
    );
  }

  const payload = {
    action: "update",

    id,

    content:
      data.content ?? "",

    platform:
      data.platform ?? "",

    type:
      data.type ?? "",

    plannedDate:
      data.plannedDate ?? "",

    status:
      data.status ?? "Pending",

    creativeLink:
      data.creativeLink ?? "",

    publishedLink:
      data.publishedLink ?? "",

    remarks:
      data.remarks ?? "",
  };

  try {
    // Update Google Sheet
    await postMutation(payload);

    /*
     * Get fresh data from Google Sheet.
     * This confirms that the update actually happened.
     */
    const items = await getContent();

    // Normal case: ID matches
    const updated = items.find(
      (item) => item.id === id
    );

    if (updated) {
      return updated;
    }

    /*
     * Safety fallback for old records whose ID may
     * not match the frontend ID.
     *
     * Backend itself also supports fallback matching.
     */
    const fallback = items.find(
      (item) =>
        String(item.content || "").trim() ===
          String(data.content || "").trim() &&

        String(item.platform || "").trim() ===
          String(data.platform || "").trim() &&

        String(item.type || "").trim() ===
          String(data.type || "").trim() &&

        String(item.plannedDate || "").trim() ===
          String(data.plannedDate || "").trim()
    );

    if (fallback) {
      return fallback;
    }

    throw new Error(
      "Updated content could not be verified in Google Sheet"
    );

  } catch (error) {
    console.error(
      "Update content error:",
      error
    );

    throw new Error(
      error.message ||
      "Failed to update content"
    );
  }
}


// =====================================================
// DELETE CONTENT
// =====================================================

export async function deleteContent(
  id,
  item = null
) {
  if (!id) {
    throw new Error(
      "Content ID is required"
    );
  }

  const payload = {
    action: "delete",

    id,

    // These fields help the Apps Script fallback
    // for older records.
    content:
      item?.content ?? "",

    platform:
      item?.platform ?? "",

    type:
      item?.type ?? "",

    plannedDate:
      item?.plannedDate ?? "",

    status:
      item?.status ?? "",

    creativeLink:
      item?.creativeLink ?? "",

    publishedLink:
      item?.publishedLink ?? "",

    remarks:
      item?.remarks ?? "",
  };

  try {
    // Delete from Google Sheet
    await postMutation(payload);

    /*
     * Verify deletion with one fresh GET.
     */
    const items = await getContent();

    // If ID no longer exists -> successfully deleted
    const stillExists = items.some(
      (contentItem) =>
        contentItem.id === id
    );

    if (!stillExists) {
      return true;
    }

    /*
     * Safety fallback for old records.
     *
     * If the exact frontend ID was not removed but
     * there is no longer a matching old record,
     * consider deletion successful.
     */
    if (item) {
      const matchingOldItem =
        items.find(
          (contentItem) =>
            String(
              contentItem.content || ""
            ).trim() ===
              String(
                item.content || ""
              ).trim() &&

            String(
              contentItem.platform || ""
            ).trim() ===
              String(
                item.platform || ""
              ).trim() &&

            String(
              contentItem.type || ""
            ).trim() ===
              String(
                item.type || ""
              ).trim() &&

            String(
              contentItem.plannedDate || ""
            ).trim() ===
              String(
                item.plannedDate || ""
              ).trim()
        );

      if (!matchingOldItem) {
        return true;
      }
    }

    throw new Error(
      "Content still exists in Google Sheet"
    );

  } catch (error) {
    console.error(
      "Delete content error:",
      error
    );

    throw new Error(
      error.message ||
      "Failed to delete content"
    );
  }
}


// =====================================================
// GOOGLE APPS SCRIPT POST HELPER
// =====================================================

async function postMutation(
  payload
) {
  const response = await fetch(
    API_BASE_URL,
    {
      method: "POST",

      /*
       * Required for Google Apps Script
       * cross-origin POST.
       */
      mode: "no-cors",

      redirect: "follow",

      cache: "no-store",

      headers: {
        "Content-Type":
          "text/plain;charset=utf-8",
      },

      body: JSON.stringify(
        payload
      ),
    }
  );

  return response;
}


// =====================================================
// DASHBOARD DATA
// =====================================================

export async function getDashboard() {
  const list =
    await getContent();

  const active =
    list.filter(
      (item) =>
        effectiveStatus(item) !==
        "Cancelled"
    );

  const count =
    (status) =>
      active.filter(
        (item) =>
          effectiveStatus(item) ===
          status
      ).length;

  const metrics = {
    total:
      active.length,

    done:
      count("Done"),

    inProgress:
      count("In Progress"),

    pending:
      count("Pending") +
      count("For Approval") +
      count("Approved"),

    delayed:
      count("Delayed"),
  };

  const upcoming =
    sortByPlannedDate(
      active.filter(
        (item) =>
          [
            "upcoming",
            "due-today",
          ].includes(
            timingState(item)
          )
      )
    );

  const delayed =
    sortByPlannedDate(
      active.filter(
        (item) =>
          timingState(item) ===
          "delayed"
      )
    );

  return {
    metrics,

    upcoming,

    delayed,

    user:
      CURRENT_USER,
  };
}


// =====================================================
// WEEKLY PLAN
// =====================================================

export async function getWeeklyPlan() {
  const list =
    (
      await getContent()
    ).filter(
      (item) =>
        effectiveStatus(item) !==
        "Cancelled"
    );

  const start =
    today();

  const days =
    Array.from(
      { length: 7 },
      (_, index) => {
        const date =
          addDays(
            start,
            index
          );

        return {
          date:
            toISODate(date),

          items:
            list.filter(
              (item) => {
                const planned =
                  parseDate(
                    item.plannedDate
                  );

                return (
                  planned &&
                  isSameDay(
                    planned,
                    date
                  )
                );
              }
            ),
        };
      }
    );

  return days;
}


// =====================================================
// CURRENT USER
// =====================================================

export async function getCurrentUser() {
  return {
    ...CURRENT_USER,
  };
}