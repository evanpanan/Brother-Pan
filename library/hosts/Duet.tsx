import { useId, useLayoutEffect } from 'react';
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';

type XY = [number, number];
export type HandDrawing = 'ready' | 'index' | 'press' | 'five' | 'meet' | 'ask' | 'thumb' | 'rest';
export type Target = {
  /** In stage px from the host centre towards the partner. y is from the top. */

  wrist: XY;
  angle: number;
  hand: HandDrawing;
  next?: HandDrawing;
  blend?: number;
};
export type Wrist = Target & { shoulder: XY; elbow: XY };
export type ActingPose = {
  /** Lean into a scene, incline head independently. All angles in degrees. */
  lean: number;
  head: number;
  lift: number;
  lookX: number;
  lookY: number;
  blink: number;
  smile: number;
  brow: number;
  talk?: number;
  inside: Target;
  outside?: Target;
  hair?: number;
};
export type GestureKey = readonly [
  frame: number,
  wristX: number,
  wristY: number,
  angle: number,
  drawing: HandDrawing,
];
const unit = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const rad = Math.PI / 180;
function tangent(a: number, b: number) {
  return a * b > 0 ? (2 * a * b) / (a + b) : 0;
}
function curve(rows: readonly (readonly (number | string)[])[], t: number, i: number, j: number) {
  const a = rows[i],
    b = rows[i + 1],
    dt = +b[0] - +a[0];
  const p = unit((t - +a[0]) / dt),
    k = +b[j] - +a[j],
    u = rows[i - 1],
    v = rows[i + 2];
  const L = u ? tangent(((+a[j] - +u[j]) * dt) / (+a[0] - +u[0]), k) : 0;
  const R = v ? tangent(k, ((+v[j] - +b[j]) * dt) / (+v[0] - +b[0])) : 0;
  return +a[j] + smooth(p) * k + p * (1 - p) * (L * (1 - p) - R * p);
}
export function actAt(keys: readonly GestureKey[], frame: number): Target {
  if (
    !keys.length ||
    !Number.isFinite(frame) ||
    keys.some(
      (k, i) =>
        k.slice(0, 4).some((v) => !Number.isFinite(v)) ||
        (i && k[0] <= keys[i - 1][0]) ||
        !Object.hasOwn(hands, k[4]),
    )
  )
    throw Error('Use a timed, ordered hand track');
  let i = 0;
  while (i + 1 < keys.length && frame >= keys[i + 1][0]) i++;
  const a = keys[i],
    b = keys[i + 1];
  if (!b || frame <= a[0]) return { wrist: [a[1], a[2]], angle: a[3], hand: a[4] };
  const c = (j: number) => curve(keys, frame, i, j);
  return {
    wrist: [c(1), c(2)],
    angle: c(3),
    hand: a[4],
    next: b[4],
    blend: smooth((frame - a[0]) / (b[0] - a[0])),
  };
}
const T = (x: number, y: number) => 'translate(' + x + ' ' + y + ')';
const R = (a: number, x = 0, y = 0) => 'rotate(' + a + ' ' + x + ' ' + y + ')';
const path = (a: number[]) => a[0] + ' ' + a[1] + ' C' + a.slice(2).join(' ');
const ink = '#0a2419';
const panInk = '#10141a';
// Complete ink poses. Same contour landmarks throughout a change of gesture.
// Wrist to knuckles, index, middle, ring, little finger and heel.
const hands: Record<HandDrawing, number[]> = {
  meet: [
    -6, -39, 18, -42, 58, -44, 88, -34, 132, -24, 181, -11, 198, -5, 210, -1, 214, 10, 208, 17, 225, 23, 224,
    41, 211, 46, 217, 52, 210, 67, 197, 71, 163, 73, 135, 73, 119, 73, 87, 73, 64, 65, 33, 47, 15, 39, 7, 42,
    -6, 40,
  ],
  five: [
    -6, -39, 39, -43, 65, -63, 98, -56, 130, -50, 187, -46, 202, -41, 217, -37, 218, -16, 202, -14, 229, -13,
    229, 11, 205, 13, 218, 18, 210, 39, 191, 39, 195, 53, 182, 55, 163, 55, 94, 55, 66, 56, 38, 45, 21, 39, 6,
    41, -6, 40,
  ],
  press: [
    -6, -38, 37, -39, 59, -54, 93, -50, 121, -46, 180, -18, 202, -9, 222, -1, 218, 16, 201, 16, 227, 19, 230,
    42, 208, 42, 194, 43, 192, 44, 175, 44, 153, 45, 147, 46, 119, 46, 83, 45, 65, 44, 39, 41, 18, 38, 9, 40,
    -6, 39,
  ],
  index: [
    -6, -39, 32, -40, 54, -65, 90, -61, 141, -58, 198, -58, 218, -50, 236, -44, 231, -20, 211, -21, 173, -22,
    140, -21, 129, -18, 136, -8, 135, 5, 125, 10, 127, 20, 124, 31, 115, 34, 113, 57, 59, 49, 35, 41, 19, 37,
    5, 41, -6, 40,
  ],
  ready: [
    -6, -39, 27, -42, 46, -66, 91, -60, 108, -57, 131, -52, 133, -37, 135, -25, 131, -17, 126, -15, 138, -9,
    138, 3, 128, 11, 133, 20, 124, 32, 117, 34, 118, 43, 108, 53, 92, 53, 70, 54, 43, 44, 31, 41, 19, 39, 4,
    40, -6, 40,
  ],
  ask: [
    -6, -38, 39, -38, 62, -26, 88, -32, 117, -38, 176, -75, 195, -66, 205, -62, 205, -51, 198, -44, 219, -57,
    232, -32, 212, -18, 224, -7, 207, 11, 189, 16, 164, 32, 133, 53, 104, 55, 76, 58, 53, 51, 33, 45, 20, 40,
    6, 40, -6, 40,
  ],
  thumb: [
    -6, -38, 22, -42, 53, -58, 88, -55, 114, -54, 150, -52, 151, -35, 153, -25, 148, -19, 143, -17, 158, -9,
    149, 6, 141, 9, 147, 21, 137, 32, 129, 33, 131, 49, 112, 51, 101, 51, 69, 51, 43, 43, 30, 41, 18, 39, 4,
    40, -6, 40,
  ],
  rest: [
    -6, -39, 42, -45, 94, -72, 127, -49, 166, -28, 199, 13, 197, 32, 195, 44, 184, 47, 177, 43, 176, 60, 159,
    64, 150, 55, 147, 70, 130, 72, 121, 62, 114, 74, 94, 70, 79, 59, 64, 48, 53, 43, 35, 44, 18, 47, 2, 42,
    -6, 40,
  ],
};
const creases: Record<HandDrawing, number[]> = {
  meet: [
    208, 17, 179, 12, 155, 4, 117, -3, 211, 46, 180, 43, 159, 37, 121, 33, 197, 71, 184, 73, 155, 72, 121, 72,
  ],
  five: [
    202, -14, 179, -16, 132, -21, 104, -21, 205, 13, 171, 12, 129, 11, 103, 10, 191, 39, 157, 37, 121, 36,
    100, 34,
  ],
  press: [
    201, 16, 181, 13, 143, -4, 121, -8, 208, 42, 167, 40, 151, 22, 112, 18, 175, 44, 151, 44, 132, 39, 112,
    37,
  ],
  index: [
    129, -18, 115, -28, 90, -20, 81, -11, 125, 10, 108, 1, 99, 5, 91, 11, 115, 34, 102, 28, 94, 29, 89, 33,
  ],
  ready: [
    126, -15, 114, -24, 97, -28, 81, -25, 128, 11, 115, 1, 97, -1, 85, 1, 117, 34, 99, 26, 92, 26, 85, 27,
  ],
  ask: [
    198, -44, 160, -19, 143, -16, 114, -8, 212, -18, 172, 1, 156, 9, 124, 16, 189, 16, 174, 25, 151, 34, 125,
    38,
  ],
  thumb: [
    143, -17, 131, -23, 116, -23, 108, -23, 141, 9, 130, 6, 118, 5, 107, 5, 129, 33, 116, 29, 112, 30, 106,
    30,
  ],
  rest: [
    177, 43, 164, 19, 142, -3, 122, -11, 150, 55, 147, 44, 124, 16, 102, 6, 121, 62, 114, 46, 97, 28, 80, 24,
  ],
};
// Thumb is part of the same drawing throughout; no extra fingers over a source hand.
const thenar: Record<HandDrawing, number[]> = {
  meet: [24, -40, 59, -42, 83, -15, 103, 11, 115, 24, 105, 40, 92, 34, 84, 30, 74, 17, 58, 13],
  ready: [32, -41, 42, -64, 84, -76, 94, -39, 98, -22, 101, -9, 88, -4, 72, 2, 68, -18, 64, -21],
  index: [32, -41, 53, -72, 94, -61, 95, -40, 95, -26, 100, -8, 88, -6, 76, -4, 70, -18, 65, -23],
  five: [28, -43, 66, -53, 75, -81, 94, -82, 114, -84, 116, -65, 106, -52, 101, -45, 84, -29, 76, -23],
  press: [33, -44, 69, -55, 92, -35, 108, -22, 130, -6, 145, 15, 130, 23, 114, 32, 98, 4, 74, 2],
  ask: [30, -37, 59, -46, 82, -76, 102, -82, 119, -86, 125, -70, 112, -55, 101, -41, 83, -25, 86, -16],
  thumb: [34, -43, 66, -65, 52, -132, 83, -132, 114, -132, 94, -63, 100, -51, 102, -42, 91, -21, 89, -15],
  rest: [35, -46, 55, -50, 75, -55, 79, -46, 82, -41, 78, -38, 72, -38, 62, -37, 48, -39, 41, -38],
};
function Hand({ w, tint }: { w: Wrist; tint: string }) {
  const { hand: a, next: b = a, blend = 0 } = w;
  const draw = (table: Record<HandDrawing, number[]>) =>
    table[a].map((v, i) => v + (table[b][i] - v) * unit(blend));
  const main = draw(hands),
    c = draw(creases),
    th = draw(thenar);
  const thumbOpacity = (a === 'rest' ? 0 : 1) * (1 - blend) + (b === 'rest' ? 0 : 1) * blend;
  return (
    <g transform={T(...w.wrist) + R(w.angle) + ' scale(.98)'} strokeWidth={9.0}>
      <path d={'M' + path(main) + 'Z'} fill={tint} />
      <path
        d={'M' + path(c.slice(0, 8)) + 'M' + path(c.slice(8, 16)) + 'M' + path(c.slice(16))}
        fill="none"
        strokeWidth="6.8"
      />
      <g opacity={thumbOpacity}>
        <path d={'M' + path(th) + ' L37 -22Z'} fill={tint} stroke="none" />
        <path d={'M' + path(th)} fill="none" strokeWidth={8.7} />
      </g>
    </g>
  );
}

