import type {Frame} from './Film';
import {V} from './library/theme';
import {example} from './episode.json';
import brand from '../brand.json';

const wide=brand.format.orientation==='landscape';

const {buy,sell,shares}=example;
const price=(cents:number)=>'$'+(cents/100).toFixed(2);
const total=(cents:number)=>'$'+(shares*cents/100).toLocaleString('en-US');
const steel='#192c42', brass='#f9bf57', paper='#fff7df', red='#bf312b', black='#251d2b';
export const colors={ink:steel,accent:red,background:'#f6d993'};
const range=(n:number)=>Array.from({length:n},(_,i)=>i);

function Backdrop({blue=false}:{blue?:boolean}){
  if(wide)return <>
    <rect width={1920} height={1080} fill={blue?'#172b41':colors.background}/>
    {blue?<g>
      <path d="M0 251H1920V810H0Z" fill="#223c55"/>
      {[327,716].map(y=><g key={y}>
        <path d={`M0 ${y}h1920`} stroke="#112438" strokeWidth={57}/>
        <path d={`M0 ${y}h1920`} stroke="#40627a" strokeWidth={10} strokeDasharray="6 17"/>
      </g>)}
    </g>:<g>
      <path d="M0 0H1660L0 685Z" fill="#ffe9b7"/>
      <path d="M1920 330V1080H0V914Z" fill="#ecb362"/>
      <path d="M0 848L1920 264M0 870L1920 286" stroke="#d89d48" strokeWidth={5}/>
    </g>}
  </>;
  return <>
    <rect width={1080} height={1920} fill={blue?'#172b41':colors.background}/>
    <path d="M0 0H1080L0 732ZM0 1477L1080 810V1212L0 1840Z" fill={blue?'#213954':'#ffe9b7'}/>
    <path d="M0 1490L1080 830M0 1522L1080 862M0 1554L1080 894" stroke={blue?'#2f4760':'#d6a355'} strokeWidth={4}/>
  </>;
}

function Note(){
  return <g stroke="#113933" strokeWidth={5} fill="#8bd5a6" strokeLinejoin="round">
    <rect x="-116" y="-59" width="232" height="118" rx="10"/>
    <path d="M-85-45H85Q85-28 101-28V28Q85 28 85 45H-85Q-85 28-101 28V-28Q-85-28-85-45Z" fill="#bceabc"/>
    <circle r="34" fill="#3c8869"/>
    <path d="M11-12Q0-22-10-12Q-15-3 0 0T10 12Q0 21-12 13M0-22V22" fill="none" stroke={paper} strokeLinecap="round"/>
    {[-1,1].map(k=><path key={k} d={`M${60*k} 0h${12*k}`} strokeWidth={9} strokeLinecap="round"/>)}
  </g>;
}

function Certificate({ink}:{ink:number}){
  return <g>
    <rect x={-202} y={-74} width={404} height={148} rx={8} fill={paper} stroke={steel} strokeWidth={5}/>
    {[-173,173].map(x=>range(4).map(i=><circle key={x+'-'+i} cx={x} cy={i*31-46} r={8} fill={steel}/>))}
    <path d="M-140-49H140M-140 49H140" stroke="#cb8430" strokeWidth={4}/>
    <text y={25} fontSize={70} fill={steel} opacity={ink}>{shares} 股</text>
  </g>;
}

function Wheel({x,y,rotation}:{x:number;y:number;rotation:number}){
  return <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
    <circle r={54} fill="#9b613b" stroke={black} strokeWidth={7}/>
    {range(12).map(i=><path key={i} d="M0-45v12" transform={`rotate(${i*30})`} stroke={brass} strokeWidth={11}/>)}
    <circle r={20} fill={brass} stroke={black} strokeWidth={5}/>
    <path d="M-12 0H12" stroke={black} strokeWidth={5}/>
  </g>;
}

