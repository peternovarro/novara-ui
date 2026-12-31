"use client";

import * as React from "react";
import { Slider } from "../slider";

/** A paragraph to type over, with the size and weight under your thumb. */
export function Tester({ face, main, weights, variable, words, size }: { face: string; main: number; weights: number[]; variable: boolean; words: string; size: number }) {
  const [px, setPx] = React.useState(size);
  const [weight, setWeight] = React.useState(main);
  return (
    <div className="font-tester">
      <div className="font-tester-bar">
        <Slider id="size" label="Size" min={14} max={200} step={2} value={px} onChange={setPx} />
        {variable && weights.length > 1 ? <Slider id="weight" label="Weight" min={weights[0]!} max={weights.at(-1)!} step={10} value={weight} onChange={setWeight} /> : null}
      </div>
      <textarea aria-label="Type here to try the font" defaultValue={words} rows={3} spellCheck={false} style={{ fontFamily: face, fontSize: px, fontWeight: weight }} />
    </div>
  );
}