function offset(p: XY, r: number, a: number): XY {
  return [p[0] + r * Math.cos(rad * a), p[1] + r * Math.sin(rad * a)];
}
const deg = (a: XY, b: XY) => Math.atan2(b[1] - a[1], b[0] - a[0]) / rad;
function bend(a: number, b: number) {
  return ((b - a + 540) % 360) - 180;
}
/** Fixed joint centres in original artwork units. The partner is always at +x. */
export const armLengths = { upper: 261, fore: 244 } as const;
export function armsFor(p: ActingPose) {
  const { upper, fore } = armLengths;
  const solve = (target: Target, outer: boolean): Wrist => {
    const [sx, sy] = rotate(outer ? -229 : 229, -367, p.lean);
    const shoulder: XY = [sx, sy + 1150 + p.lift];
    const { wrist, angle } = target;
    const d = Math.hypot(wrist[0] - sx, wrist[1] - shoulder[1]);
    // Fixed bend direction, no stretching and no silent correction of unreachable contacts.
    const cos = (d * d - upper * upper - fore * fore) / (2 * upper * fore);
    if (!Number.isFinite(cos) || cos < Math.cos(148 * rad) || cos > Math.cos(9 * rad))
      throw Error('Arm target outside safe reach. Reposition the person, target or prop.');
    const a = deg(shoulder, wrist) + Math.acos((upper * upper + d * d - fore * fore) / (2 * upper * d)) / rad;
    const elbow = offset(shoulder, upper, a);
    const lower = deg(elbow, wrist);
    const twist = bend(lower, angle);
    return { ...target, shoulder, elbow, angle: lower + Math.min(24, Math.max(-24, twist)) };
  };
  return {
    inside: solve(p.inside, false),
    outside: solve(p.outside || { wrist: [-67, 1103], angle: 6, hand: 'rest' }, true),
  };
}
type ArmProps = { w: Wrist; c: string; f: boolean; over?: boolean };
// Ink the outer silhouette behind the torso. Remove the cap line where fabric
// joins the chest, then draw the armpit crease in local upper-arm coordinates.
function Upper({ w, c, f, over }: ArmProps) {
  const outer = w.shoulder[0] < 0;
  const plate = f
    ? 'M-84 -4 C-83 -116 69 -128 85 -8 Q102 93 89 260 C88 376 -87 376 -87 261 Q-93 129 -84 -4Z'
    : 'M-77 -3 C-74 -120 63 -110 77 -7 C79 47 86 198 81 260 C80 365 -76 372 -80 262 Q-80 105 -77 -3Z';
  const line = f ? 'M-51 2 C-75 28 -84 164 -87 261' : 'M-42 1 C-66 40 -77 178 -80 261';
  return (
    <g transform={T(...w.shoulder) + R(deg(w.shoulder, w.elbow) - 90) + (outer ? ' scale(-1 1)' : '')}>
      <path fill={c} d={plate} strokeWidth={over ? 0 : 9.6} />
      {over && (
        <>
          {outer ? (
            <path d={line} fill="none" strokeWidth={8.4} />
          ) : (
            <path
              d={
                f
                  ? 'M-49 2 C-74 26 -88 105 -89 157 Q-89 220 -87 261'
                  : 'M-41 3 C-67 41 -79 114 -79 157 L-80 261'
              }
              strokeWidth={8.5}
              fill="none"
            />
          )}
          <path
            d={
              f
                ? 'M-76 212 Q-33 183 -28 156 Q-52 210 -65 220 L-70 259Z'
                : 'M-72 227Q-40 199 -31 176 Q-38 205 -63 239L-67 268Z'
            }
            fill={f ? '#ca9271' : '#678fba'}
            opacity=".24"
            stroke="none"
          />
        </>
      )}
    </g>
  );
}
// Forearm ink wraps the flexor side of the elbow. It never cuts all the way
// through the elbow and neither sleeve is rescaled by moving the wrist.
function Forearm({ w, c, f }: ArmProps) {
  const axis = deg(w.elbow, w.wrist);
  const cuff = axis + bend(axis, w.angle) * 0.31;
  const turn = deg(w.shoulder, w.elbow) - axis;
  const radius = f ? 87 : 80;
  const back = offset([0, 0], radius, 90 + turn + 3);
  const arc = 'M0 ' + radius + ' A' + radius + ' ' + radius + ' 0 0 1 ' + back.join(' ');
  const top = f ? 'M-58 -20 C-40 -79 20 -109 230 -56' : 'M-55 -18 C-37 -76 26 -99 229 -55';
  const bottom = f ? 'M231 53 Q112 95 0 87' : 'M230 51 Q94 82 0 80';
  return (
    <g>
      <g transform={T(...w.elbow) + R(axis)}>
        <circle r={radius} fill={c} stroke="none" />
        <path d={top + ' ' + bottom.replace('M', 'L') + 'Z'} stroke="none" fill={c} />
        <path
          d={
            f
              ? 'M-36 63 Q39 78 139 33 L151 61 Q55 96 -22 77Z'
              : 'M-31 59 Q50 69 139 32 L158 60 Q33 85 -22 70Z'
          }
          fill={f ? '#d3986e' : '#658db9'}
          opacity=".2"
          stroke="none"
        />
        <path d={bottom + ' ' + arc} fill="none" strokeWidth={9.5} />
        <path d={top} strokeWidth={9} fill="none" />

        <path
          d={f ? 'M15 -66Q63 -67 106 -35Q81 -62 43 -66Z' : 'M14 -63Q56 -70 97 -32 Q68 -68 31 -67Z'}
          opacity=".56"
          fill={f ? '#c7946a' : '#759bb9'}
          stroke="none"
        />
      </g>
      <Hand w={w} tint={f ? '#ffd2b0' : '#ffcca6'} />
      <g transform={T(...w.wrist) + R(cuff)}>
        <path
          d={
            f
              ? 'M-92 -69 Q-109 -6 -89 68 L-2 55 Q9 54 9 41 L9 -38 Q8 -51 -3 -52Z'
              : 'M-86 -63 Q-103 10 -82 61 L-7 54 Q10 52 9 38L9 -38Q10 -50 -4 -53Z'
          }
          fill={c}
          strokeWidth={9.3}
        />
        {f ? (
          [-34, -11, 12, 35].map((y) => (
            <path key={y} d={'M-67 ' + y + 'l48 ' + -y * 0.12} stroke="#ebcaaa" strokeWidth="8" />
          ))
        ) : (
          <>
            <path d="M-69 -56Q-81 0 -64 56" opacity=".74" fill="none" stroke="#8eaccb" strokeWidth="4" />
            <circle cx={-39} cy={24} r={10.4} fill={panInk} stroke="none" />
          </>
        )}
      </g>
    </g>
  );
}

