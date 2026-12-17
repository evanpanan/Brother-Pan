import {useId} from 'react';
import type {ReactNode} from 'react';
import {CoverBrand,CoverHeading,fitType} from './CoverBrand';

export const publishCoverSize={
  portrait:{width:1080,height:1440},
  landscape:{width:1440,height:1080},
} as const;

type CoverProps={
  layout:keyof typeof publishCoverSize;
  title:readonly string[];
  context?:string;
  kicker?:string;
  mode?:'night'|'paper';
  colors?:{background:string; ink:string; accent:string};
  account?:string;
  showBrand?:boolean;
  backdrop?:ReactNode;
  children:ReactNode;
};

/** 900×900 for the subject only. Optional full-bleed scenery belongs in backdrop.
 * Keep all essential action inside the artboard. Overflow is isolated from the text. */
export function PublishCover({layout,title,context,kicker,mode='night',colors,account,showBrand=true,backdrop,children}:CoverProps){
  const portrait=layout==='portrait';
  const {width,height}=publishCoverSize[layout];
  const id='subject-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const {background,ink,accent}=colors??(mode==='night'
    ?{background:'#102e36',ink:'#ffefce',accent:'#ffc35e'}
    :{background:'#fff2d9',ink:'#1c3740',accent:'#a34320'});
  const x=portrait?540:353;
  const nameY=portrait?176:(title.length===1&&!kicker?375:284);
  const titleTop=showBrand?nameY+85:portrait?84:240;
  const maxSize=portrait?120:107;
  const titleWidth=portrait?938:600;
  const headingEnd=titleTop+maxSize*(title.length===1?1.15:2.31);
  const artTop=portrait?headingEnd+(kicker?75:10):134;
  const artBottom=height-(context?132:38);
  const size=portrait?Math.min(900,artBottom-artTop):700;
  const left=portrait?(width-size)/2:690;
  const top=portrait?artTop+(artBottom-artTop-size)/2:artTop;
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title.join(' ')}>
    <rect width={width} height={height} fill={background}/>
    {backdrop}
    {showBrand&&<CoverBrand x={x} account={account} top={nameY-146} size={100} nameY={nameY}
      ink={ink} fontFamily="CoverBody,Head"/>}
    <CoverHeading lines={title} x={x} top={titleTop} width={titleWidth} maxSize={maxSize}
      fill={ink} accent={accent} fontFamily="CoverBrush,CoverBody"/>
    {kicker&&<text x={x} y={headingEnd+44} textAnchor="middle" fontFamily="CoverBody,Head"
      fontSize={fitType(kicker,titleWidth,42,32)} fill={ink}>{kicker}</text>}
    <defs><clipPath id={id}><rect width={900} height={900}/></clipPath></defs>
    <g data-role="cover-subject" transform={`translate(${left} ${top}) scale(${size/900})`} clipPath={`url(#${id})`}>
      {children}
    </g>
    {context&&<text x={width/2} y={height-58} textAnchor="middle" fontFamily="CoverBody,Head"
      fontSize={fitType(context,width-120,52,34)} fill={ink}>{context}</text>}
  </svg>;
}

export type CoverPlacement = {brandX:number;nameY:number;title:[number,number,number,number]};

/** A native, edge-to-edge setting. Each still can use its own negative space. */
export function SceneCover({layout,title,colors,account,children,placement}:
  Pick<CoverProps,'layout'|'title'|'colors'|'account'|'children'> & {placement?:CoverPlacement}){
  const {width,height}=publishCoverSize[layout];
  const tall=layout==='portrait';
  const {background,ink,accent}=colors??{background:'#fff',ink:'#122135',accent:'#a63725'};
  const name=placement?.nameY??(tall?237:194);
  const x=placement?.brandX??width/2;
  const max=tall?125:112, half=tall?462:415;
  const [l,t,r,b]=placement?.title??[width/2-half,name+80,width/2+half,name+80+Math.ceil(max*1.17*title.length)];
  if(!(x>=100 && x<=width-100 && name>=138 && name+8<=height &&
     l>=0 && l<r && r<=width && t>=0 && t<b && b<=height))
    throw new RangeError('Keep the account and heading inside the cover');
  if(l<x+112 && r>x-112 && t<name+80 && b>name-138-12)
    throw new RangeError('Leave room between the account and heading');
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title.join(' ')}>
    <rect width={width} height={height} fill={background}/>
    <g data-role="full-scene">{children}</g>
    <CoverBrand account={account} x={x} top={name-138} size={93} nameY={name} ink={ink}/>
    <CoverHeading lines={title} x={(l+r)/2} top={t} width={r-l}
      maxSize={Math.min(max,Math.floor((b-t)/(1.17*title.length)))} fill={ink} accent={accent}/>
  </svg>;
}
