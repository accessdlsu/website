export type Frame = {
  id: number;
  title: string;
  caption: string;
  status: "draft" | "live" | "archive";
  asset: string | null;
  revision: number;
  uploaded_on: string | null;
  academic_year: string | null;
  past: number;
};

export function frameUrl(frame: Frame) {
  return frame.asset ?? "/api/dp-blast/" + frame.id + "?v=" + frame.revision;
}

export function frameType(buffer: ArrayBuffer) {
  if (buffer.byteLength < 32 || buffer.byteLength > 1_800_000) return null;
  const v = new DataView(buffer);
  if (v.getUint32(0) === 0x89504e47 && v.getUint32(4) === 0x0d0a1a0a &&
      v.getUint32(12) === 0x49484452 && v.getUint32(16) === 1080 && v.getUint32(20) === 1080 &&
      v.getUint8(25) === 6) return "image/png";
  if (v.getUint32(0) === 0x52494646 && v.getUint32(8) === 0x57454250 && v.getUint32(12) === 0x56503858 &&
      (v.getUint8(20) & 0x12) === 0x10 && (v.getUint32(24, true) & 0xffffff) === 1079 &&
      (v.getUint32(27, true) & 0xffffff) === 1079) return "image/webp";
  return null;
}

export const frameFields = "id, title, caption, status, asset, revision, uploaded_on, academic_year, past";

// Plain parentheses often contain prose. Require "insert" there.
const slot = /\(\s*insert\s+([^()\n]+)\)|<([^<>\n]*)>|\{([^{}\n]*)\}|\[([^\[\]\n]*)\]/gi;

export function fillCaption(template: string, answers: ReadonlyMap<string, string>) {
  const fields = new Map<string, string>();
  let blank = 0;
  const text = template.replace(slot, (token, round, angle, brace, square) => {
    const label = (round ?? angle ?? brace ?? square).trim().replace(/^insert\s+/i, "").trim();
    const key = label ? "name:" + label.toLowerCase() : "blank:" + ++blank;
    if (!fields.has(key)) fields.set(key, label || "#" + blank);
    return answers.get(key)?.trim() || token;
  });
  return { fields, text };
}