function useDrawing(name: string) {
  const src = staticFile(name);
  useLayoutEffect(() => {
    const hold = delayRender('Decode ' + name),
      image = new Image();
    let live = true;
    const done = () => {
      if (live) {
        live = false;
        continueRender(hold);
      }
    };
    image.src = src;
    image
      .decode()
      .then(() => {
        if (image.naturalWidth !== 1254 || image.naturalHeight !== 1254)
          throw Error('Missing 1254 px host master ' + name);
        done();
      })
      .catch((e) => {
        if (live) cancelRender(e);
      });
    return done;
  }, [src, name]);
  return src;
}
// Each eye and its lid travel together by a few source pixels. The face and
// jaw use only rigid placement, with no mesh, squash, or new face model.
function Features({ id, f, p }: { id: string; f: boolean; p: ActingPose }) {
  const blink = unit(p.blink),
    smile = p.smile,
    open = unit(p.talk || 0);
  const tone = f ? '#ffd2b2' : '#ffcca6',
    color = f ? ink : '#100f14';
  const mx = f ? 593 : 714,
    my = f ? 512 : 547;
  const eyes = f
    ? [
        [525, 370, 45, 43],
        [695, 399, 51, 46],
      ]
    : [
        [611, 429, 45, 36],
        [780, 412, 39, 36],
      ];
  const shift = Math.max(-1, Math.min(1, p.lookX)) * 7,
    down = p.lookY * 8;
  return (
    <g stroke="none">
      {eyes.map(([x, y, w, h], i) => {
        const ey = id + 'eye' + i;
        const side = f ? (i ? -1 : 1) : 1;
        return (
          <g key={i} transform={T(x, y)}>
            <defs>
              <clipPath id={ey}>
                <ellipse rx={w + 4} ry={h + 2} />
              </clipPath>
            </defs>
            {(Math.abs(shift) > 0.4 || Math.abs(down) > 0.4 || blink > 0.01) && (
              <>
                <ellipse rx={w + 3} ry={h + 2} fill={tone} />
                {blink < 0.83 && (
                  <g
                    transform={T(shift, down) + ' scale(1 ' + (1 - blink) + ')'}
                    clipPath={'url(#' + ey + ')'}
                  >
                    <use href={'#' + id + 'master'} transform={T(-x, -y)} />
                  </g>
                )}
                {blink >= 0.83 && (
                  <path
                    d={
                      'M' +
                      -w * 0.77 +
                      ' ' +
                      (down + 6) +
                      'q' +
                      w * 0.74 +
                      ' ' +
                      (smile > 0.25 ? -35 : 22) +
                      ' ' +
                      w * 1.5 +
                      ' ' +
                      -4 * side
                    }
                    stroke={color}
                    fill="none"
                    strokeWidth={f ? 10 : 9}
                  />
                )}
              </>
            )}
          </g>
        );
      })}
      {p.brow > 0.01 && (
        <g opacity={unit(p.brow)} fill="none" stroke={f ? ink : panInk}>
          <path
            d={f ? 'M496 286Q528 261 566 302' : 'M543 378Q583 344 644 368'}
            transform={T(0, -p.brow * 3)}
            strokeWidth={f ? 9 : 13}
          />
        </g>
      )}
      {(Math.abs(smile) > 0.06 || open > 0) && (
        <g transform={T(mx, my) + R(f ? 7 : -4)}>
          <ellipse rx={50} ry={26} fill={tone} />
          <path
            d={
              'M-37 -4 Q-2 ' +
              (5 + smile * 25) +
              ' 37 -4 Q-1 ' +
              (5 + smile * 25 + open * 69 + (f ? 15 + smile * 6 : 0)) +
              ' -37 -4'
            }
            stroke="#7e2a16"
            strokeWidth={f ? 6 : 8}
            fill={open > 0.01 ? '#8b3423' : '#fa845e'}
          />
        </g>
      )}
    </g>
  );
}

