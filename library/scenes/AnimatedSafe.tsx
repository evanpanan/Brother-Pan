// Original SVG prop. Pass local time in seconds and door progress from 0 to 1.
const ink = '#152f2c';
const cream = '#fff1cd';

export function AnimatedSafe({x,y,scale=1,t=0,state=0,text='资金池'}:{x:number;y:number;scale?:number;t?:number;state?:number;text?:string}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`}>
   <path d="M-204-160h388l77 38v369H-204Z" fill="#29463d" stroke={ink} strokeWidth="6"/>
   <path d="M-199-151h376v383h-376Z" fill="#63816d" stroke={ink} strokeWidth="9"/>
   <rect x="-180" y="-131" width="340" height="344" rx="19" fill="#273c39" stroke="#93a791" strokeWidth="5"/>
   {[0,1,2,3].map((i)=>{
    const h=36+24*i, drop=16*i*state;
    return <path key={i} d={`M${-140+i*67} ${175-h+drop}h55v${h-drop}h-55Z`} fill={i%2?'#c5ae7d':'#aa875d'} stroke={ink} strokeWidth="3"/>;
   })}
   <g transform={`translate(${-175+322*state} 0) scale(${1-.86*state} 1)`}>
    <rect x="0" y="-128" width="331" height="338" rx="17" fill="#8b9a7d" stroke={ink} strokeWidth="8"/>
    <rect x="14" y="-111" width="302" height="305" rx="13" fill="#788e79" stroke="#b0bc9c" strokeWidth="4"/>
    <text x="166" y="-57" textAnchor="middle" fontFamily="Headline, Head, PingFang SC, sans-serif" fontWeight="750" fontSize="32" fill={cream}>{text}</text>
    <g transform={`translate(145 40) rotate(${t*48+96*state})`}>
     <circle r="58" fill="#d8be87" stroke={ink} strokeWidth="6"/>
     <path d="M-39 0h78M0-39v78m-27-66 55 55m0-55-55 55" stroke={ink} strokeWidth="6" strokeLinecap="round"/>
     <circle r="11" fill={ink}/>
    </g>
    <path d="M273-44v161" stroke="#cbbc85" strokeWidth="13" strokeLinecap="round"/>
   </g>
 </g>;
}
