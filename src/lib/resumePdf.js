import { buildResumeDocument, SIDE_SECTIONS } from "./resumeDocument";

const PAGE = { width: 210, height: 297, bottom: 16 };
const PT = 0.3528; // one point in millimetres
const LINE = 1.42;

// The PDF counterparts of the page colours. jsPDF needs plain RGB values.
const COLORS = {
  ink: [28, 33, 56],
  muted: [92, 98, 122],
  royal: [35, 71, 217],
  navy: [22, 30, 74],
  white: [255, 255, 255],
  pale: [196, 201, 230],
};

const REPLACEMENTS = {
  "₹": "Rs. ",
  "“": '"',
  "”": '"',
  "‘": "'",
  "’": "'",
  "–": "-",
  "—": "-",
  "…": "...",
};
const clean = (text) => text.replace(/[₹“”‘’–—…]/g, (char) => REPLACEMENTS[char]);

/** Characters the built-in PDF fonts cannot draw, such as Tamil or Hindi letters. */
export function unsupportedCharacters(resume) {
  const { template: _template, ...content } = resume;
  const text = clean(JSON.stringify(content));
  // eslint-disable-next-line no-control-regex
  return [...new Set(text.match(/[^\u0000-\u00ff•]/g) ?? [])];
}

/** Writes text down one column and moves to the next page when the column is full. */
function createColumn(doc, { x, width, top, font, colors }) {
  const column = { y: top, page: 1 };

  const moveToPage = () => {
    while (doc.getNumberOfPages() < column.page) doc.addPage();
    doc.setPage(column.page);
  };

  const ensure = (height) => {
    if (column.y + height > PAGE.height - PAGE.bottom) {
      column.page += 1;
      column.y = 18;
    }
    moveToPage();
  };

  const setFont = (size, style, color) => {
    doc.setFont(font, style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };

  const text = (
    value,
    {
      size = 10,
      style = "normal",
      color = colors.text,
      align = "left",
      indent = 0,
      reserve = 0,
    } = {},
  ) => {
    setFont(size, style, color);
    const height = size * PT * LINE;
    for (const line of doc.splitTextToSize(clean(value), width - indent - reserve)) {
      ensure(height);
      setFont(size, style, color);
      const left = align === "center" ? x + width / 2 : x + indent;
      doc.text(line, left, column.y + size * PT, { align });
      column.y += height;
    }
  };

  const gap = (height) => {
    column.y += height;
  };

  const sectionTitle = (title, { align, rule }) => {
    gap(4.5);
    ensure(16); // keeps a heading together with its first entry
    text(title, { size: 11.5, style: "bold", color: colors.accent, align });
    if (rule) {
      doc.setDrawColor(...colors.rule);
      doc.setLineWidth(0.3);
      doc.line(x, column.y + 0.4, x + width, column.y + 0.4);
      gap(1);
    }
    gap(1.4);
  };

  const bullet = (value) => {
    const height = 10 * PT * LINE;
    ensure(height);
    setFont(10, "normal", colors.text);
    doc.text("•", x + 1, column.y + 10 * PT);
    text(value, { indent: 4.5 });
  };

  const item = (entry, narrow) => {
    if (entry.text !== undefined) {
      if (entry.label) text(entry.label, { style: "bold" });
      if (entry.label || narrow) text(entry.text);
      else bullet(entry.text);
      gap(1.2);
      return;
    }
    ensure(11);
    if (entry.period && !narrow) {
      setFont(9, "normal", colors.muted);
      doc.text(clean(entry.period), x + width, column.y + 10.5 * PT, { align: "right" });
    }
    if (entry.heading) text(entry.heading, { size: 10.5, style: "bold", reserve: narrow ? 0 : 40 });
    if (entry.detail) text(entry.detail, { color: colors.muted });
    if (entry.period && narrow) text(entry.period, { size: 9, color: colors.muted });
    entry.bullets?.forEach(bullet);
    gap(1.8);
  };

  return { ...{ text, gap, sectionTitle, item }, position: column };
}

function drawSections(column, sections, { align, rule, narrow } = {}) {
  for (const section of sections) {
    column.sectionTitle(section.title, { align, rule });
    section.items.forEach((entry) => column.item(entry, narrow));
  }
}

function drawSingleColumn(doc, content, { font, centered, accent }) {
  const align = centered ? "center" : "left";
  const column = createColumn(doc, {
    x: 18,
    width: PAGE.width - 36,
    top: 17,
    font,
    colors: {
      text: COLORS.ink,
      muted: COLORS.muted,
      accent,
      rule: centered ? COLORS.ink : COLORS.pale,
    },
  });
  column.text(content.name, { size: 23, style: "bold", color: accent, align });
  if (content.headline) column.text(content.headline, { size: 11.5, align });
  column.gap(0.8);
  column.text(content.contact.join("  |  "), { size: 9.5, color: COLORS.muted, align });
  if (content.summary) {
    column.sectionTitle("Summary", { align, rule: true });
    column.text(content.summary);
  }
  drawSections(column, content.sections, { align, rule: true });
}

function drawSidebar(doc, content) {
  const sideWidth = 66;
  const main = createColumn(doc, {
    x: sideWidth + 10,
    width: PAGE.width - sideWidth - 26,
    top: 17,
    font: "helvetica",
    colors: { text: COLORS.ink, muted: COLORS.muted, accent: COLORS.royal, rule: COLORS.pale },
  });
  main.text(content.name, { size: 23, style: "bold", color: COLORS.navy });
  if (content.headline) main.text(content.headline, { size: 11.5 });
  if (content.summary) {
    main.gap(2);
    main.text(content.summary);
  }
  drawSections(
    main,
    content.sections.filter((section) => !SIDE_SECTIONS.includes(section.key)),
    { rule: true },
  );

  const paintSide = (page) => {
    doc.setPage(page);
    doc.setFillColor(...COLORS.navy);
    doc.rect(0, 0, sideWidth, PAGE.height, "F");
  };
  for (let page = 1; page <= doc.getNumberOfPages(); page += 1) paintSide(page);
  // Pages the side column adds by itself need the background too.
  const addPage = doc.addPage.bind(doc);
  doc.addPage = (...args) => {
    addPage(...args);
    paintSide(doc.getNumberOfPages());
    return doc;
  };

  const side = createColumn(doc, {
    x: 9,
    width: sideWidth - 17,
    top: 14,
    font: "helvetica",
    colors: { text: COLORS.white, muted: COLORS.pale, accent: COLORS.white, rule: COLORS.pale },
  });
  side.sectionTitle("Contact", {});
  content.contact.forEach((line) => {
    side.text(line, { size: 9.5 });
    side.gap(0.8);
  });
  drawSections(
    side,
    content.sections.filter((section) => SIDE_SECTIONS.includes(section.key)),
    { narrow: true },
  );
}

/** Creates the resume as a PDF with selectable text and returns it as a Blob. */
export async function createResumePdf(resume) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const content = buildResumeDocument(resume);
  doc.setProperties({ title: `${content.name} - Resume`, author: content.name });

  if (resume.template === "sidebar") drawSidebar(doc, content);
  else if (resume.template === "classic") {
    drawSingleColumn(doc, content, { font: "times", centered: true, accent: COLORS.ink });
  } else
    drawSingleColumn(doc, content, { font: "helvetica", centered: false, accent: COLORS.royal });

  return doc.output("blob");
}
