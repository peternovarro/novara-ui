"use client";

import { useState } from "react";
import { cssVar } from "./tokens";

export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div data-novara-component="faq" style={{ borderTop: `1px solid ${cssVar.border}` }}>
      {items.map((item, index) => {
        const expanded = open === index;
        return (
          <div key={item.question} style={{ borderBottom: `1px solid ${cssVar.border}` }}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? -1 : index)}
              style={{
                width: "100%",
                textAlign: "left",
                background: "transparent",
                color: cssVar.text,
                border: 0,
                padding: "1rem 0",
                fontFamily: cssVar.fontBody,
                fontSize: cssVar.textBase,
                cursor: "pointer",
              }}
            >
              {item.question}
            </button>
            {expanded ? <p style={{ color: cssVar.textMuted, marginTop: 0 }}>{item.answer}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
