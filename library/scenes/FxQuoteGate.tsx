// Original SVG prop. Mount inside an SVG and pass local animation time in seconds.
const ink = '#152f2c';
const gold = '#f0bc65';
const cream = '#fff1cd';
const red = '#b24d34';

export function FxQuoteGate({x,y,t,rate,reverse=false,light=false}:{x:number;y:number;t:number;rate:string;reverse?:boolean;light?:boolean}){
 return <g transform={`translate(${x} ${y})`}>
   <path d="M-172 86v-238q0-49 48-49h248q48 0 48 49V86h-47v-210H-125V86Z" fill={light?'#628374':'#a2b299'} stroke={ink} strokeWidth="8"/>
   <rect x="-133" y="-172" width="266" height="60" rx="8" fill={ink}/>
   <text x="0" y="-132" textAnchor="middle" fontFamily="Headline, PingFang SC, sans-serif" fontWeight="700" fontSize="39" fill={cream}>{rate}</text>
   <path d={`M-111 ${-97+((t*56)%163+163)%163}h222`} stroke={gold} strokeWidth="4" opacity=".64"/>
   <g transform={reverse?'scale(-1 1)':undefined}><path d="M-65 122H65L43 103m22 19-22 19" stroke={light?red:gold} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none"/></g>
 </g>;
}
