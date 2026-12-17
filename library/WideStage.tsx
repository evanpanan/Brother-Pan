import type React from 'react';
import {AbsoluteFill,staticFile} from 'remotion';
import {C,T} from './theme';
import {CoverBrand,fitType} from './CoverBrand';
import {cleanCaption} from './captions';
import {Stage,footerOpacity} from './Stage';

type Profile = {
  format:{orientation:string;width:number;height:number};
  layout:{
    caption_x:number;caption_width:number;caption_top:number;caption_bottom:number;
    opening_caption_top:number;opening_caption_bottom:number;picture_height:number;
    opening_full_seconds:number;footer_fade_seconds:number;footer_x?:number;footer_y?:number;
  };
  cover_header:{center_x:number;avatar_top:number;avatar_size:number;name_baseline:number};
  body_overlays:{footer_brand:boolean};
};
type Props = {
  profile:Profile; frame:number; fps:number; title:string; caption:string; cover:boolean;
  account:string; ink:string; children:React.ReactNode; nativeArt?:boolean;
};

function clock({profile,frame,fps}:Props){
  return {frame,fps,fullSeconds:profile.layout.opening_full_seconds,
    fadeSeconds:profile.layout.footer_fade_seconds};
}

/** Draw the episode's own full-width scene and title once. Never crop a portrait stage. */
export function WideStage(props:Props){
  const {profile,account,cover,caption,ink,children}=props;
  const {format,layout:L,cover_header:H}=profile;
  const {footer_x:x,footer_y:y}=L;
  if(format.orientation!=='landscape'||x===undefined||y===undefined)
    throw new RangeError('WideStage requires a landscape profile with a corner brand position');
  const opacity=profile.body_overlays.footer_brand?footerOpacity(clock(props)):0;
  const text=cleanCaption(caption);
  const top=cover?L.opening_caption_top:L.caption_top;
  const bottom=cover?L.opening_caption_bottom:L.caption_bottom;
  return <AbsoluteFill style={{background:C.bg}}>
    <style>{`@font-face{font-family:Head;src:url('${staticFile('head.woff')}')}`}</style>
    <svg width="100%" height="100%" viewBox={`0 0 ${format.width} ${format.height}`}>
      {children}
      {cover&&<CoverBrand account={account} x={H.center_x} top={H.avatar_top}
        size={H.avatar_size} nameY={H.name_baseline} ink={ink}/>}
      {text&&<text data-caption-region="true" x={L.caption_x+L.caption_width/2}
        y={(top+bottom)/2} dominantBaseline="central" textAnchor="middle" fontFamily="Head"
        fontSize={fitType(text,L.caption_width,56,44)} fill="#fff" stroke="#17202c"
        strokeWidth={5} strokeLinejoin="round" paintOrder="stroke fill">{text}</text>}
      {opacity>0&&<g data-role="footer-brand" opacity={opacity} transform={`translate(${x} ${y})`}>
        <rect width={200} height={48} rx={10} fill={C.ink} stroke={C.gold} strokeWidth={2}/>
        <path d="M19 15v18" stroke={C.lime} strokeWidth={4} strokeLinecap="round"/>
        <T x={108} y={33} s={27} c={C.white}>{account}</T>
      </g>}
    </svg>
  </AbsoluteFill>;
}

/** The demo and the production film use the same routing and absolute frame clock. */
export function EpisodeStage(props:Props){
  const {profile,title,cover,caption,ink,account,children,nativeArt=true}=props;
  const {format,layout:L,cover_header:H}=profile;
  if(format.orientation==='landscape')return <WideStage {...props}/>;
  if(format.orientation!=='portrait')throw new RangeError('Unknown episode orientation');
  const portrait={height:format.height,captionTop:L.caption_top,captionBottom:L.caption_bottom,
    captionWidth:L.caption_width,openingCaption:{top:L.opening_caption_top,bottom:L.opening_caption_bottom},
    pictureHeight:L.picture_height,clock:clock(props),footerBrand:profile.body_overlays.footer_brand,
    nativeArt,coverBrand:{x:H.center_x,top:H.avatar_top,size:H.avatar_size,nameY:H.name_baseline,ink}};
  return <Stage portrait={portrait} title={title} account={account} cover={cover} caption={caption}>
    {children}
  </Stage>;
}
