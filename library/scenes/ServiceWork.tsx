const ink='#133c32', dark='#0d2d28', cream='#fff5da', gold='#d6a64e';
const lime='#d9ed60', moss='#aaba94', red='#ab4836', forest='#235348', bark='#734b39';

export function PipeJoint({x,y,twist=0}:{x:number;y:number;twist?:number}){
 return <g transform={`translate(${x} ${y})`}>
  <path d="M-220 40h98q36 0 36-39v-61q0-59 59-59h154" fill="none" stroke={ink} strokeWidth="75" strokeLinecap="round"/>
  <path d="M-220 40h98q36 0 36-39v-61q0-59 59-59h154" fill="none" stroke="#80a697" strokeWidth="61" strokeLinecap="round"/>
  <path d="M-220 27h98q20 0 20-28v-56q0-72 66-74h150" fill="none" stroke="#c4dec5" strokeWidth="13" strokeLinecap="round" opacity=".47"/>
  <path d="M-167 10v57m21-57v57M26-151v65m23-65v65" stroke={ink} strokeWidth="8"/>
  <path d="M77-154h46l17 16v38l-17 16H77l-16-16v-38Z" fill={gold} stroke={ink} strokeWidth="5"/>
  <path d="M83-151v64m31-64v64" stroke={bark} strokeWidth="4" opacity=".75"/>
  <g transform={`translate(108 -118) rotate(${twist})`}>
   <path d="M-23-15 19-28 37-16l15-50-27 9-40-5-84-148q-16-22-37-9-20 13-10 36l103 151 2 44 24 17 23-7Z" fill={cream} stroke={ink} strokeWidth="5" strokeLinejoin="round"/>
   <path d="m-127-192 73 118" stroke={gold} strokeWidth="7" strokeLinecap="round"/>
  </g>
 </g>;
}

export function RepairVan({x,y,scale=1,spin=0,lightOn=false,direction=1,label='维修'}:{x:number;y:number;scale?:number;spin?:number;lightOn?:boolean;direction?:-1|1;label?:string}){
 return <g transform={`translate(${x} ${y}) scale(${scale*direction} ${scale})`}>
  <ellipse cx="6" cy="109" rx="225" ry="23" fill={dark} opacity=".24"/>
  <path d="M-208-67q0-25 30-25H82q30 0 44 35l26 53 48 27q13 8 13 28v21H-208Z" fill={cream} stroke={ink} strokeWidth="6" strokeLinejoin="round"/>
  <path d="M-208 27h352l57 19v25H-208Z" fill={forest} stroke={ink} strokeWidth="5"/>
  <path d="M69-73h24q14 0 21 19l20 47H70Z" fill="#98bab1" stroke={ink} strokeWidth="4"/>
  <path d="M76-63h15l24 39-39 7Z" fill={cream} opacity=".47"/>
  <path d="M58-83V26m34-19h25M-178-72h212V23m-219-2h220" fill="none" stroke={ink} strokeWidth="3.5"/>
  <path d="M-194-76h-18m8 82h-16M184 24h17" stroke={red} strokeWidth="8" strokeLinecap="round"/>
  <path d="M-123-97h145m-130-13h114" stroke={ink} strokeWidth="7" strokeLinecap="round"/>
  <path d="M-136-104v8m47-10v9m48-10v9m48-10v9" stroke={ink} strokeWidth="7"/>
  <path d="M174 35h33l10 11h-38Z" fill={lightOn?lime:gold} stroke={ink} strokeWidth="3"/>
  <g transform={direction===-1?'translate(-152 0) scale(-1 1)':undefined}><text x="-76" y="-19" fontFamily="Head" fill={ink} fontSize={33} textAnchor="middle">{label}</text></g>
  <path d="M-141-5h130" stroke={gold} strokeWidth="5"/>
  <g transform="translate(-136 72)"><circle r="34" fill={dark} stroke="#052219" strokeWidth="4"/><circle r="17" fill={moss}/><path d="M-17 0h34M0-17v34" stroke={ink} strokeWidth="3" transform={`rotate(${spin})`}/></g>
  <g transform="translate(136 72)"><circle r="34" fill={dark} stroke="#052219" strokeWidth="4"/><circle r="17" fill={moss}/><path d="M-17 0h34M0-17v34" stroke={ink} strokeWidth="3" transform={`rotate(${spin})`}/></g>
 </g>;
}
