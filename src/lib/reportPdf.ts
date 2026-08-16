import jsPDF from "jspdf";

export type ReportPeriod =
  | "weekly"
  | "monthly"
  | "quarterly"
  | "yearly"
  | string;

export type ContentItem = {
  id?: string | number;
  content?: string;
  title?: string;
  name?: string;

  platform?: string;
  type?: string;
  status?: string;

  plannedDate?: string;
  planned_date?: string;
  date?: string;

  publication?: string;
  published?: boolean;

  creativeUrl?: string;
  publishedUrl?: string;
};

type ReportData = {
  items?: ContentItem[];
};


// ============================================================
// COLORS
// ============================================================

const COLORS = {
  orange: [244, 106, 32] as [
    number,
    number,
    number,
  ],

  orangeLight: [255, 241, 232] as [
    number,
    number,
    number,
  ],

  purple: [74, 38, 83] as [
    number,
    number,
    number,
  ],

  purpleLight: [247, 242, 250] as [
    number,
    number,
    number,
  ],

  plum: [54, 31, 61] as [
    number,
    number,
    number,
  ],

  green: [24, 140, 82] as [
    number,
    number,
    number,
  ],

  red: [210, 62, 62] as [
    number,
    number,
    number,
  ],

  blue: [55, 102, 190] as [
    number,
    number,
    number,
  ],

  text: [45, 39, 48] as [
    number,
    number,
    number,
  ],

  muted: [105, 99, 108] as [
    number,
    number,
    number,
  ],

  border: [224, 218, 227] as [
    number,
    number,
    number,
  ],

  white: [255, 255, 255] as [
    number,
    number,
    number,
  ],
};


// ============================================================
// PAGE
// ============================================================

const PAGE = {
  width: 210,
  height: 297,
  margin: 16,
};


// ============================================================
// LOGO
// ============================================================

const LOGO_PATH =
  "/aroma-logo.png";


// ============================================================
// HELPERS
// ============================================================

function getTitle(
  item: ContentItem,
) {
  return (
    item.content ||
    item.title ||
    item.name ||
    "Untitled content"
  );
}


function getDate(
  item: ContentItem,
) {
  return (
    item.plannedDate ||
    item.planned_date ||
    item.date ||
    ""
  );
}


function normalizeStatus(
  status?: string,
) {
  return String(status || "")
    .trim()
    .toLowerCase();
}


function isPublished(
  item: ContentItem,
) {
  const status =
    normalizeStatus(item.status);

  const publication =
    normalizeStatus(
      item.publication,
    );

  return (
    item.published === true ||
    status === "done" ||
    status === "published" ||
    publication === "published"
  );
}


function getPeriodLabel(
  period: ReportPeriod,
) {
  const value =
    String(period).toLowerCase();

  if (value.includes("week")) {
    return "Weekly Report";
  }

  if (value.includes("month")) {
    return "Monthly Report";
  }

  if (value.includes("quarter")) {
    return "Quarterly Report";
  }

  if (value.includes("year")) {
    return "Yearly Report";
  }

  return "Content Report";
}


function getPeriodShort(
  period: ReportPeriod,
) {
  const value =
    String(period).toLowerCase();

  if (value.includes("week")) {
    return "Weekly";
  }

  if (value.includes("month")) {
    return "Monthly";
  }

  if (value.includes("quarter")) {
    return "Quarterly";
  }

  if (value.includes("year")) {
    return "Yearly";
  }

  return "Report";
}


function safeText(
  value: unknown,
) {
  return String(
    value ?? "",
  ).trim();
}


function formatDate(
  value: string,
) {
  if (!value) {
    return "—";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );
}


function formatGeneratedDate() {
  return new Date().toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );
}


// ============================================================
// LOAD LOGO
// ============================================================

