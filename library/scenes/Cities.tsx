import type {ReactNode} from 'react';

type City = 'shanghai' | 'hongkong' | 'newyork';
type CityProps = {city: City; t: number; showLabel?: boolean; cover?: boolean};
type Building = {x: number; width: number; roof: number; color: string; roofline?: 'flat' | 'angled' | 'step'};
const stroke = '#1c3b34';
const parchment = '#faf0d6';

const color = {
  shanghai: {sky: '#dfba8c', horizon: '#f5e6b9', water: '#779e88', deep: '#305f54', caption: '#294b41', sun: '#f2cf86', title: '#204139'},
  hongkong: {sky: '#87ad9d', horizon: '#dedcbb', water: '#5f958a', deep: '#24534d', caption: '#26463e', sun: '#f8df9e', title: '#123d33'},
  newyork: {sky: '#294554', horizon: '#b18576', water: '#62828c', deep: '#243b48', caption: '#1d3740', sun: '#f0c990', title: '#f9eccf'},
} satisfies Record<City, Record<string, string>>;

const labels = {
  shanghai: {title: '上海', name: 'SHANGHAI', location: '黄浦江 · 浦东天际线'},
  hongkong: {title: '香港', name: 'HONG KONG', location: '维多利亚港 · 中环'},
  newyork: {title: '纽约', name: 'NEW YORK', location: '东河 · 曼哈顿'},
} satisfies Record<City, Record<string, string>>;

const printMarks = Array.from({length: 99}, (_, i) => ({
  x: ((i + 19) * 127) % 343,
  y: ((i + 77) * 131) % 257,
  r: i % 7 === 0 ? 1.15 : .65,
  alpha: .14 + ((i * 7) % 11) * .016,
}));

function Texture({id}: {id: string}) {
  return <pattern id={id} width="343" height="257" patternUnits="userSpaceOnUse">
    {printMarks.map(({x, y, r, alpha}, i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 5 ? '#fcf0d3' : '#263b2f'} opacity={alpha}/>)}
  </pattern>;
}

function Clouds({t, tint, x, y, scale = 1}: {t: number; tint: string; x: number; y: number; scale?: number}) {
  return <g transform={`translate(${x + t * 4} ${y}) scale(${scale})`} fill={tint} opacity=".4">
    <path d="M-238 47q69-53 157-50q28-62 109-62q53 0 81 36q63-6 101 34q55-7 110 42z"/>
    <path d="M-289 66h75m19 0h225m105 0h230" fill="none" stroke={tint} strokeWidth="4" strokeLinecap="round"/>
  </g>;
}

function TallBuilding({x, width, roof, color: face, roofline = 'flat', base = 1053, shade = '#224b42', glow = '#f3d4a4'}: Building & {base?: number; shade?: string; glow?: string}) {
  const profile = roofline === 'angled' ? `M${x} ${base}v${roof - base + 31}l${width} -31v${base - roof}z` :
    roofline === 'step' ? `M${x} ${base}V${roof + 58}h${width * .2}v-39h${width * .16}v-19h${width * .28}v19h${width * .16}v39h${width * .2}V${base}z` :
    `M${x} ${base}V${roof}h${width}V${base}z`;
  const levels = Math.max(0, Math.floor((base - roof - 83) / 35));
  return <g>
    <path d={profile} fill={face} stroke={shade} strokeWidth="3" strokeLinejoin="round"/>
    <path d={`M${x + width * .69} ${base}V${roof + 63}l${width * .3} -7V${base}z`} fill={shade} opacity=".26"/>
    {Array.from({length: levels}, (_, i) => {
      const start = x + 9;
      const y = roof + 81 + i * 35;
      const w = Math.max(6, (width - 26) / 3);
      return <path key={i} d={`M${start} ${y}h${w}m7 0h${w}m7 0h${w * .7}`} stroke={glow} strokeWidth={i % 4 === 0 ? 5 : 3} opacity={i % 4 === 0 ? .56 : .35}/>;
    })}
  </g>;
}

