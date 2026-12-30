"use client";

import * as React from "react";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 1800);
  };
  return <button type="button" className="copy" aria-live="polite" onClick={copy}>{{ idle: label, copied: "Copied", failed: "Press Ctrl C" }[state]}</button>;
}

export function Install({ command }: { command: string }) {
  return <div className="install"><code>{command}</code><CopyButton text={command} label="Copy" /></div>;
}
