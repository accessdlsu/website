import { callLabel, letters, numbers, type Game } from "@/lib/bingo";

export async function exportBingo({ card, marks, history }: Game, player: string | null) {
  const board = player === null;
  const logo = new Image();
  logo.src = "/logo/access-8bit.svg";
  await Promise.all([logo.decode(), document.fonts.ready]);

  const canvas = document.createElement("canvas");
  const width = canvas.width = board ? 1680 : 1080;
  canvas.height = board ? 800 + Math.ceil(history.length / 15) * 52 : 1500;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const pixel = getComputedStyle(document.body).getPropertyValue("--font-pixel").trim() || "monospace";
  const ink = "#211b38";
  const colors = ["#fc92b4", "#ffcc68", "#a7ee78", "#70e1fc", "#c6a0ff"];
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, width, canvas.height);
  ctx.strokeStyle = "#9162c8";
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, width - 16, canvas.height - 16);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.drawImage(logo, 52, 42, 100, 115);
  ctx.font = "54px " + pixel;
  ctx.fillStyle = "#ffda70";
  ctx.fillText("ACCESS BINGO", width / 2 + 50, 104, width - 260);
  const last = history.at(-1);
  ctx.fillStyle = "white";
  ctx.font = "bold 52px sans-serif";
  ctx.fillText(player ?? ("Latest call  " + (last ? callLabel(last) : "—") + "     •     " + history.length + " / 75"), width / 2, 210, width - 100);

  const size = board ? 100 : 200;
  const tile = (x: number, y: number, label: string, color?: string) => {
    ctx.fillStyle = color ?? "#493769";
    ctx.fillRect(x + 5, y + 5, size - 10, size - 10);
    ctx.fillStyle = color ? ink : "white";
    ctx.font = size * 0.32 + "px " + pixel;
    ctx.fillText(label, x + size / 2, y + size / 2, size - 34);
  };
  Array.from(letters).forEach((letter, i) => {
    tile(40 + (board ? 0 : i * size), board ? 260 + i * size : 260, letter, colors[i]);
  });
  const selected = board ? history : marks;
  (board ? numbers : card).forEach((n, i) => {
    const x = board ? 140 + i % 15 * size : 40 + i % 5 * size;
    const y = (board ? 260 : 460) + Math.floor(i / (board ? 15 : 5)) * size;
    tile(x, y, n ? String(n) : "FREE", !n || (board && n === last) ? "#ffda70" : selected.includes(n) ? "#93efba" : undefined);
  });
  if (board) {
    ctx.font = "22px " + pixel;
    history.forEach((n, i) => {
      ctx.fillStyle = colors[Math.floor((n - 1) / 15)];
      ctx.fillText(callLabel(n), 140 + i % 15 * 100, 798 + Math.floor(i / 15) * 52);
    });
  }
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve));
  if (!blob) throw new Error("PNG unavailable");
  const link = document.createElement("a");
  link.download = board ? "ACCESS-bingo-board.png" : "ACCESS-bingo-card.png";
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
