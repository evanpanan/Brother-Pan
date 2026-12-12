import {useCurrentFrame,staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import data from './episode.json';
import brand from '../brand.json';
import {Stage} from './library/Stage';
import {EpisodeFonts} from './EpisodeFonts';
import {Opening,openingColors} from './Opening';
import {Host} from './library/hosts/Host';
import {C,T,R,V} from './library/theme';
import {Chip} from './library/vector/chips';
import {Rocket} from './library/vector/space';
import {MonthlyCost,GeofenceDiagram,LicenseGates,ArrayGrid,IncomeFlow} from './library/scenes/Mechanisms';
type Gaze='viewer'|'partner'|'subject';
type PoseCue={at:number;pose:number;gaze?:Gaze};
type ActionCue={id:string;frame:number};
type Visual={pan?:PoseCue[];chili?:PoseCue[];price?:number;monthly?:number;freeMonths?:number;actions?:ActionCue[]};
type Shot={sceneId:string;kind:string;speaker:'M'|'F';text:string;start:number;frames:number;voicedMs?:[number,number][];caps:{text:string;startMs:number;endMs:number}[];visual?:Visual};
type Episode={title:string;brand:string;account?:string;fps:number;audio?:string;scenes:Shot[]};
const episode=data as unknown as Episode;
function poseAt(cues:PoseCue[]|undefined,t:number,fallback:PoseCue){return cues?.filter(c=>c.at<=t).at(-1)||fallback;}
export const Film=()=>{
 const f = useCurrentFrame();
 const shot = episode.scenes.find(s => f >= s.start && f < s.start + s.frames) || episode.scenes.at(-1)!;
 const t = (f - shot.start) / episode.fps;
 const ms = t * 1000;
 const cap = shot.caps.find(c => ms >= c.startMs && ms < c.endMs);
 const voicing = Boolean(episode.audio) && (shot.voicedMs?.some(([a,b]) => ms >= a && ms < b) ?? !!cap);
 const v = shot.visual || {};
 const pan=poseAt(v.pan,t,{at:0,pose:2,gaze:'viewer'}),chili=poseAt(v.chili,t,{at:0,pose:2,gaze:'partner'});
 let art;
 switch(shot.kind){
 case 'hook':art=<Opening t={t} pan={pan} chili={chili} speaker={shot.speaker} voicing={voicing}/>;break;
 case 'chip':{
  const openFrame = v.actions?.find(action => action.id === 'chip-open')?.frame;
  const openTime = openFrame === undefined ? 0.2 : openFrame / episode.fps;
  art=<><Chip x={540} y={830} z={1.25} open={V(t,openTime,openTime+1.6)*1.8}/><T y={1200} s={26}>功能展开示意 · 不是实际封装剖面</T></>;
  break;
 }
 case 'array':art=<ArrayGrid t={t}/>;break;
 case 'geofence':art=<GeofenceDiagram t={t}/>;break;
 case 'cost':art=<MonthlyCost t={t} price={v.price??20000} monthly={v.monthly??100} freeMonths={v.freeMonths??1}/>;break;
 case 'gates':art=<LicenseGates t={t}/>;break;
 case 'income':art=<IncomeFlow t={t}/>;break;
 case 'rocket':art=<><Rocket x={540} y={950-60*V(t,.5,3)} flame={40+20*Math.sin(t*5)} z={1.5}/><T y={1210} s={24}>飞行动作示意 · 非工程比例</T></>;break;
 case 'intro':case 'duo':case 'outro':{
  const both=shot.kind!=='duo';
  const solo=shot.speaker==='M'?pan:chili;
  const studioHeight=brand.format.height;
  art=<>
    <defs><linearGradient id="studio-wall" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
      <stop stopColor="#254a3e"/><stop offset=".62" stopColor="#457361"/><stop offset="1" stopColor="#a18e68"/>
    </linearGradient></defs>
    <rect width="1080" height={studioHeight} fill="url(#studio-wall)"/>
    <path d="M118 0v1435M961 0v1435M0 397h1080M0 707h1080" stroke="#9cb49e" strokeWidth="5" opacity=".28"/>
    <ellipse cx={540} cy={777} rx={410} ry={564} fill={C.pale} opacity=".11"/>
    {both?<>
      <Host x={121} y={611} scale={.85} t={t} speaker="M" activeSpeaker={shot.speaker} voicing={voicing} pose={pan.pose} gaze={pan.gaze}/>
      <Host x={558} y={611} scale={.85} t={t} speaker="F" activeSpeaker={shot.speaker} voicing={voicing} pose={chili.pose} gaze={chili.gaze}/>
    </>:<Host x={286} y={346} scale={1.37} t={t} speaker={shot.speaker} activeSpeaker={shot.speaker} voicing={voicing} pose={solo.pose} gaze="viewer"/>}
    <R x={0} y={1023} w={1080} h={studioHeight-1023} r={0} c={C.ink}/>
    <path d="M0 1023H1080" stroke={C.gold} strokeWidth="7"/>
  </>;
  break;
 }
 default:throw new Error(`Scene kind '${shot.kind}' has no renderer. Design and implement this scene in Film.tsx before export.`);
 }
 const portrait={height:brand.format.height,captionTop:brand.layout.caption_top,captionBottom:brand.layout.caption_bottom,captionWidth:brand.layout.caption_width,
   clock:{frame:f,fps:episode.fps,fullSeconds:brand.layout.opening_full_seconds,fadeSeconds:brand.layout.footer_fade_seconds},
   openingCaption:{top:brand.layout.opening_caption_top,bottom:brand.layout.opening_caption_bottom},
   pictureHeight:brand.layout.picture_height,footerBrand:brand.body_overlays.footer_brand,
   coverBrand:{top:brand.cover_header.avatar_top,size:brand.cover_header.avatar_size,nameY:brand.cover_header.name_baseline,ink:openingColors.ink},
   nativeArt:['hook','intro','duo','outro'].includes(shot.kind)};
 return <><EpisodeFonts/><Stage portrait={portrait} title={episode.title} brand={episode.brand} account={episode.account??brand.account} cover={shot.kind==='hook'} caption={cap?.text||''}>{art}</Stage>{episode.audio&&<Audio src={staticFile(episode.audio)}/>}</>;
};
