import {Pan, Chili, type PoseProps} from './Hosts';
import {FrontPan, FrontChili} from './FrontHosts';
export type {HostReaction} from './Hosts';

export type Speaker = 'M' | 'F';
export type HostProps = Omit<PoseProps, 'talking'> & {
  speaker: Speaker;
  activeSpeaker?: Speaker;
  voicing?: boolean;
  gaze?: 'viewer' | 'partner' | 'subject';
  x: number;
  y: number;
  scale?: number;
};

export function Host({speaker, activeSpeaker, t, gaze = 'partner', x, y, scale = 1,
  voicing = false, pose, reaction, mouthOpen}: HostProps) {
  const girl = speaker === 'F', front = gaze === 'viewer';
  const Person = front ? (girl ? FrontChili : FrontPan) : (girl ? Chili : Pan);
  const talking = voicing && speaker === activeSpeaker;
  return <g data-character={speaker} data-speaking={talking && mouthOpen !== 0}
    transform={`translate(${x} ${y}) scale(${scale})`}>
    <Person t={Math.max(0, t)} pose={pose} talking={talking} reaction={reaction} mouthOpen={mouthOpen}/>
  </g>;
}
