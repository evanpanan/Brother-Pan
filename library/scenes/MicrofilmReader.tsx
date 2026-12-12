import {useId, type ReactNode} from 'react';

// Local bounds ±210 × ±230. Supply the exposed paper in a 314 × 142 window
// centered at (0, 42). Feed is the distance wound in turns of the supply reel.
export function MicrofilmReader({x,y,scale=1,feed=0,lamp=1,children}:{
  x:number;y:number;scale?:number;feed?:number;lamp?:number;children?:ReactNode
}){
  const key='reel'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const brass='#efb66a',ink='#142335',steel='#465866',light=Math.max(0,Math.min(1,lamp));
  const strip='M-172 -141 Q-181 -141 -180 -112 L-170 -60 H170 L180 -112 Q181 -141 172 -141';
  return <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinejoin="round">
    <defs>
      <clipPath id={key}><rect x="-157" y="-71" width="314" height="142" rx="9"/></clipPath>
      <radialGradient id={key+'lit'}><stop stopColor="#fffee5"/><stop offset="1" stopColor="#efc685"/></radialGradient>
    </defs>
    <rect x="-192" y="201" width="384" height="28" rx="10" fill={ink}/>
    <rect x="-182" y="-136" width="364" height="290" rx="32" fill={steel} stroke={ink} strokeWidth="8"/>
    <path d={strip} stroke={ink} strokeWidth="19" fill="none"/>
    <path d={strip} stroke="#eddab0" strokeWidth="6" strokeDasharray="6 9" strokeDashoffset={-feed*450} fill="none"/>
    {[-1,1].map(d=><g key={d} transform={`translate(${d*92} -138) rotate(${feed*(d===1?413:360)})`}>
      <circle r="86" fill={brass} stroke={ink} strokeWidth="6"/>
      <circle r="77" fill={steel} stroke="#ffe4ac" strokeWidth="4"/>
      <circle r="68" fill="#1d2530" stroke={ink} strokeWidth="8"/>
      {Array.from({length:6},(_,i)=><g key={i} transform={`rotate(${60*i})`}>
        <path d="M-10-20 -7-71 7-71 10-20" fill={steel}/>
        <path d="M-7-67 -8-24" stroke="#a2b1b0" strokeWidth="3"/>
        <path d="M-33-59Q-17-67-12-66" stroke="#fff1d1" strokeWidth="4" fill="none"/>
      </g>)}
      <circle r="26" fill={brass} stroke={ink} strokeWidth="5"/><circle r="11" fill={ink}/>
      <rect x="-4" y="-10" width="8" height="16" fill="#fff3b6"/>
      <circle cy="-79" r="6" fill="#c84026"/>
    </g>)}
    <rect x="-203" y="-46" width="406" height="258" rx="22" fill={steel} stroke={ink} strokeWidth="8"/>
    <path d="M-192 132V-21L-180-34H174" stroke="#879693" strokeWidth="6" fill="none"/>
    <rect x="-172" y="-44" width="344" height="172" rx="15" fill={ink} stroke="#0d1b27" strokeWidth="5"/>
    <g transform="translate(0 42)" clipPath={`url(#${key})`} opacity={light}>
      <rect x="-157" y="-71" width="314" height="142" fill={`url(#${key}lit)`}/>
      {children}
    </g>
    {[-150,150].map(d=><g key={d} transform={`translate(${d} 169) rotate(${feed*120})`}>
      <circle r="29" fill={brass} stroke={ink} strokeWidth="6"/>
      <circle r="19" fill="#5b3b2e"/><path d="M0-25V-12" stroke="#fff8df" strokeWidth="6"/>
    </g>)}
    {Array.from({length:7},(_,i)=><path key={i} d={`M${-94+i*18} 155v26`} stroke={ink} strokeLinecap="round" strokeWidth="8"/>)}
    <rect x="62" y="155" rx="7" width="40" height="25" fill="#121f27"/>
    <rect x="68" y="161" rx="4" width="28" height="13" fill="#fe8b47" opacity={light}/>
  </g>;
}
