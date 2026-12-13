import type {ReactNode} from 'react';

const repeat=(n:number,draw:(i:number)=>ReactNode)=>Array.from({length:n},(_,i)=><g key={i}>{draw(i)}</g>);
const ink='#152b40', butter='#fff3c5', ochre='#dc7b38';
const tr=(x:number,y:number,s=1)=>'translate('+x+' '+y+') scale('+s+')';

// The cab travels in the ground plane. Wheel rotation follows road distance in pixels.
function Taxi({x,y,zoom,d}:{x:number;y:number;zoom:number;d:number}){
 return <g transform={tr(x,y,zoom)} stroke={ink} strokeLinejoin="round" strokeWidth={4}>
  <ellipse cx="6" cy="-4" rx="290" ry="12" fill="#142738" opacity=".68"/>
  <path d="M-254 -43L-248 -99L-194 -105Q-161 -113 -107 -168Q-96 -180 -70 -180H49Q76 -181 99 -162L167 -110L237 -98Q261 -94 264 -60L254 -37L-240 -30Z" fill="#ffbd25"/>
  <path d="M-245 -62L170 -63L261 -73L256 -39L-242 -31Z" fill={ochre} stroke="none"/>
  <path d="M-241 -97L-135 -103L149 -105L236 -98" fill="none" stroke="#ffe587" strokeWidth="7"/>
  <path d="M-170 -111L-106 -164H-38V-111ZM-24 -164H52Q64 -165 82 -151L136 -111H-24Z" fill="#213d53"/>
  <path d="M-144 -117L-99 -158H-54L-98 -117ZM-15 -157H44L0 -117H-15Z" stroke="none" fill="#78aaa9"/>
  <path d="M-32 -106V-42H116L133 -108M-140 -100L-101 -42H-32" stroke="#a25524" strokeWidth="2" fill="none"/>
  <path d="M-123 -94h26M-17 -94H9" strokeLinecap="round"/>
  <path d="M-63 -182L-54 -208H13L26 -182Z" fill={butter}/>
  <text x="-19" y="-187" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink} stroke="none">TAXI</text>
  <rect x="-256" y="-91" width="32" height="22" fill="#d43c24" rx="5"/>
  <path d="M211 -95L252 -88L262 -71H235Z" fill="#fffbdb"/>
  <path d="M-261 -55h50v16h-50zM216 -54h53v14h-53z" fill="#f6da9f"/>
  <circle cx="62" cy="-76" r="22" fill={ink}/><path d="M49 -86H75M62 -86v23" stroke="#ffc334" strokeWidth="7"/>
  {repeat(2,i=><g transform={'translate('+(-167+i*337)+' -41) rotate('+d/40*57.296+')'}>
   <circle r="44" fill="#101f30"/><circle r="29" fill="#ced4bd"/><circle r="15" fill="#657883"/>
   {repeat(5,j=><circle cx="0" cy="21" r="2.7" fill={ink} transform={'rotate('+72*j+')'}/>)}
  </g>)}
 </g>
}

