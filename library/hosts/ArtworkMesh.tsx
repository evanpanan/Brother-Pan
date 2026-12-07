import {useLayoutEffect,useRef} from 'react';

export type Point={x:number;y:number};
// Centers and radii are fractions of the source image; keep displacements small.
export type Movement={x:number;y:number;rx:number;ry:number;dx:number;dy:number;squash?:number};
type RigState={
 gl:WebGLRenderingContext;
 program:WebGLProgram;
 vertex:WebGLBuffer;
 index:WebGLBuffer;
 texture:WebGLTexture;
 indexCount:number;
};
const mesh=72;
const n=(mesh+1)*(mesh+1);
const indices=new Uint16Array(mesh*mesh*6);
for(let y=0;y<mesh;y++)for(let x=0;x<mesh;x++){
 const i=y*(mesh+1)+x, k=(y*mesh+x)*6;
 indices.set([i,i+1,i+mesh+1,i+1,i+mesh+2,i+mesh+1],k);
}

export function deform(x:number,y:number,movements:Movement[]):Point{
 let X=x,Y=y;
 for(const move of movements){
  const a=(x-move.x)/move.rx,b=(y-move.y)/move.ry;
  const radius=a*a+b*b;
  if(radius>=1)continue;
  const local=(1-radius)*(1-radius);
  X+=move.dx*local;
  Y+=(move.dy+(y-move.y)*(move.squash??0))*local;
 }
 return {x:X,y:Y};
}
function shader(gl:WebGLRenderingContext,type:number,text:string){
 const node=gl.createShader(type)!;
 gl.shaderSource(node,text);
 gl.compileShader(node);
 if(!gl.getShaderParameter(node,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(node)??'Cannot compile animation shader');
 return node;
}
function initialize(canvas:HTMLCanvasElement,image:HTMLImageElement):RigState{
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl)throw new Error('The animation renderer requires WebGL');
 const program=gl.createProgram()!;
 const vertexShader=shader(gl,gl.VERTEX_SHADER,`
  attribute vec2 position;
  attribute vec2 uv;
  varying vec2 tex;
  void main(){gl_Position=vec4(position,0.,1.);tex=uv;}
 `);
 const fragmentShader=shader(gl,gl.FRAGMENT_SHADER,`
  precision mediump float;
  uniform sampler2D plate;
  varying vec2 tex;
  void main(){gl_FragColor=texture2D(plate,tex);}
 `);
 gl.attachShader(program,vertexShader);
 gl.attachShader(program,fragmentShader);
 gl.linkProgram(program);
 gl.deleteShader(vertexShader);
 gl.deleteShader(fragmentShader);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)??'Cannot link animation shader');
 gl.useProgram(program);
 const vertex=gl.createBuffer()!;
 gl.bindBuffer(gl.ARRAY_BUFFER,vertex);
 gl.bufferData(gl.ARRAY_BUFFER,n*16,gl.DYNAMIC_DRAW);
 const position=gl.getAttribLocation(program,'position'), uv=gl.getAttribLocation(program,'uv');
 gl.vertexAttribPointer(position,2,gl.FLOAT,false,16,0);
 gl.vertexAttribPointer(uv,2,gl.FLOAT,false,16,8);
 gl.enableVertexAttribArray(position);
 gl.enableVertexAttribArray(uv);
 const index=gl.createBuffer()!;
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 const texture=gl.createTexture()!;
 gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.uniform1i(gl.getUniformLocation(program,'plate'),0);
 return {gl,program,vertex,index,texture,indexCount:indices.length};
}
// Use a decoded image and a WebGL-capable render browser, for example Remotion --gl=angle.
export function ArtworkMesh({image,movements}:{image:HTMLImageElement;movements:Movement[]}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const state=useRef<RigState|null>(null);
 const vertices=useRef(new Float32Array(n*4));
 useLayoutEffect(()=>{
  if(!canvas.current)return;
  const rig=initialize(canvas.current,image);
  state.current=rig;
  return ()=>{
   rig.gl.deleteBuffer(rig.vertex);
   rig.gl.deleteBuffer(rig.index);
   rig.gl.deleteTexture(rig.texture);
   rig.gl.deleteProgram(rig.program);
   state.current=null;
  };
 },[image]);
 useLayoutEffect(()=>{
  const rig=state.current;
  if(!rig || !canvas.current)return;
  const {gl,vertex,indexCount}=rig;
  gl.viewport(0,0,canvas.current.width,canvas.current.height);
  const data=vertices.current;
  for(let row=0;row<=mesh;row++)for(let col=0;col<=mesh;col++){
   const u=col/mesh,v=row/mesh;
   const p=deform(u,v,movements),i=(row*(mesh+1)+col)*4;
   data[i]=p.x*2-1;data[i+1]=1-p.y*2;data[i+2]=u;data[i+3]=v;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,vertex);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
  gl.drawElements(gl.TRIANGLES,indexCount,gl.UNSIGNED_SHORT,0);
 },[image,movements]);
 return <canvas ref={canvas} width={image.naturalWidth} height={image.naturalHeight} style={{display:'block',width:'100%',height:'100%'}}/>;
}
