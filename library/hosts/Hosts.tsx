import {useLayoutEffect} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import sideMouths from './pose-mouths.json';
import frontMouths from './front-mouths.json';

/** One authored action. Use one continuous clock for all five frame values. */
export type HostReaction = {
  kind: 'notice' | 'lean' | 'recoil';
  frame: number;
  startFrame: number;
  peakFrame: number;
  holdUntilFrame?: number;
  endFrame: number;
  /** Direction of the point of interest in screen space. */
  direction?: 1 | -1;
};

export type PoseProps = {
  t: number;
  talking?: boolean;
  pose?: number;
  reaction?: HostReaction;
  /** Normalized amplitude from the voiced track. Zero closes the mouth. */
  mouthOpen?: number;
};

const degrees = {notice: 1.25, lean: 2.6, recoil: -2.2};
const ease = (p: number) => p * p * (3 - 2 * p);

function reactionAngle(cue: HostReaction | undefined, pan: boolean) {
  if (!cue) return 0;
  const {kind, frame, startFrame: start, peakFrame: peak, holdUntilFrame: hold = peak,
    endFrame: end, direction = pan ? 1 : -1} = cue;
  if (![frame, start, peak, hold, end].every(Number.isSafeInteger) ||
      !(start < peak && peak <= hold && hold < end) ||
      !Object.hasOwn(degrees, kind) || (direction !== 1 && direction !== -1)) {
    throw new Error('Invalid host reaction. Use integer frames start < peak <= hold < end and direction 1 or -1.');
  }
  if (frame <= start || frame >= end) return 0;
  const amount = frame < peak ? ease((frame - start) / (peak - start))
    : frame <= hold ? 1 : ease((end - frame) / (end - hold));
  return direction * degrees[kind] * amount;
}

const cell = 443.5; // The approved 1774 × 887 atlases each have four poses on two rows.
const scale = 480 / cell;

function useAtlas(src: string) {
  useLayoutEffect(() => {
    const handle = delayRender('Decode approved host atlas');
    let waiting = true;
    const finish = () => {
      if (!waiting) return;
      waiting = false;
      continueRender(handle);
    };
    const image = new Image();
    image.src = src;
    image.decode().then(() => {
      if (image.naturalWidth !== cell * 4 || image.naturalHeight !== cell * 2) {
        throw new Error('Host atlas dimensions do not match the registered poses');
      }
      finish();
    }).catch(error => { if (waiting) cancelRender(error); });
    return finish;
  }, [src]);
  return src;
}

type AtlasProps = PoseProps & {pan: boolean; front?: boolean};

export function AtlasHost({pan, front = false, t, talking = false, pose = 0, reaction, mouthOpen}: AtlasProps) {
  const src = useAtlas(staticFile(front ? 'front-poses.png' : 'host-poses.png'));
  if (!Number.isInteger(pose)) throw new Error('Host pose must be an integer');
  const col = Math.max(0, Math.min(3, pose)), row = pan ? 0 : 1;
  const angle = reactionAngle(reaction, pan);
  // Pan's open right palm crosses the middle crop by two pixels on the front sheet.
  // Move only that cut, keeping the scale and origin of both adjacent poses fixed.
  const border = (i: number) => i * cell + (front && pan && i === 2 ? 5 : 0);
  const left = border(col), top = row * cell, width = border(col + 1) - left;
  const open = talking ? (mouthOpen ?? .22 + .64 * Math.abs(Math.sin(t * 10.3))) : 0;
  if (!Number.isFinite(open) || open < 0 || open > 1) throw new Error('mouthOpen must be in [0,1]');

  // Metadata is in 1280-unit local coordinates. Register the opening on the
  // original smile, including its pose-specific tilt. Leave the source intact.
  const mouth = (front ? frontMouths : sideMouths)[row][col];
  const x = col * cell + mouth.x * cell / 1280;
  const baseline = front ? (pan ? [3.5, 3.5, 3.5, 4.5] : [2.5, 2.5, 2.5, 2.5])
    : (pan ? [5.5, 5.5, 7.5, 3] : [9, 10, 11, 10]);
  const y = top + mouth.y * cell / 1280 + baseline[col] + .5;
  const half = mouth.w * cell / 1280 * .34;
  const tilt = front ? 0 : pan ? -3 : 7;
  const curve = front || !pan ? 3 : 2;
  const depth = Math.min(10, half * .85) * open;

  // Rotate the entire clipped illustration and mouth together about the waist.
  // Talking never moves the body. Time does not restart an action or change a pose.
  return <g transform={angle ? `rotate(${angle} 185 485)` : undefined}>
    <svg x={-55 + (left - col * cell) * scale} y={25} width={width * scale} height={480}
      viewBox={`${left} ${top} ${width} ${cell}`} overflow="hidden">
      <image width={cell * 4} height={cell * 2} href={src}/>
      {open > 0 && <path transform={`translate(${x} ${y}) rotate(${tilt})`}
        d={`M${-half} ${-curve} Q0 ${curve} ${half} ${-curve} Q0 ${curve + 2 * depth} ${-half} ${-curve} Z`}
        fill="#713320" stroke="#713320" strokeWidth={1.7 * open} strokeLinejoin="round"/>}
    </svg>
  </g>;
}

export const Pan = (props: PoseProps) => <AtlasHost {...props} pan/>;
export const Chili = (props: PoseProps) => <AtlasHost {...props} pan={false}/>;
