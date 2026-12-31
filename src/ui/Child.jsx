import { useEffect, useMemo, useState } from 'preact/hooks';
import { ITEMS } from '../core/catalog.js';
import { josa } from '../core/josa.js';
import { levelOf } from '../core/level.js';
import { missionState } from '../core/ops.js';
import { Buddy } from './Buddy.jsx';
import { Room, Stamp } from './Room.jsx';
import { Star, Stars } from './Star.jsx';
import { Glyph, Icon } from './icons.jsx';
import { Ask, Tabs, say, useToast } from './parts.jsx';
import { PickBuddy } from './Start.jsx';

const TICKLE = ['헤헤, 간지러워!', '오늘도 만나서 좋아!', '너랑 있으면 신나!', '우리 최고의 팀이야!'];

export function Child({ store, v, prefs, share }) {
  const [tab, setTab] = useState('home');
  const [picking, setPicking] = useState(false);
  const [ask, setAsk] = useState(null);
  const [toast, tell] = useToast();
  const [party, setParty] = useState(null);
  const f = v.family;
  const lv = levelOf(f.total);

  // 앱을 꺼 둔 사이에 받은 별도 다음에 켤 때 축하한다
  useEffect(() => {
    const seen = prefs.get('seenTotal');
    if (seen === null || f.total < seen) { prefs.set('seenTotal', f.total); return; }
    if (f.total > seen) { const old = levelOf(seen); setParty((p) => ({ got: f.total - seen + (p?.got ?? 0), up: lv.level > old.level || p?.up, grew: lv.stage > old.stage || p?.grew })); prefs.set('seenTotal', f.total); }
  }, [f.total]);

  const act = async (name, ...args) => { try { await store.run(name, ...args); } catch (e) { tell(say(e)); } };
  if (!f.buddy || picking) return <PickBuddy now={f.buddy} onBack={picking ? () => setPicking(false) : null} onDone={(b) => { setPicking(false); act('setBuddy', b); }} />;

  const look = { kind: f.buddy.kind, stage: lv.stage, hat: f.equipped.hat, wear: f.equipped.wear, face: f.equipped.face, label: f.buddy.name };
  const ctx = { v, f, lv, look, act, setAsk, tell, share, change: () => setPicking(true) };
  return (
    <>
      {tab === 'home' && <Home {...ctx} />}
      {tab === 'gift' && <Gifts {...ctx} />}
      {tab === 'dress' && <Dress {...ctx} />}
      <Tabs now={tab} go={setTab} tabs={[{ id: 'home', icon: 'home', label: '미션' }, { id: 'gift', icon: 'gift', label: '선물' }, { id: 'dress', icon: 'hanger', label: '꾸미기' }]} />
      {ask && <Ask {...ask} onClose={() => setAsk(null)} />}
      {party && <Party {...party} look={look} lv={lv} name={f.buddy.name} close={() => setParty(null)} />}
      {toast}
    </>
  );
}

function Home({ v, f, lv, look, act, tell, share }) {
  const [poke, setPoke] = useState(0);
  useEffect(() => { if (!poke) return; const t = setTimeout(() => setPoke(0), 1900); return () => clearTimeout(t); }, [poke]);
  const list = v.missions.filter((m) => !m.finished).map((m) => ({ ...m, state: missionState(v, m) }));
  const count = (s) => list.filter((m) => m.state === s).length;
  const left = count('todo') + count('returned');
  const waiting = v.claims.filter((c) => c.status === 'pending').length;
  const line = poke ? TICKLE[poke % TICKLE.length]
    : !list.length ? '아직 미션이 없어. 부모님이 곧 만들어 주실 거야!'
    : count('returned') ? '조금만 더 하면 완성이야. 같이 해 보자!'
    : !left && !count('pending') ? '오늘 미션을 다 했어! 정말 대단해!'
    : !left ? '다 했다! 이제 확인만 받으면 돼.'
    : count('done') ? `벌써 ${count('done')}개나 했네! ${left}개 남았어.`
    : '오늘은 뭐부터 도와볼까?';
  return (
    <div class="scroll home">
      <section class="scene">
        <Room stars={f.stars}>
          <g class={`poke ${poke ? 'jump' : ''}`} key={poke} onClick={() => setPoke((n) => n + 1 + Math.floor(Math.random() * 3))}><Buddy {...look} happy={!!poke || (!left && list.length > 0)} x="62" y="38" width="254" height="296" /></g>
        </Room>
        <div class="hud">
          <div class="lv"><b>{f.buddy.name}</b><span>레벨 {lv.level}</span><div class="bar" role="img" aria-label={`다음 레벨까지 별 ${lv.need - lv.into}개`}><i style={{ width: `${(lv.into / lv.need) * 100}%` }} /></div></div>
          <Stars n={f.stars} size={26} />
        </div>
      </section>
      <section class="note">
        <p class="talk" aria-live="polite">{line}</p>
        {waiting > 0 && <div class="wait"><span>확인을 기다리는 미션이 {waiting}개 있어요.</span><button class="quiet" onClick={async () => { const r = await share(`심부름 ${waiting}개를 다 했어요! 별별 심부름에서 확인해 주세요.`); if (r) tell(r); }}><Glyph name="send" size={20} />부모님께 알리기</button></div>}
        <h2>오늘의 미션</h2>
        <ul class="rows">{list.map((m) => (
          <li key={m.id} class={`row ${m.state}`}>
            <Icon name={m.icon} />
            <div class="grow"><strong>{m.title}</strong><small><Stars n={m.stars} />{m.repeat === 'once' && <span class="tag">한 번만</span>}{m.state === 'returned' && <span class="tag again">조금 더 해볼까?</span>}</small></div>
            {m.state === 'done' ? <Stamp size={72} /> : m.state === 'pending' ? <span class="pend">확인<br />기다리는 중</span>
              : <button class="main" onClick={() => act('submitClaim', m.id)}>다 했어요!</button>}
          </li>))}</ul>
      </section>
    </div>
  );
}

