import {useId} from 'react';
import type {ReactNode} from 'react';

export const publishCoverSize = {
  portrait: {width:1080,height:1440},
  landscape: {width:1440,height:1080},
} as const;

type CoverProps = {
  layout:keyof typeof publishCoverSize;
  title:readonly [string,string];
  context:string;
  kicker?:string;
  mode?:'night'|'paper';
  children:ReactNode;
};

/** Draw the episode-specific artwork around (450, 450) in a 900-square virtual stage. */
export function PublishCover({layout,title,context,kicker,mode='night',children}:CoverProps){
  const portrait=layout==='portrait';
  const {width,height}=publishCoverSize[layout];
  const night=mode==='night';
  const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const paper='#f6e9cc',green='#173c2f',gold='#ffc96b';
  const headline=night?gold:green;
  const titleWidth=portrait?930:798;
  const titleX=portrait?540:457;
  const titleY=portrait?[250,442]:[318,523];
  const fontSize=portrait?204:171;
  const deskTop=portrait?1192:900;
  const subjectScale=portrait?1:.83;
  const subjectX=portrait?90:684;
  const subjectY=portrait?427:164;

  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title.join(' ')}>
    <defs>
      <pattern id={id+'grid'} width="65" height="65" patternUnits="userSpaceOnUse">
        <path d="M0 65V0h65" fill="none" stroke={night?'#b8cc9f':'#a87146'} strokeOpacity={night?.16:.12} strokeWidth="1.6"/>
        <circle cx="22" cy="30" r=".65" fill={night?'#a6bfaa':'#9c8260'} opacity=".5"/>
      </pattern>
      <pattern id={id+'ink-grain'} width="67" height="43" patternUnits="userSpaceOnUse">
        <path d="m5 4 4-2m10 17 7-4m28 17 10-5m-29-13 3-2m8 28 4-3" stroke="#000" strokeWidth="1.35" opacity=".54"/>
        <path d="m22 36 4-1m18-20 4-3m11-9 3-1" stroke="#000" strokeWidth=".95" opacity=".7"/>
      </pattern>
      <mask id={id+'brush'} x="0" y="0" width={width} height={height} maskUnits="userSpaceOnUse">
        <rect width={width} height={height} fill="#fff"/>
        <rect width={width} height={height} fill={`url(#${id}ink-grain)`}/>
      </mask>
      <radialGradient id={id+'back'} cx={portrait?'52%':'72%'} cy={portrait?'58%':'48%'} r="72%">
        <stop offset="0" stopColor={night?'#245749':'#fff4da'}/>
        <stop offset="1" stopColor={night?'#0d2b28':'#ecd4a9'}/>
      </radialGradient>
      <linearGradient id={id+'table'} x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#f4dfa5"/><stop offset="1" stopColor="#dec089"/>
      </linearGradient>
    </defs>
    <rect width={width} height={height} fill={`url(#${id}back)`}/>
    <rect width={width} height={height} fill={`url(#${id}grid)`}/>
    <g opacity={night?.68:.39} fill="none" stroke={night?'#8eaa78':'#bc8752'}>
      <ellipse cx={portrait?540:1055} cy={portrait?890:550} rx={portrait?425:320} ry={portrait?405:390} strokeWidth="3"/>
      <ellipse cx={portrait?540:1055} cy={portrait?890:550} rx={portrait?389:288} ry={portrait?371:350} strokeWidth="2" strokeDasharray="3 14"/>
    </g>
    <g transform={`translate(${subjectX} ${subjectY}) scale(${subjectScale})`}>{children}</g>
    <g textAnchor="middle" fontFamily="CoverBrush" fontSize={fontSize} mask={`url(#${id}brush)`} strokeLinejoin="round" paintOrder="stroke fill">
      {title.map((line,i)=><text key={i} x={titleX} y={titleY[i]} textLength={titleWidth} lengthAdjust="spacingAndGlyphs"
        fill={headline} stroke={night?'#304332':paper} strokeWidth={night?8:11}>{line}</text>)}
    </g>
    <path d={portrait?'M129 482Q283 491 409 474':'M105 608Q370 627 763 598'} stroke={night?gold:'#ad6d3d'} fill="none" strokeWidth="6" strokeLinecap="round"/>
    {kicker&&<text x={portrait?540:454} y={portrait?523:734} textAnchor="middle" fontFamily="CoverBody"
      fontSize={portrait?40:52} fill={night?'#ffdc9a':'#764d2f'} stroke={night?'#15372f':paper}
      strokeWidth="5" paintOrder="stroke fill">{kicker}</text>}
    <path d={`M0 ${deskTop+24}Q${width/2} ${deskTop-53} ${width} ${deskTop+21}V${height}H0Z`}
      fill={`url(#${id}table)`} stroke="#ca944e" strokeWidth="5"/>
    <text x={width/2} y={deskTop+(portrait?129:103)} fill={green} textAnchor="middle" fontFamily="CoverBody"
      fontSize={portrait?52:55} stroke={green} strokeWidth="1.8" paintOrder="stroke fill">{context}</text>
  </svg>;
}
