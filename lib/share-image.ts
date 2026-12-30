// Draws the result as a picture in the visitor's own browser. Nothing is uploaded.
import { BAND_COLOR, box, FATE_COLOR, INK, loadFonts, picture, ROBOT_STYLE, shorten } from "./draw";
import type { Band, Fate } from "./scoring";

export type ImageShape = "post" | "story";
export type ShareCard = {
  shape: ImageShape;
  band: Band;
  value: number;
  headline: string;
  shares: Record<Fate, number>;
  person: string; // name, job title, both, or empty when they left them out
  footer: string;
  robot: SVGSVGElement;
  logo: SVGSVGElement;
};

export const IMAGE_SIZE: Record<ImageShape, { width: number; height: number }> = {
  post: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
};

const ROWS: { fate: Fate; label: string }[] = [
  { fate: "ai", label: "AI can do" },
  { fate: "help", label: "AI helps" },
  { fate: "stays", label: "Stays with me" },
];
export async function drawShareImage(card: ShareCard): Promise<Blob> {
  const { width, height } = IMAGE_SIZE[card.shape];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("No canvas");

  const { display, body } = await loadFonts();
  const [robot, logo] = await Promise.all([picture(card.robot, 390, 417, ROBOT_STYLE), picture(card.logo, 400, 105)]);

  const text = (words: string, x: number, y: number, font: string, color = INK) => {
    c.font = font;
    c.fillStyle = color;
    c.fillText(words, x, y);
  };
  /** The largest size, up to `size`, at which the words fit on one line. */
  const fit = (words: string, size: number, room: number, font: (px: number) => string) => {
    c.font = font(size);
    return font(Math.floor(Math.min(size, (size * room) / c.measureText(words).width)));
  };
  c.fillStyle = BAND_COLOR[card.band];
  c.fillRect(0, 0, width, height);
  // Stories keep the top and bottom clear, because apps put their own buttons there.
  c.translate(0, (height - IMAGE_SIZE.post.height) / 2);

  c.drawImage(logo, 60, 58);
  text("Will AI take", 72, 288, `800 110px ${display}`);
  text("my job?", 72, 400, `800 110px ${display}`);
  if (card.person) {
    const font = `700 38px ${body}`;
    c.font = font;
    const person = shorten(c, card.person, 500);
    box(c, 72, 446, c.measureText(person).width + 56, 68, 34, "#fff", 5);
    text(person, 100, 493, font);
  }

  box(c, 72, 560, 936, 630, 44, "#fff", 6);
  c.drawImage(robot, 654, 150);
  text(card.headline, 120, 640, fit(card.headline, 50, 840, (px) => `800 ${px}px ${display}`));
  const number = `${card.value}%`;
  text(number, 112, 868, `800 260px ${display}`);
  const beside = 112 + c.measureText(number).width + 36;
  ["of my work", "could be", "done by AI"].forEach((line, i) => text(line, beside, 752 + i * 56, `700 50px ${body}`));

  const shown = ROWS.filter((row) => card.shares[row.fate] > 0);
  const room = 840 - (shown.length - 1) * 10;
  let x = 120;
  for (const row of shown) {
    const w = (room * card.shares[row.fate]) / 100;
    box(c, x, 922, w, 60, Math.min(16, w / 2), FATE_COLOR[row.fate], 5);
    x += w + 10;
  }
  ROWS.forEach((row, i) => {
    const y = 1045 + i * 55;
    box(c, 122, y - 29, 32, 32, 8, FATE_COLOR[row.fate], 4);
    text(row.label, 176, y, `600 40px ${body}`);
    c.textAlign = "right";
    text(`${card.shares[row.fate]}%`, 960, y, `700 40px ${body}`);
    c.textAlign = "left";
  });

  box(c, 72, 1214, 936, 78, 39, INK, 6);
  c.textAlign = "center";
  text(card.footer, width / 2, 1267, fit(card.footer, 42, 860, (px) => `700 ${px}px ${body}`), "#fff");
  text("An estimate of tasks, not my chance of losing my job.", width / 2, 1330, `600 29px ${body}`);

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/png"));
}
