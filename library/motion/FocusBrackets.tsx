/** Four open corners in the same SVG coordinates as the object being observed.
 * Animate the target in the shot, not on a component clock. No fill or imported assets.
 */
export type FocusTarget = {x:number; y:number; width:number; height:number};
export type FocusProps = FocusTarget & {
  color:string; opacity?:number; arm?:number; stroke?:number;
};
export function FocusBrackets({x,y,width,height,color,opacity=1,arm=45,stroke=5}:FocusProps) {
  if (![x,y,width,height,opacity,arm,stroke].every(Number.isFinite) ||
      Math.min(width,height,arm,stroke)<=0 || opacity<0 || opacity>1) {
    throw new RangeError('FocusBrackets requires finite geometry, positive sizes and opacity in [0,1]');
  }
  const span=Math.min(width,height);
  const len=Math.min(arm,span*.32);
  const w=width*.5,h=height*.5;
  return <g transform={'translate('+x+' '+y+')'} opacity={opacity}
    stroke={color} strokeWidth={Math.min(stroke,len*.4)} strokeLinecap="round"
    strokeLinejoin="round" fill="none">
    {[-1,1].flatMap(sx=>[-1,1].map(sy=>
      <path key={sx+','+sy} d={'M'+(sx*(w-len))+' '+(sy*h)+'h'+(sx*len)+'v'+(-sy*len)} />
    ))}
  </g>;
}
