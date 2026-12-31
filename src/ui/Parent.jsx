import { useEffect, useRef, useState } from 'preact/hooks';
import { MISSION_ICONS, MISSION_IDEAS, REWARD_ICONS, REWARD_IDEAS } from '../core/catalog.js';
import { dayKey } from '../core/day.js';
import { todayClaims } from '../core/ops.js';
import { josa } from '../core/josa.js';
import { levelOf } from '../core/level.js';
import { Buddy } from './Buddy.jsx';
import { Stamp } from './Room.jsx';
import { Star, Stars } from './Star.jsx';
import { Glyph, Icon } from './icons.jsx';
import { Ask, Sheet, Tabs, dayLabel, say, useToast } from './parts.jsx';

export function Parent({ store, v, install, share }) {
  const [tab, setTab] = useState('check');
  const [ask, setAsk] = useState(null);
  const [toast, tell] = useToast();
  const act = async (name, ...args) => { try { await store.run(name, ...args); return true; } catch (e) { tell(say(e)); return false; } };
  const pending = v.claims.filter((c) => c.status === 'pending');
  const wants = v.orders.filter((o) => o.status === 'requested');
  const hasChild = Object.values(v.family.members).includes('child');
  const ctx = { store, v, act, tell, setAsk, pending, wants, hasChild, go: setTab, install, share };
  return (
    <>
      {tab === 'check' && <Check {...ctx} />}
      {tab === 'missions' && <Missions {...ctx} />}
      {tab === 'gifts' && <GiftEdit {...ctx} />}
      {tab === 'link' && <Link {...ctx} />}
      <Tabs now={tab} go={setTab} tabs={[{ id: 'check', icon: 'stamp', label: '확인', badge: pending.length + wants.length }, { id: 'missions', icon: 'list', label: '미션' }, { id: 'gifts', icon: 'gift', label: '선물' }, { id: 'link', icon: 'link', label: '연결' }]} />
      {ask && <Ask {...ask} onClose={() => setAsk(null)} />}
      {toast}
    </>
  );
}

function Check({ v, act, pending, wants, hasChild, go, setAsk }) {
  const f = v.family, lv = levelOf(f.total);
  const today = dayKey(), y = new Date(); y.setDate(y.getDate() - 1); const yesterday = dayKey(y);
  const [ghosts, setGhosts] = useState([]);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const stamp = (c) => {
    setGhosts((g) => [...g, c]);
    timers.current.push(setTimeout(() => setGhosts((g) => g.filter((x) => x.id !== c.id)), 1300));
    act('approve', c.id);
  };
  const cards = [...pending.filter((c) => !ghosts.some((g) => g.id === c.id)), ...ghosts].sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
  const past = v.claims.filter((c) => c.status === 'approved' && !ghosts.some((g) => g.id === c.id)).slice(0, 10);
  return (
    <div class="scroll">
      <header class="top parent">
        <div><h1>{pending.length ? `확인할 미션 ${pending.length}개` : '확인'}</h1><p>{f.buddy ? `${josa(f.buddy.name, '은', '는')} 레벨 ${josa(lv.level, '이고', '고')}, 별 ${f.stars}개를 갖고 있어요.` : '아이 폰을 연결하면 캐릭터가 나타나요.'}</p></div>
        {f.buddy && <Buddy kind={f.buddy.kind} stage={lv.stage} hat={f.equipped.hat} wear={f.equipped.wear} face={f.equipped.face} happy={!pending.length} label={f.buddy.name} />}
      </header>
      <section class="pad">
        <div class="two quick"><button class="quiet" onClick={() => go('missions')}><Glyph name="pencil" size={20} />미션 고치기</button><button class="quiet" onClick={() => go('gifts')}><Glyph name="pencil" size={20} />선물 고치기</button></div>
        {!hasChild && <div class="empty call"><p>먼저 아이 폰을 연결해 주세요. 숫자 여섯 개만 넣으면 돼요.</p><button class="main" onClick={() => go('link')}>아이 폰 연결하기</button></div>}
        {hasChild && !cards.length && <p class="empty">기다리는 미션이 없어요. 아이가 "다 했어요!"를 누르면 여기에 나타나요.</p>}
        <ul class="cards">{cards.map((c) => { const done = ghosts.some((g) => g.id === c.id); return (
          <li key={c.id} class={`card ${done ? 'stamped' : ''}`}>
            <div class="row"><Icon name={c.icon} size={60} /><div class="grow"><strong>{c.title}</strong><small><Stars n={c.stars} />{dayLabel(c.day, today, yesterday)}</small></div></div>
            {done ? <Stamp size={112} class="thunk" /> : null}
            <div class="two"><button class="quiet" disabled={done} onClick={() => act('sendBack', c.id)}>조금 더 해보기</button><button class="stampit" disabled={done} onClick={() => stamp(c)}><Glyph name="stamp" />도장 찍기</button></div>
          </li>); })}</ul>
        {wants.length > 0 && <><h2>아이가 신청한 선물</h2><ul class="cards">{wants.map((o) => (
          <li key={o.id} class="card"><div class="row"><Icon name={o.icon} size={60} /><div class="grow"><strong>{o.title}</strong><small><Stars n={o.cost} />별은 이미 썼어요</small></div></div>
            <div class="two"><button class="quiet" onClick={() => setAsk({ title: '별을 돌려줄까요?', body: `"${o.title}" 신청을 취소하고 별 ${o.cost}개를 아이에게 돌려줘요.`, yes: '돌려주기', onYes: () => act('refundOrder', o.id) })}>취소하고 돌려주기</button><button class="main" onClick={() => act('giveOrder', o.id)}>선물 줬어요</button></div>
          </li>))}</ul></>}
        {past.length > 0 && <><h2>지금까지 한 일</h2><ul class="rows">{past.map((c) => <li key={c.id} class="row slim"><Icon name={c.icon} size={44} /><div class="grow"><strong>{c.title}</strong><small>{dayLabel(c.day, today, yesterday)}</small></div><Stars n={c.stars} /></li>)}</ul></>}
      </section>
    </div>
  );
}

