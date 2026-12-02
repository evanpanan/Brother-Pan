const ink='#133c32', cream='#fff5da', paper='#f6efde';
const mutedGold='#e3cb96', graphite='#574b36';

/** Set x/y from the path and roll in degrees to animate the wheels. */
export function NewspaperBicycle({x,y,roll}:{x:number;y:number;roll:number}){
 return <g transform={`translate(${x} ${y})`}>
  <ellipse cy="82" rx="204" ry="23" fill={ink} opacity=".21"/>
  {[-112,113].map((x,i)=> <g key={x} transform={`translate(${x} 3) rotate(${roll})`}>
    <circle r="76" fill="none" stroke={ink} strokeWidth="8"/>
    <circle r="65" fill="none" stroke={cream} opacity=".65" strokeWidth="2"/>
    {Array.from({length:6},(_,j)=><path key={j} d="M0-62v124" stroke="#694b38" strokeWidth="2" transform={`rotate(${j*30+i*12})`}/>)}
    <circle r="7" fill={ink}/>
  </g>)}
  <path d="M-111 1-62-95 30-17-111 1-23 10l50-18 57-112 29 121m-31-118 31-30-33-22m-138 81-15-42m-28 0h52" stroke={ink} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M-114-78h61l-15-60h-66Z" fill={mutedGold} stroke={ink} strokeWidth="5"/>
  <path d="M-124-142-95-163-57-149-56-125H-122Z" fill={paper} stroke={graphite} strokeWidth="4"/>
  <path d="m-113-143 41 7m-38-2 27 5" stroke={graphite} strokeWidth="2"/>
  <circle cx="-22" cy="10" r="19" fill={cream} stroke={ink} strokeWidth="5"/>
  <path d="M-22 10-2 31h23" stroke={ink} strokeWidth="5" fill="none" strokeLinecap="round"/>
 </g>;
}
