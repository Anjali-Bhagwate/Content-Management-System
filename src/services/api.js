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
// ID NORMALIZER
// =====================================================

function normalizeId(item) {
  if (!item) return "";

  return (
    item.id ??
    item.ID ??
    item.contentId ??
    item.contentID ??
    item["Content ID"] ??
    item["CONTENT ID"] ??
    ""
  );
}


// =====================================================
// NORMALIZE CONTENT ITEM
// =====================================================

function normalizeItem(item) {
  if (!item) return item;

  return {
    ...item,

    id: String(normalizeId(item) || "").trim(),

    content:
      item.content ??
      item.Content ??
      "",

    platform:
      item.platform ??
      item.Platform ??
      "",

    type:
      item.type ??
      item.Type ??
      item["Content Type"] ??
      "",

    plannedDate:
      item.plannedDate ??
      item["Planned Date"] ??
      "",

    status:
      item.status ??
      item.Status ??
      "Pending",

    creativeLink:
      item.creativeLink ??
      item["Creative / Content Link"] ??
      "",

    publishedLink:
      item.publishedLink ??
      item["Published Link"] ??
      "",

    remarks:
      item.remarks ??
      item.Remarks ??
      "",
  };
}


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

  const data = Array.isArray(result.data)
    ? result.data
    : [];

  return data.map(normalizeItem);
}


// =====================================================
// GET SINGLE CONTENT BY ID
// =====================================================