function Exchange({time,complete}:{time:number;complete:boolean}){
 const flag=(v:number)=>Array.from({length:27},(_,i)=>[195-i*6,103+i*1.85+v+9*Math.sin(i*.32-time*5)+v*.07*Math.sin(time*4+i*.4)].join(' '));
 return <>
 <path d="M-60 0H700V465H-60Z" fill="#a16b51"/>
 <path d="M-47 17H640V470H-47Z" fill="#865348"/>
 {repeat(5,i=><g transform={tr(i*121-21,126)}>
  <rect width="93" height="304" fill={ink}/><rect y="5" width="93" height="151" fill="#486074"/>
  {repeat(5,j=><rect y={j*29} width="93" height="6" fill="#253444"/>)}
  <path d="M31 0v160M62 0v160" stroke="#1d364a" strokeWidth="6"/>
  <rect y="167" width="93" height="17" fill="#f1b870"/>
  <path d="M7 302V236A39 39 0 0 1 85 236V302" fill="#d37936"/>
 </g>)}
 {repeat(6,i=><g transform={tr(i*121-36,96)}>
  <path d="M-24 0H24L30 326H-30Z" fill="#f9d695"/>
  <path d="M9 4H24L30 326H9Z" fill="#c68856"/>
  {repeat(5,j=><path d={'M'+(-18+j*9)+' 12v302'} stroke={j<3?'#dfac71':'#a56948'} strokeWidth="3"/>)}
  <path d="M-36 299H36V317H43V335H-43V317H-36ZM-41 -4H41V12H-41Z" fill="#f2be76" stroke="#7b4838" strokeWidth="3"/>
  <path d="M-39 11Q-25 45 -9 26H9Q25 45 39 11" fill="#ffe6ae"/>
 </g>)}
 <path d="M-92 9L269 -167L635 9V35H-92Z" fill="#ffc977" stroke="#624339" strokeWidth="6"/>
 <path d="M-29 -1L270 -141L576 -1Z" fill="#9e5b42"/>
 <path d="M-5 -7L270 -129L545 -7Z" fill="#e89a55"/>
 {repeat(9,i=><g transform={tr(65+50*i,-22,1-Math.abs(4-i)*.138)}>
  <circle cy="-69" r="12" fill="#ffdda0"/><path d="M-23 12L-16 -47L0 -59L19 -43L28 12" fill="#ffda8e"/>
  <path d="M5 -54L34 1H18Z" fill="#a66142"/>
 </g>)}
 <rect x="-85" y="29" width="715" height="61" fill="#ffd58c" stroke="#7d4c3e" strokeWidth="5"/>
 {complete?<text x="270" y="71" textAnchor="middle" fontFamily="Georgia,serif" fontWeight="bold" letterSpacing="1.3" fontSize="29" fill="#5f3b33">NEW YORK STOCK EXCHANGE</text>:repeat(16,i=><g transform={tr(i*44-57,38)}>
  <rect width="21" height="42" fill="#ce884d"/><path d="M4 3V39M11 3V39M18 3V39" stroke="#945039" strokeWidth="3"/>
 </g>)}
 {repeat(4,i=><rect x={-91-7*i} y={430+i*12} width={738+14*i} height="12" fill={i%2?'#865548':'#dc9b62'}/>)}
 <path d="M192 201V96" stroke={ink} strokeWidth="5"/>
 {repeat(13,i=><polygon points={[...flag(i*6),...flag((i+1)*6+.6).reverse()].join(' ')} fill={i%2?'#ffe7b6':'#b6422b'}/>)}
 <polygon points={[...flag(0).slice(0,13),...flag(42).slice(0,13).reverse()].join(' ')} fill="#253e5a"/>
 {repeat(12,i=><circle cx={187-(i%4)*17} cy={111+(i%4)*5+Math.floor(i/4)*13+7*Math.sin((i%4)*.85-time*5)} r="2.1" fill={butter}/>)}
 </>;
}