const ORDER = { requested: '부모님이 준비하고 있어요', given: '받았어요', refunded: '별을 돌려받았어요' };
function Gifts({ v, f, act, setAsk, look }) {
  return (
    <div class="scroll">
      <header class="top"><h1>선물 가게</h1><Stars n={f.stars} size={28} /></header>
      <section class="pad">
        {!v.rewards.length && <p class="empty">아직 선물이 없어요. 갖고 싶은 선물을 부모님께 말해 보세요.</p>}
        <ul class="rows">{v.rewards.map((r) => { const lack = r.cost - f.stars; return (
          <li key={r.id} class="row"><Icon name={r.icon} size={60} />
            <div class="grow"><strong>{r.title}</strong><div class="bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (f.stars / r.cost) * 100)}%` }} /></div><small>{lack > 0 ? `${lack}개만 더 모으면 돼!` : '지금 바꿀 수 있어!'}</small></div>
            <button class={lack > 0 ? 'quiet price' : 'main price'} disabled={lack > 0} onClick={() => setAsk({ title: `${r.title}, 바꿀까?`, body: `별 ${r.cost}개를 써요. 별을 써도 레벨은 내려가지 않아요.`, yes: '바꾸기', no: '아직', art: <Icon name={r.icon} size={104} />, onYes: () => act('orderReward', r.id) })}><Star size={18} />{r.cost}<span class="sr">별로 바꾸기</span></button>
          </li>); })}</ul>
        {v.orders.length > 0 && <><h2>신청한 선물</h2><ul class="rows">{v.orders.slice(0, 12).map((o) => <li key={o.id} class="row slim"><Icon name={o.icon} size={44} /><div class="grow"><strong>{o.title}</strong><small>{ORDER[o.status]}</small></div>{o.status === 'given' && <span class="ok"><Glyph name="check" /></span>}</li>)}</ul></>}
      </section>
    </div>
  );
}

function Dress({ f, act, look, setAsk, change }) {
  const [slot, setSlot] = useState('hat');
  return (
    <div class="scroll">
      <header class="top"><h1>꾸미기</h1><Stars n={f.stars} size={28} /></header>
      <div class="mirror"><Buddy {...look} tight /><button class="quiet" onClick={change}>캐릭터 바꾸기</button></div>
      <section class="pad">
        <div class="seg" role="tablist">{[['hat', '모자'], ['wear', '옷'], ['face', '얼굴']].map(([id, label]) => <button key={id} role="tab" aria-selected={slot === id} onClick={() => setSlot(id)}>{label}</button>)}</div>
        <ul class="closet">{ITEMS.filter((i) => i.slot === slot).map((i) => {
          const own = f.owned.includes(i.id), on = f.equipped[slot] === i.id;
          return (
            <li key={i.id} class={on ? 'on' : ''}><Buddy {...look} tight hat="" wear="" face="" {...{ [slot]: i.id }} label={i.label} /><strong>{i.label}</strong>
              {own ? <button class="quiet" onClick={() => act('equip', i.id)}>{on ? '벗기' : i.put ?? (slot === 'wear' ? '입기' : '쓰기')}</button>
                : <button class={f.stars >= i.cost ? 'main price' : 'quiet price'} disabled={f.stars < i.cost} onClick={() => setAsk({ title: `${i.label}, 살까?`, body: `별 ${i.cost}개를 써요.`, yes: '사기', no: '아직', art: <Buddy {...look} {...{ [slot]: i.id }} happy tight width="150" />, onYes: () => act('buyItem', i.id) })}><Star size={18} />{i.cost}<span class="sr">별로 사기</span></button>}
            </li>);
        })}</ul>
      </section>
    </div>
  );
}

function Party({ got, up, grew, look, lv, name, close }) {
  const confetti = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ left: `${(i * 61) % 97}%`, delay: `${(i * 90) % 800}ms`, tone: i })), []);
  return (
    <div class="party" role="dialog" aria-modal="true" aria-label="축하해요">
      <div class="rain" aria-hidden="true">{confetti.map((c, i) => <span key={i} style={{ left: c.left, animationDelay: c.delay }}><Star size={30} tone={c.tone} /></span>)}</div>
      <div class="party-art"><Buddy {...look} happy tight /><Stamp size={104} class="thunk" /></div>
      <h1>별 {got}개를 받았어!</h1>
      <p>{grew ? `레벨 ${lv.level}! ${name} 몸이 쑥 자랐어.` : up ? `레벨 ${josa(lv.level, '이', '가')} 됐어! 네 덕분이야.` : `다음 레벨까지 별 ${lv.need - lv.into}개 남았어.`}</p>
      <button class="main big" onClick={close} autoFocus>신난다!</button>
    </div>
  );
}
