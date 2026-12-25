import { useEffect, useRef, useState } from 'preact/hooks';
import { Glyph } from './icons.jsx';

export function useStore(store) {
  const [view, setView] = useState(null);
  useEffect(() => store.subscribe(setView), [store]);
  return view;
}

const SAY = {
  'not-enough': '별이 조금 모자라요.',
  already: '이미 한 일이에요.',
  'not-pending': '이미 확인한 미션이에요.',
  'not-requested': '이미 처리한 선물이에요.',
  'no-stars': '지금 모은 별이 없어서 초기화할 것이 없어요.',
  nothing: '오늘 한 미션이 아직 없어서 초기화할 것이 없어요.',
  'no-mission': '부모님이 방금 지운 미션이에요.',
  'no-reward': '부모님이 방금 지운 선물이에요.',
  title: '이름을 적어 주세요.',
  name: '별명을 적어 주세요.',
  'bad-code': '맞지 않거나 시간이 지난 번호예요. 부모님 폰에서 새 번호를 받아 주세요.',
  'code-for-parent': '부모님 폰에 넣는 번호예요. 부모님 폰에서 "아이 폰 연결하기"를 눌러 새 번호를 받아 주세요.',
  'code-for-child': '아이 폰에 넣는 번호예요. 먼저 쓰던 부모님 폰에서 "부모님 폰 추가하기"를 눌러 주세요.',
  offline: '인터넷에 연결되지 않았어요. 와이파이나 데이터를 켜고 다시 눌러 주세요.',
  'permission-denied': '저장하지 못했어요. 화면을 다시 확인하고 한 번 더 눌러 주세요.',
};
export const say = (e) => SAY[e?.code] ?? SAY[e?.message] ?? (String(e?.code).includes('network') ? SAY.offline : '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.');

export function useToast() {
  const [msg, setMsg] = useState(null);
  const t = useRef();
  const show = (m) => { clearTimeout(t.current); setMsg(m); t.current = setTimeout(() => setMsg(null), 3200); };
  useEffect(() => () => clearTimeout(t.current), []);
  return [msg && <div class="toast" role="status">{msg}</div>, show];
}

export function Sheet({ title, onClose, children }) {
  const box = useRef();
  useEffect(() => {
    const last = document.activeElement;
    box.current?.focus({ preventScroll: true });
    return () => last?.focus?.({ preventScroll: true });
  }, []);
  return (
    <div class="veil" onClick={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
        <header><h2>{title}</h2><button class="plain" onClick={onClose} aria-label="닫기"><Glyph name="close" /></button></header>
        {children}
      </div>
    </div>
  );
}

export function Ask({ title, body, yes, no = '아니요', danger, onYes, onClose, art }) {
  return (
    <Sheet title={title} onClose={onClose}>
      {art && <div class="ask-art">{art}</div>}
      <p class="ask-body">{body}</p>
      <div class="two"><button class="quiet" onClick={onClose}>{no}</button><button class={danger ? 'main danger' : 'main'} onClick={() => { onClose(); onYes(); }}>{yes}</button></div>
    </Sheet>
  );
}

export const Tabs = ({ tabs, now, go }) => (
  <nav class="tabs">{tabs.map((t) => <button key={t.id} aria-current={now === t.id ? 'page' : undefined} onClick={() => go(t.id)}><span class="tab-pic"><Glyph name={t.icon} />{t.badge > 0 && <i class="badge">{t.badge}<span class="sr">개 기다림</span></i>}</span>{t.label}</button>)}</nav>
);

export const dayLabel = (key, today, yesterday) => (key === today ? '오늘' : key === yesterday ? '어제' : `${+key.slice(4, 6)}월 ${+key.slice(6)}일`);
