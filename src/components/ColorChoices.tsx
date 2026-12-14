import { useEffect, useState } from "react";
import {
  DEFAULT_MANDALA_COLOR,
  MANDALA_COLORS,
  MandalaColorSwatch,
  type MandalaColorId,
} from "@ccowen/petalprogress-ui";
import styles from "./ColorChoices.module.css";

// Two sample mandalas, each a different person's reveal order, one animation per colour. Only the
// chosen colour's pair is downloaded. Made by petalprogress-reveal-renderer:
//   scripts/render_web_hq.py --profile web-card --tiles 60 --seeds ana ben --colors …
const files = import.meta.glob<string>("../assets/mandala-colors/{a,b}-*.webp", {
  query: "?url",
  import: "default",
});
const load = (slot: "a" | "b", id: string) => files[`../assets/mandala-colors/${slot}-${id}.webp`]();

/** Pick a colour: two mandalas with different reveal orders play in it. The swatches are the choices. */
export function ColorChoices() {
  const [selected, setSelected] = useState<MandalaColorId>(DEFAULT_MANDALA_COLOR);
  const [shown, setShown] = useState<{ id: MandalaColorId; a: string; b: string } | null>(null);

  useEffect(() => {
    let live = true;
    // Fetch the new pair first and swap once it is ready, so the page never goes blank.
    Promise.all([load("a", selected), load("b", selected)]).then(([a, b]) => {
      let waiting = 2;
      const done = () => {
        waiting -= 1;
        if (waiting === 0 && live) setShown({ id: selected, a, b });
      };
      for (const url of [a, b]) {
        const img = new Image();
        img.onload = done;
        img.onerror = done;
        img.src = url;
      }
    });
    return () => {
      live = false;
    };
  }, [selected]);

  const label = MANDALA_COLORS.find((c) => c.id === (shown?.id ?? selected))?.label.toLowerCase();

  return (
    <>
      <div className={styles.pair}>
        {(["a", "b"] as const).map((slot, i) => (
          <div className={styles.mandala} key={slot}>
            {shown && (
              <img
                src={shown[slot]}
                alt={`Sample mandala ${i + 1} of 2, in ${label}: its tiles revealed in a different order from the other`}
              />
            )}
          </div>
        ))}
      </div>
      <div className={styles.swatches} role="radiogroup" aria-label="Mandala colour">
        {MANDALA_COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={c.id === selected}
            className={`${styles.choice} ${c.id === selected ? styles.chosen : ""}`}
            onClick={() => setSelected(c.id)}
          >
            <MandalaColorSwatch color={c.id} size={44} />
            {c.label}
          </button>
        ))}
      </div>
    </>
  );
}
