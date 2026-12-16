/** 机械报价牌。中心定位，外框在面板宽高外各留 18px，建议字号不超过高的 64%。
 * 进度 0~1 只切换给定的两个标签，避免生成不存在的中间价格。
 * 依赖父 SVG 加载 Head 字体，标签用短单行，入镜前按实际字号检查宽度。
 */
export function PriceFlap({x,y,width:w,height:h,before,after,progress,size,color='#ffc64c'}:{
  x:number; y:number; width:number; height:number; before:string; after:string;
  progress:number; size:number; color?:string;
}){
  if(![x,y,w,h,progress,size].every(Number.isFinite)||w<68||h<60||size<=0||size>h*.78)
    throw Error('机械报价牌参数超出可见范围');
  const k=Math.min(1,Math.max(0,progress));
  function half(label:string,top:boolean,scale:number){
    const by=top?-h/2:0;
    if (scale<1e-6) return null;
    return <g transform={'scale(1 '+scale+')'}>
      <svg x={-w/2} y={by} width={w} height={h/2} viewBox={[-w/2,by,w,h/2].join(' ')} overflow="hidden">
        <rect x={-w/2} y={-h/2} width={w} height={h} fill="#102437" rx={14}/>
        <rect x={-w/2} y={-h/2} width={w} height={h/2} fill="#203b51" rx={14}/>
        <text x={0} y={-size*.047} fontFamily="Head,sans-serif" fontSize={size}
          textAnchor="middle" dominantBaseline="central" fill={color}>{label}</text>
      </svg>
    </g>
  }
  return <g transform={'translate('+x+' '+y+')'}>
    <rect x={-w/2-14} y={-h/2-12} width={w+28} height={h+30} fill="#091626" rx={20}/>
    {half(after,true,1)}{half(before,false,1)}
    {half(k<.5?before:after,k<.5,Math.abs(Math.cos(k*Math.PI)))}
    <rect x={-w/2} y={-2} width={w} height={5} fill="#020f24" opacity={.64}/>
    {[-w/2-6,w/2-14].map(pos=><rect key={pos} x={pos} y={-28} width={20} height={56} rx={7} fill="#54768d"/>)}
  </g>
}
