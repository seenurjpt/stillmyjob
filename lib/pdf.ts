// The smallest PDF that holds full-page A4 pictures, so no PDF library is needed.
const A4 = "595.28 841.89";

export function picturesToPdf(pages: { jpeg: Uint8Array<ArrayBuffer>; width: number; height: number }[], title: string): Blob {
  const encoder = new TextEncoder();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const starts: number[] = [];
  let size = 0;
  const add = (data: string | Uint8Array<ArrayBuffer>) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    parts.push(bytes);
    size += bytes.length;
  };
  const object = (id: number, dictionary: string, stream?: Uint8Array<ArrayBuffer>) => {
    starts[id] = size;
    add(`${id} 0 obj\n${dictionary}\n`);
    if (stream) {
      add("stream\n");
      add(stream);
      add("\nendstream\n");
    }
    add("endobj\n");
  };
  // UTF-16, so names in any script work as the document title.
  const hex = [...`\ufeff${title}`].flatMap((ch) => ch.split("")).map((unit) => unit.charCodeAt(0).toString(16).padStart(4, "0")).join("");

  add("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 3} 0 R`).join(" ")}] >>`);
  object(3, `<< /Title <${hex}> >>`);
  pages.forEach((page, i) => {
    const id = 4 + i * 3;
    const draw = encoder.encode(`q ${A4.replace(" ", " 0 0 ")} 0 0 cm /P Do Q`);
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4}] /Resources << /XObject << /P ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`);
    object(
      id + 1,
      `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>`,
      page.jpeg,
    );
    object(id + 2, `<< /Length ${draw.length} >>`, draw);
  });
  const table = size;
  const count = starts.length;
  add(`xref\n0 ${count}\n0000000000 65535 f \n${starts.slice(1).map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("")}`);
  add(`trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