function rotate(x: number, y: number, a: number): XY {
  return [x * Math.cos(a * rad) - y * Math.sin(a * rad), y * Math.cos(a * rad) + x * Math.sin(a * rad)];
}
/** 1254 × 1254 in original artwork units. Anchor at centre top.
 * All arm coordinates have x pointing *towards* the other person.
 * No prop, stage, timing, autoplay or sound is built into a character. */
export function DuetHost({ who, pose: p, ledge }: { who: 'M' | 'F'; pose: ActingPose; ledge?: number }) {
  const f = who === 'F',
    side = f ? -1 : 1;
  const file = (f ? 'chili' : 'pan') + '-master.png';
  const src = useDrawing(file),
    id = 'du' + useId().replace(/\W/g, '');
  const C = (suffix: string) => 'url(#' + id + suffix + ')';
  const dx = f ? -624 : -626;
  const body = T(0, p.lift) + R(p.lean * side, 0, 1150);
  const pivot = f ? 633 : 634;
  const head = R(p.head * side, 0, pivot);
  const mark = f ? 'M651 740H803V887H651Z' : 'M735 780H856V843H735Z';
  const collar = f
    ? 'M539 648 Q530 592 565 590 L572 607 Q633 661 719 599 L749 578 770 632 787 654 Q779 731 661 734 Q554 731 518 673Z'
    : 'M521 646 Q550 596 565 604 L574 612 L579 639 Q621 674 674 730 Q706 702 726 668 L728 642 757 646 L778 691 770 772 L673 767 558 773 513 669Z';
  const border = f
    ? 'M461 207 Q538 129 669 143 Q810 162 836 331 L904 488 785 521 717 562 Q675 597 613 606 Q530 600 465 513 L399 440Z'
    : 'M300 0H936V620H795 L726 646 Q667 665 581 604 L513 567 483 544H369Z';
  const { inside, outside } = armsFor(p);
  const outfit = C('outfit');
  const ref = <use href={'#' + id + 'master'} />;
  return (
    <g
      data-character={who}
      data-source={file}
      data-speaking={(p.talk ?? 0) > 0}
      stroke={f ? ink : panInk}
      strokeWidth={9.6}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <filter id={id + 'ink'} colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            in="SourceGraphic"
            values="0 0 0 0 .046  0 0 0 0 .045  0 0 0 0 .058  -5 9 -4 0 -.19"
            result="black"
          />
          <feComposite in="black" in2="SourceGraphic" operator="in" result="solid" />
          <feComposite in="solid" in2="SourceGraphic" operator="over" />
        </filter>
        <image id={id + 'master'} width={1254} height={1254} href={src} filter={f ? undefined : C('ink')} />
        <clipPath id={id + 'crown'}>
          <path d="M318 0 H985V430 Q943 495 927 593 Q919 552 898 533 L870 473 L822 536 L762 537 L473 532 L446 461 Q425 500 399 562 L388 514 334 505Z" />
        </clipPath>
        <clipPath id={id + 'head'}>
          <path d={border} />
        </clipPath>
        <clipPath id={id + 'fabric'}>
          <path d={mark} />
        </clipPath>
        <clipPath id={id + 'detail'}>
          <path d={collar} />
        </clipPath>
        <linearGradient id={id + 'outfit'} x1="0" x2=".48" y1=".26" y2="1">
          <stop stopColor={f ? '#fff5e9' : '#cfdefa'} />
          <stop offset=".62" stopColor={f ? '#fcecdc' : '#c3dafa'} />
          <stop offset="1" stopColor={f ? '#f1d8c1' : '#b4cfef'} />
        </linearGradient>
        <linearGradient id={id + 'hair'} x2="1" y2=".55">
          <stop stopColor="#483329" />
          <stop offset=".5" stopColor="#251c1b" />
          <stop offset="1" stopColor="#493328" />
        </linearGradient>
      </defs>
      {ledge !== undefined && (
        <defs>
          <clipPath id={id + 'ledge'}>
            <rect x={-1100} y={-300} width={2200} height={ledge + 300} />
          </clipPath>
        </defs>
      )}
      <g clipPath={ledge === undefined ? undefined : C('ledge')}>
        {f && (
          <g transform={body + T(dx, 0) + R(-p.head, 628, 556)}>
            <g transform={R((p.hair || 0) * 0.17, 652, 400)}>
              <path
                d="M395 369 C373 526 378 552 319 755 Q211 1088 405 1117 Q721 1174 991 1026 C1125 844 952 758 940 372L641 266Z"
                fill={C('hair')}
              />
              <path d="M434 410Q444 558 391 712L879 827Q927 646 891 401Z" fill="#0d231b" stroke="none" />
              <path
                d="M947 973Q1036 877 960 691"
                fill="none"
                stroke="#784c39"
                strokeWidth="9"
                opacity=".45"
              />
            </g>
          </g>
        )}
      </g>
      <g transform={'scale(' + side + ' 1)'}>
        <Upper w={outside} c={outfit} f={f} />
        <Upper w={inside} c={outfit} f={f} />
      </g>
      <g clipPath={ledge === undefined ? undefined : C('ledge')}>
        <g transform={body}>
          <path
            d="M-217 1210 Q-207 1038 -242 850 Q-263 787 -215 707 C-156 687 -130 671 -94 641 L116 640 C147 669 171 685 215 707 Q255 785 242 850 Q202 1038 217 1210 Q0 1240 -217 1210Z"
            fill={outfit}
          />
        </g>
      </g>
      <g transform={'scale(' + side + ' 1)'}>
        <Upper w={outside} c={outfit} f={f} over />
        <Upper w={inside} c={outfit} f={f} over />
      </g>
      <g clipPath={ledge === undefined ? undefined : C('ledge')}>
        <g transform={body}>
          {!f && (
            <g strokeWidth={10}>
              <path d="M43 749Q54 948 46 1216" fill="none" />
              {[800, 909, 1018, 1127].map((y) => (
                <circle key={y} cx={75} cy={y} r={10.6} fill={panInk} stroke="none" />
              ))}
            </g>
          )}
          <path
            d={f ? 'M-47 493 L-47 630 Q0 704 94 615 L88 473Z' : 'M-49 507L-52 639L46 746L100 672L100 525Z'}
            fill="#ffcb9e"
          />
          <g transform={T(dx, 0)} clipPath={C('detail')}>
            {ref}
          </g>
          <g
            transform={T(dx, 0) + (f ? 'translate(38 40) scale(.93)' : 'translate(232 279) scale(.65)')}
            clipPath={C('fabric')}
          >
            {ref}
          </g>
        </g>
        <g transform={body + head + T(dx, 0)}>
          {f && <g clipPath={C('crown')}>{ref}</g>}
          <g clipPath={C('head')}>{ref}</g>
          <Features id={id} f={f} p={p} />
        </g>
      </g>
      <g transform={'scale(' + side + ' 1)'}>
        <Forearm w={outside} c={outfit} f={f} />
        <Forearm w={inside} c={outfit} f={f} />
      </g>
    </g>
  );
}
