import { cssVar } from "./tokens";

export function Footer({ brand, tagline }: { brand: string; tagline?: string }) {
  return (
    <footer
      data-novara-component="footer"
      style={{
        borderTop: `1px solid ${cssVar.border}`,
        color: cssVar.text,
        fontFamily: cssVar.fontBody,
        padding: "2rem 0",
      }}
    >
      <strong>{brand}</strong>
      {tagline ? <p style={{ color: cssVar.textMuted }}>{tagline}</p> : null}
    </footer>
  );
}
