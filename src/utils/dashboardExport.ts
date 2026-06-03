import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatIndianNumber, assetPath } from "../lib/utils";

const getImageElement = async (
  url: string,
): Promise<HTMLImageElement | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous"; // Prevents silent canvas tainting inside jsPDF
    img.src = assetPath(url);
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.error("Failed to load logo image natively:", url);
      resolve(null);
    };
  });
};

interface DashboardExportData {
  nbfcName: string;
  disbursementData: any;
  loanData: any;
  collectionData: any;
  reportingDate: string;
  historicalData?: any;
}

const formatValueWithSuffix = (value: number | string): string => {
  const num = Number(value);
  if (isNaN(num)) return String(value);

  if (num >= 10000000) {
    return `${(num / 10000000).toFixed(1)} Cr`;
  }
  if (num >= 100000) {
    return `${(num / 100000).toFixed(1)} L`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)} K`;
  }
  return formatIndianNumber(String(num));
};

export const generateDashboardPDF = async (data: DashboardExportData) => {
  console.log("Generating Professional Summary PDF...");
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();
  const blueColor: [number, number, number] = [0, 137, 207];

  const iflowLogo = await getImageElement("/images/bomBgWatermark.png");
  const loantapLogo = await getImageElement("/images/LoanTapLogo2.png");

  let partnerLogoPath = "/images/muthoot-logo.png";
  const nbfcLower = (data.nbfcName || "").trim().toLowerCase();
  if (nbfcLower.includes("iifl")) {
    partnerLogoPath = "/images/iifl.png";
  } else if (nbfcLower.includes("capri")) {
    partnerLogoPath = "/images/capri.png";
  }

  const partnerLogo = await getImageElement(partnerLogoPath);

  if (iflowLogo) {
    doc.addImage(iflowLogo, "PNG", 12, 0, 62, 35, undefined, "FAST");
  }

  if (partnerLogo) {
    doc.addImage(
      partnerLogo,
      "PNG",
      pageWidth - 50,
      0,
      36,
      30,
      undefined,
      "FAST",
    );
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(blueColor[0], blueColor[1], blueColor[2]);
  doc.text("CO-LENDING PORTFOLIO SUMMARY", pageWidth / 2, 38, {
    align: "center",
  });

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const formattedTime = today
    .toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .toUpperCase();
  const dayVal = today.getDate();
  const suffix =
    dayVal === 1 || dayVal === 21 || dayVal === 31
      ? "st"
      : dayVal === 2 || dayVal === 22
        ? "nd"
        : dayVal === 3 || dayVal === 23
          ? "rd"
          : "th";
  const reportingText = `Reporting Date: ${dayVal}${suffix} ${today.toLocaleDateString("en-GB", { month: "short" })} ${today.getFullYear()} ${formattedTime}`;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(80, 80, 80);
  doc.text(`Co-Lending Partner: ${data.nbfcName}`, pageWidth / 2, 50, {
    align: "center",
  });
  doc.text(reportingText, pageWidth / 2, 45, { align: "center" });

  doc.setFontSize(15);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(50, 50, 50);
  doc.text("Executive Summary", 15, 65);
  doc.setFontSize(13);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  const summaryText =
    "This report provides a concise daily snapshot of the co-lending business, covering key metrics across sourcing, approvals, disbursements and portfolio performance.";
  doc.text(summaryText, 15, 72, {
    maxWidth: 100,
    align: "justify",
    lineHeightFactor: 1.3,
  });

  doc.setFontSize(15);
  doc.setTextColor(30, 30, 30);
  doc.setFont("helvetica", "bold");
  doc.text("Stage-wise Performance", 15, 104);

  const centerX = 68;

  const drawCenteredLegend = (y: number, color: number[], label: string) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const textW = doc.getTextWidth(label);
    const totalW = 5.4 + textW;
    const startX = centerX - totalW / 2;

    doc.setFillColor(color[0], color[1], color[2]);
    doc.circle(startX, y + 6, 1.4, "F");
    doc.text(label, startX + 4, y + 7);
  };

  const drawSplitLegend = (
    y: number,
    color1: number[],
    label1: string,
    color2: number[],
    label2: string,
  ) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const textW1 = doc.getTextWidth(label1);
    const textW2 = doc.getTextWidth(label2);
    const totalW1 = 5.4 + textW1;
    const totalW2 = 5.4 + textW2;

    const gap = 12;
    const startX1 = centerX - (totalW1 + totalW2 + gap) / 2;
    const startX2 = startX1 + totalW1 + gap;

    // Item 1
    doc.setFillColor(color1[0], color1[1], color1[2]);
    doc.circle(startX1, y + 6, 1.4, "F");
    doc.text(label1, startX1 + 4, y + 7);

    // Item 2
    doc.setFillColor(color2[0], color2[1], color2[2]);
    doc.circle(startX2, y + 6, 1.4, "F");
    doc.text(label2, startX2 + 4, y + 7);
  };

  drawCenteredLegend(106, [52, 129, 210], "Total Lead");
  drawCenteredLegend(113, [234, 179, 8], "Disbursement Pending");
  drawSplitLegend(120, [239, 68, 68], "Rejected", [34, 197, 94], "Disbursed");

  const chartYStart = 138;
  const barHeight = 6.5;
  const barSpacing = 2.0;
  const maxBarWidth = 75;
  const received = Number(data.disbursementData?.totalApplications || 0);
  const pending = Number(data.disbursementData?.totalPendingApplications || 0);
  const rejected = Number(
    data.disbursementData?.totalRejectedApplications || 0,
  );
  const disbursed = Number(
    data.disbursementData?.totalDisbursedApplications || 0,
  );

  const stages = [
    { val: received, color: [52, 129, 210] },
    { val: pending, color: [234, 179, 8] },
    { val: rejected, color: [239, 68, 68] },
    { val: disbursed, color: [34, 197, 94] },
  ];

  stages.forEach((s, i) => {
    const y = chartYStart + i * (barHeight + barSpacing);
    const ratio = received > 0 ? s.val / received : 0;
    const currentBarWidth = ratio * maxBarWidth;
    const percentage = received > 0 ? `${Math.round(ratio * 100)}%` : "0%";

    doc.setFillColor(s.color[0], s.color[1], s.color[2]);
    doc.rect(20, y, currentBarWidth, barHeight, "F");

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(80, 80, 80);
    doc.text(percentage, 20 + maxBarWidth + 4, y + 5);
  });

  const rightPanelX = 152;
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.6);
  doc.line(135, 65, 135, 180);
  const totalDisbAmt = Number(data.loanData?.total_disbursed_amt || 0);
  const stats = [
    {
      lab: ["Total", "Disbursement"],
      val: formatValueWithSuffix(totalDisbAmt),
      col: blueColor,
    },
    {
      lab: ["Total Active", "Account"],
      val: formatValueWithSuffix(data.loanData?.active_loans || 0),
      col: blueColor,
    },
    {
      lab: ["Total Lead", "Count"],
      val: formatValueWithSuffix(received),
      col: blueColor,
    },
    {
      lab: ["Total Rejected", "Lead Count"],
      val: formatValueWithSuffix(rejected),
      col: [239, 68, 68],
    },
  ];
  stats.forEach((m, i) => {
    const y = 68 + i * 28;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(50, 50, 50);
    doc.text(m.lab, rightPanelX, y + 3);
    doc.setFontSize(32);
    doc.setTextColor(m.col[0], m.col[1], m.col[2]);
    doc.text(m.val, rightPanelX, y + 22);
  });

  doc.setFontSize(15);
  doc.setTextColor(30, 30, 30);
  doc.setFont("helvetica", "bold");
  doc.text("Disbursement Report of the Last Four Days", 15, 190);
  const tableData1 = [];

  if (
    data.historicalData &&
    Array.isArray(data.historicalData) &&
    data.historicalData.length > 0
  ) {
    data.historicalData.forEach((h: any) => {
      // Format the raw date (e.g. 2026-03-20) natively for a clean PDF display
      const d = new Date(h.date);
      const day = d.getDate();
      const suffix =
        day === 1 || day === 21 || day === 31
          ? "st"
          : day === 2 || day === 22
            ? "nd"
            : day === 3 || day === 23
              ? "rd"
              : "th";
      const displayDate = `${day}${suffix} ${d.toLocaleDateString("en-GB", { month: "short" })} ${String(d.getFullYear()).slice(-2)}`;

      tableData1.push([
        displayDate,
        formatValueWithSuffix(h.applications || 0),
        formatValueWithSuffix(h.rejected || 0),
        formatValueWithSuffix(h.pending || 0),
        formatValueWithSuffix(h.disbursed || 0),
        formatValueWithSuffix(h.total_disbursed_amt || 0),
      ]);
    });
  } else {
    for (let i = 3; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const day = d.getDate();
      const suffix =
        day === 1 || day === 21 || day === 31
          ? "st"
          : day === 2 || day === 22
            ? "nd"
            : day === 3 || day === 23
              ? "rd"
              : "th";
      const dateStr = `${day}${suffix} ${d.toLocaleDateString("en-GB", { month: "short" })} ${String(d.getFullYear()).slice(-2)}`;
      tableData1.push([
        dateStr,
        formatValueWithSuffix(0),
        formatValueWithSuffix(0),
        formatValueWithSuffix(0),
        formatValueWithSuffix(0),
        formatValueWithSuffix(0),
      ]);
    }
  }
  autoTable(doc, {
    startY: 192.5,
    head: [
      [
        "Date",
        "Total Leads",
        "Rejected Leads",
        "Pending Leads",
        "Disbursed Leads",
        "Total Disbursement",
      ],
    ],
    body: tableData1,
    theme: "striped",
    headStyles: {
      fillColor: blueColor,
      textColor: 255,
      halign: "center",
      fontSize: 10,
    },
    bodyStyles: { halign: "center", fontSize: 10 },
    styles: { cellPadding: 2.5 },
    margin: { left: 15, right: 15 },
  });

  const table2Y = (doc as any).lastAutoTable.finalY + 6;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 30, 30);
  doc.text("Collection Status", 15, table2Y);
  const tableData2 = [];
  for (let i = 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const day = d.getDate();
    const suffix =
      day === 1 || day === 21 || day === 31
        ? "st"
        : day === 2 || day === 22
          ? "nd"
          : day === 3 || day === 23
            ? "rd"
            : "th";
    const dateStr = `${day}${suffix} ${d.toLocaleDateString("en-GB", { month: "short" })} ${String(d.getFullYear()).slice(-2)}`;
    tableData2.push([
      dateStr,
      formatValueWithSuffix(data.loanData?.closed_loans || 0),
      formatValueWithSuffix(data.loanData?.active_loans || 0),
      formatValueWithSuffix(data.loanData?.outstanding_amt || 0),
      formatValueWithSuffix(data.collectionData?.total_collection_amt || 0),
    ]);
  }
  autoTable(doc, {
    startY: table2Y + 2,
    head: [
      [
        "Date",
        "Closed A/c",
        "Active A/c",
        "Outstanding Amount",
        "Total Collection",
      ],
    ],
    body: tableData2,
    theme: "striped",
    headStyles: {
      fillColor: blueColor,
      textColor: 255,
      halign: "center",
      fontSize: 10,
    },
    bodyStyles: { halign: "center", fontSize: 10 },
    styles: { cellPadding: 2.5 },
    margin: { left: 15, right: 15 },
  });

  const footerY = 288;
  doc.setFontSize(9);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(150, 150, 150);
  doc.text("This is a system-generated report.", 15, footerY);
  if (loantapLogo) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(110, 110, 110);
    doc.text("Proudly Powered By", pageWidth - 65, footerY - 2);
    doc.addImage(loantapLogo, "PNG", pageWidth - 30, footerY - 6, 24, 5);
  }
  doc.save(`Portfolio_Summary_${formattedDate.replace(/ /g, "_")}.pdf`);
};
