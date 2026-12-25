// 체험판: 아이 폰과 부모님 폰을 한 화면에 나란히 둔다
import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import * as ops from './core/ops.js';
import { applyWrites, emptyState } from './core/apply.js';
import { dayKey } from './core/day.js';
import { createMemoryWorld } from './store/memory.js';
import { App } from './ui/App.jsx';
import './ui/style.css';
import './demo.css';

function sample() {
  const t = Date.now(), ago = (m) => new Date(t - m * 60000), yest = ago(1440);
  let s = emptyState();
  const go = (name, at, ...a) => { s = applyWrites(s, ops[name](s, ...a), at); };
  s = applyWrites(s, ops.newFamily('mom'), ago(9000));
  s.family = { ...s.family, members: { mom: 'parent', kid: 'child' }, stars: 13, total: 18, owned: ['scarf'], equipped: { hat: '', wear: 'scarf' } };
  go('setBuddy', ago(8999), { kind: 'cat', name: '콩콩이' });
  for (const m of s.missions.slice(0, 2)) { go('submitClaim', yest, m.id, yest); go('approve', yest, `${m.id}_${dayKey(yest)}`); }
  const [bed, table] = s.missions;
  go('submitClaim', ago(50), bed.id); go('approve', ago(40), `${bed.id}_${dayKey()}`);
  go('submitClaim', ago(4), table.id);
  return s;
}

const KEY = 'byeolbyeol.demo';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const box = (o = {}) => ({ get: (k) => o[k] ?? null, set: (k, v) => { o[k] = v; } });
const share = async () => '체험판이라 보내지 않아요. 실제 앱에서는 카카오톡 같은 보내기 창이 열려요.';

function Demo({ world, kid, mom, prefs }) {
  const [side, setSide] = useState('kid');
  const [run, setRun] = useState(0);
  const reset = (state) => { prefs.set('seenTotal', state.family?.total ?? null); world.load(state); setRun((n) => n + 1); };
  return (
    <div class="demo">
      <header><h1>별별 심부름</h1><p>아이 폰에서 "다 했어요!"를 누르고, 부모님 폰에서 도장을 찍어 보세요. 보이는 내용은 예시예요.</p>
        <div class="demo-tools"><button id="demo-sample" onClick={() => reset(sample())}>예시로 되돌리기</button><button id="demo-fresh" onClick={() => reset(emptyState())}>처음 연결부터 해보기</button></div>
        <div class="demo-switch" role="tablist">{[['kid', '아이 폰'], ['mom', '부모님 폰']].map(([id, l]) => <button key={id} role="tab" aria-selected={side === id} onClick={() => setSide(id)}>{l}</button>)}</div>
      </header>
      <div class="phones" data-side={side}>
        <figure class="kid"><figcaption>아이 폰</figcaption><div class="phone"><App key={`k${run}`} store={kid} prefs={prefs} share={share} /></div></figure>
        <figure class="mom"><figcaption>부모님 폰</figcaption><div class="phone"><App key={`m${run}`} store={mom} prefs={box()} share={share} /></div></figure>
      </div>
    </div>
  );
}

function start(kept) {
  const saved = kept?.state ? kept : read()?.state ? read() : null;
  const state = saved?.state ?? sample();
  const world = createMemoryWorld({ state });
  const prefs = box({ seenTotal: state.family?.total ?? null });
  const kid = world.phone('kid'), mom = world.phone('mom');
  world.onChange(() => { try { localStorage.setItem(KEY, JSON.stringify(world.save())); } catch { /* 저장 못 해도 체험은 된다 */ } });
  window.claude?.hot?.snapshot?.(() => world.save());
  render(<Demo world={world} kid={kid} mom={mom} prefs={prefs} />, document.getElementById('root'));
}
const hot = window.claude?.hot;
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