function Editor({ kind, item, ideas, icons, onSave, onDelete, onClose }) {
  const mission = kind === 'missions';
  const [d, set] = useState({ title: '', icon: icons[0], stars: 1, cost: 10, repeat: 'daily', ...item });
  const put = (x) => set((o) => ({ ...o, ...x }));
  const key = mission ? 'stars' : 'cost', step = mission ? 1 : 5, lo = 1, hi = mission ? 10 : 500;
  const n = d[key], bump = (k) => put({ [key]: Math.min(hi, Math.max(lo, k > 0 && n === 1 && step === 5 ? 5 : n + k * step)) });
  return (
    <Sheet title={item.id ? '고치기' : mission ? '미션 추가' : '선물 추가'} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); if (d.title.trim()) onSave(d); }}>
        {!item.id && <div class="chips">{ideas.map((i) => <button type="button" key={i.title} onClick={() => put(i)}>{i.title}</button>)}</div>}
        <label for="ed-title">{mission ? '어떤 일인가요?' : '어떤 선물인가요?'}</label>
        <input id="ed-title" class="field" maxLength={24} autoComplete="off" value={d.title} placeholder={mission ? '예: 화분에 물 주기' : '예: 도서관 나들이'} onInput={(e) => put({ title: e.currentTarget.value })} />
        <p class="hint">실명이나 학교 이름은 쓰지 마세요.</p>
        <span class="label" id="ed-pic">그림</span>
        <div class="icons" role="radiogroup" aria-labelledby="ed-pic">{icons.map((i, k) => <button type="button" key={i} role="radio" aria-checked={d.icon === i} aria-label={`그림 ${k + 1}`} onClick={() => put({ icon: i })}><Icon name={i} size={46} /></button>)}</div>
        <div class="line"><span class="label">{mission ? '받는 별' : '필요한 별'}</span><div class="stepper"><button type="button" onClick={() => bump(-1)} aria-label="줄이기">−</button><output><Star size={22} />{n}</output><button type="button" onClick={() => bump(1)} aria-label="늘리기">+</button></div></div>
        {mission && <div class="line"><span class="label">언제 하나요?</span><div class="seg">{[['daily', '매일'], ['once', '한 번만']].map(([id, l]) => <button type="button" key={id} aria-pressed={d.repeat === id} onClick={() => put({ repeat: id })}>{l}</button>)}</div></div>}
        <div class="two">{item.id ? <button type="button" class="quiet danger" onClick={onDelete}>지우기</button> : <button type="button" class="quiet" onClick={onClose}>닫기</button>}<button class="main" disabled={!d.title.trim()}>저장하기</button></div>
      </form>
    </Sheet>
  );
}

function CutStars({ stars, onCut, onClose }) {
  const [want, setWant] = useState(1);
  const n = Math.min(want, stars); // 창을 연 사이에 아이가 별을 썼을 수 있다
  const bump = (k) => setWant(Math.min(stars, Math.max(1, n + k)));
  return (
    <Sheet title="별을 몇 개 줄일까요?" onClose={onClose}>
      <p class="ask-body">지금 모은 별은 {stars}개예요. 줄인 별은 되돌릴 수 없어요. 레벨과 꾸미기는 그대로 남아요.</p>
      {stars >= 5 && <div class="chips">{[1, 5, 10, 20, 50].filter((x) => x <= stars).map((x) => <button type="button" key={x} onClick={() => setWant(x)}>{x}개</button>)}</div>}
      <div class="line"><span class="label">줄일 별</span><div class="stepper"><button type="button" disabled={n <= 1} onClick={() => bump(-1)} aria-label="하나 적게">−</button><output><Star size={22} />{n}</output><button type="button" disabled={n >= stars} onClick={() => bump(1)} aria-label="하나 많게">+</button></div></div>
      <p class="after" aria-live="polite">줄이면 {stars - n}개가 남아요.</p>
      <div class="two"><button class="quiet" onClick={onClose}>아니요</button><button class="main danger" disabled={!stars} onClick={() => onCut(n)}>{n}개 줄이기</button></div>
    </Sheet>
  );
}

