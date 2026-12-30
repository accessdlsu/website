export type Language = "en" | "fil" | "zh-Hans" | "zh-Hant";

export function languageOf(value?: string): Language {
  return value === "fil" || value === "zh-Hans" || value === "zh-Hant" ? value : "en";
}

export function translator(messages: Record<string, string>, locale: Language) {
  const labels = new Map(Object.entries(messages).map(([key, value]) => [key.toLowerCase(), value]));
  const lookup = (key: string) => {
    if (key === "ACCESS") return key;
    const value = Object.hasOwn(messages, key) ? messages[key] : labels.get(key.toLowerCase());
    if (/\bACCESS\b/.test(key) && !value?.includes("ACCESS")) return undefined;
    return value;
  };
  const date = new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" });
  return (source: string) => {
    const key = source.trim().replace(/\s+/g, " ");
    if (!/[a-z]/i.test(key)) return source;
    let text = lookup(key);
    if (
      !text &&
      /^(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}$/.test(
        key,
      )
    ) {
      text = date.format(new Date(key.replace(" ", " 1, ")));
    }
    if (!text) {
      const parts = key.match(/^([^A-Za-z]*)(.*?)([\s:…!?.*→↗·()\d]+)?$/);
      if (parts) {
        const label = lookup(parts[2]);
        if (label) text = parts[1] + label + (parts[3] || "");
      }
    }
    if (!text && key.startsWith("Select ")) {
      text = lookup("Select") + " " + key.slice(7).replace(/[A-Za-z]+$/, color => lookup(color) ?? color);
    }
    if (!text && key.startsWith("Welcome, ")) text = messages["Welcome,"] + key.slice(9);
    if (!text) {
      const counter = key.match(/^(\d+) of (\d+) events?$/);
      if (counter) text = `${lookup("Events")} ${counter[1]} / ${counter[2]}`;
      for (const prefix of [
        "Close",
        "Edit",
        "Delete",
        "Register for",
        "You are registered for",
        "Cancelled registration for",
        "Signed in as",
      ]) {
        if (key.startsWith(prefix + " ") && lookup(prefix)) {
          text = lookup(prefix) + " " + key.slice(prefix.length + 1);
          break;
        }
      }
    }
    return text ? source.replace(source.trim(), () => text) : source;
  };
}
