import { useId, useLayoutEffect } from 'react';
import { staticFile, delayRender, cancelRender, continueRender } from 'remotion';

/** Keep an approved pose intact, including both hands and any prop. 540 × 540.
 * Pose changes belong at a cut. Portrait native 1254px, desk crop native 627px. */
export type StudioPose = 'portrait' | 'desk0' | 'desk1' | 'desk2' | 'desk3';
type StudioProps = {
  who: 'M' | 'F';
  pose?: StudioPose;
  talk?: number;
  nod?: number;
  f?: number;
  /** Legacy requests only select a complete drawing. Never synthesize fingers. */
  gesture?: 'open' | 'point' | 'rest' | 'pinch';
  arm?: number;
  mood?: number;
  look?: number;
};
function useArt(name: string, w: number, h: number) {
  const src = staticFile(name);
  useLayoutEffect(() => {
    const pending = delayRender('Decode ' + name),
      img = new Image();
    let active = true;
    const done = () => {
      if (active) {
        active = false;
        continueRender(pending);
      }
    };
    img.src = src;
    img
      .decode()
      .then(() => {
        if (img.naturalWidth !== w || img.naturalHeight !== h)
          throw new Error('Check approved asset ' + name);
        done();
      })
      .catch((e) => {
        if (active) cancelRender(e);
      });
    return done;
  }, [src, w, h]);
  return src;
}
// Coordinates are on a 600-wide proof of each original. Do not alter the image.
const lips = {
  M: [
    [342, 265, -5, 17, 4],
    [161, 150, 0, 7, 1.8],
    [467, 132, -7, 8, 1.4],
    [170, 447, 6, 7, 1.7],
    [475, 427, -7, 8, 1.6],
  ],
  F: [
    [284, 246, 7, 15, 4],
    [158, 148, 5, 6, 1.5],
    [457, 132, 6, 7, 1.5],
    [151, 448, 1, 6, 1.4],
    [429, 432, 12, 7, 1.8],
  ],
};
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export function Studio({ who, pose, gesture = 'open', talk = 0, nod = 0, f = 0 }: StudioProps) {
  const male = who === 'M',
    kind = pose ?? (gesture === 'rest' ? 'desk3' : 'portrait');
  const ix = ['portrait', 'desk0', 'desk1', 'desk2', 'desk3'].indexOf(kind);
  if (ix < 0 || !Number.isFinite(talk) || talk < 0 || talk > 1)
    throw Error('Invalid pose or speech amplitude');
  const d = ix - 1,
    sz = d < 0 ? 600 : 300,
    x = d < 0 ? 0 : 300 * (d % 2),
    y = d < 0 ? 0 : 300 * Math.floor(d / 2);
  const file = (male ? 'pan' : 'chili') + (d < 0 ? '-master.png' : '-desk-poses.png');
  const src = useArt(file, 1254, 1254),
    id = 'ink' + useId().replace(/\W/g, '');
  const [cx, cy, deg, w, b] = lips[who][ix],
    deep = w * 0.87 * talk;
  const shut = d < 0 && Math.abs(((f + (male ? 19 : 84)) % 157) - 116) <= 1;
  return (
    <g
      data-character={who}
      data-source={file}
      data-speaking={talk > 0}
      transform={'rotate(' + clamp(nod, -3, 3) + ' 270 517)'}
    >
      {male && (
        <defs>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              in="SourceGraphic"
              values="0 0 0 0 .046  0 0 0 0 .045  0 0 0 0 .058  -5 9 -4 0 -.19"
              result="darkInk"
            />
            <feComposite in="darkInk" in2="SourceGraphic" operator="in" result="solid" />
            <feComposite in="solid" in2="SourceGraphic" operator="over" />
          </filter>
        </defs>
      )}
      <svg width={540} height={540} viewBox={[x, y, sz, sz].join(' ')} overflow="hidden">
        <image href={src} width={600} height={600} filter={male ? 'url(#' + id + ')' : undefined} />
        {shut &&
          (male
            ? [
                [294, 205, -10, 20],
                [373, 199, -10, 17],
              ]
            : [
                [252, 178, 13, 21],
                [332, 192, 17, 25],
              ]
          ).map(([px, py, a, r], j) => (
            <g key={j} transform={'translate(' + px + ' ' + py + ') rotate(' + a + ')'}>
              <ellipse rx={r + 2} ry={22} fill={male ? '#ffcfaa' : '#ffd4b6'} />
              <path
                d={'M-' + (r - 4) + ' -2 Q0 10 ' + (r - 4) + ' -2'}
                fill="none"
                stroke="#17151a"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          ))}
        {talk > 0 && (
          <g transform={'translate(' + cx + ' ' + cy + ') rotate(' + deg + ')'}>
            <path
              d={
                'M-' +
                w +
                ' -' +
                b +
                ' Q0 ' +
                b +
                ' ' +
                w +
                ' -' +
                b +
                ' Q0 ' +
                (b + 2 * deep) +
                ' -' +
                w +
                ' -' +
                b +
                'Z'
              }
              fill="#672816"
              stroke="#672816"
              strokeWidth={w * 0.104}
            />
            {talk > 0.43 && (
              <path
                d={
                  'M-' +
                  w * 0.46 +
                  ' ' +
                  deep * 0.68 +
                  ' Q0 ' +
                  deep * 0.44 +
                  ' ' +
                  w * 0.46 +
                  ' ' +
                  deep * 0.68 +
                  ' Q0 ' +
                  deep * 1.12 +
                  ' -' +
                  w * 0.46 +
                  ' ' +
                  deep * 0.68 +
                  'Z'
                }
                fill="#ef9576"
              />
            )}
          </g>
        )}
      </svg>
    </g>
  );
}
/** Approved resting dog. 540 × 395. A timed reaction, never a synthetic walk cycle. */
export function Shiba({ f = 0, raise = 0 }: { f?: number; raise?: number }) {
  const src = useArt('shiba-rest.png', 1050, 767);
  const shut = (f + 63) % 151 < 4;
  return (
    <g
      data-source="shiba-rest.png"
      transform={'rotate(' + -1.25 * Math.sin(Math.PI * clamp(raise, 0, 1)) + ' 253 364)'}
    >
      <image href={src} width={540} height={394.46} />
      {shut &&
        [
          [90, 114, 22],
          [153, 131, 0],
        ].map(([x, y, a], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + a + ')'}>
            <ellipse rx={i ? 19 : 13} ry={9.6} fill={i ? '#f5daa4' : '#df9c50'} />
            <path
              d="M-11 -1 Q0 7 11 0"
              fill="none"
              stroke="#322221"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          </g>
        ))}
    </g>
  );
}
