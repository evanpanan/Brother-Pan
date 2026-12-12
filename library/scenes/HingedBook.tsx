import type {ReactNode} from 'react';

// Orthographic cover rotation. Child coordinates are 0..400 by 0..530 on each leaf.
// Give the caller control of the lens, text, artwork and all timing.
type BookProps={opening:number; cover:ReactNode; inside:ReactNode; page:ReactNode;
  cloth?:string; foil?:string; paper?:string};
export function HingedBook({opening,cover,inside,page,cloth='#843c31',foil='#efc779',paper='#ffebbb'}:BookProps){
 const a=Math.PI*Math.min(1,Math.max(0,opening)),c=Math.cos(a),r=Math.sin(a);
 return <g strokeLinejoin="round">
  <rect x={-7} y={-8} width="420" height="560" rx="13" fill="#18131d" opacity=".45" transform="translate(10 14)"/>
  <rect x={-9} y={-8} width="420" height="560" rx="13" fill={cloth} stroke="#351c25" strokeWidth="5"/>
  <rect width="402" height="545" rx="6" fill="#d5ad73"/>
  {[532,536,540].map(y=><path key={y} d={'M5 '+y+'H401'} stroke="#f4dba4" strokeWidth="2"/>)}
  <rect width="402" height="530" rx="4" fill={paper}/>
  {page}
  <path d="M0 0H21V530H0Z" fill="#51291b" opacity=".1"/>
  <path d={'M0 0H'+(390*Math.max(0,c)+84*r)+' L'+(390*Math.max(0,c)+49*r)+' 530H0Z'} fill="#321621" opacity={.06+.28*r}/>
  {Math.abs(c)>.001&&<g transform={'matrix('+Math.abs(c)+' '+(c>=0?-.11:.11)*r+' 0 '+(1+.025*r)+' '+Math.min(c*400,0)+' '+(c>=0?0:-44*r)+')'}>
    <rect x="-8" y="-8" width="418" height="550" rx="11" fill={cloth} stroke="#381923" strokeWidth="5"/>
    {c>=0?<><rect x="18" y="15" width="363" height="501" rx="4" fill="none" stroke={foil} strokeWidth="3"/>
     <rect x="24" y="21" width="351" height="489" rx="4" fill="none" stroke={foil} strokeWidth="1"/>
     {cover}<path d="M8 0H28V531H8Z" fill="#300d15" opacity=".18"/></>:<>
      <rect width="400" height="530" rx="5" fill={paper}/>{inside}
      <path d="M379 0H400V530H379Z" fill="#69391f" opacity=".11"/></>}
    <rect x="-5" y="-5" width="412" height="541" rx="8" fill={c>0?'#f8d17c':'#310f16'} opacity={r*.3}/>
   </g>}
   <path d="M1 -6V537" stroke="#6a372c" strokeWidth={4+7*r}/>
 </g>
}