export async function getContentById(id) {
  if (!id) return null;

  const items = await getContent();

  return (
    items.find(
      (item) =>
        String(item.id).trim() ===
        String(id).trim()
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

    content:
      data.content || "",

    platform:
      data.platform || "",

    type:
      data.type || "",

    plannedDate:
      data.plannedDate || "",

    status:
      data.status || "Pending",

    creativeLink:
      data.creativeLink ?? "",

    publishedLink:
      data.publishedLink ?? "",

    remarks:
      data.remarks ?? "",
  };

  try {
    await postMutation(payload);

    // Small delay to allow Apps Script/Sheet write
    await wait(250);

    const items = await getContent();

    const created =
      items.find(
        (item) =>
          String(item.id).trim() ===
          String(id).trim()
      );

    if (created) {
      return created;
    }

    // Return optimistic object if Sheet
    // response is slightly delayed.
    return normalizeItem({
      ...payload,
      id,
    });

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
  data = {}
) {

  /*
   * Try every possible ID source.
   */

  let resolvedId =
    id ||
    data.id ||
    data.ID ||
    data.contentId ||
    data.contentID ||
    "";


  /*
   * If ID is still missing, try to find the
   * existing record using OLD values.
   *
   * This is important for older Sheet records.
   */

  if (!resolvedId) {

    try {

      const items =
        await getContent();

      const oldContent =
        String(
          data.oldContent ??
          data.content ??
          ""
        )
          .trim()
          .toLowerCase();

      const oldPlatform =
        String(
          data.oldPlatform ??
          data.platform ??
          ""
        )
          .trim()
          .toLowerCase();

      const oldType =
        String(
          data.oldType ??
          data.type ??
          ""
        )
          .trim()
          .toLowerCase();

      const oldPlannedDate =
        String(
          data.oldPlannedDate ??
          data.plannedDate ??
          ""
        )
          .trim();


      const match =
        items.find(
          (item) => {

            const itemContent =
              String(
                item.content || ""
              )
                .trim()
                .toLowerCase();

            const itemPlatform =
              String(
                item.platform || ""
              )
                .trim()
                .toLowerCase();

            const itemType =
              String(
                item.type || ""
              )
                .trim()
                .toLowerCase();

            const itemDate =
              String(
                item.plannedDate || ""
              )
                .trim();


            return (
              itemContent === oldContent &&
              itemPlatform === oldPlatform &&
              itemType === oldType &&
              itemDate === oldPlannedDate
            );
          }
        );


      if (match?.id) {
        resolvedId = match.id;
      }

    } catch (error) {

      console.warn(
        "Could not resolve content ID:",
        error
      );
    }
  }


  /*
   * Only fail if we genuinely cannot identify
   * the record.
   */

  if (!resolvedId) {

    throw new Error(
      "Content ID is missing"
    );
  }


  const payload = {

    action: "update",

    id: resolvedId,


    // New values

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


    // Old values

    oldContent:
      data.oldContent ?? "",

    oldPlatform:
      data.oldPlatform ?? "",

    oldType:
      data.oldType ?? "",

    oldPlannedDate:
      data.oldPlannedDate ?? "",
  };


  try {

    await postMutation(payload);


    /*
     * Return immediately.
     *
     * We don't wait for another GET because
     * Apps Script POST uses no-cors.
     */

    return normalizeItem({
      id: resolvedId,

      content:
        payload.content,

      platform:
        payload.platform,

      type:
        payload.type,

      plannedDate:
        payload.plannedDate,

      status:
        payload.status,

      creativeLink:
        payload.creativeLink,

      publishedLink:
        payload.publishedLink,

      remarks:
        payload.remarks,

      lastUpdated:
        new Date()
          .toISOString()
          .slice(0, 10),
    });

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

  let resolvedId =
    id ||
    item?.id ||
    item?.ID ||
    item?.contentId ||
    item?.contentID ||
    "";


  /*
   * If ID is missing, try to resolve it
   * from the existing Sheet record.
   */

  if (!resolvedId && item) {

    try {

      const items =
        await getContent();

      const match =
        items.find(
          (contentItem) =>

            String(
              contentItem.content || ""
            )
              .trim()
              .toLowerCase() ===
            String(
              item.content || ""
            )
              .trim()
              .toLowerCase() &&

            String(
              contentItem.platform || ""
            )
              .trim()
              .toLowerCase() ===
            String(
              item.platform || ""
            )
              .trim()
              .toLowerCase() &&

            String(
              contentItem.type || ""
            )
              .trim()
              .toLowerCase() ===
            String(
              item.type || ""
            )
              .trim()
              .toLowerCase() &&

            String(
              contentItem.plannedDate || ""
            )
              .trim() ===
            String(
              item.plannedDate || ""
            )
              .trim()
        );


      if (match?.id) {
        resolvedId = match.id;
      }

    } catch (error) {

      console.warn(
        "Could not resolve delete ID:",
        error
      );
    }
  }


  if (!resolvedId) {
    throw new Error(
      "Content ID is required"
    );
  }


  const payload = {

    action: "delete",

    id: resolvedId,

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

    await postMutation(payload);

    /*
     * Give Apps Script a little time.
     */

    await wait(300);


    /*
     * Verify deletion.
     */

    const items =
      await getContent();


    const stillExists =
      items.some(
        (contentItem) =>
          String(contentItem.id).trim() ===
          String(resolvedId).trim()
      );


    if (!stillExists) {
      return true;
    }


    /*
     * Fallback for old records.
     */

    if (item) {

      const matchingOldItem =
        items.find(
          (contentItem) =>

            String(
              contentItem.content || ""
            )
              .trim()
              .toLowerCase() ===
            String(
              item.content || ""
            )
              .trim()
              .toLowerCase() &&

            String(
              contentItem.platform || ""
            )
              .trim()
              .toLowerCase() ===
            String(
              item.platform || ""
            )
              .trim()
              .toLowerCase() &&

            String(
              contentItem.type || ""
            )
              .trim()
              .toLowerCase() ===
            String(
              item.type || ""
            )
              .trim()
              .toLowerCase() &&

            String(
              contentItem.plannedDate || ""
            )
              .trim() ===
            String(
              item.plannedDate || ""
            )
              .trim()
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

async function postMutation(payload) {

  return fetch(
    API_BASE_URL,
    {
      method: "POST",

      mode: "no-cors",

      redirect: "follow",

      cache: "no-store",

      headers: {
        "Content-Type":
          "text/plain;charset=utf-8",
      },

      body:
        JSON.stringify(payload),
    }
  );
}


// =====================================================
// SMALL WAIT HELPER
// =====================================================

function wait(ms) {

  return new Promise(
    (resolve) =>
      setTimeout(resolve, ms)
  );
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