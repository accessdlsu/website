"use client";

import { useRef, useState } from "react";
import { Select, Switch } from "@accessdlsu/ui";
import { Accessibility, X, RotateCcw, Check } from "lucide-react";
import { usePathname } from "next/navigation";
import { useLanguage } from "./Language";
import pixel from "./PixelControls.module.css";
import s from "./AccessibilitySettings.module.css";

const defaults = { theme: "", contrast: "", textSize: "", language: "", motion: "" };

export function AccessibilitySettings() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [prefs, setPrefs] = useState(defaults);
  const [temporary, setTemporary] = useState(false);
  const language = useLanguage();
  const fil = language === "fil";
  const pathname = usePathname();
  const title = fil ? "Mga setting ng aksesibilidad" : "Accessibility settings";

  function open() {
    const { theme, contrast, textSize, language, motion } = document.documentElement.dataset;
    setPrefs({
      theme: theme ?? "",
      contrast: contrast ?? "",
      textSize: textSize ?? "",
      language: language ?? "",
      motion: motion ?? "",
    });
    dialog.current?.showModal();
  }

  function apply(next: typeof defaults) {
    setTemporary(false);
    setPrefs(next);
    for (const [name, value] of Object.entries(next)) {
      if (value) document.documentElement.dataset[name] = value;
      else delete document.documentElement.dataset[name];
      try {
        if (value) localStorage.setItem("access-ui-" + name, value);
        else localStorage.removeItem("access-ui-" + name);
      } catch {
        setTemporary(true);
      }
    }
    window.dispatchEvent(new Event("access-preferences"));
  }

  return (
    <>
      <button
        type="button"
        className={s.skip}
        lang={language}
        onClick={() => {
          const main =
            document.querySelector<HTMLElement>("main, [role=main]") ??
            document.querySelector<HTMLElement>("[data-site-content]");
          if (!main) return;
          main.tabIndex = -1;
          main.focus({ preventScroll: true });
          main.scrollIntoView({ block: "start", behavior: "instant" });
        }}
      >
        {fil ? "Lumaktaw sa pangunahing nilalaman" : "Skip to main content"}
      </button>
      <button
        className={s.trigger}
        data-plaza={pathname === "/place"}
        lang={language}
        aria-label={title}
        title={title}
        aria-haspopup="dialog"
        onClick={open}
      >
        <Accessibility aria-hidden size={25} />
      </button>
      <dialog
        onCancel={(event) => {
          const list = dialog.current?.querySelector<HTMLButtonElement>(
            '[role="combobox"][aria-expanded="true"]',
          );
          if (list) {
            event.preventDefault();
            list.click();
          }
        }}
        className={s.dialog}
        lang={language}
        ref={dialog}
        aria-labelledby="preferences-heading"
      >
        <header>
          <span className={s.emblem} aria-hidden>
            <Accessibility size={26} />
          </span>
          <h2 id="preferences-heading">{title}</h2>
          <button aria-label={fil ? "Isara" : "Close"} onClick={() => dialog.current?.close()}>
            <X aria-hidden />
          </button>
        </header>
        <div className={s.fields}>
          <div className={s.preview} aria-hidden>
            <span>Aa</span>
            <div>
              {fil ? "Halimbawa ng teksto" : "Text preview"}
              <strong>{prefs.textSize || "100"}%</strong>
            </div>
          </div>
          <Select
            label={fil ? "Laki ng teksto" : "Text size"}
            value={prefs.textSize}
            options={["", "112", "125", "150", "200"].map((value) => ({
              value,
              label: (value || "100") + "%",
            }))}
            onChange={(textSize) => apply({ ...prefs, textSize })}
          />
          <Select
            label={fil ? "Tema" : "Theme"}
            value={prefs.theme}
            options={[
              { value: "", label: fil ? "Ayon sa device" : "Use device setting" },
              { value: "light", label: fil ? "Maliwanag" : "Light" },
              { value: "dark", label: fil ? "Madilim" : "Dark" },
            ]}
            onChange={(theme) => apply({ ...prefs, theme })}
          />
          <div className={s.toggles}>
            <Switch
              label={fil ? "Mataas na contrast" : "High contrast"}
              checked={!!prefs.contrast}
              onCheckedChange={(on) => apply({ ...prefs, contrast: on ? "high" : "" })}
            />
            <Switch
              label={fil ? "Bawasan ang mga animation" : "Reduce motion"}
              checked={!!prefs.motion}
              onCheckedChange={(on) => apply({ ...prefs, motion: on ? "reduce" : "" })}
            />
          </div>
          <Select
            label={fil ? "Wika" : "Language"}
            value={prefs.language}
            options={[
              { value: "", label: "English" },
              { value: "fil", label: "Filipino" },
            ]}
            onChange={(language) => apply({ ...prefs, language })}
          />
          <p>
            {fil
              ? "Isinasalin ang homepage, mga menu, footer at mga kontrol sa anunsyo."
              : "Language applies to the homepage, menus, footer and announcement controls."}
          </p>
          {temporary && (
            <p role="status">
              {fil
                ? "Pansamantala lang ang mga setting."
                : "Storage unavailable. Settings apply to this tab only."}
            </p>
          )}
        </div>
        <div className={s.actions}>
          <button className={pixel.secondary} onClick={() => apply(defaults)}>
            <RotateCcw aria-hidden size={17} />
            {fil ? "Ibalik sa default" : "Reset defaults"}
          </button>
          <button className={pixel.primary} onClick={() => dialog.current?.close()}>
            <Check aria-hidden size={18} />
            {fil ? "Tapos na" : "Done"}
          </button>
        </div>
      </dialog>
    </>
  );
}
