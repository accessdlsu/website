export const defaults = { query: "", category: "", month: "", registration: "", sort: "" };

type Listing = {
  id: number;
  past: number;
  title: string;
  description: string;
  location: string;
  category: string;
  date_start: string;
  date_end: string | null;
  registration_mode: string;
  capacity: number | null;
  registration_count: number;
};

export function filterEvents<T extends Listing>(events: T[], filters: typeof defaults, registered: number[]) {
  const words = filters.query.toLowerCase().trim().split(/\s+/);
  const matches = events.filter((event) => {
    if (filters.category && event.category !== filters.category) return false;
    if (
      filters.month &&
      (event.date_start.slice(0, 7) > filters.month ||
        (event.date_end || event.date_start).slice(0, 7) < filters.month)
    )
      return false;
    if (filters.registration === "mine" && !registered.includes(event.id)) return false;
    if (
      filters.registration === "available" &&
      (event.past ||
        registered.includes(event.id) ||
        !["builtin", "both"].includes(event.registration_mode) ||
        (event.capacity !== null && event.registration_count >= event.capacity))
    )
      return false;
    const text = [flightNumber(event.id), event.title, event.description, event.location, event.category].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const upcoming = matches.filter((event) => !event.past);
  const past = matches.filter((event) => event.past).reverse();
  // The server sends start dates in ascending order.
  for (const group of [upcoming, past]) {
    if (filters.sort === "title") group.sort((a, b) => a.title.localeCompare(b.title, "en"));
    if (filters.sort === "reverse") group.reverse();
  }
  return { upcoming, past };
}

export function eventMonths(events: Pick<Listing, "date_start" | "date_end">[]) {
  const months = new Set<string>();
  for (const event of events) {
    const start = event.date_start.slice(0, 7);
    const end = (event.date_end || event.date_start).slice(0, 7);
    const cursor = new Date(start + "-01T00:00:00Z");
    const last = new Date(end + "-01T00:00:00Z");
    while (cursor <= last) {
      months.add(cursor.toISOString().slice(0, 7));
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
  }
  return [...months].sort().reverse();
}

export function flightNumber(id: number) {
  return "AC" + String(id).padStart(3, "0");
}

export function flightStatus(event: Listing, registered: boolean) {
  if (event.past) return "Arrived";
  if (registered) return "Registered";
  if (event.registration_mode === "external") return "External form";
  if (event.registration_mode === "none") return "Scheduled";
  if (event.capacity !== null && event.registration_count >= event.capacity) return "Fully booked";
  return "Boarding";
}

// The CMS saves local datetime inputs without an offset.
export function formatEventDate(value: string, dayOnly = false) {
  const local = /^\d{4}-\d{2}-\d{2}T\d\d:\d\d(:\d\d(\.\d+)?)?$/.test(value);
  const parsed = new Date(local ? value + "+08:00" : value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    dateStyle: "medium",
    timeStyle: dayOnly ? undefined : "short",
  });
}