async function loadImageAsDataUrl(
  path: string,
) {
  try {
    const response =
      await fetch(path);

    if (!response.ok) {
      return null;
    }

    const blob =
      await response.blob();

    return await new Promise<
      string | null
    >((resolve) => {
      const reader =
        new FileReader();

      reader.onloadend = () => {
        resolve(
          typeof reader.result ===
            "string"
            ? reader.result
            : null,
        );
      };

      reader.onerror = () =>
        resolve(null);

      reader.readAsDataURL(
        blob,
      );
    });
  } catch {
    return null;
  }
}


// ============================================================
// DRAW HELPERS
// ============================================================

function roundedRect(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  radius = 4,
  fill = COLORS.white,
  stroke = COLORS.border,
) {
  doc.setFillColor(...fill);
  doc.setDrawColor(...stroke);
  doc.setLineWidth(0.3);

  doc.roundedRect(
    x,
    y,
    width,
    height,
    radius,
    radius,
    "FD",
  );
}


function drawTopBar(
  doc: jsPDF,
) {
  doc.setFillColor(
    ...COLORS.plum,
  );

  doc.rect(
    0,
    0,
    PAGE.width,
    5,
    "F",
  );

  doc.setFillColor(
    ...COLORS.orange,
  );

  doc.rect(
    0,
    5,
    PAGE.width,
    1.8,
    "F",
  );
}


