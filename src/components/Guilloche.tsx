import { useMemo } from "react";
import { seedOf } from "../lib/currencies";

const STEPS = 720;

interface Band {
  radius: number;
  swing: number;
  petals: number;
  ripple: number;
  lines: number;
}

/** One woven ring: the same wave drawn many times, each a little further round. */
function ring({ radius, swing, petals, ripple, lines }: Band): string[] {
  return Array.from({ length: lines }, (_, line) => {
    const phase = (line / lines) * Math.PI * 2;
    const points = Array.from({ length: STEPS + 1 }, (_, step) => {
      const angle = (step / STEPS) * Math.PI * 2;
      const wave = Math.sin(petals * angle + phase) + 0.35 * Math.sin(ripple * petals * angle - phase);
      const distance = radius + swing * wave;
      return `${(Math.cos(angle) * distance).toFixed(1)} ${(Math.sin(angle) * distance).toFixed(1)}`;
    });
    return `M${points.join("L")}Z`;
  });
}

/** Banknote engraving. The currency code picks the petals, so each currency has its own. */
function rosette(code: string): string[] {
  const seed = seedOf(code);
  const petals = 7 + (seed % 8);
  const ripple = 2 + ((seed >> 4) % 2);
  return [
    ...ring({ radius: 385, swing: 62, petals: petals * 2, ripple, lines: 12 }),
    ...ring({ radius: 240, swing: 58, petals, ripple, lines: 12 }),
    ...ring({ radius: 105, swing: 44, petals: 5 + ((seed >> 7) % 4), ripple: 2, lines: 10 }),
  ];
}

export function Guilloche({ code }: { code: string }) {
  const paths = useMemo(() => rosette(code), [code]);
  return (
    <svg className="guilloche" viewBox="-500 -500 1000 1000" aria-hidden="true">
      {paths.map((path, i) => (
        <path key={i} d={path} />
      ))}
    </svg>
  );
}
