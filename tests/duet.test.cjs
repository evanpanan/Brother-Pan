// node tests/duet.test.cjs /path/to/starter/node_modules
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
if (!process.argv[2]) throw new Error('Pass a starter node_modules directory');
const req = Module.createRequire(path.resolve(process.argv[2], '../package.json'));
const ts = req('typescript'), React = req('react'), {renderToStaticMarkup} = req('react-dom/server');
const cache = new Map();

function load(name) {
  if (cache.has(name)) return cache.get(name).exports;
  const file = path.resolve(__dirname, '../library/hosts', name + (name === 'GestureBook' ? '.ts' : '.tsx'));
  const mod = new Module(file, module);
  mod.filename = file;
  cache.set(name, mod);
  mod.require = id => id.endsWith('.json') ? require(path.resolve(path.dirname(file), id))
    : id.startsWith('.') ? load(path.basename(id)) : req(id);
  mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX}
  }).outputText, file);
  return mod.exports;
}
const {actAt, DuetHost, armsFor} = load('Duet');
const {gestureBook, phrase} = load('GestureBook');
const handTypes = new Set();
const pose = {lean:0, head:0, lift:0, lookX:0, lookY:0, blink:0, smile:0, brow:0, inside:actAt(phrase('signal'),0)};
const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
assert.equal(Object.keys(gestureBook).length, 20);
for (const [name, original] of Object.entries(gestureBook)) {
  const keys = phrase(name);
  assert.deepEqual(keys, original);
  const end = keys.at(-1)[0];
  assert.deepEqual(actAt(keys, end), actAt(keys, end+50));
  assert.deepEqual(actAt(keys, -1), actAt(keys, 0));
  const shifted = phrase(name, 10, end*2);
  const side = keys[0][1] < 0 ? 'outside' : 'inside';
  let last;
  for (let n=0; n<=end; n+=0.5) {
    const target=actAt(keys,n);
    handTypes.add(target.hand);
    assert.deepEqual(actAt(shifted,n*2+10),target);
    const a=armsFor({...pose, [side]:target})[side];
    const {shoulder:s, elbow:e, wrist:w}=a;
    assert.ok(Math.abs(distance(s,e)-261)<1e-6 && Math.abs(distance(e,w)-244)<1e-6, name);
    assert.ok((e[0]-s[0])*(w[1]-e[1])-(e[1]-s[1])*(w[0]-e[0])<0, name+' elbow flip');
    assert.ok(Math.abs(a.angle-Math.atan2(w[1]-e[1],w[0]-e[0])*180/Math.PI)<=24.001);
    if(last) assert.ok(distance(last.elbow,e)<32 && distance(last.wrist,w)<28, name+' jump '+n);
    last=a;
  }
}
assert.equal(handTypes.size,8);
assert.throws(()=>armsFor({...pose,inside:{...pose.inside,wrist:[980,980]}}),/outside safe reach/);
assert.throws(()=>actAt([],0),/ordered/);
assert.throws(()=>actAt(phrase('signal').reverse(),0),/ordered/);
assert.throws(()=>phrase('cheer',0,-3),/duration/);
const push = phrase('pushAndRelease',29);
assert.deepEqual([39,42,45,49].map(n=>actAt(push,n).wrist[1]), [984,1015,1015,984]);
for (const [who, keys] of [['M',phrase('meetLeft',123)], ['F',phrase('meetRight',127)]]) {
  const inside = actAt(keys,153);
  assert.deepEqual(inside.wrist,[603,624]);
  for(let f=153;f<=155;f+=.5) assert.equal(actAt(keys,f).hand,'meet');
  const svg=renderToStaticMarkup(React.createElement('svg',null,React.createElement(DuetHost,{who,pose:{...pose,inside,lean:10,lift:-20}})));
  assert.ok(svg.includes(who==='M'?'pan-master.png':'chili-master.png'));
  assert.equal((svg.match(/<image /g)||[]).length,1);
  assert.doesNotMatch(svg,/NaN|Infinity/);
}
console.log('Duet: fixed arm lengths, joints, timing, contacts and original portrait sources passed.');
