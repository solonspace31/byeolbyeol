// 홈 화면에 앱으로 설치하는 안내
import { useEffect, useState } from 'preact/hooks';
import { Buddy } from './Buddy.jsx';
import { Glyph } from './icons.jsx';

const ua = navigator.userAgent;
export const device = {
  kakao: /KAKAOTALK/i.test(ua),
  inApp: /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//i.test(ua),
  ios: /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1),
  android: /Android/.test(ua),
  installed: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
};

let offer = null;
const waiting = new Set();
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; waiting.forEach((fn) => fn(e)); });

export function Install({ onSkip, skipLabel }) {
  const [prompt, setPrompt] = useState(offer);
  const [done, setDone] = useState(false);
  useEffect(() => { waiting.add(setPrompt); const ok = () => setDone(true); addEventListener('appinstalled', ok); return () => { waiting.delete(setPrompt); removeEventListener('appinstalled', ok); }; }, []);
  let body;
  if (done) body = <p>설치됐어요! 홈 화면에서 "별별 심부름"을 눌러 열어 주세요.</p>;
  else if (device.inApp) body = <><p>지금은 다른 앱 안에서 열려 있어서 설치할 수 없어요. {device.ios ? 'Safari' : 'Chrome'}로 열어 주세요.</p>
    {device.kakao ? <a class="main big" href={`kakaotalk://web/openExternal?url=${encodeURIComponent(location.href)}`}>{device.ios ? 'Safari' : '인터넷 앱'}으로 열기</a> : <p>화면의 메뉴(⋯)에서 "다른 브라우저로 열기"를 눌러요.</p>}</>;
  else if (prompt) body = <><p>버튼 하나로 홈 화면에 앱이 생겨요.</p><button class="main big" onClick={async () => { prompt.prompt(); const r = await prompt.userChoice; offer = null; setPrompt(null); if (r.outcome === 'accepted') setDone(true); }}>앱 설치하기</button></>;
  else if (device.ios) body = <ol class="steps"><li><span class="key"><Glyph name="send" /></span>공유 버튼을 눌러요. 안 보이면 ⋯ 버튼부터 눌러요.</li><li>"홈 화면에 추가"를 눌러요.</li><li>오른쪽 위 "추가"를 눌러요.</li><li>홈 화면에 생긴 "별별 심부름"을 열어요.</li></ol>;
  else body = <ol class="steps"><li>오른쪽 위 ⋮ 버튼을 눌러요.</li><li>"홈 화면에 추가" 또는 "앱 설치"를 눌러요.</li><li>홈 화면에 생긴 "별별 심부름"을 열어요.</li></ol>;
  return (
    <main class="start"><div class="start-art"><Buddy kind="penguin" stage={2} /><Buddy kind="cat" stage={3} happy /></div>
      <h1>폰에 설치하고 시작해요</h1>{body}
      {onSkip && <button class="quiet big" onClick={onSkip}>{skipLabel ?? '설치하지 않고 쓰기'}</button>}
    </main>
  );
}
