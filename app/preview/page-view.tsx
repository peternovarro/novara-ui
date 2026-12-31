"use client";

import * as React from "react";
import { type Draft, finish, place, read, START, STORE } from "../../lib/builder";
import { HOUSE, pairOf, wear } from "../../lib/pairs";
import { Block } from "../blocks";

/** Draws whatever the builder is working on. Changes arrive by message inside the builder, and through storage in a tab of its own. */
export function Page() {
  const [{ fonts, sections }, setDraft] = React.useState<Draft>({ fonts: HOUSE, sections: [] });
  React.useEffect(() => {
    try {
      setDraft(read(localStorage.getItem(STORE)) ?? { fonts: HOUSE, sections: START.map((name) => place(name)) });
    } catch {
      // Storage can be blocked. The builder sends the page as a message as well.
    }
    const message = (event: MessageEvent) => {
      if (event.origin !== location.origin || typeof event.data !== "string") return;
      const next = read(event.data);
      if (next) setDraft(next);
    };
    const storage = (event: StorageEvent) => {
      if (event.key === STORE) setDraft(read(event.newValue) ?? { fonts: HOUSE, sections: [] });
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
  return <main style={wear(pairOf(fonts)!)}>{sections.map((section, index) => <Block key={section.id} {...page[index]!} />)}</main>;
}