function PearlTower({x}: {x: number}) {
  return <g transform={`translate(${x} 0)`}>
    <path d="M-23 1050l14-668H11l14 668z" fill="#dfd4a4" stroke={stroke} strokeWidth="4"/>
    <path d="M0 292V457" stroke={stroke} strokeWidth="6" strokeLinecap="round"/>
    <path d="M0 311v102m0 35v33" stroke="#dfc18b" strokeWidth="3"/>
    <path d="M-85 1050l66-255h38l69 255h-22L0 860l-66 190z" fill="#dacb9d" stroke={stroke} strokeWidth="4"/>
    <ellipse cx="0" cy="548" rx="36" ry="33" fill="#a66351" stroke={stroke} strokeWidth="4"/>
    <ellipse cx="0" cy="548" rx="19" ry="32" fill="none" stroke="#f0b69a" strokeWidth="3" opacity=".8"/>
    <path d="M-32 546H32M-27 558h53" stroke="#f3c39a" strokeWidth="3"/>
    <ellipse cx="0" cy="781" rx="57" ry="53" fill="#a66351" stroke={stroke} strokeWidth="5"/>
    <ellipse cx="0" cy="781" rx="31" ry="52" fill="none" stroke="#eca88c" strokeWidth="3"/>
    <path d="M-53 775H53M-49 790h98M-42 803h85" stroke="#f2bb99" strokeWidth="4" opacity=".9"/>
    <path d="M-8 590v132m0 119v194" stroke="#f4e0b4" strokeWidth="4"/>
  </g>;
}

function JinMao({x}: {x: number}) {
  return <g transform={`translate(${x} 0)`}>
    <path d="M-70 1050V820h13V723h10v-76h12v-65h12v-54h15v-41h16v41h15v54h12v65h12v76h10v97h13v230z" fill="#647d68" stroke={stroke} strokeWidth="4"/>
    <path d="M0 451v90" stroke={stroke} strokeWidth="5"/>
    <path d="M-44 651h87m-48 2v370m-48-277h102m-120 85h134m-46-248v460m-58-292v284m71-283v281" fill="none" stroke="#e5ca94" strokeWidth="3" opacity=".74"/>
  </g>;
}

function ShanghaiTowers() {
  const behind: Building[] = [
    {x:-25,width:82,roof:816,color:'#768b73'},
    {x:75,width:54,roof:859,color:'#688777'},
    {x:135,width:78,roof:758,color:'#779681',roofline:'step'},
    {x:229,width:114,roof:915,color:'#688977'},
    {x:385,width:88,roof:841,color:'#789988',roofline:'angled'},
    {x:656,width:97,roof:886,color:'#527967'},
    {x:815,width:64,roof:784,color:'#739080'},
    {x:903,width:84,roof:853,color:'#6e8f7e',roofline:'step'},
    {x:991,width:108,roof:876,color:'#5d8071',roofline:'angled'},
  ];
  return <>
    {behind.map(b => <TallBuilding key={b.x} {...b}/>)}
    <JinMao x={508}/>
    <path fill="#708c83" fillRule="evenodd" stroke={stroke} strokeWidth="4" strokeLinejoin="round"
      d="M559 1053l28-637h83l27 637zm44-547h52l-8-68h-36z"/>
    <path d="M582 1024l29-500m59 500l-20-500m-55 177h69m-74 67h78m-88 76h91M576 921h107" fill="none" stroke="#e9d4a2" strokeWidth="3" opacity=".54"/>
    <path d="M704 1053q-29-184 0-440q19-161 20-244q0-35 34-57q48 29 47 147q-22 313 21 594z" fill="#537a72" stroke={stroke} strokeWidth="5"/>
    <path d="M734 367q31-23 66 57m-80 21q40-23 82 54m-95 27q35-31 89 46m-94 40q33-33 87 24m-96 46q40-39 100 10m-103 62q35-38 107-4m-107 74q47-37 112-9m-109 81q40-33 115-19m-105 80q49-30 112-19" fill="none" stroke="#ddcd9a" strokeWidth="4" opacity=".58"/>
    <path d="M759 322q63 74 2 451q-19 120 26 280" fill="none" stroke="#ebdbb3" strokeWidth="5" opacity=".53"/>
    <PearlTower x={325}/>
    <path d="M0 1042h1080v17H0z" fill="#2d5b4d"/>
    <path d="M0 1065h1080" stroke="#e8d6ae" strokeWidth="6"/>
  </>;
}

