// 두 폰 실제 흐름 시험. 에뮬레이터를 켜고 `npm run build:test` 한 뒤 실행한다.
// E2E_DIST=dist 이면 실제 저장 공간으로 시험하고, 끝나면 만든 기록과 익명 계정을 지운다.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const SHOTS = process.env.SHOTS;
const DIST = process.env.E2E_DIST ?? 'dist-test';
const LIVE = DIST === 'dist';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (q, r) => {
  const path = new URL(q.url, 'http://x').pathname;
  try { const f = path === '/' ? '/index.html' : path; const b = await readFile(`${DIST}${f}`); r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'text/plain' }); r.end(b); } catch { r.writeHead(404); r.end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const url = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch();
const errors = [];
async function phone(name, device) {
  const ctx = await browser.newContext({ ...devices[device], locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  ctx.setDefaultTimeout(LIVE ? 15000 : 8000);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(url);
  const shot = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${n}.png`, animations: 'disabled' }); };
  const tap = (t, o = {}) => page.getByRole('button', { name: t, ...o }).first().click();
  const see = (t) => page.getByText(t).first().waitFor();
  const wide = async (n) => { const w = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('.scroll,.start,.sheet')].map((e) => e.scrollWidth - e.clientWidth)]); assert.ok(Math.max(...w) <= 0, `${name} ${n} 가로 넘침 ${w}`); };
  return { page, shot, tap, see, wide, ctx };
}

try {
  const mom = await phone('mom', 'iPhone 14');
  const kid = await phone('kid', 'Galaxy S9+');
  await mom.see('폰에 설치하고 시작해요'); await mom.shot('0-install');
  await kid.see('폰에 설치하고 시작해요');
  await mom.tap('설치하지 않고 쓰기'); await kid.tap('설치하지 않고 쓰기');

  await mom.see('이 폰은 누가 쓰나요?'); await mom.shot('1-who'); await mom.wide('who');
  await mom.tap('부모님이 써요'); await mom.tap('새로 시작하기');
  await mom.see('먼저 아이 폰을 연결해 주세요'); await mom.shot('2-empty');
  await mom.tap('아이 폰 연결하기', { exact: true });
  await mom.page.locator('.pad .main', { hasText: '아이 폰 연결하기' }).click();
  const code = (await mom.page.locator('.digits').innerText()).replace(/\D/g, '');
  assert.equal(code.length, 6); await mom.shot('3-code'); await mom.wide('code');

  await kid.tap('아이가 써요');
  await kid.page.locator('.code').fill('000000'); await kid.tap('연결하기'); await kid.see('맞지 않거나 시간이 지난 번호예요'); await kid.shot('1-badcode');
  await kid.page.locator('.code').fill(code); await kid.tap('연결하기');
  await kid.see('누구랑 같이 할까?'); await mom.see('연결됐어요!');
  await kid.page.getByRole('radio', { name: '고양이' }).click(); await kid.tap('콩콩이'); await kid.shot('2-pick'); await kid.wide('pick');
  await kid.tap('같이 시작하기');
  await kid.see('오늘은 뭐부터 도와볼까?'); await kid.shot('3-home'); await kid.wide('home');

  // 다 했어요 → 도장
  await kid.page.locator('.row', { hasText: '분리수거' }).getByRole('button').click();
  await kid.see('기다리는 중');
  await kid.page.locator('.row', { hasText: '식탁' }).getByRole('button').click();
  await kid.see('확인을 기다리는 미션이 2개'); await kid.shot('4-waiting');
  await mom.page.locator('.tabs button', { hasText: '확인' }).click();
  await mom.see('확인할 미션 2개'); await mom.shot('4-check'); await mom.wide('check');
  await mom.page.locator('.card', { hasText: '식탁' }).getByRole('button', { name: '조금 더 해보기' }).click();
  await kid.see('조금 더 해볼까?');
  await mom.page.locator('.card', { hasText: '분리수거' }).getByRole('button', { name: '도장 찍기' }).click();
  await mom.shot('5-stamped');
  await kid.see('별 3개를 받았어!'); await kid.page.waitForTimeout(500); await kid.shot('5-party');
  await kid.tap('신난다!'); await kid.shot('6-after');
  await mom.see('지금까지 한 일');

  // 앱을 꺼 둔 사이 확인받은 별도 다시 켜면 축하한다
  await kid.page.locator('.row', { hasText: '식탁' }).getByRole('button').click();
  await mom.see('확인할 미션 1개');
  await kid.page.goto('about:blank');
  await mom.tap('도장 찍기'); await mom.page.waitForTimeout(400);
  await kid.page.goto(url); await kid.see('별 2개를 받았어!'); await kid.see('레벨 2가 됐어!'); await kid.shot('7-levelup'); await kid.tap('신난다!');

  // 부모: 선물 추가, 미션 추가
  await mom.page.locator('.tabs button', { hasText: '선물' }).click();
  await mom.tap('선물 추가'); await mom.page.locator('#ed-title').fill('도서관 나들이');
  await mom.tap('줄이기'); await mom.shot('6-gift-edit'); await mom.wide('gift-edit'); await mom.tap('저장하기'); await mom.see('도서관 나들이'); await mom.shot('7-gifts');
  await mom.page.locator('.tabs button', { hasText: '미션' }).click();
  await mom.tap('미션 추가'); await mom.tap('화분에 물 주기'); await mom.shot('8-mission-edit'); await mom.wide('mission-edit'); await mom.tap('저장하기');
  await kid.see('화분에 물 주기');

  // 부모: 오늘 미션 초기화 (별은 그대로, 아이 폰에는 버튼이 없다)
  await kid.page.locator('.row', { hasText: '빨래' }).getByRole('button').click(); await kid.see('확인을 기다리는 미션이 1개');
  await mom.page.locator('.tabs button', { hasText: '확인' }).filter({ hasText: '1' }).waitFor();
  await mom.tap('오늘 미션 초기화'); await mom.see('확인을 기다리는 미션 1개도 사라지니'); await mom.shot('8a-reset'); await mom.wide('reset');
  await mom.tap('초기화하기');
  await kid.page.locator('.row.done, .row.pending').first().waitFor({ state: 'detached' });
  assert.equal(await kid.page.locator('.rows .row').getByRole('button', { name: '다 했어요!' }).count(), 7);
  assert.match(await kid.page.locator('.hud .stars').innerText(), /5/);
  assert.equal(await kid.page.getByText('초기화').count(), 0); await kid.shot('7b-reset');
  await mom.page.locator('.sheet').waitFor({ state: 'detached' }); await mom.tap('오늘 미션 초기화'); await mom.see('초기화할 것이 없어요');
  // 초기화한 미션을 다시 하면 별도 축하도 다시 나온다
  await kid.page.locator('.row', { hasText: '식탁 닦기' }).getByRole('button').click();
  await mom.page.locator('.tabs button', { hasText: '확인' }).click(); await mom.page.locator('.card', { hasText: '식탁 닦기' }).getByRole('button', { name: '도장 찍기' }).click();
  await kid.see('별 2개를 받았어!'); await kid.tap('신난다!');

  // 부모: 있던 미션과 선물을 첫 화면에서 바로 고치면 아이 폰도 바뀐다
  await mom.page.locator('.tabs button', { hasText: '확인' }).click(); await mom.shot('4b-quick');
  await mom.tap('미션 고치기'); await mom.page.locator('.tap', { hasText: '이불 정리하기' }).click();
  await mom.page.locator('#ed-title').fill('이불과 베개 정리하기'); await mom.tap('늘리기'); await mom.tap('저장하기');
  await kid.page.locator('.row', { hasText: '이불과 베개 정리하기' }).filter({ hasText: '별 2개' }).waitFor(); await mom.shot('8b-missions');
  await mom.page.locator('.tabs button', { hasText: '확인' }).click();
  await mom.tap('선물 고치기'); await mom.page.locator('.tap', { hasText: '게임 30분' }).click();
  await mom.page.locator('#ed-title').fill('놀이터 가기'); await mom.tap('줄이기'); await mom.tap('저장하기'); await mom.see('놀이터 가기'); await mom.shot('8c-gifts');
  await kid.page.locator('.tabs button', { hasText: '선물' }).click(); await kid.page.locator('.row', { hasText: '놀이터 가기' }).filter({ hasText: '10' }).waitFor();

  // 아이: 꾸미기, 선물
  await kid.page.locator('.tabs button', { hasText: '꾸미기' }).click(); await kid.shot('8-dress'); await kid.wide('dress');
  // 모자, 옷, 얼굴 칸마다 그림이 모두 다르게 그려진다
  for (const [name, n] of [['옷', 10], ['얼굴', 4], ['모자', 9]]) {
    await kid.page.getByRole('tab', { name }).click(); await kid.page.locator('.closet li').nth(n - 1).waitFor();
    const drawn = await kid.page.locator('.closet .buddy').evaluateAll((l) => l.map((x) => x.innerHTML.replace(/b\d+[ht]/g, '')));
    assert.equal(drawn.length, n); assert.equal(new Set(drawn).size, n, name); await kid.wide(name); await kid.shot(`8-dress-${n}`);
  }
  await kid.page.locator('.closet li', { hasText: '빨간 리본' }).getByRole('button').click(); await kid.shot('9-buy');
  await kid.tap('사기', { exact: true }); await kid.see('벗기');
  await kid.page.locator('.tabs button', { hasText: '선물' }).click(); await kid.see('도서관 나들이'); await kid.shot('10-gifts'); await kid.wide('gifts');

  // 인터넷이 끊겨도 누를 수 있고, 돌아오면 전달된다
  await kid.page.locator('.tabs button', { hasText: '미션' }).click();
  await kid.ctx.setOffline(true);
  await kid.page.locator('.row', { hasText: '신발' }).getByRole('button').click(); await kid.see('기다리는 중');
  await kid.ctx.setOffline(false);
  await mom.page.locator('.tabs button', { hasText: '확인' }).click(); await mom.see('신발 가지런히 놓기');

  // 부모: 별 0으로 초기화 (레벨과 꾸미기는 그대로, 아이 폰에는 버튼이 없다)
  assert.match(await kid.page.locator('.hud .stars').innerText(), /[1-9]/);
  // 부모: 별 2개 중 1개만 줄이기
  await mom.page.locator('.tabs button', { hasText: '미션' }).click(); await mom.tap('별 줄이기 (지금 2개)'); await mom.see('지금 모은 별은 2개예요'); await mom.see('줄이면 1개가 남아요');
  await mom.tap('하나 많게'); await mom.see('줄이면 0개가 남아요'); await mom.tap('하나 적게'); await mom.shot('8f-cut'); await mom.wide('cut');
  await mom.tap('1개 줄이기'); await mom.see('이제 1개예요'); await mom.see('별 줄이기 (지금 1개)'); await mom.shot('8g-cut-done');
  await kid.page.locator('.hud .stars').filter({ hasText: '1', hasNotText: '2' }).waitFor(); assert.equal(await kid.page.getByText('별 줄이기').count(), 0);

  await mom.tap('별 0으로 초기화'); await mom.see('모두 사라지고 되돌릴 수 없어요'); await mom.shot('8d-stars'); await mom.wide('stars');
  await mom.tap('아니요'); await mom.page.locator('.sheet').waitFor({ state: 'detached' });
  assert.match(await kid.page.locator('.hud .stars').innerText(), /1/);
  await mom.tap('별 0으로 초기화'); await mom.tap('별 0으로 만들기'); await mom.page.locator('.sheet').waitFor({ state: 'detached' });
  await kid.page.locator('.hud .stars').filter({ hasText: '0', hasNotText: /[1-9]/ }).waitFor();
  assert.match(await kid.page.locator('.hud').innerText(), /레벨 2/); assert.equal(await kid.page.getByText('초기화').count(), 0); await kid.shot('10b-zero');
  await kid.page.locator('.tabs button', { hasText: '꾸미기' }).click(); await kid.see('벗기');
  await mom.tap('별 0으로 초기화'); await mom.see('모은 별이 없어요'); await mom.shot('8e-none');

  // 연결 끊기 → 아이 폰은 시작 화면
  await mom.page.locator('.tabs button', { hasText: '연결' }).click(); await mom.shot('9-link'); await mom.wide('link');
  await mom.tap('연결 끊기'); await mom.page.locator('.sheet').getByRole('button', { name: '연결 끊기' }).click();
  await kid.see('이 폰의 연결이 끊겼어요'); await kid.shot('11-lost');
  await mom.tap('모든 기록 지우기'); await mom.tap('모두 지우기'); await mom.see('이 폰은 누가 쓰나요?');
  assert.deepEqual(errors, []);
  console.log('두 폰 시험 통과');
} catch (e) { console.log('실패', e.message.split('\n').slice(0, 6).join('\n'), errors); process.exitCode = 1;
  if (SHOTS) for (const [i, c] of browser.contexts().entries()) await c.pages()[0]?.screenshot({ path: `${SHOTS}/fail-${i}.png` }); }
if (LIVE) for (const c of browser.contexts()) {
  const page = c.pages()[0];
  try {
    const erase = page.getByRole('button', { name: '모든 기록 지우기' });
    if (process.exitCode && c === browser.contexts()[0]) { await page.goto(url); await page.locator('.tabs button', { hasText: '연결' }).click(); await erase.click(); await page.getByRole('button', { name: '모두 지우기' }).click(); await page.getByText('이 폰은 누가 쓰나요?').waitFor(); }
    const { firebaseConfig } = await import('../src/config.js');
    const gone = await page.evaluate((key) => new Promise((done) => { const o = indexedDB.open('firebaseLocalStorageDb'); o.onsuccess = () => { const g = o.result.transaction('firebaseLocalStorage').objectStore('firebaseLocalStorage').getAll(); g.onsuccess = async () => { let n = 0; for (const x of g.result) if (x.value?.stsTokenManager) n += (await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${key}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: x.value.stsTokenManager.accessToken }) })).ok ? 1 : 0; done(n); }; }; }), firebaseConfig.apiKey);
    console.log('지운 시험용 계정', gone);
  } catch (e) { console.log('정리 실패', e.message.split('\n')[0]); }
}
await browser.close(); server.close();