function drawFooter(
  doc: jsPDF,
  pageNumber: number,
) {
  const y =
    PAGE.height - 9;

  doc.setDrawColor(
    ...COLORS.border,
  );

  doc.setLineWidth(0.25);

  doc.line(
    PAGE.margin,
    y - 4,
    PAGE.width -
      PAGE.margin,
    y - 4,
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(7);

  doc.setTextColor(
    ...COLORS.purple,
  );

  doc.text(
    "AROMA BRAND SOLUTIONS",
    PAGE.margin,
    y,
  );

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setTextColor(
    ...COLORS.muted,
  );

  doc.text(
    "Confidential • Internal Report",
    PAGE.width / 2,
    y,
    {
      align: "center",
    },
  );

  doc.text(
    `Page ${pageNumber}`,
    PAGE.width -
      PAGE.margin,
    y,
    {
      align: "right",
    },
  );
}


function drawHeader(
  doc: jsPDF,
  logo: string | null,
  period: ReportPeriod,
) {
  drawTopBar(doc);

  if (logo) {
    try {
      doc.addImage(
        logo,
        "PNG",
        PAGE.margin,
        11,
        35,
        14,
        undefined,
        "FAST",
      );
    } catch {
      // ignore logo error
    }
  }

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(8);

  doc.setTextColor(
    ...COLORS.purple,
  );

  doc.text(
    "AROMA BRAND SOLUTIONS",
    PAGE.width -
      PAGE.margin,
    17,
    {
      align: "right",
    },
  );

  doc.setDrawColor(
    ...COLORS.border,
  );

  doc.line(
    PAGE.margin,
    29,
    PAGE.width -
      PAGE.margin,
    29,
  );

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(7.5);

  doc.setTextColor(
    ...COLORS.muted,
  );

  doc.text(
    `${getPeriodShort(
      period,
    )} Report`,
    PAGE.width -
      PAGE.margin,
    25,
    {
      align: "right",
    },
  );
}


function drawSectionTitle(
  doc: jsPDF,
  title: string,
  subtitle?: string,
) {
  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(17);

  doc.setTextColor(
    ...COLORS.orange,
  );

  doc.text(
    title,
    PAGE.margin,
    43,
  );

  if (subtitle) {
    doc.setFont(
      "helvetica",
      "normal",
    );

    doc.setFontSize(8.5);

    doc.setTextColor(
      ...COLORS.muted,
    );

    doc.text(
      subtitle,
      PAGE.margin,
      49,
    );
  }
}


// ============================================================
// PAGE 1 — COVER
// ============================================================

function drawCover(
  doc: jsPDF,
  logo: string | null,
  period: ReportPeriod,
  items: ContentItem[],
) {
  drawTopBar(doc);

  doc.setFillColor(
    ...COLORS.orangeLight,
  );

  doc.circle(
    187,
    55,
    40,
    "F",
  );

  doc.setFillColor(
    ...COLORS.purpleLight,
  );

  doc.circle(
    18,
    255,
    48,
    "F",
  );

  if (logo) {
    try {
      doc.addImage(
        logo,
        "PNG",
        PAGE.margin,
        20,
        58,
        23,
        undefined,
        "FAST",
      );
    } catch {
      // ignore
    }
  }

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(10);

  doc.setTextColor(
    ...COLORS.orange,
  );

  doc.text(
    "CONTENT MANAGEMENT",
    PAGE.margin,
    70,
  );

  doc.setFontSize(32);

  doc.setTextColor(
    ...COLORS.purple,
  );

  const title =
    getPeriodLabel(period);

  doc.text(
    title,
    PAGE.margin,
    87,
  );

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(11);

  doc.setTextColor(
    ...COLORS.muted,
  );

  const description =
    doc.splitTextToSize(
      "A professional overview of your content planning, publishing activity and performance.",
      110,
    );

  doc.text(
    description,
    PAGE.margin,
    101,
    {
      lineHeightFactor: 1.5,
    },
  );

  roundedRect(
    doc,
    PAGE.margin,
    126,
    32,
    12,
    6,
    COLORS.purple,
    COLORS.purple,
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(9);

  doc.setTextColor(
    ...COLORS.white,
  );

  doc.text(
    new Date()
      .getFullYear()
      .toString(),
    PAGE.margin + 16,
    134,
    {
      align: "center",
    },
  );

  roundedRect(
    doc,
    PAGE.margin,
    175,
    178,
    62,
    7,
    COLORS.white,
    COLORS.border,
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(7.5);

  doc.setTextColor(
    ...COLORS.muted,
  );

  doc.text(
    "MANAGED BY",
    PAGE.margin + 10,
    190,
  );

  doc.text(
    "REPORT TYPE",
    115,
    190,
  );

  doc.setFontSize(12);

  doc.setTextColor(
    ...COLORS.purple,
  );

  doc.text(
    "Aroma Brand Solutions",
    PAGE.margin + 10,
    199,
  );

  doc.text(
    title,
    115,
    199,
  );

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(8.5);

  doc.setTextColor(
    ...COLORS.muted,
  );

  doc.text(
    "Content Management Team",
    PAGE.margin + 10,
    207,
  );

  doc.text(
    "Content Performance & Planning",
    115,
    207,
  );

  doc.setDrawColor(
    ...COLORS.border,
  );

  doc.line(
    108,
    185,
    108,
    224,
  );

  roundedRect(
    doc,
    PAGE.margin,
    250,
    178,
    23,
    6,
    COLORS.purpleLight,
    COLORS.purpleLight,
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(8);

  doc.setTextColor(
    ...COLORS.purple,
  );

  doc.text(
    `${items.length} content items included in this report`,
    PAGE.margin + 10,
    264,
  );

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(7.5);

  doc.setTextColor(
    ...COLORS.muted,
  );

  doc.text(
    `Generated on ${formatGeneratedDate()}`,
    PAGE.margin,
    282,
  );

  drawFooter(doc, 1);
}


// ============================================================
// METRIC CARD
// ============================================================

function drawMetricCard(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  value: string | number,
  label: string,
  accent: [
    number,
    number,
    number,
  ],
) {
  roundedRect(
    doc,
    x,
    y,
    width,
    36,
    5,
    COLORS.white,
    COLORS.border,
  );

  doc.setFillColor(
    ...accent,
  );

  doc.roundedRect(
    x + 8,
    y + 8,
    4,
    20,
    2,
    2,
    "F",
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(20);

  doc.setTextColor(
    ...COLORS.purple,
  );

  doc.text(
    String(value),
    x + 18,
    y + 19,
  );

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(7.5);

  doc.setTextColor(
    ...COLORS.muted,
  );

  doc.text(
    label,
    x + 18,
    y + 29,
  );
}


// ============================================================
// PAGE 2 — SUMMARY
// ============================================================

function drawExecutiveSummary(
  doc: jsPDF,
  period: ReportPeriod,
  items: ContentItem[],
) {
  doc.addPage();

  drawHeader(
    doc,
    null,
    period,
  );

  drawSectionTitle(
    doc,
    "Executive Summary",
    "A quick overview of content activity during this reporting period.",
  );

  const total =
    items.length;

  const published =
    items.filter(
      isPublished,
    ).length;

  const inProgress =
    items.filter(
      (item) =>
        normalizeStatus(
          item.status,
        ) === "in progress",
    ).length;

  const pending =
    items.filter(
      (item) => {
        const status =
          normalizeStatus(
            item.status,
          );

        return (
          status === "pending" ||
          status ===
            "for approval" ||
          status === "approved"
        );
      },
    ).length;

  const delayed =
    items.filter(
      (item) =>
        normalizeStatus(
          item.status,
        ) === "delayed",
    ).length;

  const completion =
    total > 0
      ? Math.round(
          (published /
            total) *
            100,
        )
      : 0;

  const cardWidth = 42;

  const gap = 3.5;

  drawMetricCard(
    doc,
    PAGE.margin,
    58,
    cardWidth,
    total,
    "Total Content",
    COLORS.orange,
  );

  drawMetricCard(
    doc,
    PAGE.margin +
      cardWidth +
      gap,
    58,
    cardWidth,
    published,
    "Published",
    COLORS.green,
  );

  drawMetricCard(
    doc,
    PAGE.margin +
      (cardWidth + gap) * 2,
    58,
    cardWidth,
    `${completion}%`,
    "Completion",
    COLORS.orange,
  );

  drawMetricCard(
    doc,
    PAGE.margin +
      (cardWidth + gap) * 3,
    58,
    cardWidth,
    delayed,
    "Delayed",
    COLORS.red,
  );

  roundedRect(
    doc,
    PAGE.margin,
    108,
    178,
    70,
    7,
    COLORS.white,
    COLORS.border,
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(11);

  doc.setTextColor(
    ...COLORS.purple,
  );

  doc.text(
    "Content Status",
    PAGE.margin + 10,
    122,
  );

  const statuses = [
    {
      label: "Published",
      value: published,
      color: COLORS.green,
    },
    {
      label: "In Progress",
      value: inProgress,
      color: COLORS.orange,
    },
    {
      label: "Pending",
      value: pending,
      color: COLORS.blue,
    },
    {
      label: "Delayed",
      value: delayed,
      color: COLORS.red,
    },
  ];

  statuses.forEach(
    (
      status,
      index,
    ) => {
      const x =
        PAGE.margin +
        10 +
        index * 40;

      doc.setFillColor(
        ...status.color,
      );

      doc.circle(
        x,
        138,
        2.2,
        "F",
      );

      doc.setFont(
        "helvetica",
        "normal",
      );

      doc.setFontSize(7.5);

      doc.setTextColor(
        ...COLORS.muted,
      );

      doc.text(
        status.label,
        x + 5,
        140,
      );

      doc.setFont(
        "helvetica",
        "bold",
      );

      doc.setFontSize(13);

      doc.setTextColor(
        ...COLORS.purple,
      );

      doc.text(
        String(
          status.value,
        ),
        x + 5,
        151,
      );
    },
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(9);

  doc.setTextColor(
    ...COLORS.text,
  );

  doc.text(
    "Publishing Progress",
    PAGE.margin + 10,
    166,
  );

  doc.setFillColor(
    ...COLORS.purpleLight,
  );

  doc.roundedRect(
    PAGE.margin + 10,
    170,
    158,
    6,
    3,
    3,
    "F",
  );

  if (completion > 0) {
    doc.setFillColor(
      ...COLORS.orange,
    );

    doc.roundedRect(
      PAGE.margin + 10,
      170,
      Math.max(
        3,
        158 *
          (completion /
            100),
      ),
      6,
      3,
      3,
      "F",
    );
  }

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(7.5);

  doc.setTextColor(
    ...COLORS.muted,
  );

  doc.text(
    `${published} of ${total} content items published`,
    PAGE.margin + 10,
    184,
  );

  roundedRect(
    doc,
    PAGE.margin,
    200,
    178,
    45,
    7,
    COLORS.orangeLight,
    COLORS.orangeLight,
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(9);

  doc.setTextColor(
    ...COLORS.orange,
  );

  doc.text(
    "REPORT INSIGHT",
    PAGE.margin + 10,
    214,
  );

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(8.5);

  doc.setTextColor(
    ...COLORS.text,
  );

  const insight =
    delayed > 0
      ? `${delayed} content item${
          delayed === 1
            ? ""
            : "s"
        } currently delayed and may require attention.`
      : "No delayed content items were recorded during this reporting period.";

  doc.text(
    doc.splitTextToSize(
      insight,
      150,
    ),
    PAGE.margin + 10,
    224,
    {
      lineHeightFactor: 1.45,
    },
  );

  drawFooter(doc, 2);
}


// ============================================================
// BAR CHART
// ============================================================

function drawBarChart(
  doc: jsPDF,
  values: Array<{
    label: string;
    value: number;
  }>,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  if (!values.length) {
    doc.setFont(
      "helvetica",
      "normal",
    );

    doc.setFontSize(8);

    doc.setTextColor(
      ...COLORS.muted,
    );

    doc.text(
      "No data available",
      x,
      y + 15,
    );

    return;
  }

  const max =
    Math.max(
      ...values.map(
        (item) =>
          item.value,
      ),
      1,
    );

  const rowHeight =
    Math.min(
      18,
      height /
        values.length,
    );

  values.forEach(
    (
      item,
      index,
    ) => {
      const rowY =
        y +
        index *
          rowHeight;

      doc.setFont(
        "helvetica",
        "normal",
      );

      doc.setFontSize(7.5);

      doc.setTextColor(
        ...COLORS.text,
      );

      doc.text(
        item.label,
        x,
        rowY + 7,
      );

      const barX =
        x + 38;

      const barWidth =
        width - 55;

      doc.setFillColor(
        ...COLORS.purpleLight,
      );

      doc.roundedRect(
        barX,
        rowY + 2,
        barWidth,
        7,
        3.5,
        3.5,
        "F",
      );

      doc.setFillColor(
        ...COLORS.orange,
      );

      doc.roundedRect(
        barX,
        rowY + 2,
        Math.max(
          3,
          barWidth *
            (item.value /
              max),
        ),
        7,
        3.5,
        3.5,
        "F",
      );

      doc.setFont(
        "helvetica",
        "bold",
      );

      doc.setTextColor(
        ...COLORS.purple,
      );

      doc.text(
        String(
          item.value,
        ),
        x + width,
        rowY + 8,
        {
          align: "right",
        },
      );
    },
  );
}


// ============================================================
// PAGE 3 — ANALYTICS
// ============================================================

function drawAnalytics(
  doc: jsPDF,
  period: ReportPeriod,
  items: ContentItem[],
) {
  doc.addPage();

  drawHeader(
    doc,
    null,
    period,
  );

  drawSectionTitle(
    doc,
    "Content Analytics",
    "Platform and content type distribution for this reporting period.",
  );

  const platformMap: Record<
    string,
    number
  > = {};

  const typeMap: Record<
    string,
    number
  > = {};

  items.forEach(
    (item) => {
      const platform =
        safeText(
          item.platform,
        ) || "Other";

      const type =
        safeText(
          item.type,
        ) || "Other";

      platformMap[
        platform
      ] =
        (platformMap[
          platform
        ] || 0) + 1;

      typeMap[type] =
        (typeMap[type] || 0) +
        1;
    },
  );

  const platforms =
    Object.entries(
      platformMap,
    )
      .map(
        ([
          label,
          value,
        ]) => ({
          label,
          value,
        }),
      )
      .sort(
        (a, b) =>
          b.value - a.value,
      );

  const types =
    Object.entries(
      typeMap,
    )
      .map(
        ([
          label,
          value,
        ]) => ({
          label,
          value,
        }),
      )
      .sort(
        (a, b) =>
          b.value - a.value,
      );

  roundedRect(
    doc,
    PAGE.margin,
    58,
    178,
    82,
    7,
    COLORS.white,
    COLORS.border,
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(11);

  doc.setTextColor(
    ...COLORS.purple,
  );

  doc.text(
    "Platform Activity",
    PAGE.margin + 10,
    72,
  );

  drawBarChart(
    doc,
    platforms,
    PAGE.margin + 10,
    82,
    158,
    48,
  );

  roundedRect(
    doc,
    PAGE.margin,
    151,
    178,
    82,
    7,
    COLORS.white,
    COLORS.border,
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(11);

  doc.setTextColor(
    ...COLORS.purple,
  );

  doc.text(
    "Content Type Breakdown",
    PAGE.margin + 10,
    165,
  );

  drawBarChart(
    doc,
    types,
    PAGE.margin + 10,
    175,
    158,
    48,
  );

  const topPlatform =
    platforms[0]?.label ||
    "—";

  const topType =
    types[0]?.label ||
    "—";

  roundedRect(
    doc,
    PAGE.margin,
    244,
    178,
    28,
    6,
    COLORS.purpleLight,
    COLORS.purpleLight,
  );

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(8);

  doc.setTextColor(
    ...COLORS.purple,
  );

  doc.text(
    `Most used platform: ${topPlatform}`,
    PAGE.margin + 10,
    256,
  );

  doc.text(
    `Most common content type: ${topType}`,
    110,
    256,
  );

  drawFooter(doc, 3);
}


// ============================================================
// PAGE 4+ — ACTIVITY
// ============================================================

function drawActivityTable(
  doc: jsPDF,
  period: ReportPeriod,
  items: ContentItem[],
) {
  let pageNumber = 4;

  doc.addPage();

  const drawTableHeader =
    () => {
      drawHeader(
        doc,
        null,
        period,
      );

      drawSectionTitle(
        doc,
        "Content Activity",
        "Detailed content activity recorded during the reporting period.",
      );

      const y = 60;

      doc.setFillColor(
        ...COLORS.plum,
      );

      doc.roundedRect(
        PAGE.margin,
        y,
        178,
        11,
        3,
        3,
        "F",
      );

      doc.setFont(
        "helvetica",
        "bold",
      );

      doc.setFontSize(7);

      doc.setTextColor(
        ...COLORS.white,
      );

      doc.text(
        "DATE",
        18,
        y + 7,
      );

      doc.text(
        "CONTENT",
        48,
        y + 7,
      );

      doc.text(
        "PLATFORM",
        103,
        y + 7,
      );

      doc.text(
        "TYPE",
        135,
        y + 7,
      );

      doc.text(
        "STATUS",
        166,
        y + 7,
      );

      return y + 14;
    };

  let y =
    drawTableHeader();

  const columns = {
    date: 18,
    content: 48,
    platform: 103,
    type: 135,
    status: 166,
  };

  const rowHeight = 18;

  items.forEach(
    (item, index) => {
      if (y > 258) {
        drawFooter(
          doc,
          pageNumber,
        );

        doc.addPage();

        pageNumber += 1;

        y =
          drawTableHeader();
      }

      if (index % 2 === 0) {
        doc.setFillColor(
          253,
          251,
          253,
        );

        doc.rect(
          PAGE.margin,
          y - 3,
          178,
          rowHeight,
          "F",
        );
      }

      doc.setFont(
        "helvetica",
        "normal",
      );

      doc.setFontSize(6.8);

      doc.setTextColor(
        ...COLORS.text,
      );

      doc.text(
        formatDate(
          getDate(item),
        ),
        columns.date,
        y + 5,
      );

      const contentLines =
        doc.splitTextToSize(
          getTitle(item),
          48,
        );

      doc.text(
        contentLines.slice(
          0,
          2,
        ),
        columns.content,
        y + 4,
        {
          lineHeightFactor: 1.15,
        },
      );

      const platform =
        safeText(
          item.platform,
        ) || "—";

      doc.text(
        doc.splitTextToSize(
          platform,
          28,
        ),
        columns.platform,
        y + 5,
        {
          lineHeightFactor: 1.1,
        },
      );

      const type =
        safeText(
          item.type,
        ) || "—";

      doc.text(
        doc.splitTextToSize(
          type,
          27,
        ),
        columns.type,
        y + 5,
        {
          lineHeightFactor: 1.1,
        },
      );

      const status =
        safeText(
          item.status,
        ) || "Not specified";

      const normalized =
        normalizeStatus(
          status,
        );

      const statusColor =
        normalized === "done" ||
        normalized ===
          "published"
          ? COLORS.green
          : normalized ===
              "delayed"
            ? COLORS.red
            : COLORS.orange;

      doc.setTextColor(
        ...statusColor,
      );

      doc.setFont(
        "helvetica",
        "bold",
      );

      doc.text(
        status,
        columns.status,
        y + 5,
      );

      y += rowHeight;
    },
  );

  if (!items.length) {
    roundedRect(
      doc,
      PAGE.margin,
      80,
      178,
      35,
      6,
      COLORS.purpleLight,
      COLORS.purpleLight,
    );

    doc.setFont(
      "helvetica",
      "bold",
    );

    doc.setFontSize(10);

    doc.setTextColor(
      ...COLORS.purple,
    );

    doc.text(
      "No content for this period",
      PAGE.width / 2,
      95,
      {
        align: "center",
      },
    );

    doc.setFont(
      "helvetica",
      "normal",
    );

    doc.setFontSize(8);

    doc.setTextColor(
      ...COLORS.muted,
    );

    doc.text(
      "Try another reporting period.",
      PAGE.width / 2,
      103,
      {
        align: "center",
      },
    );
  }

  drawFooter(
    doc,
    pageNumber,
  );
}


// ============================================================
// GENERATE PDF
// ============================================================

export async function generateReportPdf(
  period: ReportPeriod,
  data?:
    | ContentItem[]
    | ReportData,
): Promise<Blob> {
  const items =
    Array.isArray(data)
      ? data
      : data?.items || [];

  const doc =
    new jsPDF({
      orientation:
        "portrait",

      unit: "mm",

      format: "a4",

      compress: true,
    });

  const logo =
    await loadImageAsDataUrl(
      LOGO_PATH,
    );

  drawCover(
    doc,
    logo,
    period,
    items,
  );

  drawExecutiveSummary(
    doc,
    period,
    items,
  );

  drawAnalytics(
    doc,
    period,
    items,
  );

  drawActivityTable(
    doc,
    period,
    items,
  );

  return doc.output(
    "blob",
  );
}


// ============================================================
// DOWNLOAD PDF
// ============================================================

export async function downloadReportPdf(
  period: ReportPeriod,
  data?:
    | ContentItem[]
    | ReportData,
) {
  const blob =
    await generateReportPdf(
      period,
      data,
    );

  const url =
    URL.createObjectURL(
      blob,
    );

  const link =
    document.createElement(
      "a",
    );

  link.href = url;

  link.download =
    `${getPeriodShort(
      period,
    ).toLowerCase()}-content-report-${new Date()
      .getFullYear()}.pdf`;

  document.body.appendChild(
    link,
  );

  link.click();

  document.body.removeChild(
    link,
  );

  setTimeout(() => {
    URL.revokeObjectURL(
      url,
    );
  }, 1000);
}


export default downloadReportPdf;