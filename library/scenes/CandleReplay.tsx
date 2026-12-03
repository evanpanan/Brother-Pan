import {useId} from 'react';

export type Candle = {date:string;open:number;high:number;low:number;close:number;volume:number};
type ReplayProps = {bars:Candle[];cursor:number;baseline:number;windowSize:number;min:number;max:number;digits?:number};
const bound=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;
export function price(value:number,digits=0){
 return value.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
}

/** Frame-driven OHLC and volume replay. The partial bar grows from its open. */
export function CandleReplay({bars,cursor,baseline,windowSize,min,max,digits=0}:ReplayProps){
 const clip=useId().replace(/:/g,'');
 const left=113,right=808,top=626,bottom=1020,volEnd=1137;
 const span=Math.max(1,max-min);
 const at=bound(cursor,0,bars.length-1);
 const active=Math.round(at);
 const start=bound(at-windowSize+2,0,Math.max(0,bars.length-windowSize));
 const spacing=(right-left)/windowSize;
 const x=(i:number)=>left+spacing*(i-start+.55);
 const y=(v:number)=>bottom-(v-min)/span*(bottom-top);
 const vmax=Math.max(1,...bars.map(c=>c.volume));
 const ticks=Array.from({length:5},(_,i)=>max-span*i/4);
 const pos=bound(x(active),left,right);
 const markerColor=bars[active].close>=bars[active].open?'#92deb1':'#ffa183';
 return <g aria-label="蜡烛图与成交量">
  <defs><clipPath id={clip}><rect x={left} y={top-4} width={right-left} height={volEnd-top+9}/></clipPath></defs>
  <rect x="95" y="599" width="873" height="557" rx="17" fill="#102b32" stroke="#436f66" strokeWidth="3"/>
  {ticks.map((value,i)=><g key={i}><path d={`M${left} ${y(value)}H${right}`} stroke="#3c625f" strokeWidth="2"/><text x="830" y={y(value)+10} fontFamily="Head" fontSize="26" fill="#a6c6b9">{price(value,digits)}</text></g>)}
  <g clipPath={`url(#${clip})`}>
   {Array.from({length:8},(_,i)=><path key={i} d={`M${left+i*(right-left)/7} ${top}V${volEnd}`} stroke="#2b4b4d" strokeWidth="2"/>)}
   {baseline>=min&&baseline<=max&&<path d={`M${left} ${y(baseline)}H${right}`} stroke="#e9bd70" strokeWidth="2.5" strokeDasharray="9 6"/>}
   <path d={`M${left} 1042H${right}`} stroke="#648d80" strokeWidth="2"/>
   <rect x={pos-spacing*.44} y={top} width={spacing*.88} height={volEnd-top} fill={markerColor} opacity=".09"/>
   {bars.map((c,i)=>{
    const progress=bound(at-i+1,0,1);
    if(progress<=0||x(i)<left-spacing||x(i)>right+spacing)return null;
    const color=c.close>=c.open?'#83d7a5':'#ef866d';
    const body=Math.max(4,spacing*.61);
    const finish=lerp(c.open,c.close,progress);
    const high=lerp(c.open,c.high,progress),low=lerp(c.open,c.low,progress);
    const h=c.volume/vmax*79*progress;
    return <g key={c.date} opacity={.60+.40*progress}>
     <path d={`M${x(i)} ${y(high)}V${y(low)}`} stroke={color} strokeWidth={Math.max(2,body*.14)}/>
     <rect x={x(i)-body/2} y={Math.min(y(c.open),y(finish))} width={body} height={Math.max(3,Math.abs(y(c.open)-y(finish)))} fill={color} rx="1.4"/>
     <rect x={x(i)-body/2} y={volEnd-h} width={body} height={h} fill={color} opacity=".58"/>
    </g>;
   })}
   <path d={`M${pos} ${top}V${volEnd}`} stroke={markerColor} opacity=".62" strokeWidth="2" strokeDasharray="5 7"/>
  </g>
  <text x="830" y="1096" fontFamily="Head" fontSize="26" fill="#a6c6b9">成交量</text>
 </g>;
}
