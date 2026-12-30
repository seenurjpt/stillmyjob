// Draws the full report as A4 pages in the visitor's own browser. Nothing is uploaded.
import { BAND_COLOR, box, FATE_COLOR, INK, loadFonts, picture, ROBOT_STYLE, shorten } from "./draw";
import { picturesToPdf } from "./pdf";
import type { Report } from "./schemas";
import type { Band, Fate } from "./scoring";

export type ReportPdf = {
  title: string; // "Asha's report" or "Your report"
  jobTitle: string;
  headline: string;
  band: Band;
  value: number;
  low: number;
  high: number;
  groups: { fate: Fate; label: string; note: string; share: number; tasks: string[] }[];
  tasks: { name: string; percent: number; share: number; fate: Fate; reason: string }[];
  report: Report;
  site: string;
  robot: SVGSVGElement;
  logo: SVGSVGElement;
};

const W = 1240;
const H = 1754;
const SCALE = 4 / 3; // about 200 dots per inch on A4
const EDGE = 80;
const ROOM = W - EDGE * 2;
const BOTTOM = H - 110;
const QUIET = "#35504e";
const FATE_TEXT: Record<Fate, string> = { ai: "#a52f19", help: "#7a5200", stays: "#176357" };

export async function drawReportPdf(data: ReportPdf): Promise<Blob> {
  const { display, body } = await loadFonts();
  const [robot, logo] = await Promise.all([picture(data.robot, 600, 642, ROBOT_STYLE), picture(data.logo, 610, 160)]);
  const pages: HTMLCanvasElement[] = [];
  let c!: CanvasRenderingContext2D;
  let y = 0;

  const newPage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(W * SCALE);
    canvas.height = Math.round(H * SCALE);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No canvas");
    c = context;
    c.scale(SCALE, SCALE);
    c.fillStyle = "#fff";
    c.fillRect(0, 0, W, H);
    pages.push(canvas);
    y = 90;
  };
  const need = (height: number) => { if (y + height > BOTTOM) newPage(); };

  /** Splits words into lines that fit, breaking a single long word if it must. */
  const wrap = (words: string, room: number, font: string): string[] => {
    c.font = font;
    const lines: string[] = [];
    let line = "";
    for (const word of words.trim().split(/\s+/)) {
      const longer = line ? `${line} ${word}` : word;
      if (c.measureText(longer).width <= room) { line = longer; continue; }
      if (line) lines.push(line);
      line = "";
      for (const letter of word) {
        if (line && c.measureText(line + letter).width > room) { lines.push(line); line = ""; }
        line += letter;
      }
    }
    if (line) lines.push(line);
    return lines;
  };
  const write = (lines: string[], x: number, top: number, font: string, step: number, color = INK) => {
    c.font = font;
    c.fillStyle = color;
    lines.forEach((line, i) => c.fillText(line, x, top + step * (i + 0.78)));
    return top + lines.length * step;
  };
  const TEXT = `400 25px ${body}`;
  const BOLD = `700 26px ${body}`;
  const heading = (words: string, keepWith: number) => {
    need(70 + keepWith);
    y = write([words], EDGE, y + 18, `800 42px ${display}`, 52) + 12;
  };
  const paragraph = (words: string, font = TEXT, color = INK) => {
    for (const line of wrap(words, ROOM, font)) {
      need(36);
      y = write([line], EDGE, y, font, 36, color);
    }
    y += 12;
  };
  /** A list with a number or a dot. Each point stays on one page. */
  const list = (items: string[], numbered: boolean) => {
    items.forEach((item, i) => {
      const lines = wrap(item, ROOM - 60, TEXT);
      need(lines.length * 36 + 14);
      if (numbered) {
        box(c, EDGE, y - 1, 38, 38, 19, "#f8bd43", 3);
        c.textAlign = "center";
        write([String(i + 1)], EDGE + 19, y, `700 23px ${body}`, 36);
        c.textAlign = "left";
      } else {
        box(c, EDGE + 13, y + 12, 12, 12, 6, FATE_COLOR.stays, 0);
      }
      y = write(lines, EDGE + 56, y, TEXT, 36) + 14;
    });
  };

  // First page: the answer
  newPage();
  c.fillStyle = BAND_COLOR[data.band];
  c.fillRect(0, 0, W, 600);
  c.fillStyle = INK;
  c.fillRect(0, 597, W, 4);
  c.drawImage(logo, EDGE - 9, 52, 305, 80);
  c.drawImage(robot, W - EDGE - 300, 60, 300, 321);
  const titleFont = `800 54px ${display}`;
  c.font = titleFont;
  write([shorten(c, data.title, 740)], EDGE, 158, titleFont, 64);
  c.font = `600 28px ${body}`;
  const date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  write([shorten(c, data.jobTitle, 740)], EDGE, 224, `600 28px ${body}`, 40);
  write([date], EDGE, 262, `400 25px ${body}`, 38);
  const number = `${data.value}%`;
  write([number], EDGE - 6, 318, `800 210px ${display}`, 210);
  const beside = EDGE + c.measureText(number).width + 24;
  write(["of your work", "could be", "done by AI"], beside, 366, `700 34px ${body}`, 42);
  const headlineLines = wrap(data.headline, W - EDGE - 740, `800 34px ${display}`);
  write(headlineLines, 740, 406, `800 34px ${display}`, 42);
  write([`Likely between ${data.low}% and ${data.high}%. This is not your chance of losing your job.`], EDGE, 540, `600 25px ${body}`, 36);
  y = 630;

  heading("The short version", 100);
  paragraph(data.report.answer);
  need(60);
  const parts = data.groups.filter((g) => g.share > 0);
  let x = EDGE;
  for (const part of parts) {
    const w = ((ROOM - (parts.length - 1) * 8) * part.share) / 100;
    box(c, x, y + 4, w, 40, Math.min(12, w / 2), FATE_COLOR[part.fate], 3);
    x += w + 8;
  }
  y += 66;
  // Three columns side by side
  const column = (ROOM - 40) / 3;
  const inside = column - 44;
  const cards = data.groups.map((g) => ({
    ...g,
    title: wrap(g.label, inside, BOLD),
    text: wrap(g.note, inside, `400 23px ${body}`),
    names: g.tasks.map((name) => wrap(name, inside - 22, `600 23px ${body}`)),
  }));
  const cardHeight = Math.max(...cards.map((g) => 112 + g.title.length * 34 + g.text.length * 32 + g.names.reduce((sum, n) => sum + n.length * 31 + 8, 14)));
  need(cardHeight);
  cards.forEach((g, i) => {
    const left = EDGE + i * (column + 20);
    box(c, left, y, column, cardHeight, 18, "#fff", 3);
    let at = write([`${g.share}%`], left + 22, y + 14, `800 56px ${display}`, 66, FATE_TEXT[g.fate]);
    at = write(g.title, left + 22, at, BOLD, 34);
    at = write(g.text, left + 22, at, `400 23px ${body}`, 32, QUIET) + 14;
    for (const name of g.names) {
      box(c, left + 24, at + 11, 9, 9, 4.5, FATE_COLOR[g.fate], 0);
      at = write(name, left + 44, at, `600 23px ${body}`, 31) + 8;
    }
  });
  y += cardHeight + 24;

  heading("Each task, and why", 190);
  for (const task of data.tasks) {
    const name = wrap(task.name, ROOM - 170, BOLD);
    const reason = task.reason ? wrap(task.reason, ROOM - 48, TEXT) : [];
    const height = 90 + name.length * 36 + reason.length * 35;
    need(height + 14);
    box(c, EDGE, y, ROOM, height, 18, "#fff", 3);
    let at = write(name, EDGE + 24, y + 14, BOLD, 36);
    c.textAlign = "right";
    write([`${task.percent}%`], W - EDGE - 24, y + 12, `800 36px ${display}`, 40);
    c.textAlign = "left";
    box(c, EDGE + 24, at + 6, ROOM - 48, 14, 7, "#d5e1de", 0);
    if (task.percent > 0) box(c, EDGE + 24, at + 6, Math.max(14, ((ROOM - 48) * task.percent) / 100), 14, 7, FATE_COLOR[task.fate], 0);
    const label = data.groups.find((g) => g.fate === task.fate)?.label ?? "";
    at = write([`${label}. Takes ${task.share}% of your week.`], EDGE + 24, at + 26, `600 23px ${body}`, 34, FATE_TEXT[task.fate]);
    write(reason, EDGE + 24, at, TEXT, 35);
    y += height + 14;
  }
  y += 10;

  const { protections, timing, next30Days, next6Months, unsure } = data.report;
  if (protections.length > 0 || timing) {
    heading("What protects you", 60);
    list(protections, false);
    if (timing) paragraph(`What could change the pace: ${timing}`);
  }
  if (next30Days.length > 0) {
    heading("Your next 30 days", 60);
    list(next30Days, true);
  }
  if (next6Months.length > 0) {
    heading("Your next 6 months", 60);
    list(next6Months, true);
  }
  heading("How we worked this out", 110);
  paragraph(
    `AI rated how much of each task current tools can do and what protects it, using your answers. Fixed code then weighed each task by the time it takes and added them up to ${data.value}%. The ratings are estimates and can be wrong, so do not make a big career decision on this alone.`,
  );
  if (unsure.length > 0) {
    need(90);
    paragraph("What we had to guess:", BOLD);
    list(unsure, false);
  }

  pages.forEach((page, i) => {
    const foot = page.getContext("2d")!;
    foot.fillStyle = QUIET;
    foot.font = `600 22px ${body}`;
    foot.fillText(data.site, EDGE, H - 52);
    foot.textAlign = "right";
    foot.fillText(`Page ${i + 1} of ${pages.length}`, W - EDGE, H - 52);
  });
  const jpegs = await Promise.all(pages.map(async (page) => {
    const blob = await new Promise<Blob | null>((resolve) => page.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob) throw new Error("No image");
    return { jpeg: new Uint8Array(await blob.arrayBuffer()), width: page.width, height: page.height };
  }));
  return picturesToPdf(jpegs, `${data.title}: ${data.jobTitle}`);
}
