// Shared by the share picture and the PDF report. Both are drawn in the visitor's own browser.
import type { Band, Fate } from "./scoring";

export const INK = "#14302f";
export const BAND_COLOR: Record<Band, string> = { low: "#a9dccd", medium: "#f8bd43", high: "#f7a072", very_high: "#f28a72" };
export const FATE_COLOR: Record<Fate, string> = { ai: "#c23b22", help: "#f3b63a", stays: "#1f7a6d" };

// The page's stylesheet does not reach a standalone picture, so the robot's outlines are repeated here.
export const ROBOT_STYLE =
  `.outlined>*{stroke:${INK};stroke-width:2.6;stroke-linejoin:round}` +
  `.fine>*{stroke:${INK};stroke-width:1.8;stroke-linecap:round}.shadow{opacity:.2}`;

/** Turns one of our drawings into an image. If the browser refuses, the rest is still drawn, just without it. */
export async function picture(svg: SVGSVGElement, width: number, height: number, css = ""): Promise<CanvasImageSource> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(height));
  copy.querySelector<SVGElement>(".pupils")?.removeAttribute("style");
  if (css) {
    const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
    style.textContent = css;
    copy.prepend(style);
  }
  const image = new Image();
  try {
    // Wait for "load", not image.decode(): some phones refuse to decode an SVG that loads and draws fine.
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("The drawing did not load"));
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
    });
    return image;
  } catch (error) {
    console.error("Drawing left out", error);
    const blank = document.createElement("canvas");
    blank.width = blank.height = 1;
    return blank;
  }
}

export async function loadFonts(): Promise<{ display: string; body: string }> {
  const root = getComputedStyle(document.documentElement);
  const display = root.getPropertyValue("--font-display").trim() || "sans-serif";
  const body = root.getPropertyValue("--font-body").trim() || "sans-serif";
  // A font that fails to load is replaced by the next one in its list, so it must not stop the drawing.
  await Promise.allSettled([`800 40px ${display}`, `400 40px ${body}`, `600 40px ${body}`, `700 40px ${body}`].map((font) => document.fonts.load(font)));
  return { display, body };
}

export function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number, fill: string, line: number) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, radius);
  else c.rect(x, y, w, h); // older browsers get square corners
  c.fillStyle = fill;
  c.fill();
  if (!line) return;
  c.lineWidth = line;
  c.strokeStyle = INK;
  c.stroke();
}

/** Shortens words with "…" until they fit. Set the font first. */
export function shorten(c: CanvasRenderingContext2D, words: string, room: number): string {
  let short = words;
  while (short.length > 1 && c.measureText(short).width > room) short = `${short.replace(/…$/, "").slice(0, -1).trimEnd()}…`;
  return short;
}

export function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
