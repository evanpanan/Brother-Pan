import {useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {CoverHeading} from './library/CoverBrand';
import type {CoverPlacement} from './library/PublishCover';
import type {HostProps} from './library/hosts/Host';
import {EpisodeStage} from './library/WideStage';
import {EpisodeFonts} from './EpisodeFonts';
import {Art, colors} from './Opening';
import brand from '../brand.json';
import data from './episode.json';
import timings from './beats.json';

type Turn = {start:number;frames:number;voicedMs?:[number,number][];mouthOpen?:number[];
  caps:{startMs:number;endMs:number;text:string}[]};
export type Beat = {id:string;start:number;takeStart?:number;hit:number;end:number;cover:boolean;
  speaker:'M'|'F';cue:string; boxes:Record<string,number[]>};
type Acting=Pick<HostProps,'t'|'voicing'|'activeSpeaker'|'mouthOpen'>;
export type Frame = {frame:number;takeFrame:number;beat:Beat;voicing:boolean;acting:Acting};
const beats=timings as unknown as Beat[];
export const episode=data as unknown as {title:string;account:string;coverLines?:string[];
  coverLayouts?:Partial<Record<'portrait'|'landscape',CoverPlacement>>;
  fps:number;audio?:string;finance?:boolean;scenes:Turn[]};
export const lines=episode.coverLines??[episode.title];

export function Film(){
  const f=useCurrentFrame(), fps=episode.fps;
  const {durationInFrames}=useVideoConfig();
  const {finance_notice,notice_seconds}=brand.editorial_media;
  const [left,top,right,bottom]=brand.layout.notice_box;
  const noticeFrames=Math.round(notice_seconds*fps);
  const risk=episode.finance!==false && (f<noticeFrames || f>=durationInFrames-noticeFrames);
  const b=beats.find(k=>f>=k.start&&f<k.end);
  const s=episode.scenes.find(t=>f>=t.start&&f<t.start+t.frames);
  if(!s || !b) throw new Error('Missing shot at frame '+f+' — run npm run plan');
  const ms=(f-s.start)*1000/fps;
  const caption=s.caps.find(c=>ms>=c.startMs&&ms<c.endMs)?.text??'';
  const voicing=!!episode.audio && !!s.voicedMs?.some(([a,z])=>ms>=a&&ms<z);
  const acting={t:f/fps,voicing,activeSpeaker:b.speaker,mouthOpen:voicing?s.mouthOpen?.[f-s.start]:0};
  const title=b.boxes.title;
  return <><EpisodeFonts/>
    <EpisodeStage profile={brand} frame={f} fps={fps} ink={colors.ink}
      title={episode.title} account={episode.account} cover={b.cover} caption={caption}>
      <Art frame={f} takeFrame={f-(b.takeStart??b.start)} beat={b} voicing={voicing} acting={acting}/>
      {b.cover && <CoverHeading lines={lines} x={(title[0]+title[2])/2} top={title[1]}
        width={title[2]-title[0]} maxSize={Math.min(125,Math.floor((title[3]-title[1])/(1.17*lines.length)))}
        fill={colors.ink} accent={colors.accent}/>}
      {risk&&<g data-role="finance-notice">
        <rect x={left} y={top} width={right-left} height={bottom-top} rx={11} fill="#101e31" opacity={.94}/>
        <text x={(left+right)/2} y={(top+bottom)/2} textAnchor="middle" dominantBaseline="central"
          fontFamily="Head" fontSize={34} fill="#fff9ee">{finance_notice}</text>
      </g>}
    </EpisodeStage>
    {episode.audio&&<Audio src={staticFile(episode.audio)}/>}
  </>;
}