function HongKongRidges({t}: {t: number}) {
  return <>
    <path d="M0 774l75-107q42-77 122-67l120-118q54-67 128-23l138 61 63-53q69-51 151 38l91 105q119 13 192 100v352H0z" fill="#a7ac88"/>
    <path d="M0 806l83-76q102-88 164-53l87-133q46-45 123-22l131 59 117-26q71-4 119 63l123 54 133 38v351H0z" fill="#6e9586"/>
    <path d="M0 824q147-92 209-45l98-67q117-48 174 15l120 9 90-64q87-19 156 50l233 96v242H0z" fill="#4a7b6c"/>
    <path d="M321 693q44-41 74-65q87 61 185 78m99-77q92 12 161 82M48 786q70-38 145-40" stroke="#d3cda2" strokeWidth="4" opacity=".35" fill="none"/>
    <g transform={`translate(${t * 5} 0)`} fill="none" stroke="#e8dfb7" strokeWidth="11" opacity=".38" strokeLinecap="round">
      <path d="M-66 714q172 19 358-21m-241 88q143 10 255-13m283-87q134-4 243 36m23 34l148 25"/>
    </g>
  </>;
}

function HongKongTowers() {
  const layers: Building[] = [
    {x:-19,width:104,roof:860,color:'#537d6e'},
    {x:65,width:90,roof:910,color:'#709288',roofline:'step'},
    {x:159,width:88,roof:825,color:'#80a096'},
    {x:290,width:88,roof:875,color:'#75988d',roofline:'angled'},
    {x:397,width:98,roof:806,color:'#517d70',roofline:'step'},
    {x:500,width:89,roof:869,color:'#63897b'},
    {x:770,width:101,roof:858,color:'#598076'},
    {x:871,width:71,roof:797,color:'#709487',roofline:'angled'},
    {x:940,width:67,roof:892,color:'#578376',roofline:'step'},
    {x:1004,width:85,roof:843,color:'#779a87'},
  ];
  return <>
    {layers.map(b => <TallBuilding key={b.x} {...b}/>)}
    <path d="M243 1049l8-489q13-42 43-61l41-2q28 28 28 90l15 462z" fill="#718d81" stroke={stroke} strokeWidth="4"/>
    <path d="M264 540l-6 507m35-546v549m42-531l15 530m-89-429h98m-101 73h104m-108 76h110m-112 78h115m-118 71h122" fill="none" stroke="#dfd4ae" strokeWidth="3" opacity=".64"/>
    <path d="M590 1048V738l35-157V481l72-45v138l64 109v365z" fill="#517b71" stroke={stroke} strokeWidth="5" strokeLinejoin="round"/>
    <path d="M632 484v-92m40 57v-85" fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round"/>
    <path d="M625 583l100 115-131 106 166 116-165 124m103-612l-73 146L761 682l-168 120 165 118v125M625 585v459m73-469v473" fill="none" stroke="#e3dfc0" strokeWidth="6" opacity=".86" strokeLinejoin="round"/>
    <path d="M14 1036h1075l-36 27H0z" fill="#304e43"/>
    <path d="M0 1064h1080" stroke="#d4c39c" strokeWidth="7"/>
  </>;
}

