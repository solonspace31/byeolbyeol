import { useEffect, useState } from 'preact/hooks';
import { Buddy } from './Buddy.jsx';
import { Child } from './Child.jsx';
import { Parent } from './Parent.jsx';
import { Start } from './Start.jsx';
import { useStore } from './parts.jsx';

export function App({ store, prefs, share, install }) {
  const v = useStore(store);
  const [, wake] = useState(0);
  useEffect(() => { store.start(); }, [store]);
  // 자정을 넘겨 다시 열면 오늘 미션으로 새로 그린다
  useEffect(() => { const f = () => wake((n) => n + 1); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  return (
    <div class="app">
      {!v || v.status === 'loading' ? <main class="start"><div class="start-art"><Buddy kind="rabbit" stage={2} /></div><p>불러오고 있어요</p></main>
        : v.status !== 'ready' ? <Start key={v.status} store={store} lost={v.status === 'lost'} />
        : v.role === 'child' ? <Child store={store} v={v} prefs={prefs} share={share} />
        : <Parent store={store} v={v} install={install} share={share} />}
    </div>
  );
}
