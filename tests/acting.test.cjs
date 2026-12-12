// node tests/acting.test.cjs /path/to/starter/node_modules
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
if (!process.argv[2]) throw new Error('Pass a starter node_modules directory');
const req = Module.createRequire(path.resolve(process.argv[2], '../package.json'));
const ts = req('typescript'), React = req('react'), {renderToStaticMarkup} = req('react-dom/server');
const cache = new Map();

function load(name) {
  if (cache.has(name)) return cache.get(name).exports;
  const file = path.resolve(__dirname, '../library/hosts', name + '.tsx');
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
const {Host} = load('Host');
const render = props => renderToStaticMarkup(React.createElement('svg', null,
  React.createElement(Host, {speaker:'M', activeSpeaker:'M', x:0, y:0, t:0, ...props})));
const body = xml => xml.replace(/<path\b[^>]*><\/path>/g, '').replace('data-speaking="true"', 'data-speaking="false"');

for (const speaker of ['M','F']) {
  for (const gaze of ['viewer','partner','subject']) {
    for (let pose = 0; pose < 4; pose++) {
      const base = {speaker, gaze, pose, activeSpeaker:speaker};
      const rest = render(base);
      const crop = rest.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
      const [left,top,w,h] = crop;
      assert.equal(Math.floor(left/443.5), pose);
      assert.equal(top, speaker === 'M' ? 0 : 443.5);
      assert.ok(Math.abs(w-h) <= 5 && h === 443.5);
      if (speaker==='M' && gaze==='viewer') {
        if (pose===1) assert.ok(left+w>889, 'full palm preserved');
        if (pose===2) assert.ok(left>889, 'no stray fragment of previous pose');
      }
      assert.equal((rest.match(/<image /g) || []).length, 1);
      assert.ok(rest.includes(gaze === 'viewer' ? 'front-poses.png' : 'host-poses.png'));
      assert.doesNotMatch(rest, /<canvas|<path|rotate|skew/);
      const speech = {...base, voicing:true, mouthOpen:1};
      const open = render(speech);
      assert.equal(body(open), rest, 'mouth must be the only change');
      assert.notEqual(open, rest);
      assert.equal(render({...speech, activeSpeaker:speaker==='M'?'F':'M'}), rest, 'listener');
      assert.equal(render({...speech, voicing:false}), rest, 'pause');
      assert.equal(render({...speech, mouthOpen:0}), rest, 'closed sound');
      assert.equal(render({...speech, t:5}), open, 'explicit envelope overrides synthetic timing');
      for (const t of [0, .7, 1.45, 1.9, 3.5, 5.3, 6.6, 12.4, 18]) {
        assert.equal(render({...base, t}), rest);
        assert.equal(body(render({...base, t, voicing:true})), rest, 'speech never triggers a gesture');
      }
    }
  }
}

const cue = {kind:'lean', startFrame:12, peakFrame:18, holdUntilFrame:21, endFrame:31};
const at = (frame, override={}, props={}) => render({...props, reaction:{...cue, frame, ...override}});
const angle = xml => Number(xml.match(/rotate\(([^ ]+) 185 485\)/)?.[1] || 0);
const rest = render({});
for (const f of [0,11,12,31,32,152,1200]) assert.equal(at(f), rest, 'does not loop');
for (const f of [18,19,20,21]) assert.equal(at(f), at(18), 'holds on reaction');
for (let f=13; f<=18; f++) assert.ok(angle(at(f))>angle(at(f-1)));
for (let f=22; f<=31; f++) assert.ok(angle(at(f))<angle(at(f-1)));
assert.equal(angle(at(18, {direction:-1})), -angle(at(18)));
assert.equal(angle(at(18, {}, {speaker:'F'})), -angle(at(18)));
assert.ok(angle(at(18, {kind:'notice'})) < angle(at(18)));
assert.ok(angle(at(18, {kind:'recoil'})) < 0);
assert.equal(body(at(15, {}, {voicing:true, t:3.5})), at(15), 'no reset on voice change');
assert.equal(at(18).replace(/ transform="rotate\([^"]+\)"/, ''), rest, 'entire illustration unchanged');
for (const bad of [{peakFrame:12}, {endFrame:20}, {holdUntilFrame:17}, {direction:0}, {kind:'loop'}, {frame:1.5}]) {
  assert.throws(() => at(15,bad), /Invalid host reaction/);
}
assert.throws(() => render({voicing:true,mouthOpen:1.1}), /mouthOpen/);
assert.throws(() => render({pose:1.5}), /pose/);
console.log('Acting: original atlas, isolated speech, listener, silence, cue timing and rigid pose checks passed');
