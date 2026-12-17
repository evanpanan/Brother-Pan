import type React from 'react';
import {AbsoluteFill,staticFile} from 'remotion';
import {C,T,E} from './theme';
import {cleanCaption} from './captions';
import {CoverBrand,fitType} from './CoverBrand';

export type OpeningClock={frame:number;fps:number;fullSeconds?:number;fadeSeconds?:number};
type PortraitFrame = {
  height:number; captionTop:number; captionBottom:number; captionWidth:number; nativeArt?:boolean;
  footerBrand?:boolean; pictureHeight?:number; clock?:OpeningClock;
  coverBrand?:{x?:number;top:number;size:number;nameY:number;ink?:string};
  openingCaption?:{top:number;bottom:number};
};
type Props = {
  title:string; caption?:string; brand?:string; cover?:boolean; account?:string;
  children:React.ReactNode; portrait?:PortraitFrame;
};

/** Use global composition time. A new shot must not replay the footer animation. */
export function footerOpacity({frame,fps,fullSeconds=3,fadeSeconds=.5}:OpeningClock){
  if(![frame,fps,fullSeconds,fadeSeconds].every(Number.isFinite)||fps<=0||fullSeconds<0||fadeSeconds<0)
    throw new RangeError('Invalid opening clock');
  const elapsed=frame-Math.ceil(fps*fullSeconds);
  return elapsed<0?0:fadeSeconds===0?1:E(elapsed/Math.ceil(fps*fadeSeconds));
}

function PortraitCaption({text,frame,cover}:{text:string;frame:PortraitFrame;cover:boolean}){
  const {top,bottom}=cover&&frame.openingCaption?frame.openingCaption:{top:frame.captionTop,bottom:frame.captionBottom};
  const width=frame.captionWidth;
  const size=fitType(text,width,56,1);
  const y=(top+bottom)/2;
  let lines=[text];
  if(size<42){
    // Legacy double lines fit inside 104px. Prefer short, voice-timed pages.
    const chars=Array.from(text);
    const breaks=chars.map((_,i)=>i).filter(i=>i>0 &&
      !(/[A-Za-z0-9$¥+%−.\-]/.test(chars[i-1]) && /[A-Za-z0-9$¥+%−.\-]/.test(chars[i])) &&
      !/^[？%％]/.test(chars[i]));
    const split=breaks.sort((a,b)=>Math.abs(chars.length/2-a)-Math.abs(chars.length/2-b))[0];
    if(!split) throw new RangeError('Repaginate the spoken caption without splitting the number or ticker');
    lines=[chars.slice(0,split).join(''),chars.slice(split).join('')];
  }
  const fontSize=Math.min(...lines.map(line=>fitType(line,width,lines.length===1?56:40,36)));
  return <g data-caption-region="true" textAnchor="middle" fontFamily="Head" fill="#fff" stroke="#17202c"
    strokeWidth="5" strokeLinejoin="round" paintOrder="stroke fill">
    {lines.map((line,i)=><text key={i} x={540} y={y+(lines.length===1?0:-12+i*48)} fontSize={fontSize}>{line}</text>)}
  </g>;
}

export function FooterBrand({account='华尔街潘哥',height,boundary}:{account?:string;height:number;boundary?:number}){
  const y=boundary===undefined?height-56:boundary-23;
  return <g data-role="footer-brand" role="img" aria-label={account}>
    <rect x={424} y={y} width={232} height={46} rx={10} fill={C.ink} stroke={C.gold} strokeWidth={2}/>
    <path d={`M446 ${y+14}v18`} stroke={C.lime} strokeWidth={4} strokeLinecap="round"/>
    <T y={y+32} s={27} c={C.white}>{account}</T>
  </g>;
}

export function Stage({title,caption='',cover=false,account='华尔街潘哥',children,portrait}:Props){
  const text=cleanCaption(caption);
  const letters=Array.from(text),half=Math.ceil(letters.length/2);
  const lines=letters.length>15?[letters.slice(0,half).join(''),letters.slice(half).join('')]:[text];
  // Projects built before the absolute clock retain their explicit cover/body switch.
  const opacity=portrait?.clock?footerOpacity(portrait.clock):cover?0:1;
  return <AbsoluteFill style={{background:C.bg}}>
    <style>{`@font-face{font-family:Head;src:url('${staticFile('head.woff')}')}`}</style>
    <svg width="100%" height="100%" viewBox={`0 0 1080 ${portrait?.height??1920}`}>
      {portrait?<><g transform={portrait.nativeArt?undefined:'translate(81 4) scale(.85)'}>{children}</g>
        {cover&&<CoverBrand account={account} {...portrait.coverBrand}/>}
        {text&&<PortraitCaption text={text} frame={portrait} cover={cover}/>}
        {opacity>0&&<g data-role="lower-overlay" opacity={opacity}>
          {portrait.pictureHeight!==undefined&&<rect data-role="platform-reserve" x={0} y={portrait.pictureHeight}
            width={1080} height={portrait.height-portrait.pictureHeight} fill="#000"/>}
          {portrait.footerBrand&&<FooterBrand height={portrait.height} boundary={portrait.pictureHeight} account={account}/>}
        </g>}</>:<>
        <rect width="1080" height="20" fill={C.lime}/>
        {cover?<CoverBrand account={account}/>:<T y={370} s={42}>{title}</T>}
        {children}
        <path d="M240 1300H840" stroke={C.gold} strokeWidth="3" opacity=".4"/>
        <g data-caption-region="true">{lines.map((line,i)=><T key={i} y={lines.length>1?1365+i*65:1400} s={44}>{line}</T>)}</g>
      </>}
    </svg>
  </AbsoluteFill>;
}
