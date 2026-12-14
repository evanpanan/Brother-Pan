/** Show what a regular OHLC candle retains when an ordered intraday trace is folded.
 * Supply observed prints or a disclosed example in time order. No reconstruction from OHLC.
 * Coordinates are local to a width × height chart. Caller supplies labels and currency. */
export type Print = readonly [time: number, price: number];
type Props = {points: readonly Print[]; width: number; height: number; min: number; max: number;
  until?: number; fold?: number; rising?: string; falling?: string; weight?: number; bodyWidth?: number};
export function ohlc(points: readonly Print[]) {
 if (points.length < 2 || points.some(([time, price], i) => !Number.isFinite(time) ||
     !Number.isFinite(price) || (i > 0 && time <= points[i-1][0]))) throw new RangeError('Use time-ordered finite prices');
 let high=points[0][1],low=high;
 for (const [,price] of points){high=Math.max(high,price);low=Math.min(low,price)}
 return {open:points[0][1],high,low,close:points[points.length-1][1]};
}
const norm=(x:number)=>Math.min(1,Math.max(0,x));
export function IntradayFold({points,width,height,min,max,until=1,fold=0,rising='#51e3b2',
 falling='#ff725b',weight=9,bodyWidth=84}: Props) {
 const bar=ohlc(points);
 if (!(width>0 && height>0 && max>min && bar.low>=min && bar.high<=max && weight>0 &&
  bodyWidth>0 && bodyWidth<=width && [width,height,min,max,weight,until,fold].every(Number.isFinite))) throw new RangeError('Check chart window, scale and progress');
 const first=points[0][0],last=points[points.length-1][0],cursor=first+norm(until)*(last-first);
 const q=until>=1?norm(fold):0;
 const x=(time:number)=>width*(.5*q+(1-q)*(time-first)/(last-first));
 const y=(price:number)=>height*(max-price)/(max-min);
 const color=bar.close>=bar.open?rising:falling,mid=width/2;
 const visible=norm((q-.58)/.42);
 return <g>
  {q<1&&<g opacity={1-visible}>{points.slice(1).map(([t,price],i)=>{
    const [from,a]=points[i];
    if(cursor<=from)return null;
    const p=norm((cursor-from)/(t-from));
    const end=x(from+(t-from)*p),level=y(a+(price-a)*p);
    const c=price>=a?rising:falling;
    return <g key={i}><line x1={x(from)} y1={y(a)} x2={end} y2={level} stroke={c} strokeWidth={weight} strokeLinecap="round"/>
      {cursor<=t&&until<1&&<circle cx={end} cy={level} r={weight*1.36} fill="white" stroke={c} strokeWidth={weight*.55}/>}</g>
  })}</g>}
  {visible>0&&<g opacity={visible}>
   <line x1={mid} x2={mid} y1={y(bar.high)} y2={y(bar.low)} strokeWidth={weight} stroke={color}/>
   <rect x={mid-bodyWidth*visible/2} width={bodyWidth*visible} y={Math.min(y(bar.open),y(bar.close))-(bar.open===bar.close?weight/2:0)}
    height={bar.open===bar.close?weight:Math.abs(y(bar.close)-y(bar.open))} fill={color}/>
  </g>}
 </g>
}

