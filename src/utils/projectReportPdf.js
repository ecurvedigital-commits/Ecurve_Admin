import { getCategoryLabel } from "./projectCategories";
import { formatDay, formatMonth, formatTime, groupByDay } from "./reportFormat";

const MARGIN = 14;
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const WIDTH = PAGE_WIDTH - MARGIN * 2;
const MAX_IMAGE_HEIGHT = 110;

// The built-in PDF font only has Latin characters.
const clean = (value) =>
  String(value ?? "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/•/g, "-")
    .replace(/…/g, "...")
    .replace(/₹/g, "Rs ")
    .replace(/[^\n\r\t\x20-\x7E\xA0-\xFF]/g, "?");

// Redrawn as JPEG so every upload format works and the PDF stays small.
const loadImage = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Image not available");
  const bitmap = await createImageBitmap(await response.blob());
  const scale = Math.min(1, 1200 / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return {
    data: canvas.toDataURL("image/jpeg", 0.8),
    width: canvas.width,
    height: canvas.height,
  };
};

export const downloadProjectReportPdf = async (projects, month) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = MARGIN;

  const ensureSpace = (height) => {
    if (y + height > PAGE_HEIGHT - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  };
  const write = (text, { size = 10, bold = false, color = 30, gap = 1.5 } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color);
    const lineHeight = size * 0.45;
    doc.splitTextToSize(clean(text), WIDTH).forEach((line) => {
      ensureSpace(lineHeight);
      doc.text(line, MARGIN, y + lineHeight * 0.75);
      y += lineHeight;
    });
    y += gap;
  };

  for (const [index, project] of projects.entries()) {
    if (index > 0) {
      doc.addPage();
      y = MARGIN;
    }
    write(project.projectName, { size: 18, bold: true });
    write(`Monthly work report - ${formatMonth(month)}`, { size: 11, color: 90 });
    write(
      [
        `Client: ${project.clientName}`,
        `Category: ${getCategoryLabel(project.category)}`,
        `Progress: ${project.completionPercentage}%`,
      ].join("    |    "),
    );
    write(`Team: ${project.employees.map((e) => e.name).join(", ") || "Not assigned"}`);
    write(`Total tasks: ${project.taskCount}    |    Working days: ${project.activeDays}`, {
      bold: true,
      gap: 4,
    });

    if (!project.tasks.length) {
      write("No tasks were uploaded on this project in this month.", { color: 90 });
    }

    for (const [date, tasks] of groupByDay(project.tasks)) {
      ensureSpace(24);
      doc.setFillColor(232, 240, 254);
      doc.rect(MARGIN, y, WIDTH, 8, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(30);
      doc.text(clean(`${formatDay(date)}  (${tasks.length})`), MARGIN + 3, y + 5.5);
      y += 11;

      for (const task of tasks) {
        ensureSpace(18);
        write(task.title, { size: 11, bold: true, gap: 0.5 });
        write(`${task.employeeName} at ${formatTime(task.createdAt)}`, {
          size: 8,
          color: 110,
        });
        write(task.description, { gap: 2 });

        if (task.screenshotUrl) {
          try {
            const image = await loadImage(task.screenshotUrl);
            let width = WIDTH;
            let height = (image.height / image.width) * width;
            if (height > MAX_IMAGE_HEIGHT) {
              height = MAX_IMAGE_HEIGHT;
              width = (image.width / image.height) * height;
            }
            ensureSpace(height + 2);
            doc.addImage(image.data, "JPEG", MARGIN, y, width, height);
            doc.link(MARGIN, y, width, height, { url: task.screenshotUrl });
            y += height + 3;
          } catch {
            write(`Screenshot could not be loaded: ${task.screenshotUrl}`, {
              size: 8,
              color: 150,
            });
          }
        }
        y += 3;
      }
    }
  }

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(140);
    doc.text(`Page ${page} of ${pages}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 6, {
      align: "right",
    });
  }

  const name =
    projects.length === 1
      ? projects[0].projectName.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "")
      : "All-Projects";
  doc.save(`${name || "Project"}-report-${month}.pdf`);
};
