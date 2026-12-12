import {useId} from 'react';
import {staticFile} from 'remotion';

type BrandProps = {
  account?:string; avatar?:string; x?:number; top?:number; size?:number;
  nameY?:number; ink?:string; fontFamily?:string;
};

/** Keep only the circular part of the approved square master, including its green rim. */
export function CoverBrand({account='华尔街潘哥',avatar='pan-avatar.png',x=540,top=320,size=101,
  nameY=470,ink='#183e2d',fontFamily='Head'}:BrandProps){
  const id='cover-avatar-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
  if(nameY-top-size<32) throw new RangeError('Leave at least one line below the avatar for its label');
  return <g data-role="cover-brand">
    <defs><clipPath id={id}><circle cx={x} cy={top+size/2} r={size*.49}/></clipPath></defs>
    <image href={staticFile(avatar)} x={x-size/2} y={top} width={size} height={size}
      preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`}/>
    <text data-account-name="true" x={x} y={nameY} textAnchor="middle" fontFamily={fontFamily}
      fontSize={32} fill={ink}>{account}</text>
  </g>;
}

/** Reserve a conservative em for Latin capitals as well as CJK. Never stretch a short label. */
export function fitType(text:string,width:number,ideal:number,floor:number){
  const em=Array.from(text).reduce((s,c)=>s+(/[0-9]/.test(c)?.66:/[a-z]/.test(c)?.90:c===' '?.4:1),0);
  const size=Math.min(ideal,Math.floor((width-10)/Math.max(em,1)));
  if(!text.trim() || !Number.isFinite(size) || size<floor)
    throw new RangeError(`Shorten or repaginate "${text}" to fit ${width}px at ${floor}px or larger`);
  return size;
}

type TitleProps={
  lines:readonly string[]; x:number; top:number; width:number; maxSize:number;
  fill:string; accent?:string; fontFamily?:string;
};

/** top approximates visible ink, not the baseline. Check actual glyph bounds at phone size. */
export function CoverHeading({lines,x,top,width,maxSize,fill,accent=fill,fontFamily='CoverBrush,Head'}:TitleProps){
  if(lines.length<1||lines.length>2) throw new RangeError('Use one or two short title lines');
  return <g data-role="cover-title" textAnchor="middle">
    {lines.map((line,i)=>{
      const size=fitType(line,width,maxSize,58);
      // Letter codes and figures retain their original glyphs and aspect ratio.
      const latin=/[A-Za-z0-9]/.test(line);
      const y=top+size*(latin?.91:.84)+i*maxSize*1.17;
      return <text key={i} x={x} y={y} fontFamily={latin?'Head,CoverBody':fontFamily}
        fontSize={size} stroke={i?accent:fill} strokeWidth={size*.018} strokeLinejoin="round"
        paintOrder="stroke fill" fill={i?accent:fill}>{line}</text>;
    })}
  </g>;
}
