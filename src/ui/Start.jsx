// 처음 켰을 때: 누구 폰인지 고르고, 번호로 연결하고, 캐릭터를 고른다
import { useState } from 'preact/hooks';
import { BUDDIES } from '../core/catalog.js';
import { Buddy } from './Buddy.jsx';
import { say } from './parts.jsx';
import { Glyph } from './icons.jsx';

export function Start({ store, lost }) {
  const [step, setStep] = useState('who');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = (s) => { setErr(''); setStep(s); };
  const work = async (fn) => {
    setBusy(true); setErr('');
    try { await fn(); } catch (e) { setErr(say(e)); setBusy(false); }
  };

  if (step === 'child' || step === 'parent-code') {
    const role = step === 'child' ? 'child' : 'parent';
    return <CodeEntry role={role} busy={busy} err={err} back={() => go(role === 'child' ? 'who' : 'parent')} send={(code) => work(() => store.join(code, role))} />;
  }
  if (step === 'parent') return (
    <main class="start"><button class="plain back" onClick={() => go('who')} aria-label="뒤로"><Glyph name="back" /></button>
      <div class="start-art"><Buddy kind="dino" stage={2} /><Buddy kind="rabbit" stage={3} happy /></div>
      <h1>부모님 폰으로 쓸게요</h1>
      <p>이름, 전화번호, 이메일은 묻지 않아요. 바로 시작하면 돼요.</p>
      {err && <p class="err" role="alert">{err}</p>}
      <button class="main big" disabled={busy} onClick={() => work(() => store.createFamily())}>{busy ? '준비하고 있어요' : '새로 시작하기'}</button>
      <button class="quiet big" disabled={busy} onClick={() => go('parent-code')}>이미 쓰는 부모님 폰과 연결하기</button>
    </main>
  );
  return (
    <main class="start">
      <div class="start-art four">{BUDDIES.map((b, i) => <Buddy key={b.kind} kind={b.kind} stage={[3, 2, 3, 2][i]} happy={i % 2 === 0} label={b.label} />)}</div>
      <h1 class="logo">별별 심부름</h1>
      {lost
        ? <p class="err" role="alert">이 폰의 연결이 끊겼어요. 부모님 폰에서 새 번호를 받아 다시 연결해 주세요.</p>
        : <p>집안일을 도우면 별이 쌓이고, 캐릭터가 자라요.</p>}
      <h2>이 폰은 누가 쓰나요?</h2>
      <button class="main big" onClick={() => go('child')}>아이가 써요</button>
      <button class="quiet big" onClick={() => go('parent')}>부모님이 써요</button>
    </main>
  );
}

function CodeEntry({ role, busy, err, back, send }) {
  const [code, setCode] = useState('');
  const digits = code.replace(/\D/g, '').slice(0, 6);
  const child = role === 'child';
  return (
    <main class="start"><button class="plain back" onClick={back} aria-label="뒤로"><Glyph name="back" /></button>
      <div class="start-art"><Buddy kind="cat" stage={3} happy={digits.length === 6} /></div>
      <h1>{child ? '연결 번호를 넣어 줘!' : '연결 번호를 넣어 주세요'}</h1>
      <p>{child ? '부모님 폰에 보이는 숫자 여섯 개를 눌러요.' : '먼저 쓰던 부모님 폰에서 "연결" → "부모님 폰 추가하기"를 누르면 번호가 나와요.'}</p>
      <form onSubmit={(e) => { e.preventDefault(); if (digits.length === 6) send(digits); }}>
        <input id={`code-${role}`} class="code" inputMode="numeric" autoComplete="off" aria-label="연결 번호 여섯 자리" placeholder="000 000" value={digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits} onInput={(e) => { const v = e.currentTarget.value; setCode(v); e.currentTarget.value = v; }} />
        {err && <p class="err" role="alert">{err}</p>}
        <button class="main big" disabled={busy || digits.length < 6}>{busy ? '연결하고 있어요' : '연결하기'}</button>
      </form>
    </main>
  );
}

export function PickBuddy({ now, onDone, onBack }) {
  const [kind, setKind] = useState(now?.kind ?? 'rabbit');
  const [name, setName] = useState(now?.name ?? '');
  const b = BUDDIES.find((x) => x.kind === kind);
  return (
    <main class="start">
      {onBack && <button class="plain back" onClick={onBack} aria-label="뒤로"><Glyph name="back" /></button>}
      <h1>누구랑 같이 할까?</h1>
      <div class="pick" role="radiogroup" aria-label="캐릭터 고르기">{BUDDIES.map((x) => (
        <button key={x.kind} role="radio" aria-checked={x.kind === kind} onClick={() => setKind(x.kind)}><Buddy kind={x.kind} stage={2} tight happy={x.kind === kind} label={x.label} /><span>{x.label}</span></button>
      ))}</div>
      <form onSubmit={(e) => { e.preventDefault(); onDone({ kind, name: name.trim() || b.names[0] }); }}>
        <label for="buddy-name">{b.label}의 별명</label>
        <input id="buddy-name" class="field" maxLength={8} autoComplete="off" placeholder={b.names[0]} value={name} onInput={(e) => setName(e.currentTarget.value)} />
        <div class="chips">{b.names.map((n) => <button type="button" key={n} onClick={() => setName(n)}>{n}</button>)}</div>
        <p class="hint">내 진짜 이름은 쓰지 말고, 캐릭터 별명만 지어 줘요.</p>
        <button class="main big">같이 시작하기</button>
      </form>
    </main>
  );
}
