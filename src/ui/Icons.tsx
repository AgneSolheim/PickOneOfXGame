import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = { viewBox: '0 0 100 100', 'aria-hidden': true, focusable: false } as const;

// A happy yellow duckling shouting: beak wide open, sparkling eye, rosy cheek.
// The sound-wave arcs are hidden until the word plays (see .duck-waves in styles.css).
export function DuckIcon(props: IconProps) {
  const ink = '#1A202C';
  return (
    <svg {...base} viewBox="-8 0 124 100" {...props}>
      <ellipse cx="56" cy="80" rx="10" ry="5" fill="#F26B0F" />
      <ellipse cx="32" cy="82" rx="10" ry="5" fill="#F26B0F" />
      <path d="M14 66 Q8 52 18 48 Q22 62 34 66 Z" fill="#E8A800" />
      <ellipse cx="44" cy="68" rx="30" ry="18" fill="#FFD84D" stroke="#E8A800" strokeWidth="2.5" />
      <ellipse cx="38" cy="70" rx="13" ry="8" fill="#F6C026" transform="rotate(-12 38 70)" />
      <circle cx="44" cy="40" r="27" fill="#FFD84D" stroke="#E8A800" strokeWidth="2.5" />
      <path d="M38 15 Q33 6 40 5 M44 14 Q47 5 53 8" fill="none" stroke="#E8A800" strokeWidth="3" strokeLinecap="round" />
      <circle cx="46" cy="53" r="5.5" fill="#FF8F6B" opacity="0.65" />
      <circle cx="52" cy="33" r="6" fill={ink} />
      <circle cx="54" cy="31" r="2.2" fill="#fff" />
      <path d="M44 22 Q52 17 60 22" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M62 36 Q84 33 94 48 Q82 66 62 60 Z" fill="#9B2C2C" />
      <ellipse cx="76" cy="58" rx="9" ry="4" fill="#F56565" />
      <path d="M60 30 Q80 18 95 30 Q80 41 61 40 Z" fill="#FF8A1F" stroke="#E86A00" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M61 57 Q80 56 93 67 Q76 74 61 65 Z" fill="#F26B0F" stroke="#D95A00" strokeWidth="1.5" strokeLinejoin="round" />
      <g className="duck-waves" fill="none" stroke="#2B6CB0" strokeWidth="4" strokeLinecap="round">
        <path className="wave w1" d="M102 30 Q108 48 102 66" />
        <path className="wave w2" d="M108 20 Q118 48 108 76" />
      </g>
    </svg>
  );
}

