import { render } from 'preact';
import { useState } from 'preact/hooks';
import { firebaseConfig } from './config.js';
import { connectFirebase, browserMemo } from './store/firebase.js';
import { App } from './ui/App.jsx';
import { Install, device } from './ui/Install.jsx';
import './ui/fonts.css';
import './ui/style.css';

const config = __EMULATOR__ ? { projectId: 'demo-byeol', apiKey: 'demo', appId: 'demo' } : firebaseConfig;
const store = config && connectFirebase(config, __EMULATOR__ ? { emulator: '127.0.0.1' } : {});

const prefs = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(`byeolbyeol.${k}`)); } catch { return null; } },
  set: (k, v) => localStorage.setItem(`byeolbyeol.${k}`, JSON.stringify(v)),
};

// 돌려주는 글자가 있으면 화면에 알림으로 보여 준다
async function share(text) {
  const url = location.origin + location.pathname;
  if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* 보내지 않고 닫음 */ } return ''; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); return '메시지를 복사했어요. 카카오톡에 붙여 넣어 보내 주세요.'; } catch { return `이 주소를 보내 주세요: ${url}`; }
}

function Root() {
  const phone = device.ios || device.android;
  const [guide, setGuide] = useState(phone && !device.installed && !browserMemo().get() ? 'first' : '');
  if (!store) return <div class="app"><main class="start"><h1>아직 준비하고 있어요</h1><p>저장 공간을 연결하면 바로 쓸 수 있어요.</p></main></div>;
  if (guide) return <div class="app"><Install onSkip={() => setGuide('')} skipLabel={guide === 'again' ? '돌아가기' : undefined} /></div>;
  return <App store={store} prefs={prefs} share={share} install={device.installed ? null : () => setGuide('again')} />;
}

render(<Root />, document.getElementById('root'));
if ('serviceWorker' in navigator && !__EMULATOR__) navigator.serviceWorker.register('./sw.js');
if (device.installed) navigator.storage?.persist?.();