// Local zero is the price lock, not the first frame of the lever's travel.
function Buy({t,still=false}:{t:number;still?:boolean}){
  const feed=still?0:V(t,-31,-1),press=V(t,-16,0)-V(t,9,39),eject=V(t,2,43);
  return <>
    <ellipse cx={542} cy={1104} rx={360} ry={29} fill="#ab672e" opacity={.45}/>
    <g transform={`translate(${216+feed*318} 1001) scale(.82)`}>
      {[-19,-9,1].map(a=><g key={a} transform={`rotate(${a*(1-feed)} 96 0)`}><Note/></g>)}</g>
    <rect x="321" y="756" width="464" height="350" rx="56" fill="#843336" stroke={black} strokeWidth={8}/>
    <path d="M351 823Q366 735 411 735H710Q752 735 772 828L792 1015Q794 1075 733 1075H393Q326 1075 333 1015Z"
      fill="#e04e36" stroke={black} strokeWidth={7}/>
    <path d="M369 829Q384 755 418 755H693" stroke="#ffab68" strokeWidth="12" fill="none" strokeLinecap="round"/>
    <path d="M774 1014L829 820" stroke={black} strokeWidth={31} transform={`rotate(${press*13} 774 1014)`}/>
    <g transform={`rotate(${press*13} 774 1014)`}>
      <path d="M774 1014L829 820" stroke="#f5bf73" strokeWidth={15}/>
      <circle cx="829" cy="820" r="37" fill={red} stroke={black} strokeWidth={7}/>
      <path d="M805 813q4-15 19-17" fill="none" stroke="#ffbb8e" strokeWidth={7} strokeLinecap="round"/>
    </g>
    <Wheel x={759} y={1010} rotation={press*126}/>
    <Wheel x={363} y={1010} rotation={feed*252+eject*180}/>
    <rect x="377" y="800" width="366" height="130" fill={brass} stroke={black} strokeWidth="7" rx="19"/>
    <rect x="391" y="815" width="338" height="99" rx="10" fill={steel}/>
    <text x="560" y={t<0?887:892} fill={paper} fontSize={t<0?52:71}>{t<0?'买入单价':price(buy)}</text>
    {range(8).map(i=><rect key={i} x={444+i*30} y={966} width={13} height={47} rx={6} fill={i<8*eject?brass:black}/>)}
    <rect x="295" y="1048" rx="19" width="513" height="64" stroke={black} strokeWidth={7} fill="#853239"/>
    <path d="M332 1083H763" stroke={black} strokeWidth={19} strokeLinecap="round"/>
    <clipPath id="out"><rect x="300" y="1081" width="488" height="231"/></clipPath>
    <g clipPath="url(#out)"><g transform={`translate(545 ${994+eject*226+V(t,43,61)*6})`}><Certificate ink={V(t,26,31)}/></g></g>
  </>;
}

function Sell({t}:{t:number}){
  const pull=V(t,-28,0),cash=V(t,2,35);
  return <>
    <text x={wide?530:510} y={wide?177:435} fontSize={t<0?67:82} fill={paper}>{t<0?'现在的买方报价':'买方出价 '+price(sell)}</text>
    {wide&&<path d="M887 148H1030L1000 120M1030 148L1000 176" fill="none" stroke={brass}
      strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={V(t,-26,0)}/>}
    <g transform={wide?'translate(182 -549) scale(1.54)':undefined}>
    <rect x="107" y="531" width="796" height="335" rx="62" fill="#42647e" stroke={black} strokeWidth="9"/>
    <path d="M127 778V599Q127 550 191 550H814" stroke="#8eafbf" strokeWidth="8" fill="none" strokeLinecap="round"/>
    <path d="M210 690H797" stroke="#192834" strokeWidth="236" strokeLinecap="round"/>
    <path d="M132 689H803" stroke="#495b5c" strokeWidth="5" strokeDasharray="7 16"/>
    <clipPath id="entry"><rect x={100} y={538} width={400} height={307}/></clipPath>
    <g clipPath="url(#entry)"><g transform={`translate(${298+pull*386} 695) scale(.86)`}><Certificate ink={1-V(t,-26,-21)}/></g></g>
    <clipPath id="payout"><rect x={524} y={509} width={393} height={390}/></clipPath>
    <g clipPath="url(#payout)">{[1,-1,0].map((k,i)=>{
      const p=V(t,1+i*6,34+i*6);
      return <g key={k} transform={`translate(${395+p*335} ${692+k*p*83}) rotate(${k*21*p})`}><Note/></g>;
    })}</g>
    <rect x="467" y="582" width="90" height="204" rx="25" fill={brass} stroke={black} strokeWidth="6"/>
    {[-1,1].map(k=><Wheel key={k} x={512} y={690+112*k} rotation={k*(pull*250+cash*190)}/>)}
    </g>
    {t>=21&&<text x={wide?1390:510} y={wide?177:1002} fontSize={wide?82:66} fill="#bceabc">收回 {total(sell)}</text>}
  </>;
}

function Stamp({t}:{t:number}){
  return <>
    {t>=0&&<g transform="rotate(-4 512 861)">
      <rect x="264" y="790" width="496" height="145" rx="10" stroke={red} strokeWidth="10" fill="none"/>
      <path d="M341 856h67" stroke={red} strokeWidth={15}/>
      <text x="554" y="905" fill={red} fontSize={118}>{total(buy-sell)}</text>
    </g>}
    {t>=-15&&t<0&&<g transform={`translate(512 860) scale(${V(t,-16,-2)})`}>
      <rect x="-255" y="-89" width="510" height="178" fill={red} rx="27" stroke={black} strokeWidth="8"/>
      <ellipse rx="155" ry="65" fill="#502d27" stroke={black} strokeWidth="6"/>
      <ellipse cy="-19" rx="134" ry="49" fill="#91634a"/>
    </g>}
  </>;
}

