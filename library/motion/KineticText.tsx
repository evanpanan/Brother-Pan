/** Selective SVG adaptation of Huashu TY. Source/permission: NOTICE.md and LICENSE.huashu. */
import {useId} from 'react';
import {expoOut, progress, tabularCells, textMotionAt, type TextCue} from './timing';

type Props = {
  text: string; frame: number; cue: TextCue; x: number; y: number; width: number;
  fontSize?: number; fill?: string; fontFamily?: string;
  anchor?: 'start' | 'middle' | 'end';
  mark?: {frame: number; frames?: number; color: string; kind?: 'marker' | 'underline'};
};
/** Place inside an SVG. Caller reserves the whole animation envelope and measures text fit. */
export function KineticText({text, frame, cue, x, y, width, fontSize=64, fill='currentColor', fontFamily='Head', anchor='middle', mark}: Props) {
  const id = 'motion-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const state = textMotionAt(frame, cue);
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(fontSize) || fontSize <= 0) throw new Error('Text needs positive finite bounds');
  if (!state.visible) return null;
  const left = x - (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0);
  const paint = mark ? expoOut(progress(frame, mark.frame, mark.frames ?? 9)) : 0;
  const baselinePivot = y - fontSize * .35;
  const letters = <text data-safe-text="true" x={x} y={y + state.y} fill={fill} fontFamily={fontFamily} fontWeight={700} fontSize={fontSize} textAnchor={anchor}>{text}</text>;
  return <g opacity={state.opacity} transform={`translate(${x} ${baselinePivot}) scale(${state.scale}) translate(${-x} ${-baselinePivot})`}>
    <defs><clipPath id={id}><rect x={left-4} y={y-fontSize*1.08} width={width+8} height={fontSize*1.38}/></clipPath></defs>
    {paint > 0 && mark && (mark.kind === 'underline'
      ? <path d={`M${left} ${y+fontSize*.12}h${width*paint}`} stroke={mark.color} strokeWidth={Math.max(3,fontSize*.075)} strokeLinecap="round"/>
      : <rect x={left-3} y={y-fontSize*.84} width={(width+6)*paint} height={fontSize*.98} fill={mark.color}/>)}
    {cue.mode === 'impact' || cue.mode === 'none' ? letters : <g clipPath={`url(#${id})`}>{letters}</g>}
  </g>;
}

/** Does not invent intermediate prices. Units and sign remain literal supplied facts. */
export function TabularValue({value,x,y,fontSize=84,fill='currentColor',anchor='middle',fontFamily='Head'}: {
  value: string;x:number;y:number;fontSize?:number;fill?:string;anchor?:'start'|'middle'|'end';fontFamily?:string;
}) {
  const {cells,width}=tabularCells(value,fontSize);
  const left=x-(anchor==='middle'?width/2:anchor==='end'?width:0);
  return <text data-safe-text="true" y={y} fill={fill} fontFamily={fontFamily} fontWeight={700} fontSize={fontSize} textAnchor="middle" aria-label={value}>
    {cells.map((c,i)=><tspan key={i} x={left+c.x}>{c.char}</tspan>)}
  </text>;
}
