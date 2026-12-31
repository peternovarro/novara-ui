"use client";

import * as React from "react";
import { finish, place, type Placed, read, START, STORE } from "../../lib/builder";
import { Block } from "../blocks";

/** Draws whatever the builder is working on. Changes arrive by message inside the builder, and through storage in a tab of its own. */
export function Page() {
  const [sections, setSections] = React.useState<Placed[]>([]);
  React.useEffect(() => {
    try {
      setSections(read(localStorage.getItem(STORE)) ?? START.map((name) => place(name)));
    } catch {
      // Storage can be blocked. The builder sends the page as a message as well.
    }
    const message = (event: MessageEvent) => {
      if (event.origin !== location.origin || typeof event.data !== "string") return;
      const next = read(event.data);
      if (next) setSections(next);
    };
    const storage = (event: StorageEvent) => {
      if (event.key === STORE) setSections(read(event.newValue) ?? []);
      if (event.key === "novara-theme" && event.newValue) document.documentElement.dataset.novaraTheme = event.newValue;
    };
    window.addEventListener("message", message);
    window.addEventListener("storage", storage);
    if (window.parent !== window) window.parent.postMessage("ready", location.origin);
    return () => {
      window.removeEventListener("message", message);
      window.removeEventListener("storage", storage);
    };
  }, []);
  const page = finish(sections);
  return <main>{sections.map((section, index) => <Block key={section.id} {...page[index]!} />)}</main>;
}
