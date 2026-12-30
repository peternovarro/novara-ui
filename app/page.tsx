import { ITEMS } from "../lib/catalogue";
import { installCommand } from "../lib/site";
import { ContourField } from "../src/components/contour-field";
import { Install } from "./copy";
import { Gallery } from "./gallery";
import { Headline } from "./headline";

export default function HomePage() {
  return (
    <main id="main">
      <section className="intro">
        <div className="intro-field" aria-hidden="true"><ContourField /></div>
        <Headline />
        <p>
          {ITEMS.length - 1} open-source pieces, all running below. Add one and its source is yours: plain React and CSS, with no
          animation library behind it.
        </p>
        <Install command={installCommand("split-flap")} />
      </section>
      <Gallery />
    </main>
  );
}
