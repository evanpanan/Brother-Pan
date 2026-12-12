/** Object-led continuous reveal, adapted from Huashu CAM.coverZoom's coverage geometry. */
import {useId, type ReactNode} from 'react';
import {progress, smooth} from './timing';
export function ObjectReveal({frame,startFrame,frames,width,height,cx,cy,before,after}: {
  frame:number;startFrame:number;frames:number;width:number;height:number;cx:number;cy:number;before:ReactNode;after:ReactNode;
}) {
  const id='object-reveal-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
  if (![width,height,cx,cy].every(Number.isFinite) || width<=0 || height<=0) throw new Error('Reveal needs finite positive viewport bounds');
  const p=progress(frame,startFrame,frames);
  if(p===0) return <>{before}</>;
  if(p===1) return <>{after}</>;
  const radius=Math.max(Math.hypot(cx,cy),Math.hypot(width-cx,cy),Math.hypot(cx,height-cy),Math.hypot(width-cx,height-cy))*smooth(p);
  return <>{before}<defs><clipPath id={id}><circle cx={cx} cy={cy} r={radius}/></clipPath></defs><g clipPath={`url(#${id})`}>{after}</g></>;
}
