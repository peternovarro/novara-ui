/** The specimen fonts are only declared here. A browser fetches a font when something on screen uses it. */
export default function FontsLayout({ children }: { children: React.ReactNode }) {
  return <><link rel="stylesheet" href="/fonts/faces.css" precedence="default" />{children}</>;
}
