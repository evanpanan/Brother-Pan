import {OffthreadVideo, Sequence, staticFile} from 'remotion';

type Clip = {
  kind:string; path:string; frames?:number[]; sourceIn?:number; display:number[];
};

/** Use inside the episode SVG. Both clocks are in composition frames, end exclusive. */
export function FieldVideo({clip,x=0,y=0,position='50% 50%'}:{
  clip:Clip; x?:number; y?:number; position?:string;
}){
  if(clip.kind!=='video' || !clip.path.startsWith('public/') || !clip.frames ||
    clip.frames.length!==2 || clip.sourceIn===undefined || clip.display.length!==2)
    throw new Error('FieldVideo 需要本期清单中的实拍片段');
  const [from,end]=clip.frames;
  const [width,height]=clip.display;
  if(![from,end,clip.sourceIn,width,height].every(Number.isSafeInteger) ||
    from<0 || end<=from+1 || clip.sourceIn<0 || width<1 || height<1)
    throw new RangeError('请核对原片起点、成片区间和上屏尺寸');
  return <Sequence from={from} durationInFrames={end-from} layout="none">
    <foreignObject x={x} y={y} width={width} height={height}>
      <OffthreadVideo src={staticFile(clip.path.slice('public/'.length))} muted
        trimBefore={clip.sourceIn} style={{display:'block',width,height,objectFit:'cover',objectPosition:position}}/>
    </foreignObject>
  </Sequence>;
}
