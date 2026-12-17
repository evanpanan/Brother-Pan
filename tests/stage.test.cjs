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
const {PublishCover,SceneCover}=load('PublishCover');
const {CoverHeading,fitType}=load('CoverBrand');
const {EpisodeStage}=load('WideStage');
const profile=require('../config/brand.json');
const {layout}=profile.portrait;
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
// The profile selected by the scaffold determines the film only, not the stills.
const episode=(frame,cover=false,config=profile,caption='行情，跌了−1.5%？')=>render(EpisodeStage,{
  profile:config,frame,fps:30,title:'只由分镜绘制',account:'华尔街潘哥',ink:'#fff',caption,cover,
  children:React.createElement('g',{'data-role':'native'},cover?'只由分镜绘制':'主体'),
});
const wide=episode(0,true);
assert.match(wide,/viewBox="0 0 1920 1080"/);
assert.match(wide,/clip-path="url\(#cover-avatar-/);
const header=profile.cover_header;
assert.equal(header.center_x,profile.format.width/2,'keep the account centered in the 4:3 crop');
assert.match(wide,new RegExp(`data-account-name="true" x="${header.center_x}" y="${header.name_baseline}"`));
assert.match(wide,/data-caption-region="true" x="960" y="940"[^>]*>行情跌了−1.5%？</);
assert.equal(wide.match(/只由分镜绘制/g).length,1);
assert.doesNotMatch(wide,/platform-reserve|footer-brand|scale\(/);
assert.doesNotMatch(episode(89),/footer-brand|只由分镜绘制/);
assert.match(episode(97),/data-role="footer-brand" opacity="0\./);
assert.match(episode(105),/data-role="footer-brand" opacity="1" transform="translate\(96 916\)"/);
assert.doesNotMatch(episode(200),/platform-reserve|cover-brand/);
assert.doesNotMatch(episode(200,false,{...profile,body_overlays:{footer_brand:false}}),/footer-brand/);
assert.throws(()=>episode(250,false,profile,'内容太长'.repeat(9)),/repaginate/);
assert.match(episode(0,true,profile.portrait),/viewBox="0 0 1080 1920"/);
const portraitLeft={...profile.portrait,cover_header:{...profile.portrait.cover_header,center_x:180}};
assert.match(episode(0,true,portraitLeft),/data-account-name="true" x="180"/);
assert.match(episode(105,false,profile.portrait),/data-role="platform-reserve"[^>]*y="1580"[^>]*height="340"/);
for(const layout of ['portrait','landscape']){
  const draw=placement=>render(SceneCover,{layout,title:['谁收钱？'],placement});
  assert.match(draw(),/data-role="cover-title"/);
  const side={brandX:170,nameY:220,title:[330,90,990,248]};
  assert.match(draw(side),/data-account-name="true" x="170"/);
  assert.match(draw(side),/data-role="cover-title"[^>]*><text x="660"/);
  assert.throws(()=>draw({...side,brandX:400}),/room/);
  assert.throws(()=>draw({...side,brandX:30}),/inside/);
  assert.throws(()=>draw({...side,title:[330,90,990,129]}),/repaginate/);
  const output=render(PublishCover,{layout,title:['赚了利息','还亏钱？'],context:'美元存款',kicker:'算清汇率差'});
  assert.match(output,/data-role="cover-brand"/);
  assert.match(output,/data-role="cover-title"/);
  assert.match(output,/data-role="cover-subject"[^>]*clip-path="url\(#subject-/);
  assert.doesNotMatch(output,/lengthAdjust=/);
}
{
  const {WeighScale}=load('scenes/WeighScale');
  const drawScale=props=>renderToStaticMarkup(React.createElement('svg',null,React.createElement(WeighScale,props)));
  const empty=drawScale({});
  assert.match(empty,/translate\(450 132\)/);
  assert.match(empty,/>—<\/text>/);
  const loaded=drawScale({load:1,readout:'实测克重',confirmed:true,
    children:React.createElement('title',null,'物品')});
  assert.match(loaded,/translate\(450 152\).*<title>物品<\/title><\/g>/);
  assert.match(loaded,/>实测克重<\/text>/);
  assert.match(loaded,/#6afbd4/);
  assert.match(drawScale({load:.5}),/translate\(450 142\)/);
  for(const load of [-.01,1.1,NaN,Infinity])assert.throws(()=>drawScale({load}),RangeError);
  assert.throws(()=>drawScale({readout:'超过七个汉字长度'}),RangeError);
  const pair=renderToStaticMarkup(React.createElement('svg',null,React.createElement(WeighScale),React.createElement(WeighScale)));
  const ids=Array.from(pair.matchAll(/<linearGradient id="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,4);
  for(const id of ids)assert.ok(pair.includes('url(#'+id+')'));
}
console.log('Landscape & portrait: global intro timing, footer fade, avatar mask, caption slots, readable typesize and isolated cover art passed.');
