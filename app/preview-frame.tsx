"use client";

import * as React from "react";
import { Demo } from "./demos";

/** The main preview on a component page. Sections respond to their own width, so narrowing the frame shows the phone layout. */
export function PreviewFrame({ name, section }: { name: string; section: boolean }) {
  const [phone, setPhone] = React.useState(false);
  return (
    <div className="preview-frame">
      {section ? (
        <div className="widths" role="group" aria-label="Preview width">
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>Full width</button>
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button>
        </div>
      ) : null}
      <div id="preview" className="preview" data-phone={phone || undefined}><Demo name={name} /></div>
    </div>
  );
}
