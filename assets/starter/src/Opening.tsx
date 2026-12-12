import {EpisodeFonts} from './EpisodeFonts';
import {CoverHeading} from './library/CoverBrand';
import {PublishCover} from './library/PublishCover';
import {Host} from './library/hosts/Host';
import {V} from './library/theme';
import brand from '../brand.json';
import episode from './episode.json';

// Set this short display copy alongside the full editorial title, when needed.
const meta: {title:string;coverLines?:string[];account?:string}=episode;
const lines=meta.coverLines??[meta.title];

// Demo only. Replace this set, action and palette with the episode's central event.
// Title, account and captions live outside the moving subject.
export const openingColors={background:'#182043',ink:'#fff1d7',accent:'#ffbd63'};
type Cast={pose:number;gaze?:'viewer'|'partner'|'subject'};
type ShotProps={t:number;pan:Cast;chili:Cast;speaker:'M'|'F';voicing:boolean};
function FilmStrip({t,pan,chili,speaker,voicing}:ShotProps){
  const advance=V(t,-.04,1.25),day=V(t,1.2,2.4),launch=V(t,2.4,3.95);
  const cx=112+advance*532+day*60;
  return <>
    <rect x="0" y="0" width="900" height="524" rx="32" fill="#0b152d"/>
    <rect x="20" y="48" width="860" height="428" fill="#48669c"/>
    <rect x="20" y="48" width="860" height="428" fill="#f09664" opacity={day}/>
    <circle cx={cx} cy={162+35*advance-74*day} r={79} fill="#ffe6a1"/>
    <path d="M20 382L265 170L503 359L713 200L880 300V476H20Z" fill="#324770"/>
    <path d="M20 320L280 434L549 307L880 369V476H20Z" fill="#22345b"/>
    <g opacity={day}>
      {Array.from({length:18},(_,i)=>{
        const h=(44+(47*i)%172)*day;
        return <g key={i} transform={`translate(${22+47*i} ${476-h})`}>
          <rect width={46} height={h} fill={i%3===0?'#303357':'#293051'}/>
          {[0,1].map(j=><rect key={j} x={7+16*j} y={8} width={8} height={12} fill="#ffd187"/>)}
        </g>;
      })}
    </g>
    <g transform={`translate(494 ${400-launch*241})`} opacity={day}>
      <path d={`M-5 0L0 ${19+46*launch}L5 0`} fill="#ffbd42"/>
      <path d="M-20 6L-13-30Q-13-67 0-79Q13-67 13-30L20 6 0-5Z" fill="#fff0c9" stroke="#242345" strokeWidth={4}/>
      <circle cy="-44" r="8" fill="#d6493b"/>
    </g>
    <Host x={79} y={39} scale={.88} t={t} speaker="M" activeSpeaker={speaker} voicing={voicing} {...pan}/>
    <Host x={492} y={39} scale={.88} t={t} speaker="F" activeSpeaker={speaker} voicing={voicing} {...chili}/>
    <rect x="20" y="465" width="860" height="12" fill="#0b152d"/>
    {[15,488].map(y=><g key={y}>{Array.from({length:16},(_,i)=>
      <rect key={i} x={24+54*i} y={y} width="37" height="20" rx="5"
        fill={i<Math.floor((advance+day+launch)*16/3)?'#ffbd63':'#6578a0'}/>)}</g>)}
  </>;
}
export function Opening(props:ShotProps){
  if(brand.format.orientation==='landscape'){
    const H=brand.cover_header;
    return <>
      <rect width={brand.format.width} height={brand.format.height} fill={openingColors.background}/>
      <path d="M0 778L1920 16V243L0 1005ZM374 1080L1920 466V854L1351 1080Z" fill="#293865"/>
      <CoverHeading x={H.center_x} top={H.name_baseline+H.title_gap} width={680}
        lines={lines} fill={openingColors.ink} accent={openingColors.accent} maxSize={108}/>
      <g transform="translate(866 174) scale(1.05)"><FilmStrip {...props}/></g>
    </>;
  }
  return <>
    <rect width={1080} height={brand.format.height} fill={openingColors.background}/>
    <path d="M0 290L1080 880V1375L0 491ZM0 1658L1080 1090V1745L0 1920Z" fill="#293865"/>
    <CoverHeading x={540} top={brand.cover_header.name_baseline+85} width={752}
      lines={lines} fill={openingColors.ink} accent={openingColors.accent} maxSize={lines.length===1?125:108}/>
    <g transform="translate(100 814) scale(.9)"><FilmStrip {...props}/></g>
  </>;
}
export function DemoCover({layout}:{layout:'portrait'|'landscape'}){
  return <><EpisodeFonts/><PublishCover layout={layout} title={lines} colors={openingColors} account={meta.account??brand.account}>
    <g transform="translate(0 188)">
      <FilmStrip t={3.65} pan={{pose:1,gaze:'partner'}} chili={{pose:2,gaze:'partner'}} speaker="M" voicing={false}/>
    </g>
  </PublishCover></>;
}
