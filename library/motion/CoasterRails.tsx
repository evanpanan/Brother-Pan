/** 参数式游乐园轨道。profile 函数用屏幕像素返回 y(x)，列车和轨枕共用切线。
 * 轨道绘成亮面钢管与错位桁架，无渐变 ID 或外部依赖。避让范围须含轨下 depth + 46。
 * 高度变化连续，推荐最大斜率 1.2。底部 supportY 省略时只画轨道。 */
export type RailProfile=(x:number)=>number;
export const railAngle=(profile:RailProfile,x:number)=>Math.atan2(profile(x+.5)-profile(x-.5),1)*180/Math.PI;
export function CoasterRails({profile,start=-200,end=2120,spacing=70,depth=64,offset=0,phase=0,supportY,
 bright='#ffed9f',accent='#e1383f',shade='#151835',strut='#475c82'}:{
 profile:RailProfile,start?:number,end?:number,spacing?:number,depth?:number,offset?:number,phase?:number,
 supportY?:number,bright?:string,accent?:string,shade?:string,strut?:string}){
 if(!(end>start && spacing>8 && depth>0))throw Error('轨道请给出有效的横向范围、桁架深度和大于 8px 的间距');
 const x0=start+offset-Math.ceil(offset/(spacing*4))*spacing*4;
 const n=Math.ceil((end-x0)/spacing)+1;
 const pts=Array.from({length:n},(_,i)=>x0+i*spacing);
 const curve=Array.from({length:(n-1)*6+1},(_,i)=>{const x=x0+i*spacing/6;return (i?'L':'M')+x.toFixed(2)+' '+profile(x).toFixed(2)}).join('');
 const truss=pts.slice(1).map((x,i)=>`M${x-spacing} ${profile(x-spacing)+8}L${x} ${profile(x)+depth}V${profile(x)+8}`).join('');
 return <g strokeLinejoin="round" strokeLinecap="round" fill="none">
 {supportY!==undefined&&pts.map((x,i)=>{const y=profile(x)+depth;return i%4!==0||supportY<=y?null:<g key={i}>
 <path d={`M${x-115} ${supportY}L${x} ${y}L${x+115} ${supportY}`} stroke={shade} strokeWidth={27}/>
 <path d={`M${x-120} ${supportY}L${x-6} ${y}L${x+109} ${supportY}`} stroke={strut} strokeWidth={7}/>
 <path d={`M${x-65} ${y+(supportY-y)*.58}h130`} stroke={shade} strokeWidth={13}/></g>})}
 <path d={truss} stroke={shade} strokeWidth={15}/><path d={truss} stroke={strut} strokeWidth={7}/>
 {[depth,0].map((y,i)=><g key={i} transform={`translate(0 ${y})`}>
  <path d={curve} stroke={shade} strokeWidth={i?37:22}/>
  <path d={curve} stroke={accent} strokeWidth={i?25:13}/>
  <path d={curve} stroke={bright} strokeWidth={i?5:3} transform={i?'translate(0 -10)':'translate(0 -5)'}/>
  {i===1&&<path d={curve} stroke={bright} strokeWidth={9} strokeDasharray="1 35" strokeDashoffset={phase} transform="translate(0 3)"/>}
 </g>)}
 {pts.map((x,i)=><circle cx={x} cy={profile(x)+depth} key={i} r={5} fill={bright} stroke={shade} strokeWidth={2}/>)}
 </g>
}
