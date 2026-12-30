export type Announcement = {
  id: number;
  title: string;
  message: string;
  kind: "general" | "event" | "urgent" | "academic" | "recruitment" | "achievement";
  url: string;
  popup: number;
  published: number;
  starts_at: number;
  ends_at: number | null;
  priority: number;
  featured: number;
  attachment: string;
  event_at: number | null;
  revision: number;
};

export function isAnnouncementUrl(value: string): boolean {
  if (!value) return true;
  if (value.length > 2048 || value.includes("\\") || value.trim() !== value) return false;
  if (Array.from(value).some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  if (!/^https:\/\/[^/]/i.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}
