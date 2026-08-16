import jsPDF from "jspdf";

type ReportItem = {
  id?: string;
  content?: string;
  plannedDate?: string;
  platform?: string;
  type?: string;
};

type ReportData = {
  total: number;
  published: number;
  inProgress: number;
  pending: number;
  delayed: number;
  platforms: {
    name: string;
    count: number;
    percentage: number;
  }[];
  types: {
    name: string;
    count: number;
  }[];
  activities: ReportItem[];
};

function formatDate(date?: string) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getFileName(period: string) {
  const date = new Date().toISOString().slice(0, 10);

  return `${period}-content-report-${date}.pdf`;
}

function addPageNumber(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 150);

    doc.text(
      `Content Manager • Page ${page} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 20,
      { align: "center" },
    );
  }
}

function addSectionTitle(
  doc: jsPDF,
  title: string,
  x: number,
  y: number,
) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(35, 38, 45);
  doc.text(title, x, y);

  return y + 22;
}

export function downloadReportPdf(
  period: string,
  periodTitle: string,
  periodLabel: string,
  report: ReportData,
  completionRate: number,
) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  let y = 40;

  /* =====================================================
     HEADER
  ===================================================== */

  doc.setFillColor(92, 78, 220);

  doc.roundedRect(
    margin,
    y,
    contentWidth,
    105,
    14,
    14,
    "F",
  );

  doc.setTextColor(255, 255, 255);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);

  doc.text(
    "Content Manager",
    margin + 22,
    y + 34,
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);

  doc.text(
    periodTitle,
    margin + 22,
    y + 56,
  );

  doc.setFontSize(9);

  doc.text(
    periodLabel,
    margin + 22,
    y + 76,
  );

  doc.setFontSize(9);

  doc.text(
    `Generated ${new Date().toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      },
    )}`,
    pageWidth - margin - 22,
    y + 34,
    { align: "right" },
  );

  y += 135;

  /* =====================================================
     SUMMARY
  ===================================================== */

  y = addSectionTitle(
    doc,
    "Report Summary",
    margin,
    y,
  );

  const gap = 10;
  const cardWidth = (contentWidth - gap * 2) / 3;
  const cardHeight = 62;

  const cards = [
    ["Total Content", report.total],
    ["Published", report.published],
    ["In Progress", report.inProgress],
    ["Pending", report.pending],
    ["Delayed", report.delayed],
    ["Completion", `${completionRate}%`],
  ];

  cards.forEach(([label, value], index) => {
    const row = Math.floor(index / 3);
    const column = index % 3;

    const x =
      margin + column * (cardWidth + gap);

    const cardY =
      y + row * (cardHeight + gap);

    doc.setFillColor(248, 249, 252);
    doc.setDrawColor(230, 232, 238);

    doc.roundedRect(
      x,
      cardY,
      cardWidth,
      cardHeight,
      8,
      8,
      "FD",
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(105, 110, 120);

    doc.text(
      String(label),
      x + 12,
      cardY + 20,
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(19);
    doc.setTextColor(35, 38, 45);

    doc.text(
      String(value),
      x + 12,
      cardY + 46,
    );
  });

  y += 160;

  /* =====================================================
     COMPLETION RATE
  ===================================================== */

  y = addSectionTitle(
    doc,
    "Completion Rate",
    margin,
    y,
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 105, 115);

  doc.text(
    `${report.published} of ${report.total} content items published`,
    margin,
    y,
  );

  y += 14;

  doc.setFillColor(235, 237, 242);

  doc.roundedRect(
    margin,
    y,
    contentWidth,
    9,
    5,
    5,
    "F",
  );

  if (completionRate > 0) {
    doc.setFillColor(72, 180, 120);

    doc.roundedRect(
      margin,
      y,
      contentWidth *
        Math.min(completionRate, 100) /
        100,
      9,
      5,
      5,
      "F",
    );
  }

  y += 38;

  /* =====================================================
     PLATFORM ACTIVITY
  ===================================================== */

  y = addSectionTitle(
    doc,
    "Platform Activity",
    margin,
    y,
  );

  if (report.platforms.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120, 125, 135);

    doc.text(
      "No platform data available for this period.",
      margin,
      y,
    );

    y += 30;
  } else {
    report.platforms.forEach((platform) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(55, 60, 70);

      doc.text(
        platform.name,
        margin,
        y,
      );

      doc.setTextColor(110, 115, 125);

      doc.text(
        `${platform.count} content • ${platform.percentage}%`,
        pageWidth - margin,
        y,
        { align: "right" },
      );

      y += 12;

      doc.setFillColor(237, 238, 243);

      doc.roundedRect(
        margin,
        y,
        contentWidth,
        7,
        4,
        4,
        "F",
      );

      if (platform.percentage > 0) {
        doc.setFillColor(92, 78, 220);

        doc.roundedRect(
          margin,
          y,
          contentWidth *
            (platform.percentage / 100),
          7,
          4,
          4,
          "F",
        );
      }

      y += 24;
    });
  }

  /* =====================================================
     CONTENT TYPE
  ===================================================== */

  if (y > pageHeight - 220) {
    doc.addPage();
    y = 50;
  }

  y = addSectionTitle(
    doc,
    "Content Type Breakdown",
    margin,
    y,
  );

  if (report.types.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120, 125, 135);

    doc.text(
      "No content type data available for this period.",
      margin,
      y,
    );

    y += 30;
  } else {
    report.types.forEach((type) => {
      doc.setFillColor(248, 249, 252);
      doc.setDrawColor(232, 234, 238);

      doc.roundedRect(
        margin,
        y - 14,
        contentWidth,
        28,
        6,
        6,
        "FD",
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(55, 60, 70);

      doc.text(
        type.name,
        margin + 10,
        y + 4,
      );

      doc.setFont("helvetica", "bold");

      doc.text(
        String(type.count),
        pageWidth - margin - 10,
        y + 4,
        { align: "right" },
      );

      y += 35;
    });
  }

  /* =====================================================
     CONTENT ACTIVITY
  ===================================================== */

  if (y > pageHeight - 260) {
    doc.addPage();
    y = 50;
  }

  y = addSectionTitle(
    doc,
    "Content Activity",
    margin,
    y + 10,
  );

  const columns = {
    date: margin,
    content: margin + 70,
    platform: margin + 270,
    type: margin + 365,
    status: margin + 445,
  };

  const statusWidth =
    pageWidth - margin - columns.status;

  doc.setFillColor(244, 245, 248);

  doc.roundedRect(
    margin,
    y - 15,
    contentWidth,
    26,
    5,
    5,
    "F",
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(85, 90, 100);

  doc.text("Date", columns.date + 6, y);
  doc.text("Content", columns.content + 6, y);
  doc.text("Platform", columns.platform + 6, y);
  doc.text("Type", columns.type + 6, y);
  doc.text("Status", columns.status + 6, y);

  y += 25;

  if (report.activities.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120, 125, 135);

    doc.text(
      "No content available for this period.",
      margin,
      y,
    );
  } else {
    report.activities.forEach((item) => {
      if (y > pageHeight - 70) {
        doc.addPage();
        y = 50;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(35, 38, 45);

        doc.text(
          "Content Activity — Continued",
          margin,
          y,
        );

        y += 28;
      }

      const content =
        item.content || "Untitled content";

      const contentLines =
        doc.splitTextToSize(
          content,
          185,
        );

      const rowHeight = Math.max(
        30,
        contentLines.length * 10 + 14,
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(55, 60, 70);

      doc.text(
        formatDate(item.plannedDate),
        columns.date + 6,
        y + 8,
      );

      doc.setFont("helvetica", "bold");

      doc.text(
        contentLines,
        columns.content + 6,
        y + 8,
      );

      doc.setFont("helvetica", "normal");

      doc.text(
        item.platform || "—",
        columns.platform + 6,
        y + 8,
      );

      doc.text(
        item.type || "—",
        columns.type + 6,
        y + 8,
      );

      doc.setFont("helvetica", "bold");

      const status =
        item.status || "—";

      doc.text(
        status,
        columns.status + 6,
        y + 8,
        {
          maxWidth: statusWidth - 8,
        },
      );

      doc.setDrawColor(235, 237, 241);

      doc.line(
        margin,
        y + rowHeight - 6,
        pageWidth - margin,
        y + rowHeight - 6,
      );

      y += rowHeight;
    });
  }

  /* =====================================================
     FOOTER
  ===================================================== */

  addPageNumber(doc);

  doc.save(getFileName(period));
}