/** Manhattan street at first light. Reposition architecture and foreground for each deliverable. */
export function ExchangeMorning({width,height,frame=0}:{width:number;height:number;frame?:number}){
 const t=frame/30, narrow=width<height, wide=width>1600, mid=width/2;
 const curb=narrow?1055:742, road=curb+94, scale=narrow?.72:wide?1:.88;
 const left=wide?222:narrow?49:21;
 const bankX=wide?1550:narrow?741:1283;
 const u=Math.min(1,frame/133);
 const distance=264*u+985*u*u;
 const pane=(x:number,base:number,w:number,h:number,k:number,side:boolean)=><g transform={tr(x,base-h)}>
  <rect width={w} height={h} fill={['#bc8f72','#977968','#775c50','#415468','#223c52'][k]}/>
  <rect x={side?0:w*.74} width={w*.26} height={h} fill={['#ffda95','#f2b668','#d99052','#ab6346','#825043'][k]}/>
  <path d={'M-5 4H'+(w+5)+'M-1 15H'+w} stroke="#574a48" strokeWidth="6"/>
  {repeat(5,i=><rect x={i*w/5+5} y={21} width={w*.115} height={h-24} fill={side&&i===0||!side&&i===4?'#945739':'#173246'} opacity=".78"/>)}
  {repeat(Math.ceil(h/31),i=><g><rect y={26+i*31} width={w} height={6} fill="#ebc080" opacity=".38"/>
  {i%3!==1&&<rect x={5+(i*3%5)*w/5} y={34+i*31} width={w*.111} height="13" fill="#ffdf88" opacity=".78"/>}</g>)}
 </g>;
 return <>
 <defs>
  <linearGradient id="exchange-sky" x2="0" y2="1"><stop stopColor="#82bfd0"/><stop offset=".29" stopColor="#f6edcb"/><stop offset=".56" stopColor="#ffda84"/><stop offset=".78" stopColor="#f98d51"/></linearGradient>
  <linearGradient id="exchange-road" x2="0" y2="1"><stop stopColor="#a96b50"/><stop offset=".4" stopColor="#405569"/><stop offset="1" stopColor="#132a40"/></linearGradient>
  <radialGradient id="exchange-glow"><stop stopColor="#fff6bd"/><stop offset="1" stopColor="#fff2b3" stopOpacity="0"/></radialGradient>
 </defs>
 <rect width={width} height={height} fill="url(#exchange-sky)"/>
 <circle cx={mid-6} cy={curb-82} r="269" fill="url(#exchange-glow)"/>
 <circle cx={mid-6} cy={curb-77-10*u} r={narrow?104:85} fill="#fffbd8"/>
 {repeat(7,i=><path transform={tr(mid+(i%2?1:-1)*(323+i*39)+t*(5+i),46+i*74,.45+.11*i)} fill={butter} opacity=".73" d="M-202 7L-89 0Q-58 -28 -16 -9Q6 -22 35 -4L153 3Z"/>)}
 {repeat(23,i=>{let j=i-11,h=71+Math.abs(j)*9+Math.sin(i*7.8)*31;return <g transform={tr(mid+j*64-t*2,curb-h)}>
  <path d={`M-38 ${h}V0H-23V-18H9V-9H34V${h}`} fill={i%3===0?'#9b8174':'#d18d61'}/>
  {repeat(5,k=><rect x="-32" y={k*22+8} width="58" height="6" fill="#ffc678"/>)}</g>})}
 {repeat(2,j=><g transform={tr(mid+(j?1:-1)*(narrow?200:289)-u*23,curb,narrow?.77:.55)}>
  {pane(-70,0,143,186,j,true)}{pane(-46,-182,94,46,j,true)}
  <path d="M-30 -228H30L0 -285Z" fill="#557180"/><path d="M0 -275V-312" stroke={ink} strokeWidth="3"/>
 </g>)}
 {repeat(4,i=><g transform={tr(mid+(i-2)*51+t*27-(wide?138:narrow?66:119),curb-144-(i%3)*12-6*Math.sin(t*2+i),.73+i*.05)}>
  <path d={`M-17 ${-7-7*Math.sin(t*8+i)}Q-5 -6 0 3Q7 -6 17 ${-7-7*Math.sin(t*8+i)}`} fill="none" stroke={ink} strokeWidth="3"/></g>)}
 <g transform={tr(left-24*u,curb,narrow?.62:scale)}>
  {pane(273,0,109,210,1,false)}{pane(136,0,169,396,2,false)}
  {pane(72,0,108,481,3,false)}{pane(-68,0,160,narrow?566:667,3,false)}
  {pane(-369,0,313,narrow?672:917,4,false)}
  {repeat(6,i=><path d={`M-388 ${-i*125}l342 15v12h-342Z`} fill="#122b44"/>)}
 </g>
 <g transform={tr(bankX-14*u,curb,narrow?.57:scale)}>
  {pane(45,0,137,narrow?574:680,1,true)}{pane(177,0,185,narrow?688:842,3,true)}{pane(333,0,222,narrow?737:1000,4,true)}
  <g transform="translate(-45 -372) skewY(-7) scale(.9 .79)"><Exchange time={t} complete={narrow}/></g>
 </g>
 <rect y={curb} width={width} height={height-curb} fill="url(#exchange-road)"/>
 <path d={`M0 ${curb}h${width}v18H0ZM0 ${curb+39}H${width}v7H0Z`} fill={ink}/>
 {repeat(15,i=><path d={`M${mid+(i-7)*84} ${road+32}h47l${(i-6.4)*116} 350h-117Z`} fill="#f6c584" opacity=".35"/>)}
 {repeat(57,i=><path d={`M${mid+Math.sin(i*21)*(10+i*7)} ${curb+27+i*6}h${26+(i*71)%132}`} stroke={i%3?'#ffc46c':'#fff4ab'} strokeWidth={i%5+1} opacity={.9-i*.013}/>)}
 <g transform={tr(left+(wide?113:70)-15*u,curb+48,narrow?.78:wide?.90:.81)}>
  <path d="M0 0V-414" stroke={ink} strokeWidth="18"/><path d="M4 0V-414" stroke="#b5744d" strokeWidth="4"/>
  <path d="M-16 -8V-81L-10 -108H10L16 -81V-8Z" fill={ink}/>
  <circle cy="-411" r="14" fill={ink}/>
  <g transform="skewY(-6)"><rect x="-60" y="-366" width="278" height="74" rx="7" stroke={ink} strokeWidth="8" fill="#114746"/>
  <rect x="-54" y="-360" width="266" height="62" rx="4" stroke="#f9e6b0" strokeWidth="3" fill="none"/>
  <text x="79" y="-311" fill="#fff5d5" fontFamily="Arial" fontWeight="bold" textAnchor="middle" fontSize="48">WALL ST</text></g>
  <rect x="-36" y="-274" width="74" height="161" rx="15" fill="#e89b3b" stroke={ink} strokeWidth="6"/>
  {repeat(3,i=><circle cy={-243+i*50} r="20" stroke={ink} strokeWidth={6} fill={i===0&&frame>=85?'#ff5034':i===2&&frame<85?'#77fbb0':'#32404b'}/>)}
 </g>
 <g opacity=".42" transform={tr(mid-(narrow?72:205)+distance,road+16+(narrow?108:0),narrow?1.33:.94)}>
 {repeat(17,i=><path d={`M${-203+Math.cos(i*3+t*5)*28+i*8} ${i*5}h${402-16*i+Math.sin(i*31)*45}`} stroke={i%3?'#ef9425':'#ffe373'} opacity={1-i/17} strokeWidth="3"/>)}
 </g>
 <Taxi x={mid-(narrow?72:205)+distance} y={road+11+(narrow?108:0)} zoom={narrow?1.33:.94} d={distance}/>
 </>;
}
