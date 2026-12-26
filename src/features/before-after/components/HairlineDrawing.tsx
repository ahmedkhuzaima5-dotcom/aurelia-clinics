import { useId, useMemo } from 'react';

/**
 * Drawn before/after for the hair wing. A drawing on purpose: we have no honest pair of patient
 * photos, and a photo of someone with full hair in both halves convinces nobody.
 */
interface HairlineDrawingProps {
  readonly state: 'before' | 'after';
  readonly label: string;
}

const HAIR = '#2B2320';
const HAIR_LIGHT = '#5A4A42';
const SKIN = '#D9A987';
const SKIN_SHADE = '#C08D6C';

const FACE =
  'M288 292 C280 176 330 112 400 112 C470 112 520 176 512 292 C511 352 494 402 462 432 C440 452 420 460 400 460 C380 460 360 452 338 432 C306 402 289 352 288 292 Z';

const FULL_HAIR =
  'M283 306 C262 262 262 176 300 126 C330 88 366 74 404 74 C452 74 492 94 514 134 C538 180 536 262 517 306 C513 288 510 268 505 250 C500 226 492 210 478 200 C454 188 428 184 400 185 C372 184 346 188 322 200 C308 210 300 226 295 250 C290 268 287 288 283 306 Z';

// Same head, stage IV: sides kept, both temples open, a thin forelock left in the middle
const SIDES =
  'M283 306 C268 272 266 226 283 190 C291 173 303 159 321 147 C312 166 306 186 303 208 C299 236 294 264 283 306 Z M517 306 C532 272 534 226 517 190 C509 173 497 159 479 147 C488 166 494 186 497 208 C501 236 506 264 517 306 Z';
const FORELOCK =
  'M350 126 C364 116 381 111 400 111 C419 111 436 116 450 126 C446 141 436 151 422 156 C407 160 393 160 378 156 C364 151 354 141 350 126 Z';

/** Small fixed-seed generator, so the strands are identical on every render. */
function strands(count: number, seed: number, box: readonly [number, number, number, number]) {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const [x0, y0, x1, y1] = box;
  let d = '';
  for (let i = 0; i < count; i += 1) {
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    // Hair falls away from a parting left of centre
    const lean = (x - 372) / 150;
    const len = 26 + rand() * 30;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}q${(lean * len * 0.5).toFixed(1)} ${(-len * 0.28).toFixed(1)} ${(lean * len).toFixed(1)} ${(len * (0.15 + Math.abs(lean) * 0.55)).toFixed(1)}`;
  }
  return d;
}

export function HairlineDrawing({ state, label }: HairlineDrawingProps) {
  const id = useId().replace(/:/g, '');
  const after = state === 'after';
  const fine = useMemo(() => strands(after ? 420 : 210, 41, [262, 78, 538, 300]), [after]);
  const sparse = useMemo(() => strands(64, 97, [352, 122, 448, 154]), []);

  return (
    <svg
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={after ? '#E3EFE9' : '#ECE6DC'} />
          <stop offset="1" stopColor={after ? '#C6DDD2' : '#DAD0C2'} />
        </linearGradient>
        <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E2B594" />
          <stop offset="0.6" stopColor={SKIN} />
          <stop offset="1" stopColor={SKIN_SHADE} />
        </linearGradient>
        <clipPath id={`${id}-hair`}>
          <path d={after ? FULL_HAIR : SIDES} />
        </clipPath>
        <clipPath id={`${id}-face`}>
          <path d={FACE} />
        </clipPath>
      </defs>

      <rect width="800" height="600" fill={`url(#${id}-bg)`} />

      {/* Neck, shoulders, ears */}
      <path d="M346 420 L346 506 C346 530 454 530 454 506 L454 420 Z" fill={SKIN_SHADE} />
      <path d="M170 600 C176 528 250 510 340 492 C356 526 444 526 460 492 C550 510 624 528 630 600 Z" fill="#1D3F34" />
      <path d="M340 492 C356 526 444 526 460 492 L470 497 C452 540 348 540 330 497 Z" fill="#163229" />
      <path d="M290 270 C266 258 258 288 268 318 C274 340 288 346 294 334 Z" fill={SKIN} />
      <path d="M510 270 C534 258 542 288 532 318 C526 340 512 346 506 334 Z" fill={SKIN_SHADE} />

      {/* Face */}
      <path d={FACE} fill={`url(#${id}-skin)`} />
      <g clipPath={`url(#${id}-face)`}>
        <path d="M288 330 C300 380 330 372 352 372 C376 362 424 362 448 372 C470 372 500 380 512 330 L520 470 L280 470 Z" fill={HAIR} opacity="0.2" />
        {!after && <ellipse cx="372" cy="150" rx="66" ry="30" fill="#F3D3B9" opacity="0.4" />}
      </g>
      <g fill="none" stroke={HAIR} strokeLinecap="round">
        <path d="M322 262 C336 250 356 250 372 258" strokeWidth="8" />
        <path d="M428 258 C444 250 464 250 478 262" strokeWidth="8" />
        <path d="M328 290 C340 280 358 280 368 291" strokeWidth="4" />
        <path d="M432 291 C442 280 460 280 472 290" strokeWidth="4" />
        <path d="M402 286 C398 312 390 328 388 338 C394 346 408 346 414 340" strokeWidth="3" stroke="#9C6B4E" />
        <path d="M368 390 C386 398 414 398 432 390" strokeWidth="4" stroke="#8C5243" />
      </g>
      <circle cx="349" cy="291" r="6" fill={HAIR} />
      <circle cx="451" cy="291" r="6" fill={HAIR} />

      {/* Hair */}
      {after ? (
        <path d={FULL_HAIR} fill={HAIR} />
      ) : (
        <>
          <path d={SIDES} fill={HAIR} />
          <g clipPath={`url(#${id}-face)`}>
            <path d={FORELOCK} fill={HAIR} opacity="0.2" />
            <path d={sparse} fill="none" stroke={HAIR} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
          </g>
        </>
      )}
      <g clipPath={`url(#${id}-hair)`}>
        <path d={fine} fill="none" stroke={HAIR_LIGHT} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      </g>
    </svg>
  );
}
