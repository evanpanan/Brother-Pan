import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {staticFile,useDelayRender} from 'remotion';

type P={x:number;y:number};
const W=1050,H=767,PAD=44;
const xs=[0,42,91,128,165,204,254,303,352,403,454,510,595,680,747,814,881,939,998,W];
const ys=[0,45,88,134,172,215,264,309,356,411,473,543,611,675,726,H];
const smooth=(v:number)=>{const p=Math.min(1,Math.max(0,v));return p*p*(3-2*p);};
const hit=(t:number,a:number,b:number,c:number)=>smooth((t-a)/(b-a))*(1-smooth((t-b)/(c-b)));
function drawTriangle(ctx:CanvasRenderingContext2D,img:HTMLImageElement,from:P[],to:P[]){
 const [a,b,c]=from,[p,q,r]=to;
 const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y,det=dx*ey-dy*ex;
 const xx=((q.x-p.x)*ey-(r.x-p.x)*dy)/det;
 const yx=((q.y-p.y)*ey-(r.y-p.y)*dy)/det;
 const xy=((r.x-p.x)*dx-(q.x-p.x)*ex)/det;
 const yy=((r.y-p.y)*dx-(q.y-p.y)*ex)/det;
 const center={x:(p.x+q.x+r.x)/3,y:(p.y+q.y+r.y)/3};
 ctx.save();
 ctx.beginPath();
 to.forEach((v,i)=>{
   const lx=v.x-center.x,ly=v.y-center.y,l=Math.hypot(lx,ly)||1;
   const x=v.x+lx*.92/l,y=v.y+ly*.92/l;
   if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y);
 });
 ctx.closePath();ctx.clip();
 ctx.setTransform(xx,yx,xy,yy,p.x-xx*a.x-xy*a.y,p.y-yx*a.x-yy*a.y);
 ctx.drawImage(img,0,0,W,H);ctx.restore();
}
function articulation(t:number,x:number,y:number):P{
 const lift=smooth((t-.15)/.67);
 const look=smooth((t-1.05)/.7);
 const settle=smooth((t-2.36)/.77);
 const head=smooth((505-x)/153)*smooth((569-y)/205);
 const earLeft=hit(t,.11,.39,.73)+hit(t,2.39,2.62,2.89)*.72;
 const earRight=hit(t,.45,.63,.94)+hit(t,1.92,2.11,2.45)*.59;
 const left=smooth((181-y)/149)*Math.exp(-(((x-184)/90)**2));
 const right=smooth((218-y)/168)*Math.exp(-(((x-402)/82)**2));
 const a=head*(lift*.04+look*.11-settle*.08);
 const hx=x-407,hy=y-444;
 const wag=Math.sin((t-1.24)*11.3)*smooth((t-1.24)/.47)*(1-smooth((t-2.9)/.36));
 const tail=smooth((x-706)/164)*smooth((663-y)/210);
 const chest=smooth((561-y)/233)*smooth((693-x)/263)*6*Math.sin(t*3.4);
 return {
 x:x+PAD+hx*(Math.cos(a)-1)-hy*Math.sin(a)+head*(10*lift+20*look-18*settle)+left*earLeft*(-13)+right*earRight*13+tail*wag*23,
 y:y+PAD+hx*Math.sin(a)+hy*(Math.cos(a)-1)+head*(-24*lift+5*look+12*settle)-left*earLeft*24-right*earRight*18+tail*wag*16+chest,
 };
}
let source:Promise<HTMLImageElement>|undefined;
export function ShibaMotion({local,x,y,width}:{local:number,x:number,y:number,width:number}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const ready=useRef(false);
 const [image,setImage]=useState<HTMLImageElement|null>(null);
 const {delayRender,continueRender,cancelRender}=useDelayRender();
 const [pending]=useState(()=>delayRender('Loading articulated Shiba artwork'));
 useEffect(()=>{
  let active=true;
  source??=(async()=>{
   const img=new Image();img.src=staticFile('shiba-rest.png');await img.decode();return img;
  })();
  source.then(img=>{if(active)setImage(img);},cancelRender);
  return ()=>{active=false;continueRender(pending);};
 },[cancelRender,continueRender,pending]);
 useLayoutEffect(()=>{
  const ctx=canvas.current?.getContext('2d');
  if(!ctx||!image) return;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W+PAD*2,H+PAD*2);
  const mesh=ys.map((yy)=>xs.map((xx)=>articulation(local,xx,yy)));
  for(let yi=0;yi<ys.length-1;yi++)for(let xi=0;xi<xs.length-1;xi++){
   const a={x:xs[xi],y:ys[yi]},b={x:xs[xi+1],y:ys[yi]},c={x:xs[xi],y:ys[yi+1]},d={x:xs[xi+1],y:ys[yi+1]};
   const p=mesh[yi][xi],q=mesh[yi][xi+1],r=mesh[yi+1][xi],s=mesh[yi+1][xi+1];
   drawTriangle(ctx,image,[a,b,d],[p,q,s]);
   drawTriangle(ctx,image,[a,d,c],[p,s,r]);
  }
  if(!ready.current){ready.current=true;continueRender(pending);}
 },[image,local,pending,continueRender]);
 const scale=width/W;
 return <foreignObject x={x-PAD*scale} y={y-PAD*scale} width={(W+PAD*2)*scale} height={(H+PAD*2)*scale}>
   <canvas ref={canvas} width={W+PAD*2} height={H+PAD*2} style={{width:(W+PAD*2)*scale,height:(H+PAD*2)*scale,display:'block'}}/>
 </foreignObject>;
}
