"use client";

import { useEffect } from "react";
import { translator } from "@/lib/locale";
import { useLanguage } from "./Language";

const attributes = ["aria-label", "aria-description", "aria-valuetext", "title", "placeholder", "alt"];
const excluded = 'script,style,code,pre,[contenteditable],[translate="no"],option:not([value])';

// Server components, client updates and portal menus all share the same catalog.
// Preserve node identity and restore only strings that React hasn't replaced.
export function LocalizedSite() {
  const language = useLanguage();
  useEffect(() => {
    document.documentElement.lang = language;
    if (language !== "zh-Hans" && language !== "zh-Hant") return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const catalog =
      language === "zh-Hans" ? import("@/lib/locales/zh-Hans.json") : import("@/lib/locales/zh-Hant.json");
    void catalog.then(({ default: messages }) => {
      if (cancelled) return;
      const translate = translator(messages, language);
      const originals = new WeakMap<Node, Map<string, [string, string]>>();
      function update(node: Node, attr: string, restore: boolean) {
        const value = attr ? (node as Element).getAttribute(attr) : node.nodeValue;
        if (!value) return;
        const saved = originals.get(node)?.get(attr);
        if (restore ? !saved || saved[1] !== value : saved?.[1] === value) return;
        const next = restore ? saved![0] : translate(value);
        if (next === value) return;
        if (!restore) {
          if (!originals.has(node)) originals.set(node, new Map());
          originals.get(node)!.set(attr, [value, next]);
        }
        if (attr) (node as Element).setAttribute(attr, next);
        else node.nodeValue = next;
      }
      function visit(node: Node, restore = false) {
        if (node.nodeType === Node.TEXT_NODE) {
          update(node, "", restore);
          return;
        }
        if (!(node instanceof Element) || node.matches(excluded)) return;
        for (const attr of attributes) if (node.hasAttribute(attr)) update(node, attr, restore);
        if (node instanceof HTMLTextAreaElement) return;
        for (const child of node.childNodes) visit(child, restore);
      }
      const observer = new MutationObserver((records) => {
        for (const change of records) {
          const parent = change.target instanceof Element ? change.target : change.target.parentElement;
          if (!parent || parent.closest(excluded)) continue;
          if (change.type !== "attributes" && parent instanceof HTMLTextAreaElement) continue;
          if (change.type === "childList") change.addedNodes.forEach((node) => visit(node));
          else update(change.target, change.attributeName || "", false);
        }
      });
      for (const root of [document.body, document.querySelector("title")]) {
        if (!root) continue;
        visit(root);
        observer.observe(root, {
          subtree: true,
          childList: true,
          characterData: true,
          attributeFilter: attributes,
        });
      }
      dispose = () => {
        observer.disconnect();
        visit(document.body, true);
        const title = document.querySelector("title");
        if (title) visit(title, true);
      };
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [language]);
  return null;
}
