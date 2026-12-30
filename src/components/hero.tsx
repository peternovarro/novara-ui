import { cssVar } from "./tokens";

export function Hero({
  eyebrow,
  headline,
  sub,
  primary,
  secondary,
}: {
  eyebrow?: string;
  headline: string;
  sub?: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section data-novara-component="hero" style={{ color: cssVar.text, fontFamily: cssVar.fontBody, padding: "4rem 0" }}>
      {eyebrow ? (
        <p style={{ color: cssVar.accent, fontSize: cssVar.textXs, letterSpacing: "0.2em", textTransform: "uppercase" }}>{eyebrow}</p>
      ) : null}
      <h1 style={{ fontFamily: cssVar.fontDisplay, fontSize: "clamp(2.5rem, 7vw, 4.5rem)", fontWeight: 300, lineHeight: 1.05, margin: "0 0 1rem" }}>
        {headline}
      </h1>
      {sub ? <p style={{ color: cssVar.textMuted, maxWidth: "40ch", lineHeight: 1.6 }}>{sub}</p> : null}
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
        {primary ? (
          <a href={primary.href} style={{ background: cssVar.text, color: cssVar.bg, padding: "0.875rem 1.5rem", borderRadius: cssVar.radiusMd, textDecoration: "none" }}>
            {primary.label}
          </a>
        ) : null}
        {secondary ? (
          <a href={secondary.href} style={{ border: `1px solid ${cssVar.border}`, color: cssVar.text, padding: "0.875rem 1.5rem", borderRadius: cssVar.radiusMd, textDecoration: "none" }}>
            {secondary.label}
          </a>
        ) : null}
      </div>
    </section>
  );
}
