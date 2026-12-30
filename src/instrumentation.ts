export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "development") return;
  const { getDB } = await import("./lib/db");
  const { interval, refreshActivity } = await import("./lib/activityCache");
  const tick = () => getDB().then(refreshActivity).catch(() => console.error("GitHub activity refresh failed"));
  void tick();
  setInterval(tick, interval).unref();
}
