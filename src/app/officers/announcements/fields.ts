export function localTime(seconds: number) {
  const date = new Date(seconds * 1000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 19);
}

export function timestamp(value: string) {
  const seconds = Date.parse(value) / 1000;
  if (!Number.isFinite(seconds) || localTime(seconds) !== (value.length === 16 ? value + ":00" : value)) {
    throw new Error("Choose a valid local date and time.");
  }
  return seconds;
}

export function status(item: Pick<import("@/lib/announcements").Announcement, "published" | "starts_at" | "ends_at">, now: number) {
  if (!item.published) return "Draft";
  if (item.starts_at > now) return "Scheduled";
  if (item.ends_at !== null && item.ends_at <= now) return "Expired";
  return "Live";
}