function NewYorkTowers() {
  const layers: Building[] = [
    {x:-19,width:69,roof:804,color:'#71828a',roofline:'step'},
    {x:65,width:80,roof:859,color:'#597381'},
    {x:137,width:82,roof:757,color:'#68767e',roofline:'step'},
    {x:279,width:94,roof:821,color:'#63727a'},
    {x:362,width:80,roof:650,color:'#687e82',roofline:'step'},
    {x:438,width:82,roof:762,color:'#607581'},
    {x:785,width:84,roof:843,color:'#617e83'},
    {x:866,width:69,roof:771,color:'#6c8586',roofline:'step'},
    {x:944,width:105,roof:800,color:'#607580',roofline:'step'},
    {x:1047,width:61,roof:834,color:'#5b7781'},
  ];
  return <>
    <path d="M0 927q189-82 349-48l101-74 179 67 118-42 110 66 223-61v264H0z" fill="#5f6e7c"/>
    {layers.map(b => <TallBuilding key={b.x} {...b} base={1050} shade="#374d55" glow="#f3ce95"/>)}
    <path d="M197 1052V682h15v-69h12v-58h36v58h15v69h20v370z" fill="#5e737c" stroke="#304957" strokeWidth="5"/>
    <path d="M242 495v76m-28 175h64m-70 49h78m-78 54h78m-87 57h93m-92 65h92m-67-333v379m34-379v379" fill="none" stroke="#eed6a8" strokeWidth="4" opacity=".72"/>
    <path d="M545 1055l37-609 55-26 44 31 52 604z" fill="#526f7a" stroke="#304957" strokeWidth="6" strokeLinejoin="round"/>
    <path d="M637 294v128" stroke="#344e54" strokeWidth="6"/>
    <path d="M637 290v20" stroke="#e7ab82" strokeWidth="6" strokeLinecap="round"/>
    <path d="M582 446l64 609 35-604-35 14z" fill="#bec0a6" opacity=".24"/>
    <path d="M593 553h96m-101 76h105m-111 74h115m-118 78h125m-130 81h137m-146 88h151m-152 83h158" fill="none" stroke="#f2d19a" strokeWidth="3" opacity=".54"/>
    <path d="M558 1055l42-577m47 573V466m71 589l-55-586" fill="none" stroke="#c7c4af" strokeWidth="3" opacity=".7"/>
    <path d="M0 1049H1080v26H0z" fill="#3a565e"/>
  </>;
}

function Water({id, t, light}: {id: string; t: number; light: string}) {
  // Distinct ripple widths and speeds suggest perspective without moving the horizon.
  return <>
    <rect y="1061" width="1080" height="519" fill={`url(#${id}-water)`}/>
    {Array.from({length: 18}, (_, i) => {
      const x = (i * 127) % 1080 - 85 + 19 * Math.sin(t * .67 + i);
      const y = 1083 + Math.floor(i / 5) * 89 + (i * 23) % 69;
      const span = (1 + Math.floor(i / 5) * .75) * (37 + i % 6 * 13);
      return <path key={i} d={`M${x.toFixed(1)} ${y}q${span * .45} -8 ${span} 0`} fill="none" stroke={light} strokeWidth={i % 4 === 0 ? 4.2 : 2.8} opacity={.22 + .10 * Math.sin(t + i)} strokeLinecap="round"/>;
    })}
    <path d="M0 1396q143-30 277 8t277-13q163-21 329 2l197 7v180H0z" fill="#183a35" opacity=".22"/>
  </>;
}

function ShanghaiBoat({t}: {t: number}) {
  const travel = t <= 13 ? t : 13 + 5 * (1 - Math.exp(-(t - 13) / 5));
  const x = 173 + 44 * travel;
  return <g transform={`translate(${x} ${1197 + 6 * Math.sin(t * 2.3)})`}>
    <path d="M-245 63q98-34 237-8m-203 31q122-38 221-15" fill="none" stroke="#faf0d6" opacity=".53" strokeWidth="5" strokeLinecap="round"/>
    <path d="M-134 29H151l-36 41H-87z" fill="#9c4f43" stroke={stroke} strokeWidth="4"/>
    <path d="M-94 30v-49h150l44 49z" fill="#eee3ba" stroke={stroke} strokeWidth="4"/>
    <path d="M-117-19H69l-17-14H-98z" fill="#425e4e" stroke={stroke} strokeWidth="3"/>
    <path d="M-81-6h21v22h-21zm31 0h21v22h-21zm31 0H2v22h-21zm31 0h21v22H12zm31 0h20l17 22H43z" fill="#5c8477"/>
    <path d="M-105 47h220" stroke="#f3d4a4" strokeWidth="5"/>
    <path d="M97 10v-41" stroke={stroke} strokeWidth="3"/>
    <path d={`M98-31q13 ${-9 + 6 * Math.sin(t * 4)} 32-2l-7 12q-10-2-25 2z`} fill="#b1574b"/>
  </g>;
}