function Missions({ v, act, setAsk, tell }) {
  const [edit, setEdit] = useState(null);
  const [cut, setCut] = useState(false);
  const cutStars = async (n) => { setCut(false); const left = v.family.stars - n; if (await act('cutStars', n)) tell(`별 ${n}개를 줄였어요. 이제 ${left}개예요.`); };
  const reset = () => {
    const today = todayClaims(v), waiting = today.filter((c) => c.status === 'pending').length;
    if (!today.length) { tell(say({ code: 'nothing' })); return; }
    setAsk({
      title: '오늘 미션을 초기화할까요?',
      body: `아이가 오늘 미션을 처음부터 다시 할 수 있어요. 오늘 한 일 기록은 지워지지만, 이미 받은 별은 그대로 남아요.${waiting ? ` 확인을 기다리는 미션 ${waiting}개도 사라지니, 별을 주려면 먼저 도장을 찍어 주세요.` : ''}`,
      yes: '초기화하기', danger: true, onYes: async () => { await act('resetMissions'); },
    });
  };
  const resetStars = () => {
    if (!v.family.stars) { tell(say({ code: 'no-stars' })); return; }
    setAsk({
      title: '별을 0으로 초기화할까요?',
      body: `아이가 모은 별 ${v.family.stars}개가 모두 사라지고 되돌릴 수 없어요. 레벨, 꾸미기, 오늘 한 미션은 그대로 남아요.`,
      yes: '별 0으로 만들기', danger: true, onYes: async () => { await act('resetStars'); },
    });
  };
  const live = v.missions.filter((m) => !m.finished), over = v.missions.filter((m) => m.finished);
  return (
    <div class="scroll">
      <header class="top"><h1>미션</h1><button class="main" onClick={() => setEdit({})}><Glyph name="plus" size={20} />미션 추가</button></header>
      <section class="pad">
        <div class="two resets"><button class="quiet" onClick={reset}><Glyph name="reset" size={20} />오늘 미션 초기화</button><button class="quiet" onClick={resetStars}><Glyph name="reset" size={20} />별 0으로 초기화</button><button class="quiet all" onClick={() => (v.family.stars ? setCut(true) : tell(say({ code: 'no-stars' })))}><Star size={20} />별 줄이기 (지금 {v.family.stars}개)</button></div>
        {live.length > 0 && <p class="hint">미션을 누르면 이름, 별 개수, 그림을 바꾸거나 지울 수 있어요.</p>}
        {!live.length && <p class="empty">미션이 없어요. "미션 추가"를 눌러 첫 미션을 만들어 주세요.</p>}
        <ul class="rows">{live.map((m) => <li key={m.id}><button class="row tap" onClick={() => setEdit(m)}><Icon name={m.icon} /><span class="grow"><strong>{m.title}</strong><small><Stars n={m.stars} />{m.repeat === 'daily' ? '매일' : '한 번만'}</small></span><span class="edit"><Glyph name="pencil" size={18} />고치기</span></button></li>)}</ul>
        {over.length > 0 && <><h2>끝난 미션</h2><ul class="rows">{over.map((m) => <li key={m.id} class="row slim"><Icon name={m.icon} size={44} /><div class="grow"><strong>{m.title}</strong></div><button class="quiet" onClick={() => act('saveMission', m)}>다시 하기</button></li>)}</ul></>}
      </section>
      {cut && <CutStars stars={v.family.stars} onCut={cutStars} onClose={() => setCut(false)} />}
      {edit && <Editor kind="missions" item={edit} ideas={MISSION_IDEAS} icons={MISSION_ICONS} onClose={() => setEdit(null)} onSave={(d) => { setEdit(null); act('saveMission', d); }} onDelete={() => { setEdit(null); act('removeMission', edit.id); }} />}
    </div>
  );
}

