import { highlight } from "../lib/highlight";
import { CopyButton } from "./copy";

export async function Code({ code, language = "tsx", label }: { code: string; language?: string; label: string }) {
  return (
    <div className="code">
      <div className="code-bar"><span>{label}</span><CopyButton text={code} /></div>
      <div tabIndex={0} role="region" aria-label={label} dangerouslySetInnerHTML={{ __html: await highlight(code, language) }} />
    </div>
  );
}