function StarFerry({t}: {t: number}) {
  const travel = t <= 13 ? t : 13 + 5 * (1 - Math.exp(-(t - 13) / 5));
  const x = 890 - 46 * travel;
  return <g transform={`translate(${x} ${1236 + 7 * Math.sin(t * 2.39)})`}>
    <path d="M196 66q141-9 237 27m-261-7q103-12 191 22" stroke="#efe5c4" opacity=".56" strokeWidth="5" fill="none" strokeLinecap="round"/>
    <path d="M-192 41h389l-42 42h-291z" fill="#244e3f" stroke={stroke} strokeWidth="5"/>
    <path d="M-140 42v-42h304v42zm31-42v-53h228l32 53z" fill="#e7dfc2" stroke={stroke} strokeWidth="4"/>
    <path d="M-154-1h329m-325 42h322" stroke="#b6b78c" strokeWidth="5"/>
    <path d="M-116-54h244l-14-14H-96z" fill="#2b5846" stroke={stroke} strokeWidth="3"/>
    <path d="M31-68l4-29h32l5 29z" fill="#a96a4c" stroke={stroke} strokeWidth="3"/>
    <path d="M-115 20h260M-95-32h213" stroke="#3f7463" strokeWidth="21" strokeDasharray="17 10"/>
    <path d="M-150 58h304" stroke="#c6cb9c" strokeWidth="3"/>
  </g>;
}

function BridgeTower({x, y, size}: {x: number; y: number; size: number}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-68-359h136v370H33v-260q-32-52-65 0V11h-36z" fill="#b39a85" stroke="#243e46" strokeWidth="6" strokeLinejoin="round"/>
    <path d="M-77-362h153v40H-77z" fill="#c5ad93" stroke="#243e46" strokeWidth="6"/>
    <path d="M-68-311H67m-134 31h43m47 0h42m-132 38h37m64 0h34m-134 40h34m64 0h35m-135 41h36m64 0h34m-135 48h38m63 0h36" stroke="#796d63" strokeWidth="3" fill="none" opacity=".76"/>
  </g>;
}

function BrooklynBridge({t}: {t: number}) {
  const taxiX = 954 - t * 53;
  const taxiY = 1196 + (1040 - taxiX) * .055;
  return <>
    <BridgeTower x={790} y={1197} size={.74}/>
    <BridgeTower x={261} y={1232} size={1.10}/>
    <path d="M-32 1219Q144 1064 260 839Q484 1081 789 928Q945 1078 1142 1097" stroke="#c49b7b" strokeWidth="8" fill="none"/>
    <path d="M-32 1237Q141 1080 260 856Q486 1100 789 944Q953 1099 1142 1115" stroke="#203a42" strokeWidth="6" fill="none"/>
    <path d="M54 1155v111m60-175v172m63-251v249m56-353v351m85-357v351m60-296v292m61-252v249m65-225v220m68-221v217m68-242v237m62-259v255m58-272v267m80-237v231m63-173v170m69-141v135m70-113v110" stroke="#a89581" strokeWidth="3" strokeOpacity=".82"/>
    <path d="M-25 1254l1130-67v73L-25 1328z" fill="#3b4e55" stroke="#203840" strokeWidth="6"/>
    <path d="M0 1266l1080-65" fill="none" stroke="#d2b696" strokeWidth="5" opacity=".88"/>
    <path d="M0 1296l1080-64" fill="none" stroke="#98a49e" strokeWidth="4" strokeDasharray="7 21"/>
    <g transform={`translate(${taxiX} ${taxiY}) rotate(-3.35)`}>
      <path d="M-46 6h93V-10h-16L12-28h-35l-15 18h-8z" fill="#e2ae57" stroke="#283944" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M-29-11l12-12H7l13 12z" fill="#5f7986"/>
      <circle cx="-28" cy="6" r="9" fill="#273b41"/><circle cx="29" cy="6" r="9" fill="#273b41"/>
      <rect x="-10" y="-34" width="16" height="6" rx="2" fill="#f7d58f"/>
      <circle cx="-46" cy="-4" r="4" fill="#f5df9a"/>
    </g>
  </>;
}