// A teddy bear that has lost an arm, with stuffing coming out: "a broken toy".
export function BrokenToyIcon(props: IconProps) {
  const fur = '#C68642';
  const light = '#F2D2A9';
  return (
    <svg {...base} {...props}>
      <ellipse cx="38" cy="92" rx="9" ry="6" fill={fur} />
      <ellipse cx="62" cy="92" rx="9" ry="6" fill={fur} />
      <ellipse cx="50" cy="72" rx="21" ry="22" fill={fur} />
      <ellipse cx="50" cy="75" rx="11" ry="13" fill={light} />
      <ellipse cx="27" cy="64" rx="7" ry="13" fill={fur} transform="rotate(25 27 64)" />
      <circle cx="29" cy="20" r="10" fill={fur} />
      <circle cx="71" cy="20" r="10" fill={fur} />
      <circle cx="29" cy="20" r="5" fill={light} />
      <circle cx="71" cy="20" r="5" fill={light} />
      <circle cx="50" cy="34" r="22" fill={fur} />
      <ellipse cx="50" cy="42" rx="10" ry="7.5" fill={light} />
      <ellipse cx="50" cy="39" rx="3.5" ry="2.5" fill="#1A202C" />
      <path d="M38 27 L44 33 M44 27 L38 33 M56 27 L62 33 M62 27 L56 33" fill="none" stroke="#1A202C" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M45 48 Q50 44 55 48" fill="none" stroke="#1A202C" strokeWidth="2" strokeLinecap="round" />
      <circle cx="73" cy="58" r="5" fill="#fff" stroke="#A0AEC0" strokeWidth="2" />
      <circle cx="79" cy="63" r="4" fill="#fff" stroke="#A0AEC0" strokeWidth="2" />
      <path d="M69 52 L73 56 L69 60 L73 64" fill="none" stroke="#1A202C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="84" cy="90" rx="13" ry="7" fill={fur} />
      <circle cx="93" cy="90" r="4" fill={light} />
      <path d="M71 84 L75 88 L71 92 L75 96" fill="none" stroke="#1A202C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CrossedOutIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M14 14 L86 86" stroke="#1A202C" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

export function StarIcon({
  filled = true,
  grey = false,
  ...props
}: IconProps & { filled?: boolean; grey?: boolean }) {
  return (
    <svg {...base} {...props}>
      <path
        d="M50 8 L62 36 L92 39 L69 59 L76 89 L50 73 L24 89 L31 59 L8 39 L38 36 Z"
        fill={filled ? '#F6C026' : grey ? '#CBD5E0' : 'none'}
        stroke={filled ? '#B7791F' : '#A0AEC0'}
        strokeWidth="5"
        strokeLinejoin="round"
        strokeDasharray={filled || grey ? undefined : '8 6'}
      />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M20 54 L42 76 L82 26" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CrossIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M26 26 L74 74 M74 26 L26 74" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" />
    </svg>
  );
}

// A wet, sad duckling under a rain cloud: drooping brow, tear, closed beak, puddle.
export function SadDuckIcon(props: IconProps) {
  const ink = '#1A202C';
  return (
    <svg {...base} viewBox="-8 0 124 100" {...props}>
      <ellipse cx="44" cy="93" rx="46" ry="6" fill="#90CDF4" opacity="0.75" />
      <g transform="translate(0 8)">
        <ellipse cx="56" cy="80" rx="10" ry="4.5" fill="#E07B1A" />
        <ellipse cx="32" cy="81" rx="10" ry="4.5" fill="#E07B1A" />
        <ellipse cx="44" cy="68" rx="30" ry="17" fill="#EBCB45" stroke="#C9A227" strokeWidth="2.5" />
        <path d="M16 62 Q10 74 20 80 Q26 70 30 64 Z" fill="#D4AE2E" />
        <circle cx="44" cy="42" r="27" fill="#EBCB45" stroke="#C9A227" strokeWidth="2.5" />
        <path d="M40 17 Q34 24 40 31 M47 16 Q45 24 50 28" fill="none" stroke="#C9A227" strokeWidth="3" strokeLinecap="round" />
        <circle cx="52" cy="40" r="7" fill={ink} />
        <circle cx="54.5" cy="37.5" r="2.4" fill="#fff" />
        <circle cx="50" cy="43" r="1.2" fill="#fff" />
        <clipPath id="sad-eye">
          <circle cx="52" cy="40" r="7.5" />
        </clipPath>
        <path d="M43 28 L62 28 L62 33 L43 42 Z" fill="#EBCB45" clipPath="url(#sad-eye)" />
        <path d="M44 41.5 L60 33" fill="none" stroke="#C9A227" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M43 31 Q52 26 62 29" fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
        <path d="M54 48 Q48 59 54 63 Q61 59 54 48 Z" fill="#63B3ED" stroke="#3182CE" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M62 48 Q80 44 92 54 Q78 62 62 58 Z" fill="#F08A24" stroke="#D95A00" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M66 54 Q78 58 89 54" fill="none" stroke="#B84A00" strokeWidth="2" strokeLinecap="round" />
        <path d="M38 88 Q36 94 38 96 Q41 94 38 88 Z" fill="#63B3ED" />
      </g>
      <g fill="#A0AEC0">
        <circle cx="26" cy="9" r="9" />
        <circle cx="42" cy="6" r="11" />
        <circle cx="58" cy="9" r="9" />
        <rect x="18" y="9" width="48" height="9" rx="4.5" />
      </g>
      <g className="rain" stroke="#3182CE" strokeWidth="3" strokeLinecap="round">
        <path className="drop d1" d="M22 22 v7" />
        <path className="drop d2" d="M44 20 v7" />
        <path className="drop d3" d="M64 22 v7" />
        <path className="drop d4" d="M76 14 v7" />
        <path className="drop d5" d="M10 14 v7" />
      </g>
    </svg>
  );
}

const BURSTS = [
  { cx: 55, cy: 55, r: 46, color: '#E53E3E', delay: 0 },
  { cx: 245, cy: 48, r: 50, color: '#3182CE', delay: 500 },
  { cx: 150, cy: 28, r: 38, color: '#D69E2E', delay: 900 },
  { cx: 40, cy: 190, r: 36, color: '#38A169', delay: 1200 },
  { cx: 262, cy: 180, r: 40, color: '#D53F8C', delay: 300 },
];

// Fireworks to sit behind the happy duckling. Each burst grows and fades in turn.
export function FireworksIcon(props: IconProps) {
  return (
    <svg {...base} viewBox="0 0 300 240" {...props}>
      {BURSTS.map((b) => (
        <g key={b.color} className="burst" style={{ animationDelay: `${b.delay}ms`, transformOrigin: `${b.cx}px ${b.cy}px` }}>
          {Array.from({ length: 10 }, (_, k) => {
            const a = (k * 2 * Math.PI) / 10;
            const x1 = b.cx + Math.cos(a) * b.r * 0.4;
            const y1 = b.cy + Math.sin(a) * b.r * 0.4;
            const x2 = b.cx + Math.cos(a) * b.r;
            const y2 = b.cy + Math.sin(a) * b.r;
            return (
              <g key={k}>
                <line x1={x1} y1={y1} x2={x2 * 0.94 + b.cx * 0.06} y2={y2 * 0.94 + b.cy * 0.06} stroke={b.color} strokeWidth="5" strokeLinecap="round" />
                <circle cx={x2} cy={y2} r="3.5" fill={b.color} />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
