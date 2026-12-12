// Run with the freshly scaffolded project's node_modules. No network/render needed.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const Module=require('node:module');
if(!process.argv[2]) throw new Error('Pass a starter node_modules directory');
const req=Module.createRequire(path.resolve(process.argv[2],'../package.json'));
const ts=req('typescript'),React=req('react'),{renderToStaticMarkup}=req('react-dom/server');
const local=path.resolve(__dirname,'../library'),cache=new Map();
function load(name) {
  if(cache.has(name))return cache.get(name).exports;
  const file=path.join(local,name+ (name==='captions'?'.ts':'.tsx'));
  const mod=new Module(file,module);mod.filename=file;cache.set(name,mod);
  mod.require=id=>id.startsWith('.')?load(path.basename(id)):req(id);
  mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{
    module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX
  }}).outputText,file);
  return mod.exports;
}
const {Stage,footerOpacity}=load('Stage');
const {PublishCover}=load('PublishCover');
const {CoverHeading,fitType}=load('CoverBrand');
const {layout}=require('../config/brand.json');
const render=(el,props)=>renderToStaticMarkup(React.createElement(el,props));
const at=(frame,cover=false,caption='行情，跌了−1.5%？',overrides={})=>render(Stage,{
  title:'谁先收到钱？',cover,caption,portrait:{
    height:1920,nativeArt:true,captionWidth:layout.caption_width,
    captionTop:layout.caption_top,captionBottom:layout.caption_bottom,
    openingCaption:{top:layout.opening_caption_top,bottom:layout.opening_caption_bottom},
    pictureHeight:layout.picture_height,footerBrand:true,
    clock:{frame,fps:30,fullSeconds:layout.opening_full_seconds,fadeSeconds:layout.footer_fade_seconds},
    ...overrides,
  },
});
for (const fps of [24,30,60]) {
  const alpha=frame=>footerOpacity({frame,fps});
  assert.equal(alpha(3*fps-1),0);
  assert.ok(alpha(3*fps+1)>0 && alpha(3*fps+1)<1);
  assert.equal(alpha(3.5*fps),1);
}
const first=at(0,true);
assert.match(first,/clip-path="url\(#cover-avatar-/);
assert.match(first,/y="1378"[^>]*>行情跌了−1.5%？</);
assert.doesNotMatch(first,/footer-brand|platform-reserve/);
assert.doesNotMatch(at(71,false),/footer-brand|platform-reserve/,'early cut must keep full bleed');
assert.match(at(97),/data-role="lower-overlay" opacity="0\./);
assert.match(at(105),/data-role="lower-overlay" opacity="1"/);
assert.match(at(105),/data-role="platform-reserve"[^>]*y="1580"[^>]*height="340"/);
assert.match(at(105),/y="1118"[^>]*>行情跌了−1.5%？</);
assert.doesNotMatch(at(110,false,'',{footerBrand:false}),/data-role="footer-brand"/);
assert.throws(()=>fitType('难以辨认'.repeat(10),620,76,58),/repaginate/);
assert.throws(()=>at(4,false,'1234567890'.repeat(4)),/Repaginate/);
const split=at(200,false,'每年收费到底多高一笔−123.75%还要多久才能追回？');
assert.match(split,/−123\.75%/);
assert.match(split,/y="1106"/);
assert.match(split,/y="1154"/);
assert.throws(()=>render(CoverHeading,{lines:['甲','乙','丙']}),/short title/);
for(const layout of ['portrait','landscape']){
  const output=render(PublishCover,{layout,title:['赚了利息','还亏钱？'],context:'美元存款',kicker:'算清汇率差'});
  assert.match(output,/data-role="cover-brand"/);
  assert.match(output,/data-role="cover-title"/);
  assert.match(output,/data-role="cover-subject"[^>]*clip-path="url\(#subject-/);
  assert.doesNotMatch(output,/lengthAdjust=/);
}
console.log('Stage: global intro timing, footer fade, avatar mask, caption slots, readable typesize and isolated cover art passed.');
