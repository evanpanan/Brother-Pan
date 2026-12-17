import {useId, type ReactNode} from 'react';

/** 台秤 900 × 580。托盘中心 (450,132) 随受力下沉 0–20 像素。
 * children 原点随托盘中心移动。读数由使用者核实，未提供不显示示例重量。
 * load 为受力进度。confirmed 只表示称量过程稳定，不表示校准合格。 */
export function WeighScale({load=0,readout='',confirmed=false,children}:{
  load?:number;readout?:string;confirmed?:boolean;children?:ReactNode;
}){
 const id='scale'+useId().replace(/\W/g,'');
 if(!Number.isFinite(load)||load>1||load<0||Array.from(readout).length>7) throw new RangeError('受力进度为 0 到 1，屏幕最多 7 字');
 const steel='url(#'+id+'steel)',shade='url(#'+id+'shade)';
 return <g data-role="weigh-scale">
 <defs><linearGradient id={id+'steel'}><stop stopColor="#32415b"/><stop offset=".09" stopColor="#bacfde"/><stop offset=".22" stopColor="#f9fdfe"/><stop offset=".44" stopColor="#74909e"/><stop offset=".64" stopColor="#a6c2ce"/><stop offset=".87" stopColor="#f4fafa"/><stop offset="1" stopColor="#405366"/></linearGradient>
 <linearGradient id={id+'shade'} x2="0" y2="1"><stop stopColor="#c1dfec"/><stop offset=".74" stopColor="#ecf7f9"/><stop offset="1" stopColor="#789aae"/></linearGradient></defs>
 {[112,669].map(x=><rect key={x} x={x} y={490} width={122} height={70} rx={20} fill="#122438"/>)}
 <rect x={18} y={214} width={864} height={312} rx={68} fill="#152539"/>
 <rect x={18} y={207} width={864} height={302} rx={68} fill={steel}/>
 <rect x={27} y={197} width={866} height={261} rx={63} fill={shade}/>
 <path d="M87 289Q63 292 45 319V270Q48 207 116 197H799Q863 197 876 261V304Q866 289 835 289Z" fill={steel}/>
 <ellipse cx="450" cy="223" rx="320" ry="35" fill="#102538" opacity=".6"/>
 <rect x="262" y="162" width="376" height="91" rx="19" fill={steel}/>
 <g transform={'translate(450 '+(132+load*20)+')'}>
 <path d="M-421 -5Q-413 82 -320 90H320Q413 82 421 -5Z" fill={steel}/>
 <ellipse rx="421" ry="79" fill="#effdfe"/><ellipse rx="413" ry="74" fill={steel}/><ellipse rx="393" ry="63" fill="#b0c7d1"/>
 {children}</g>
 <rect x="182" y="301" width="536" height="151" rx="28" fill="#597588"/>
 <rect x="191" y="311" width="518" height="132" rx="20" fill="#102d3a"/>
 <rect x="206" y="325" width="488" height="104" rx="11" fill="#16434a"/>
 <circle cx="114" cy="376" r="31" fill="#223c51"/><circle cx="114" cy="376" r="16" fill={confirmed?'#6afbd4':'#ffc25a'}/>
 {[0,1,2,3].map(i=><rect key={i} x="752" y={337+i*22} width="75" height="12" rx="6" fill="#486076"/>)}
 <text x={450} y={376} fontFamily="Head, sans-serif" fontSize={64} textAnchor="middle" dominantBaseline="central" fill="#b7ffe4">{readout||'—'}</text>
 </g>;
}
