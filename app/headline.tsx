"use client";

import * as React from "react";
import { SplitFlap } from "../src/components/split-flap";

const WORDS = ["flip", "glow", "roll", "develop", "listen", "behave"];

/** Runs through the words once and stops, so nothing keeps moving beside the text. */
export function Headline() {
  const [at, setAt] = React.useState(0);
  React.useEffect(() => {
    if (at === WORDS.length - 1) return;
    const timer = window.setTimeout(() => setAt(at + 1), at === 0 ? 1600 : 2400);
    return () => window.clearTimeout(timer);
  }, [at]);
  return (
    <h1>
      <span className="sr-only">React components that behave</span>
      <span aria-hidden="true">React components that <SplitFlap value={WORDS[at]!} length={7} /></span>
    </h1>
  );
}