function WideReceipt({t,feed,cut}:{t:number;feed:number;cut:number}){
  return <>
    <rect width={1920} height={1080} fill="#603d33"/>
    {range(10).map(i=><path key={i} d={`M${-400+270*i} 1080l360-1080`} stroke="#50332f" strokeWidth={9}/>)}
    <rect x={172} y={130} width={1600} height={302+feed*401} fill={black} opacity=".5"/>
    <rect x={160} y={115} width={1600} height={302+feed*401} fill={paper}/>
    <path d="M139 108H1781" stroke={black} strokeWidth={62} strokeLinecap="round"/>
    <path d="M139 96H1781" stroke={brass} strokeWidth={18} strokeLinecap="round"/>
    <path d={`M989 159V${382+feed*365}`} stroke="#b7a285" strokeWidth={5} strokeDasharray="14 13"/>
    {[['买入付款',total(buy)],['卖出收款',total(sell)]].map(([label,num],i)=>
      <g key={label} fill={steel} fontSize={68} opacity={i===0?1:V(t,-37,-31)}>
        <text x={250} y={362+i*159} textAnchor="start">{label}</text>
        <text x={918} y={362+i*159} textAnchor="end">{num}</text>
      </g>)}
    <text x={1360} y={348} fontSize={74} fill={steel} opacity={V(t,-27,-20)}>{price(buy-sell)} × {shares} 股</text>
    <g transform="translate(1360 545) scale(1.20) translate(-512 -860)"><Stamp t={t}/></g>
    {feed===1&&<path d="M160 792H1760" stroke="#ae9070" strokeWidth={7} strokeDasharray="8 10"/>}
    <path d={`M160 792h${1600*cut}`} stroke="#603d33" strokeWidth={15}/>
    {cut>0&&cut<1&&<g transform={`translate(${185+1550*cut} 792)`}>
      <circle r={33} fill="#94b1ba" stroke={black} strokeWidth={6}/><circle r={13} fill={brass}/>
    </g>}
  </>;
}

function Settle({t}:{t:number}){
  const feed=V(t,-51,-17),cut=V(t,7,40);
  if(wide)return <WideReceipt t={t} feed={feed} cut={cut}/>;
  return <>
    <rect width={1080} height={1920} fill="#603d33"/>
    {range(8).map(i=><path key={i} d={`M${-770+300*i} 1920l640-1920`} stroke="#50332f" strokeWidth={10}/>)}
    <rect x="149" y="278" width="738" height={215+feed*560} fill={black} opacity=".5"/>
    <rect x="135" y="254" width="738" height={216+feed*555} fill={paper}/>
    <path d="M100 253h814" stroke={black} strokeWidth={48} strokeLinecap="round"/>
    <path d="M101 241H912" stroke={brass} strokeWidth={15} strokeLinecap="round"/>
    {[['买入付款',total(buy)],['卖出收款',total(sell)]].map(([label,num],i)=>
      <g key={label} fill={steel} fontSize={58} opacity={i===0?1:V(t,-39,-32)}>
        <text x={190} y={402+i*112} textAnchor="start">{label}</text>
        <text x={814} y={402+i*112} textAnchor="end">{num}</text>
      </g>)}
    {t>=-32&&<path d="M181 579H825" stroke={steel} strokeDasharray="14 9" strokeWidth="5"/>}
    <text x="506" y="685" fill={steel} fontSize={63} opacity={V(t,-27,-20)}>{price(buy-sell)} × {shares} 股</text>
    <Stamp t={t}/>
    {feed===1&&<path d="M137 1001H871" stroke="#ae9070" strokeWidth="7" strokeDasharray="8 10"/>}
    <path d={`M135 1001h${738*cut}`} stroke="#603d33" strokeWidth={15}/>
    {cut>0&&cut<1&&<g transform={`translate(${163+685*cut} 1001)`}>
      <circle r="30" fill="#94b1ba" stroke={black} strokeWidth="6"/><circle r="11" fill={brass}/>
    </g>}
  </>;
}

export function Art({beat,frame}:Frame){
  const t=frame-beat.hit;
  if(!['buy/1','sell/1','gap/1'].includes(beat.id))throw new Error('Unknown rehearsal shot '+beat.id);
  return <g textAnchor="middle" fontFamily="Head">
    {beat.id==='buy/1'?<><Backdrop/><g transform={wide?'translate(748 -650) scale(1.15)':undefined}><Buy t={t}/></g></>:
     beat.id==='sell/1'?<><Backdrop blue/><Sell t={t}/></>:<Settle t={t}/>}
  </g>;
}
export function CoverArt({layout}:{layout:"portrait"|"landscape"}){
  const tall=layout==="portrait";
  return <g transform={tall?"translate(54 99) scale(.9)":"translate(396 132) scale(.6)"} textAnchor="middle" fontFamily="Head"><Buy t={60} still/></g>;
}
