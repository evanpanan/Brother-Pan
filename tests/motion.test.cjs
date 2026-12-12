// Run with a compatible starter's node_modules directory; no network or writes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const Module=require('node:module');
const deps=path.resolve(process.argv[2]||'');
if(!process.argv[2]) throw new Error('Pass a starter node_modules directory');
const req=Module.createRequire(path.join(path.dirname(deps),'package.json'));
const ts=req('typescript'),React=req('react'),{renderToStaticMarkup:renderMarkup}=req('react-dom/server');
const render=node=>renderMarkup(React.createElement('svg',null,node));
const cache=new Map();
function load(name){
 const file=path.resolve(__dirname,'../library/motion',name);
 if(cache.has(file))return cache.get(file).exports;
 const mod=new Module(file,module);mod.filename=file;cache.set(file,mod);
 mod.require=name=>name.startsWith('.')?load(path.basename(name)+'.ts'):req(name);
 mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,file);
 return mod.exports;
}
const M=load('timing.ts');
const {KineticText,TabularValue}=load('KineticText.tsx');
const {ObjectReveal}=load('ObjectReveal.tsx');
const el=(c,p)=>React.createElement(c,p);
const cue={startFrame:10,enterFrames:10,exitFrame:70,exitFrames:5};
assert.equal(render(el(KineticText,{text:'收入',x:300,y:300,width:220,frame:9,cue})), '<svg></svg>');
const settled=render(el(KineticText,{text:'收入',x:300,y:300,width:220,frame:20,cue}));
assert.equal(settled,render(el(KineticText,{text:'收入',x:300,y:300,width:220,frame:69,cue})),'reading text must not drift');
assert.equal(render(el(KineticText,{text:'收入',x:300,y:300,width:220,frame:75,cue})), '<svg></svg>');
assert.throws(()=>M.textMotionAt(12,{...cue,exitFrame:15}),/overlaps/);
assert.throws(()=>M.textMotionAt(12,{...cue,enterFrames:-1}),/negative/);
for(const [target,dur,frac] of [[90,14,.55],[45,11,.6],[12,0,.5]]){
 assert.equal(M.revealStartFrame(target,dur,frac)+Math.round(dur*frac),target,'reveal frame, not transition start, must meet target');
}
const from={x:0,y:50,zoom:1},to={x:200,y:100,zoom:4};
assert.deepEqual(M.cameraBetween(-1,0,30,from,to),from);
assert.deepEqual(M.cameraBetween(30,0,30,from,to),to);
assert.deepEqual(M.cameraBetween(300,0,30,from,to),to);
assert.equal(M.cameraBetween(15,0,30,from,to).zoom,2,'scale change must have a geometric midpoint');
assert.throws(()=>M.cameraBetween(1,0,30,from,{...to,zoom:0}),/positive/);
const value='−$5.00%';
const markup=render(el(TabularValue,{value,x:540,y:500}));
assert.equal([...markup.matchAll(/<tspan[^>]*>(.*?)<\/tspan>/g)].map(m=>m[1]).join(''),value,'sign, decimals, and unit must survive');
assert.deepEqual(M.tabularCells('−$1.88%',84).cells.map(c=>c.x),M.tabularCells(value,84).cells.map(c=>c.x),'digit values must not change positions');
const before=el('rect',{fill:'red',width:1080,height:1920}),after=el('rect',{fill:'blue',width:1080,height:1920});
const props={startFrame:30,frames:12,width:1080,height:1920,cx:120,cy:800,before,after};
assert.equal(render(el(ObjectReveal,{...props,frame:30})),render(before));
assert.equal(render(el(ObjectReveal,{...props,frame:42})),render(after),'last frame must reveal full image without a clipped border');
const multiple=render(el('svg',{children:[el(KineticText,{key:'a',text:'收入',x:250,y:300,width:220,frame:15,cue}),el(KineticText,{key:'b',text:'成本',x:700,y:300,width:220,frame:15,cue})]}));
const ids=[...multiple.matchAll(/clipPath id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,2,'text masks must not collide');
console.log('Motion: readable holds, reveal sync, stable signed numbers, unique masks, camera and full-cover endpoints passed');
