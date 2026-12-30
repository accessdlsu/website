import { flightNumber, formatEventDate } from "../filters";
import type { PublicEvent } from "./UpcomingEventsClient";

const navy = "#10243f";
const cream = "#fff5d7";
const amber = "#f5b84b";
const mint = "#8fe3b5";


function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  size: number,
  family: string,
  color: string,
  weight = "400",
  minimumSize = 14,
) {
  let fontSize = size;
  ctx.font = `${weight} ${fontSize}px ${family}`;
  while (fontSize > minimumSize && ctx.measureText(text).width > maxWidth) {
    fontSize -= 2;
    ctx.font = `${weight} ${fontSize}px ${family}`;
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, maxWidth);
}

export async function downloadPass(
  event: PublicEvent,
  code: string,
  passenger: string,
): Promise<void> {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 900;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  await document.fonts.ready;

  const pixel = getComputedStyle(document.body).getPropertyValue("--font-pixel").trim() || "monospace";
  const flight = flightNumber(event.id);
  const schedule = formatEventDate(event.date_start) + (event.date_end ? ` – ${formatEventDate(event.date_end)}` : "");
  const name = passenger.trim();
  const card = { x: 48, y: 48, width: 1504, height: 804 };
  const stubWidth = 360;
  const stubX = card.x + card.width - stubWidth;
  const mainWidth = card.width - stubWidth;

  ctx.imageSmoothingEnabled = false;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = navy;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = amber;
  ctx.fillRect(32, 32, canvas.width - 64, canvas.height - 64);
  ctx.fillStyle = cream;
  ctx.fillRect(card.x, card.y, card.width, card.height);
  ctx.fillStyle = mint;
  ctx.fillRect(stubX, card.y, stubWidth, card.height);
  ctx.fillStyle = navy;
  ctx.fillRect(card.x, card.y, mainWidth, 160);
  ctx.fillStyle = amber;
  ctx.fillRect(card.x, card.y + 160, mainWidth, 12);

  ctx.fillStyle = mint;
  ctx.fillRect(card.x + 28, card.y + 28, 14, 14);
  ctx.fillRect(card.x + 54, card.y + 28, 14, 14);
  ctx.fillRect(card.x + 80, card.y + 28, 14, 14);
  ctx.fillStyle = amber;
  ctx.fillRect(card.x + mainWidth - 94, card.y + 28, 14, 14);
  ctx.fillRect(card.x + mainWidth - 68, card.y + 28, 14, 14);
  ctx.fillRect(card.x + mainWidth - 42, card.y + 28, 14, 14);

  drawText(ctx, "BOARDING PASS", card.x + 48, card.y + 58, mainWidth - 160, 34, pixel, cream, "700", 20);
  drawText(ctx, flight, card.x + 48, card.y + 116, mainWidth - 160, 52, pixel, amber, "700", 26);

  ctx.strokeStyle = navy;
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.moveTo(stubX, card.y + 18);
  ctx.lineTo(stubX, card.y + card.height - 18);
  ctx.stroke();
  ctx.setLineDash([]);

  const left = card.x + 48;
  const max = mainWidth - 96;
  drawText(ctx, "EVENT", left, 262, max, 18, pixel, navy, "700", 12);
  drawText(ctx, event.title, left, 310, max, 42, pixel, navy, "700", 18);
  drawText(ctx, "VENUE", left, 384, max, 18, pixel, navy, "700", 12);
  drawText(ctx, event.location || "Venue TBA", left, 430, max, 30, pixel, navy, "700", 16);
  drawText(ctx, "DATE / TIME", left, 504, max, 18, pixel, navy, "700", 12);
  drawText(ctx, schedule, left, 550, max, 26, pixel, navy, "700", 16);
  if (name) {
    drawText(ctx, "PASSENGER", left, 620, max, 18, pixel, navy, "700", 12);
    drawText(ctx, name, left, 666, max, 26, pixel, navy, "700", 16);
  }

  ctx.fillStyle = navy;
  ctx.fillRect(left, 720, max, 92);
  ctx.fillStyle = mint;
  ctx.fillRect(left, 720, 12, 92);
  drawText(ctx, "TICKET CODE", left + 32, 744, max - 52, 16, pixel, mint, "700", 12);
  drawText(ctx, code, left + 32, 784, max - 52, 30, pixel, cream, "700", 12);

  ctx.fillStyle = navy;
  ctx.fillRect(stubX, card.y, stubWidth, 132);
  drawText(ctx, "ACCESS", stubX + 36, card.y + 48, stubWidth - 72, 34, pixel, cream, "700", 20);
  drawText(ctx, flight, stubX + 36, card.y + 94, stubWidth - 72, 26, pixel, amber, "700", 16);
  drawText(ctx, "EVENT", stubX + 36, 236, stubWidth - 72, 16, pixel, navy, "700", 12);
  drawText(ctx, event.title, stubX + 36, 278, stubWidth - 72, 24, pixel, navy, "700", 14);
  drawText(ctx, "VENUE", stubX + 36, 358, stubWidth - 72, 16, pixel, navy, "700", 12);
  drawText(ctx, event.location || "Venue TBA", stubX + 36, 398, stubWidth - 72, 22, pixel, navy, "700", 14);
  drawText(ctx, "DATE / TIME", stubX + 36, 476, stubWidth - 72, 16, pixel, navy, "700", 12);
  drawText(ctx, schedule, stubX + 36, 518, stubWidth - 72, 20, pixel, navy, "700", 12);
  if (name) drawText(ctx, name, stubX + 36, 604, stubWidth - 72, 20, pixel, navy, "700", 12);

  ctx.fillStyle = amber;
  ctx.fillRect(stubX + 28, 676, stubWidth - 56, 112);
  drawText(ctx, "TICKET CODE", stubX + 48, 704, stubWidth - 96, 14, pixel, navy, "700", 12);
  drawText(ctx, code, stubX + 48, 750, stubWidth - 96, 24, pixel, navy, "700", 12);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("PNG unavailable");

  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `ACCESS-boarding-pass-${event.id}.png`;
  link.href = href;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 30_000);
}
