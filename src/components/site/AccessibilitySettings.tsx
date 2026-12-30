"use client";

import { useEffect, useRef, useState } from "react";
import { ArcadeIcon, PlatformScene } from "./ArcadeArt";
import rocker from "@/components/ui/Rocker.module.css";
import { Rocker } from "@/components/ui/Rocker";
import { Select } from "@accessdlsu/ui";
import { Accessibility, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useLanguage } from "./Language";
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

  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;

    function positionList() {
      const trigger = panel?.querySelector<HTMLElement>('[role="combobox"][aria-expanded="true"]');
      if (!panel || !trigger) return;
      const bounds = panel.getBoundingClientRect();
      const field = trigger.getBoundingClientRect();
      const above = field.top - bounds.top;
      const below = bounds.bottom - field.bottom;
      const list = panel.querySelector<HTMLElement>('[role="listbox"]');
      if (!list) return;
      const opensUp = below < list.scrollHeight + 24 && above > below;
      trigger.dataset.opens = opensUp ? "up" : "down";
      panel.style.setProperty("--list-space", Math.max(44, (opensUp ? above : below) - 18) + "px");
    }

    const changes = new MutationObserver(positionList);
    changes.observe(panel, { subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
    const resize = new ResizeObserver(positionList);
    resize.observe(panel);
    panel.addEventListener("scroll", positionList);
    return () => {
      changes.disconnect();
      resize.disconnect();
      panel.removeEventListener("scroll", positionList);
    };
  }, []);

  function dismissDropdown(target?: EventTarget) {
    const trigger = dialog.current?.querySelector<HTMLButtonElement>(
      '[role="combobox"][aria-expanded="true"]',
    );
    if (!trigger) return false;
    if (target instanceof Node && (trigger.contains(target) ||
      dialog.current?.querySelector('[role="listbox"]')?.contains(target))) return false;
    trigger.click();
    return true;
  }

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
        onPointerDownCapture={(event) => dismissDropdown(event.target)}
        onCancel={(event) => {
          if (dismissDropdown()) event.preventDefault();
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
            <PlatformScene />
          </div>
          <div className={`${rocker.rocker} ${s.row}`} data-setting="size">
            <span className={rocker.sprite}><ArcadeIcon setting="size" /></span>
            <Select
              label={fil ? "Laki ng teksto" : "Text size"}
              value={prefs.textSize}
              options={["", "112", "125", "150", "200"].map((value) => ({
                value,
                label: (value || "100") + "%",
              }))}
              onChange={(textSize) => apply({ ...prefs, textSize })}
            />
          </div>
          <div className={`${rocker.rocker} ${s.row}`} data-setting="theme">
            <span className={rocker.sprite}><ArcadeIcon setting="theme" /></span>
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
          </div>
          <div className={s.toggles}>
            <Rocker
              icon={<ArcadeIcon setting="contrast" />}
              stateLabels={fil ? ["Naka-off", "Naka-on"] : undefined}
              label={fil ? "Mataas na contrast" : "High contrast"}
              checked={!!prefs.contrast}
              onCheckedChange={(on) => apply({ ...prefs, contrast: on ? "high" : "" })}
            />
            <Rocker
              icon={<ArcadeIcon setting="motion" />}
              stateLabels={fil ? ["Naka-off", "Naka-on"] : undefined}
              label={fil ? "Bawasan ang mga animation" : "Reduce motion"}
              checked={!!prefs.motion}
              onCheckedChange={(on) => apply({ ...prefs, motion: on ? "reduce" : "" })}
            />
          </div>
          <div className={`${rocker.rocker} ${s.row}`} data-setting="language">
            <span className={rocker.sprite}><ArcadeIcon setting="language" /></span>
            <Select
              label={fil ? "Wika" : "Language"}
              value={prefs.language}
              options={[
                { value: "", label: fil ? "Default ng browser" : "Browser Default" },
                { value: "en", label: "English" },
                { value: "fil", label: "Filipino" },
                { value: "zh-Hans", label: "简体中文" },
                { value: "zh-Hant", label: "繁體中文" },
              ]}
              onChange={(language) => apply({ ...prefs, language })}
            />
          </div>
          {temporary && (
            <p role="status">
              {fil
                ? "Pansamantala lang ang mga setting."
                : "Storage unavailable. Settings apply to this tab only."}
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}
