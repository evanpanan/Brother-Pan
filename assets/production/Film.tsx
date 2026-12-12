import {useCurrentFrame, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {CoverHeading} from './library/CoverBrand';
import type {HostProps} from './library/hosts/Host';
import {Stage} from './library/Stage';
import {EpisodeFonts} from './EpisodeFonts';
import {Art, colors} from './Opening';
import brand from '../brand.json';
import data from './episode.json';
import timings from './beats.json';

type Turn = {start:number;frames:number;voicedMs?:[number,number][];mouthOpen?:number[];
  caps:{startMs:number;endMs:number;text:string}[]};
export type Beat = {id:string;start:number;hit:number;end:number;cover:boolean;
  speaker:'M'|'F';cue:string; boxes:Record<string,number[]>};
type Acting=Pick<HostProps,'t'|'voicing'|'activeSpeaker'|'mouthOpen'>;
export type Frame = {frame:number;beat:Beat;voicing:boolean;acting:Acting};
const beats=timings as unknown as Beat[];
export const episode=data as unknown as {title:string;account:string;coverLines?:string[];
  fps:number;audio?:string;scenes:Turn[]};
export const lines=episode.coverLines??[episode.title];

export function Film(){
  const f=useCurrentFrame(), L=brand.layout, fps=episode.fps;
  const b=beats.find(k=>f>=k.start&&f<k.end);
  const s=episode.scenes.find(t=>f>=t.start&&f<t.start+t.frames);
  if(!s || !b) throw new Error('Missing shot at frame '+f+' — run npm run plan');
  const ms=(f-s.start)*1000/fps;
  const caption=s.caps.find(c=>ms>=c.startMs&&ms<c.endMs)?.text??'';
  const voicing=!!episode.audio && !!s.voicedMs?.some(([a,z])=>ms>=a&&ms<z);
  const acting={t:f/fps,voicing,activeSpeaker:b.speaker,mouthOpen:voicing?s.mouthOpen?.[f-s.start]:0};
  const title=b.boxes.title;
  const portrait={height:brand.format.height,captionTop:L.caption_top,captionBottom:L.caption_bottom,
    captionWidth:L.caption_width,openingCaption:{top:L.opening_caption_top,bottom:L.opening_caption_bottom},
    pictureHeight:L.picture_height,clock:{frame:f,fps,fullSeconds:L.opening_full_seconds,fadeSeconds:L.footer_fade_seconds},
    footerBrand:brand.body_overlays.footer_brand,nativeArt:true,coverBrand:{
      top:brand.cover_header.avatar_top,size:brand.cover_header.avatar_size,
      nameY:brand.cover_header.name_baseline,ink:colors.ink}};
  return <><EpisodeFonts/>
    <Stage title={episode.title} account={episode.account} portrait={portrait} cover={b.cover} caption={caption}>
      <Art frame={f} beat={b} voicing={voicing} acting={acting}/>
      {b.cover && <CoverHeading lines={lines} x={(title[0]+title[2])/2} top={title[1]}
        width={title[2]-title[0]} maxSize={Math.min(125,Math.floor((title[3]-title[1])/(1.17*lines.length)))}
        fill={colors.ink} accent={colors.accent}/>}
    </Stage>
    {episode.audio&&<Audio src={staticFile(episode.audio)}/>}
  </>;
}
