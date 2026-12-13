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

/** A native, edge-to-edge setting behind the masthead. Compose each aspect separately. */
export function SceneCover({layout,title,colors,account,children}:Pick<CoverProps,'layout'|'title'|'colors'|'account'|'children'>){
  const {width,height}=publishCoverSize[layout];
  const tall=layout==='portrait';
  const {background,ink,accent}=colors??{background:'#fff',ink:'#122135',accent:'#a63725'};
  const name=tall?237:194;
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title.join(' ')}>
    <rect width={width} height={height} fill={background}/>
    <g data-role="full-scene">{children}</g>
    <CoverBrand account={account} x={width/2} top={name-138} size={93} nameY={name} ink={ink}/>
    <CoverHeading lines={title} x={width/2} top={name+80} width={tall?924:830}
      maxSize={tall?125:112} fill={ink} accent={accent}/>
  </svg>;
}
