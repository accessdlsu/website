export type TimeOfDay = "dawn" | "day" | "sunset" | "night";

export const SKY_STOPS: Record<TimeOfDay, readonly [string, string, string, string]> = {
  dawn: ["#34476e", "#b86d7d", "#f5a67e", "#ffe4a8"],
  day: ["#3b7ec2", "#6ab0e0", "#a6d8f2", "#e2f4fc"],
  sunset: ["#537b96", "#ee9580", "#ffd276", "#fff3af"],
  night: ["#081122", "#122342", "#1b3257", "#274469"],
};

export function getLocalMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function getLocalSky(minutes: number) {
  const hour = minutes / 60;
  const phase = hour < 5 || hour >= 20 ? "night" : hour < 8 ? "dawn" : hour < 17 ? "day" : "sunset";
  const blend = (from: TimeOfDay, to: TimeOfDay, fraction: number) =>
    SKY_STOPS[from].map((color, i) =>
      `color-mix(in srgb, ${color}, ${SKY_STOPS[to][i]} ${fraction * 100}%)`
    );

  let colors: readonly string[] = SKY_STOPS[phase];
  if (phase === "dawn") {
    colors = hour < 6 ? blend("night", "dawn", hour - 5) : blend("dawn", "day", (hour - 6) / 2);
  } else if (phase === "sunset") {
    colors = hour < 18 ? blend("day", "sunset", hour - 17) : blend("sunset", "night", (hour - 18) / 2);
  }
  return { phase, colors } as const;
}

export function subscribeTime(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}
