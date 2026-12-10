/**
 * 原创一次性打印动作 从本期餐厅成交镜头提取。
 * 放入已有 SVG 内使用 x/y 是出纸口中心 k=1 约660×640。
 * progress 必须来自该次动作的实际语音/接触帧 0..1 只前进不循环。
 * 标题随纸张向下运动 若出纸超出主画面 应由调用者改变取景或限制 clip。
 * 无人物、私人素材、财务数字或远端依赖；继承父级字体。
 */
export function ReceiptPrinter({x=540,y=790,k=1,progress=0,title='真实订单',lines=3}:{x?:number;y?:number;k?:number;progress?:number;title?:string;lines?:number}){
 const v=Math.max(0,Math.min(1,progress));const u=v*v*(3-2*v);
 return <g transform={`translate(${x} ${y}) scale(${k})`}>
  <rect x="-330" y="-60" width="660" height="580" rx="20" fill="#b29463" stroke="#173d36" strokeWidth="7"/>
  <g transform={`translate(0 ${330*u})`}>
   <path d="M-230-45H230V240l-25-20-25 20-25-20-25 20-25-20-25 20-25-20-25 20-25-20-25 20-25-20-25 20-25-20-25 20-25-20-25 20Z" fill="#f7eaca" stroke="#173d36" strokeWidth="4"/>
   <text x="0" y="65" textAnchor="middle" fill="#173d36" fontSize="42" fontWeight="700">{title}</text>
   {Array.from({length:Math.max(1,Math.min(4,lines))},(_,i)=><path key={i} d={`M-185 ${110+i*38}h${i===lines-1?260:370}`} stroke="#93a887" strokeWidth="13"/>)}
  </g>
  <rect x="-270" y="-105" width="540" height="130" rx="25" fill="#426c59" stroke="#173d36" strokeWidth="7"/>
  <path d="M-230 0H230" stroke="#173d36" strokeWidth="18" strokeLinecap="round"/>
 </g>
}