function CityArtwork({city, t}: {city: City; t: number}) {
  const colors = color[city];
  const id = `pan-city-${city}`;
  const disc = city === 'newyork' ? {x: 816, y: 644, r: 119} : city === 'hongkong' ? {x: 870, y: 516, r: 151} : {x: 790, y: 564, r: 211};
  return <>
    <Clouds x={228} y={458} t={t} tint={parchment} scale={.88}/>
    <Clouds x={753} y={591} t={-t * .42} tint={parchment} scale={.60}/>
    <g fill={colors.sun}>
      <circle cx={disc.x} cy={disc.y} r={disc.r + 22} opacity=".18"/>
      <circle cx={disc.x} cy={disc.y} r={disc.r} opacity={city==='newyork'?.8:.86}/>
    </g>
    {city === 'shanghai' && <>
      <path d="M0 972q132-101 239-71t224-79q110 39 195 9l95 42 130-35 197 101v138H0z" fill="#b6b493"/>
      <ShanghaiTowers/>
    </>}
    {city === 'hongkong' && <><HongKongRidges t={t}/><HongKongTowers/></>}
    {city === 'newyork' && <NewYorkTowers/>}
    <Water id={id} t={t} light={city === 'newyork' ? '#eec994' : '#edebbf'}/>
    {city==='shanghai' && <ShanghaiBoat t={t}/>}
    {city==='hongkong' && <StarFerry t={t}/>}
    {city==='newyork' && <BrooklynBridge t={t}/>}
  </>;
}

export function CityScene({city, t, showLabel = true, cover = false}: CityProps) {
  const colors = color[city];
  const label = labels[city];
  const id = `pan-city-${city}`;
  const zoom = cover ? .78 : 1;
  const offsetX = (1080 - 1080 * zoom) / 2;
  const artwork: ReactNode = <CityArtwork city={city} t={Number.isFinite(t) ? Math.max(0, t) : 0}/>;
  return <g aria-label={`${label.title}城市插画`} role="img">
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor={colors.sky}/><stop offset="1" stopColor={colors.horizon}/>
      </linearGradient>
      <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor={colors.water}/><stop offset="1" stopColor={colors.deep}/>
      </linearGradient>
      <linearGradient id={`${id}-cover-mat`} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor={parchment}/><stop offset="1" stopColor={colors.sky}/>
      </linearGradient>
      <clipPath id={`${id}-clip`}><rect width="1080" height="1580"/></clipPath>
      <Texture id={`${id}-grain`}/>
    </defs>
    <g clipPath={`url(#${id}-clip)`}>
      <rect width="1080" height="1580" fill={`url(#${id}-sky)`}/>
      {cover?<g>
        <rect width="1080" height="935" fill={`url(#${id}-cover-mat)`}/>
        <g transform={`translate(${offsetX} 447) scale(${zoom})`}>{artwork}</g>
        <path d="M0 1275q102-25 193 3t329 2q123 3 286-18t272 10v310H0z" fill={colors.deep}/>
      </g>:artwork}
      <rect width="1080" height="1580" fill={`url(#${id}-grain)`} opacity=".64"/>
      {!cover && showLabel && <g fill={colors.title}>
        <path d="M143 171h127" stroke={city==='newyork' ? '#edcb96' : '#725d47'} strokeWidth="4"/>
        <text x="140" y="270" fontFamily="Head, PingFang SC, sans-serif" fontSize="107" fontWeight="700">{label.title}</text>
        <text x="148" y="322" fontFamily="Georgia, serif" fontSize="31" letterSpacing="5">{label.name}</text>
        <text x="540" y="1369" fill={parchment} fontFamily="Head, PingFang SC, sans-serif" fontSize="37" textAnchor="middle">{label.location}</text>
      </g>}
    </g>
  </g>;
}
