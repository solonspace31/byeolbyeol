// 실제 저장 공간에 보호 규칙이 제대로 들어갔는지 확인한다. 만든 것은 모두 지운다.
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence, signInAnonymously, deleteUser } from 'firebase/auth';
import { getFirestore, doc, getDoc, getDocs, setDoc, updateDoc, collection, increment, Timestamp, setLogLevel } from 'firebase/firestore';
import { firebaseConfig } from '../src/config.js';
import { createFirebaseStore } from '../src/store/firebase.js';

setLogLevel('silent'); const log = console.error; console.error = () => {};
const phones = [];
async function phone(name) {
  const app = initializeApp(firebaseConfig, name);
  const { user } = await signInAnonymously(initializeAuth(app, { persistence: inMemoryPersistence }));
  const db = getFirestore(app); let saved = null;
  const p = { app, user, db, uid: user.uid, memo: { get: () => saved, set: (v) => { saved = v; } } };
  p.store = createFirebaseStore({ db, uid: async () => p.uid, memo: p.memo });
  p.store.subscribe((v) => { p.view = v; });
  p.until = async (ok, what) => { for (let i = 0; i < 150; i++) { if (ok(p.view)) return; await new Promise((r) => setTimeout(r, 100)); } assert.fail(`기다리다 끝남: ${what}`); };
  phones.push(p); return p;
}
const no = async (what, pr) => { await assert.rejects(pr, (e) => e.code === 'permission-denied', what); console.log('막힘 확인:', what); };
let mom;
try {
  let kid, thief; [mom, kid, thief] = await Promise.all(['mom', 'kid', 'thief'].map(phone));
  await mom.store.createFamily(); await mom.until((v) => v.status === 'ready' && v.rewards.length, '부모');
  const { code } = await mom.store.makeCode('child');
  await kid.store.join(code, 'child'); await kid.until((v) => v.status === 'ready' && v.missions.length, '아이');
  console.log('번호로 연결됨');
  const fam = (p) => doc(p.db, 'families', mom.memo.get().fid);
  await assert.rejects(thief.store.join(code, 'child'), /bad-code/); console.log('막힘 확인: 이미 쓴 번호');
  await no('남이 가족 기록 읽기', getDoc(fam(thief)));
  await no('남이 미션 읽기', getDocs(collection(fam(thief), 'missions')));
  await no('남이 가족 목록 보기', getDocs(collection(thief.db, 'families')));
  await no('번호 없이 끼어들기', updateDoc(fam(thief), { [`members.${thief.uid}`]: 'parent' }));
  await no('아이가 별 올리기', updateDoc(fam(kid), { stars: increment(5) }));
  await no('아이가 부모로 바꾸기', updateDoc(fam(kid), { [`members.${kid.uid}`]: 'parent' }));
  await no('아이가 연결 번호 만들기', setDoc(doc(kid.db, 'codes', '123456'), { fid: mom.memo.get().fid, role: 'parent', expiresAt: Timestamp.fromMillis(Date.now() + 60000) }));
  await kid.store.run('submitClaim', kid.view.missions[0].id); await kid.until((v) => v.claims.length === 1, '미션');
  await no('아이가 스스로 도장 찍기', kid.store.run('approve', kid.view.claims[0].id));
  console.log('실제 보호 규칙 통과');
} catch (e) { log('실패', e.code ?? '', e.message); process.exitCode = 1; }
if (mom?.memo.get()) await mom.store.eraseAll().then(() => console.log('시험 기록 지움'), (e) => log('기록 지우기 실패', e.message));
for (const p of phones) { await deleteUser(p.user).catch((e) => log('계정 지우기 실패', e.code)); await deleteApp(p.app); }
process.exit();
