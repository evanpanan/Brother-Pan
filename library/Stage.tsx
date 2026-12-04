import type React from 'react';
import {AbsoluteFill,staticFile} from 'remotion';
import {C,T} from './theme';
import {cleanCaption} from './captions';
import {CoverBrand} from './CoverBrand';

type PortraitFrame = { height:number; captionTop:number; captionBottom:number; captionWidth:number; nativeArt?:boolean; footerBrand?:boolean; pictureHeight?:number; coverBrand?:{top:number;size:number;nameY:number} };
type Props = {title:string; caption?:string; brand?:string; cover?:boolean; account?:string; children:React.ReactNode; portrait?:PortraitFrame};

function PortraitCaption({text,frame}:{text:string;frame:PortraitFrame}){
 const chars=Array.from(text);
 const width=chars.reduce((sum,char)=>sum+(/[\x00-\x7f]/.test(char)?.58:1),0);
 const lines=width>22?[chars.slice(0,Math.ceil(chars.length/2)).join(''),chars.slice(Math.ceil(chars.length/2)).join('')]:[text];
 const y=(frame.captionTop+frame.captionBottom)/2;
 return <g data-caption-region="true" textAnchor="middle" fontFamily="Head" fill="#fff" stroke="#212820"
   strokeWidth="5" strokeLinejoin="round" paintOrder="stroke fill">
  {lines.map((line,i)=><text key={i} x={540} y={y+(i-(lines.length-1)/2)*55}
   fontSize={Math.min(56,frame.captionWidth/Math.max(1,width/lines.length))}>{line}</text>)}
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
 return <AbsoluteFill style={{background:C.bg}}>
  <style>{`@font-face{font-family:Head;src:url('${staticFile('head.woff')}')}`}</style>
  <svg width="100%" height="100%" viewBox={`0 0 1080 ${portrait?.height??1920}`}>
   {portrait?<><g transform={portrait.nativeArt?undefined:'translate(81 4) scale(.85)'}>{children}</g>
     {cover&&<CoverBrand account={account} {...(portrait.coverBrand??{top:320,size:101,nameY:470})}/>}
     {text&&<PortraitCaption text={text} frame={portrait}/>}
     {!cover&&portrait.pictureHeight!==undefined&&<rect data-role="platform-reserve" x={0} y={portrait.pictureHeight} width={1080} height={portrait.height-portrait.pictureHeight} fill="#000"/>}
     {!cover&&portrait.footerBrand&&<FooterBrand height={portrait.height} boundary={portrait.pictureHeight} account={account}/>}</>:<>
     <rect width="1080" height="20" fill={C.lime}/>
     {cover?<CoverBrand account={account}/>:<T y={330} s={42}>{title}</T>}
     {children}
     <path d="M240 1300H840" stroke={C.gold} strokeWidth="3" opacity=".4"/>
     <g data-caption-region="true">{lines.map((line,i)=><T key={i} y={lines.length>1?1365+i*65:1400} s={44}>{line}</T>)}</g>
   </>}
  </svg>
 </AbsoluteFill>;
}
