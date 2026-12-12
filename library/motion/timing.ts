/** Frame-driven adapters of Huashu MO/TY/CAM ideas. See NOTICE.md and LICENSE.huashu. */
export type TextMotion = 'rise' | 'impact' | 'none';
export type TextCue = {
  startFrame: number;
  enterFrames?: number;
  exitFrame?: number;
  exitFrames?: number;
  mode?: TextMotion;
  distance?: number;
};
const finite = (n: number) => { if (!Number.isFinite(n)) throw new Error('Motion values must be finite'); return n; };
export const clamp01 = (n: number) => Math.max(0, Math.min(1, finite(n)));
export const expoOut = (p: number) => (p = clamp01(p)) === 1 ? 1 : 1 - 2 ** (-10 * p);
export const smooth = (p: number) => { p = clamp01(p); return p * p * p * (10 + p * (-15 + 6 * p)); };
const span = (n: number) => { finite(n); if (n < 0) throw new Error('Duration cannot be negative'); return n; };
export const progress = (frame: number, start: number, duration: number) => {
  finite(frame); finite(start); span(duration);
  return duration === 0 ? Number(frame >= start) : clamp01((frame - start) / duration);
};
/** Exits accelerate. Once settled, text has exact constant transforms (no idle float). */
export function textMotionAt(frame: number, cue: TextCue) {
  const enter = span(cue.enterFrames ?? 10), exit = span(cue.exitFrames ?? 5);
  if (cue.exitFrame !== undefined && finite(cue.exitFrame) < cue.startFrame + enter) {
    throw new Error('Text exit overlaps its entrance; shorten text or allocate a reading hold');
  }
  const p = progress(frame, cue.startFrame, enter);
  const out = cue.exitFrame === undefined ? 0 : progress(frame, cue.exitFrame, exit);
  const hidden = frame < cue.startFrame;
  const mode = cue.mode ?? 'rise';
  const e = expoOut(p), drop = out === 0 ? 0 : 2 ** (10 * out - 10);
  const spring = p >= 1 ? 1 : 1 - Math.exp(-10 * p) * Math.cos(2 * Math.PI * 2.2 * p);
  return {
    visible: !hidden && out < 1,
    opacity: hidden ? 0 : (mode === 'none' ? 1 : Math.min(1, p * 3)) * (1 - out),
    y: (mode === 'rise' ? (cue.distance ?? 48) * (1 - e) : 0) + 30 * drop,
    scale: mode === 'impact' ? 1.22 - .22 * spring : 1,
    progress: p,
  };
}
/** Anchor the revealed/contact frame, not the first frame of a transition. */
export function revealStartFrame(targetFrame: number, durationFrames: number, revealProgress: number) {
  finite(targetFrame); span(durationFrames);
  if (revealProgress < 0 || revealProgress > 1) throw new Error('Reveal progress must be in [0, 1]');
  finite(revealProgress);
  return Math.round(targetFrame) - Math.round(durationFrames * revealProgress);
}
export type CameraPose = {x: number; y: number; zoom: number};
/** One motivated move, followed by an exact hold; zoom interpolates logarithmically. */
export function cameraBetween(frame: number, startFrame: number, durationFrames: number, from: CameraPose, to: CameraPose): CameraPose {
  [from.x, from.y, to.x, to.y, from.zoom, to.zoom].forEach(finite);
  if (from.zoom <= 0 || to.zoom <= 0) throw new Error('Camera zoom must be positive');
  const q = smooth(progress(frame, startFrame, durationFrames));
  return {x: from.x + (to.x - from.x) * q, y: from.y + (to.y - from.y) * q, zoom: from.zoom * (to.zoom / from.zoom) ** q};
}
/** Literal financial strings preserve sign/decimals/units; digit positions never depend on digit value. */
export function tabularCells(value: string, size: number) {
  if (finite(size) <= 0) throw new Error('Font size must be positive');
  let width = 0;
  const cells = Array.from(value, char => {
    const em = /[0-9]/u.test(char) ? .65 : /[.,:]/u.test(char) ? .35 : /[+−\-$%]/u.test(char) ? .75 : 1.05;
    const cellWidth = em * size, x = width + cellWidth / 2; width += cellWidth;
    return {char, x, width: cellWidth};
  });
  return {cells, width};
}
