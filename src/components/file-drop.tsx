"use client";

import * as React from "react";

export interface FileDropProps {
  label: string;
  /** Says what is allowed, such as Photos up to 10 MB. */
  hint?: string;
  /** Same as the accept attribute of a file input. */
  accept?: string;
  multiple?: boolean;
  /** Largest file, in megabytes. */
  maxSize?: number;
  /** Runs whenever the list changes. Uploading is up to you. */
  onFilesChange?: (files: File[]) => void;
  className?: string;
}

const css = `
.nv-drop { width: 100%; max-width: 28rem; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-drop-zone { position: relative; display: grid; justify-items: center; gap: 0.125rem; box-sizing: border-box; padding: 1.75rem 1rem; border: 1.5px dashed var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-lg) + 4px); background: var(--novara-color-surface); text-align: center; cursor: pointer; transition: border-color 180ms, background-color 180ms; }
.nv-drop-zone:is(:hover, [data-over]) { border-color: var(--novara-color-accent); }
.nv-drop-zone[data-over] { background: color-mix(in oklab, var(--novara-color-accent) 16%, var(--novara-color-surface)); }
.nv-drop-zone:has(input:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-drop-zone input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 1rem; }
.nv-drop-zone svg { margin-bottom: 0.5rem; transition: transform 420ms var(--novara-ease); }
.nv-drop-zone[data-over] svg { transform: translateY(-6px); }
.nv-drop-zone strong { font-weight: 700; }
.nv-drop-zone small { color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-drop-list { display: grid; gap: 0.375rem; margin: 0.625rem 0 0; padding: 0; list-style: none; }
.nv-drop-file { display: grid; grid-template-columns: 2.75rem 1fr auto; align-items: center; gap: 0.75rem; padding: 0.375rem; border: 1px solid var(--novara-color-border); border-radius: var(--novara-radius-md); animation: nv-drop-in 420ms var(--novara-ease); }
.nv-drop-file > :first-child { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 5px; background: var(--novara-color-bgAlt); object-fit: cover; font-size: var(--novara-text-xs); font-weight: 700; }
.nv-drop-file span { min-width: 0; font-size: var(--novara-text-sm); font-weight: 600; line-height: 1.35; }
.nv-drop-file span b { display: block; overflow: hidden; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.nv-drop-file span small { color: var(--novara-color-textMuted); font-weight: 500; }
.nv-drop-file button { width: 2.5rem; height: 2.5rem; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; font: 500 1.25rem/1 var(--novara-font-body); cursor: pointer; }
.nv-drop-file button:hover { background: var(--novara-color-bgAlt); }
.nv-drop-file button:focus-visible { outline: 2px solid var(--novara-color-accent); }
.nv-drop-error { margin: 0.5rem 0 0; color: var(--novara-color-danger); font-size: var(--novara-text-sm); font-weight: 600; }
@keyframes nv-drop-in { from { opacity: 0; transform: translateY(-10px); } }
@media (prefers-reduced-motion: reduce) { .nv-drop * { transition: none !important; animation: none !important; } }`;

const readable = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
const allowed = (file: File, accept?: string) => !accept || accept.split(",").map((rule) => rule.trim().toLowerCase()).some((rule) => (rule.startsWith(".") ? file.name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule));

/** Drop files on it, or tap it to open the camera roll. Photos show a preview. */
export function FileDrop({ label, hint, accept, multiple = true, maxSize = 10, onFilesChange, className = "" }: FileDropProps) {
  const [files, setFiles] = React.useState<{ file: File; preview?: string }[]>([]);
  const [over, setOver] = React.useState(false);
  const [error, setError] = React.useState("");
  const held = React.useRef(files);
  React.useEffect(() => void (held.current = files), [files]);
  React.useEffect(() => () => held.current.forEach(({ preview }) => preview && URL.revokeObjectURL(preview)), []);

  const update = (next: typeof files) => {
    setFiles(next);
    onFilesChange?.(next.map(({ file }) => file));
  };
  const add = (list: FileList | null) => {
    const all = [...(list ?? [])];
    const wrong = all.find((file) => !allowed(file, accept));
    const big = all.find((file) => file.size > maxSize * 1e6);
    setError(wrong ? `${wrong.name} is not a type we can take.` : big ? `${big.name} is over ${maxSize} MB.` : "");
    const good = all.filter((file) => allowed(file, accept) && file.size <= maxSize * 1e6).map((file) => ({ file, preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined }));
    if (good.length) update(multiple ? [...files, ...good] : good.slice(0, 1));
  };
  return (
    <div className={`nv-drop ${className}`}>
      <style href="nv-file-drop" precedence="novara">{css}</style>
      <label className="nv-drop-zone" data-over={over || undefined} onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(event) => { event.preventDefault(); setOver(false); add(event.dataTransfer.files); }}>
        <input type="file" accept={accept} multiple={multiple} onChange={(event) => { add(event.target.files); event.target.value = ""; }} />
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M14 18V4M8.5 9.5L14 4l5.5 5.5M4 18v4a2 2 0 002 2h16a2 2 0 002-2v-4" /></svg>
        <strong>{label}</strong>
        {hint ? <small>{hint}</small> : null}
      </label>
      {error ? <p className="nv-drop-error" role="alert">{error}</p> : null}
      {files.length ? (
        <ul className="nv-drop-list" aria-label="Chosen files">
          {files.map(({ file, preview }, index) => (
            <li key={`${file.name}${file.lastModified}${index}`} className="nv-drop-file">
              {preview ? <img src={preview} alt="" /> : <span aria-hidden="true">{file.name.split(".").pop()?.slice(0, 4).toUpperCase()}</span>}
              <span><b>{file.name}</b><small>{readable(file.size)}</small></span>
              <button type="button" aria-label={`Remove ${file.name}`} onClick={() => { if (preview) URL.revokeObjectURL(preview); update(files.filter((_, at) => at !== index)); }}>×</button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