function GiftEdit({ v, act }) {
  const [edit, setEdit] = useState(null);
  return (
    <div class="scroll">
      <header class="top"><h1>선물</h1><button class="main" onClick={() => setEdit({})}><Glyph name="plus" size={20} />선물 추가</button></header>
      <section class="pad">
        <p class="hint">선물을 누르면 이름, 필요한 별, 그림을 바꾸거나 지울 수 있어요. 꼭 지킬 수 있는 선물로 정해 주세요.</p>
        {!v.rewards.length && <p class="empty">선물이 없어요. "선물 추가"를 눌러 첫 선물을 정해 주세요.</p>}
        <ul class="rows">{v.rewards.map((r) => <li key={r.id}><button class="row tap" onClick={() => setEdit(r)}><Icon name={r.icon} /><span class="grow"><strong>{r.title}</strong><small><Stars n={r.cost} /></small></span><span class="edit"><Glyph name="pencil" size={18} />고치기</span></button></li>)}</ul>
      </section>
      {edit && <Editor kind="rewards" item={edit} ideas={REWARD_IDEAS} icons={REWARD_ICONS} onClose={() => setEdit(null)} onSave={(d) => { setEdit(null); act('saveReward', d); }} onDelete={() => { setEdit(null); act('removeReward', edit.id); }} />}
    </div>
  );
}

function Link({ store, v, tell, setAsk, install, share }) {
  const [code, setCode] = useState(null);
  const [busy, setBusy] = useState(false);
  const [, tick] = useState(0);
  const size = Object.keys(v.family.members).length;
  const was = useRef(size);
  useEffect(() => { if (size > was.current && code) { setCode(null); tell('연결됐어요!'); } was.current = size; }, [size]);
  useEffect(() => { if (!code) return; const t = setInterval(() => { if (Date.now() > code.expiresAt) setCode(null); else tick((n) => n + 1); }, 1000); return () => clearInterval(t); }, [code]);
  const make = async (role) => { setBusy(true); try { setCode({ ...(await store.makeCode(role)), role }); } catch (e) { tell(say({ code: 'offline' })); } setBusy(false); };
  const left = code ? Math.max(0, Math.ceil((code.expiresAt - Date.now()) / 1000)) : 0;
  const phones = Object.entries(v.family.members).sort((a, b) => (a[1] < b[1] ? -1 : 1));
  return (
    <div class="scroll">
      <header class="top"><h1>연결</h1></header>
      <section class="pad">
        {code ? (
          <div class="codebox"><p>{code.role === 'child' ? '아이 폰에서 "아이가 써요"를 누르고 이 번호를 넣어 주세요.' : '새 폰에서 "부모님이 써요", "이미 쓰는 부모님 폰과 연결하기"를 차례로 누르고 이 번호를 넣어 주세요.'}</p>
            <output class="digits">{code.code.slice(0, 3)} {code.code.slice(3)}</output>
            <p>{Math.floor(left / 60)}분 {left % 60}초 뒤에 사라져요. 한 번만 쓸 수 있어요.</p></div>
        ) : (
          <div class="stack"><button class="main big" disabled={busy} onClick={() => make('child')}>아이 폰 연결하기</button><button class="quiet big" disabled={busy} onClick={() => make('parent')}>부모님 폰 추가하기</button></div>
        )}
        <button class="quiet big" onClick={async () => { const r = await share('별별 심부름을 폰에 설치해 주세요.'); if (r) tell(r); }}><Glyph name="send" size={20} />다른 폰으로 앱 주소 보내기</button>
        <p class="hint">폰을 바꿀 때도 여기서 새 번호를 만들면 기록이 그대로 이어져요. 바꾸기 전에 새 폰부터 연결해 주세요.</p>
        <h2>연결된 폰</h2>
        <ul class="rows">{phones.map(([id, role]) => <li key={id} class="row slim"><div class="grow"><strong>{role === 'child' ? '아이 폰' : '부모님 폰'}</strong>{id === v.uid && <small>지금 보고 있는 폰</small>}</div>{id !== v.uid && <button class="quiet" onClick={() => setAsk({ title: '연결을 끊을까요?', body: '그 폰에서는 더 이상 볼 수 없어요. 별과 기록은 그대로 남아요.', yes: '연결 끊기', danger: true, onYes: () => store.removeDevice(id).catch((e) => tell(say(e))) })}>연결 끊기</button>}</li>)}</ul>
        <h2>저장되는 것</h2>
        <p>캐릭터 별명, 미션과 선물 목록, 별 개수, 폰을 구분하는 무작위 번호만 저장해요. 이름, 나이, 연락처는 묻지도 저장하지도 않아요.</p>
        {install && <button class="quiet big" onClick={install}>홈 화면에 설치하는 방법</button>}
        <button class="quiet big danger" onClick={() => setAsk({ title: '모든 기록을 지울까요?', body: '별, 캐릭터, 미션, 선물이 모두 사라지고 연결된 폰도 전부 끊겨요. 되돌릴 수 없어요.', yes: '모두 지우기', danger: true, onYes: () => store.eraseAll().catch((e) => tell(say(e))) })}>모든 기록 지우기</button>
      </section>
    </div>
  );
}
