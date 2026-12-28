import { BLUE, CHROME, CREAM, LINE, PARKA, PARKA_DARK, RED, SCARF, SCARF_STRIPE } from './palette';

export const TORSO = 'M45 55 Q46 47 60 47 Q74 47 75 55 L78 91 Q60 97 42 91 Z';

/** The flag jumper (or T-shirt): stripes, with stars on blue in the corner. */
export function FlagTop({ short, clip }: { short: boolean; clip: string }) {
  return (
    <>
      <g clipPath={clip}>
        <rect x="38" y="44" width="44" height="56" fill={CREAM} />
        {[0, 2, 4, 6, 8].map(i => (
          <rect key={i} x="38" y={47 + i * 5.4} width="44" height="2.7" fill={RED} />
        ))}
        <rect x="42" y="47" width="17" height="19" fill={BLUE} />
        {[0, 1, 2].flatMap(r =>
          [0, 1, 2].map(c => (
            <path
              key={`${r}${c}`}
              transform={`translate(${46 + c * 4.6 + (r % 2) * 1.4} ${51.5 + r * 4.6}) scale(0.9)`}
              d="M0 -1.6 L0.5 -0.5 L1.6 -0.5 L0.7 0.2 L1 1.4 L0 0.7 L-1 1.4 L-0.7 0.2 L-1.6 -0.5 L-0.5 -0.5 Z"
              fill="#fff"
            />
          )),
        )}
        {/* Shading down one side, so he looks round. */}
        <path d="M66 46 Q78 60 78 92 L84 92 L84 46 Z" fill={LINE} opacity="0.14" />
      </g>
      <path d={TORSO} fill="none" stroke={LINE} strokeWidth="2" />
      {!short && <path d="M43 88 Q60 94 77 88 L78 92 Q60 98 42 92 Z" fill={RED} stroke={LINE} strokeWidth="1.6" />}
    </>
  );
}

/** The quilted space-age parka hangs open so the flag still shows. */
export function Parka() {
  return (
    <g stroke={LINE} strokeWidth="1.8">
      <path d="M44 53 Q47 47 55 47 L53 101 L40 101 Q39 75 44 53 Z" fill={PARKA} />
      <path d="M76 53 Q73 47 65 47 L67 101 L80 101 Q81 75 76 53 Z" fill={PARKA} />
      <path d="M42 66 L54 66 M41 78 L54 78 M41 90 L53 90 M66 66 L78 66 M66 78 L79 78 M67 90 L79 90" stroke={PARKA_DARK} strokeWidth="1.2" />
      <path d="M54 48 L53 101 M66 48 L67 101" stroke={CHROME} strokeWidth="1.4" />
    </g>
  );
}

/** Striped scarf, with a tail down the front. */
export function Scarf() {
  return (
    <g stroke={LINE} strokeWidth="1.6">
      <rect x="47" y="44" width="26" height="9" rx="4.5" fill={SCARF} />
      <path d="M63 50 L70 50 L72 78 L64 78 Z" fill={SCARF} />
      <path d="M64 58 L70.6 58 M64.6 66 L71.2 66 M65 74 L71.8 74" stroke={SCARF_STRIPE} strokeWidth="2.4" />
      <path d="M51 45 L51 52 M57 44.5 L57 53 M66 44.5 L66 53" stroke={SCARF_STRIPE} strokeWidth="2" />
    </g>
  );
}
