import type {ReactNode} from 'react';

export const colors={ink:'#163731',shadow:'#253a33',gold:'#f5c963',light:'#fff0cd',sea:'#4b837c',leaf:'#87a779',red:'#af5240',blue:'#c0d9dd'};
export function CrowdPerson({x,y,step,coat=colors.blue,scale=1,face=1,skin='#efbc91'}:{x:number;y:number;step:number;coat?:string;scale?:number;face?:1|-1;skin?:string}){
 const wave=Math.sin(step), body=Math.abs(wave)*-6;
 return <g transform={`translate(${x} ${y+body}) scale(${scale*face} ${scale})`} stroke={colors.ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
  <ellipse cx="0" cy="4" rx="61" ry="9" opacity=".2" fill={colors.ink} stroke="none"/>
  {[-1,1].map((s,i)=><g key={s} transform={`rotate(${wave*s*23},${22*s},-95)`}>
   <path d={`M${s*21} -102v62l${s*6} 35`} stroke={i?'#3b5f57':'#315550'} strokeWidth="20" fill="none"/>
   <path d={`M${s*27-10} -5h30`} stroke="#22352f" strokeWidth="13"/>
  </g>)}
  <path d="M-47-164q3-32 47-32t47 30l-8 75h-78Z" fill={coat}/>
  <path d="M-25-186 1-157l25-29M3-155v48" fill="none" strokeOpacity=".62"/>
  {[-1,1].map(s=><g key={s} transform={`rotate(${wave*s*-27},${s*45},-166)`}>
    <path d={`M${s*42} -168q${s*12} 17 ${s*14} 57`} fill="none" stroke={colors.ink} strokeWidth="24"/>
    <path d={`M${s*42} -168q${s*12} 17 ${s*14} 57`} fill="none" stroke={coat} strokeWidth="15"/>
    <circle cx={s*57} cy="-108" r="10" fill={skin}/>
  </g>)}
  <path d="M-15-191v-34h30v34" fill={skin}/>
  <ellipse cx="-40" cy="-238" rx="10" ry="15" fill={skin}/>
  <path d="M-39-259q0-42 39-43 42 0 43 49v14q-4 47-43 48-40-1-40-52Z" fill={skin}/>
  <path d="M-46-244q-11-35 4-54Q-24-322 7-318q35 2 44 25 4 10 0 33l-16-23-13 12-13-17-20 18-10-14-13 29Z" fill="#273d32"/>
  <path d="M-17-245h1m32 0h1m-25 22q10 9 21-1" strokeWidth="5" fill="none"/>
 </g>;
}
export function Bill({x,y,scale=1,angle=0,children}:{x:number;y:number;scale?:number;angle?:number;children?:ReactNode}){
 return <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${angle})`}>
  <rect x="-109" y="-58" width="230" height="118" rx="12" fill={colors.ink} opacity=".25"/>
  <rect x="-116" y="-64" width="232" height="116" rx="10" fill="#e4bc65" stroke={colors.ink} strokeWidth="5"/>
  <rect x="-102" y="-50" width="204" height="88" rx="5" fill="#f6d570" stroke="#9e743e" strokeWidth="3"/>
  <path d="M-91-31h33m115 48h33" stroke="#8d6d3e" strokeWidth="4"/>
  {children}
 </g>;
}
export function HouseFront({x,y,scale=1,shop=false,light=1}:{x:number;y:number;scale?:number;shop?:boolean;light?:number}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={colors.ink} strokeWidth="7" strokeLinejoin="round">
  <path d="M-227-236H231V2H-227Z" fill={shop?'#b7b999':'#c5b486'}/>
  <path d="M-242-233 0-385 246-233Z" fill={shop?'#b86749':'#447768'}/>
  <path d="M-27 1v-164h131V1" fill="#305454"/>
  <rect x="-188" y="-166" width="131" height="109" rx="4" fill="#f8d285" opacity={.48+.52*light}/>
  <path d="M-123-164v105m-65-52h131" fill="none"/>
  <rect x="131" y="-154" width="61" height="91" fill="#9bb6a3"/>
  {shop&&<><path d="M-222-223H226l35 64q-21 34-52 0-25 31-55 0-25 31-54 0-27 31-55 0-25 31-53 0-25 31-54 0-27 31-56 0-29 34-51 0Z" fill="#e7aa5c"/><path d="M-123-223v65m108-65v65m111-65v65m109-65v65" stroke="#fff0ce" strokeWidth="13" opacity=".55"/></>}
 </g>;
}
