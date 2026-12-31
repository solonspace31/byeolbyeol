// Firestore 에뮬레이터(127.0.0.1:8080)가 켜져 있어야 한다
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, collection, getDocs, increment, Timestamp, serverTimestamp, setLogLevel } from 'firebase/firestore';
import { createFirebaseStore } from '../src/store/firebase.js';

setLogLevel('silent');
console.error = () => {};
const apps = [];
let n = 0;
function phone(uid) {
  const app = initializeApp({ projectId: 'demo-byeol', apiKey: 'x' }, `app${n++}`);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 8080, { mockUserToken: { sub: uid, user_id: uid } });
  apps.push(app);
  let saved = null;
  const memo = { get: () => saved, set: (v) => { saved = v; } };
  const store = createFirebaseStore({ db, uid: async () => uid, memo });
  const p = { uid, db, store, memo, view: null };
  store.subscribe((v) => { p.view = v; });
  p.until = async (ok, what = '') => {
    for (let i = 0; i < 200; i++) { if (ok(p.view)) return p.view; await new Promise((r) => setTimeout(r, 25)); }
    assert.fail(`기다리다 끝남: ${what} ${JSON.stringify(p.view).slice(0, 300)}`);
  };
  return p;
}
after(() => Promise.all(apps.map(deleteApp)));
const denied = (p) => assert.rejects(p, (e) => e.code === 'permission-denied');
const uid = (s) => `${s}${Math.random().toString(36).slice(2)}`;

async function family() {
  const mom = phone(uid('mom')); const kid = phone(uid('kid'));
  await mom.store.createFamily();
  await mom.until((v) => v.status === 'ready' && v.missions.length > 0, 'mom ready');
  const { code } = await mom.store.makeCode('child');
  await kid.store.join(code, 'child');
  await kid.until((v) => v.status === 'ready' && v.missions.length > 0, 'kid ready');
  const fid = mom.memo.get().fid;
  return { mom, kid, fid, code, fam: (p) => doc(p.db, 'families', fid) };
}

test('연결 → 다 했어요 → 도장 → 아이 폰에 별', async () => {
  const { mom, kid } = await family();
  await kid.store.run('setBuddy', { kind: 'cat', name: '콩콩이' });
  const m = kid.view.missions[0];
  await kid.store.run('submitClaim', m.id);
  await mom.until((v) => v.claims.length === 1, 'claim');
  assert.equal(mom.view.family.buddy.name, '콩콩이');
  await mom.store.run('approve', mom.view.claims[0].id);
  const v = await kid.until((x) => x.family.stars === m.stars, 'stars');
  assert.equal(v.claims[0].status, 'approved');
});

test('조금 더 해보기 뒤에 다시 낼 수 있다', async () => {
  const { mom, kid } = await family();
  await kid.store.run('submitClaim', kid.view.missions[0].id);
  await mom.until((v) => v.claims.length === 1);
  await mom.store.run('sendBack', mom.view.claims[0].id);
  await kid.until((v) => v.claims[0]?.status === 'returned');
  await kid.store.run('submitClaim', kid.view.missions[0].id);
  await mom.until((v) => v.claims[0]?.status === 'pending');
});

test('두 부모가 동시에 도장을 찍어도 별은 한 번만', async () => {
  const { mom, kid } = await family();
  const dad = phone(uid('dad'));
  const { code } = await mom.store.makeCode('parent');
  await dad.store.join(code, 'parent');
  await dad.until((v) => v.status === 'ready');
  const m = kid.view.missions[1];
  await kid.store.run('submitClaim', m.id);
  await Promise.all([mom.until((v) => v.claims.length === 1), dad.until((v) => v.claims.length === 1)]);
  const id = mom.view.claims[0].id;
  const r = await Promise.allSettled([mom.store.run('approve', id), dad.store.run('approve', id)]);
  assert.equal(r.filter((x) => x.status === 'fulfilled').length, 1);
  await new Promise((res) => setTimeout(res, 300));
  assert.equal((await getDoc(doc(mom.db, 'families', mom.memo.get().fid))).data().stars, m.stars);
});

test('연결 번호: 쓴 번호, 끝난 번호, 역할이 다른 번호, 지어낸 번호는 거절', async () => {
  const { mom, kid, fid, code, fam } = await family();
  const other = phone(uid('other'));
  await assert.rejects(other.store.join(code, 'child'), /bad-code/);
  await assert.rejects(other.store.join('000000', 'child'), /bad-code/);
  const p = await mom.store.makeCode('parent');
  await assert.rejects(other.store.join(p.code, 'child'), /code-for-parent/);
  // 부모 번호로 몰래 들어가기: 번호를 지우지 않으면 거절
  await denied(updateDoc(fam(other), { [`members.${other.uid}`]: 'parent', lastJoin: p.code }));
  // 번호 없이 들어가기
  await denied(updateDoc(fam(other), { [`members.${other.uid}`]: 'child' }));
  // 아이 번호로 부모 되기
  const c = await mom.store.makeCode('child');
  const b = writeBatch(other.db);
  b.update(fam(other), { [`members.${other.uid}`]: 'parent', lastJoin: c.code });
  b.delete(doc(other.db, 'codes', c.code));
  await denied(b.commit());
  // 너무 긴 번호, 아이가 만든 번호
  await denied(setDoc(doc(mom.db, 'codes', '111111'), { fid, role: 'child', expiresAt: Timestamp.fromMillis(Date.now() + 3600e3) }));
  await denied(setDoc(doc(kid.db, 'codes', '222222'), { fid, role: 'parent', expiresAt: Timestamp.fromMillis(Date.now() + 60e3) }));
  // 끝난 번호
  await setDoc(doc(mom.db, 'codes', '333333'), { fid, role: 'child', expiresAt: Timestamp.fromMillis(Date.now() + 700) });
  await new Promise((r) => setTimeout(r, 900));
  await assert.rejects(other.store.join('333333', 'child'), /bad-code/);
  await denied(getDocs(collection(other.db, 'codes')));
});

test('아이는 별을 올리거나 스스로 도장을 찍을 수 없다', async () => {
  const { mom, kid, fid, fam } = await family();
  await denied(updateDoc(fam(kid), { stars: 100 }));
  await denied(updateDoc(fam(kid), { stars: increment(1) }));
  await denied(updateDoc(fam(kid), { total: 100 }));
  await denied(updateDoc(fam(kid), { [`members.${kid.uid}`]: 'parent' }));
  const m = kid.view.missions[0];
  await kid.store.run('submitClaim', m.id);
  await kid.until((v) => v.claims.length === 1);
  await denied(kid.store.run('approve', kid.view.claims[0].id));
  await denied(updateDoc(doc(fam(kid), 'missions', m.id), { stars: 10 }));
  await denied(setDoc(doc(fam(kid), 'claims', `${m.id}_20200101`), { missionId: m.id, title: m.title, icon: m.icon, stars: 10, repeat: 'daily', day: '20200101', status: 'pending', at: serverTimestamp() }));
  await denied(setDoc(doc(fam(kid), 'rewards', 'x'), { title: '공짜', icon: 'gift', cost: 1, order: 0 }));
});

test('선물: 별이 함께 줄어야만 신청되고, 별은 음수가 되지 않는다', async () => {
  const { mom, kid, fam } = await family();
  const r = kid.view.rewards[0];
  await updateDoc(fam(mom), { stars: increment(r.cost + 3), total: increment(r.cost + 3) });
  await kid.until((v) => v.family.stars === r.cost + 3);
  await denied(setDoc(doc(fam(kid), 'orders', 'free'), { rewardId: r.id, title: r.title, icon: r.icon, cost: r.cost, status: 'requested', at: serverTimestamp() }));
  // 연타: 같은 화면 상태에서 두 번 누른 셈
  const twice = [0, 1].map((i) => {
    const b = writeBatch(kid.db);
    b.set(doc(fam(kid), 'orders', `o${i}`), { rewardId: r.id, title: r.title, icon: r.icon, cost: r.cost, status: 'requested', at: serverTimestamp() });
    b.update(fam(kid), { stars: increment(-r.cost) });
    return b.commit();
  });
  const res = await Promise.allSettled(twice);
  assert.deepEqual(res.map((x) => x.status), ['fulfilled', 'rejected']);
  await mom.until((v) => v.orders.length === 1 && v.family.stars === 3);
  await mom.store.run('refundOrder', mom.view.orders[0].id);
  await kid.until((v) => v.family.stars === r.cost + 3);
  await kid.store.run('buyItem', 'ribbon');
  await kid.until((v) => v.family.owned.includes('ribbon') && v.family.equipped.hat === 'ribbon');
  await kid.store.run('buyItem', 'glasses');
  await mom.until((v) => v.family.equipped.face === 'glasses' && v.family.equipped.hat === 'ribbon', 'glasses');
});

test('남의 가족은 볼 수도 고칠 수도 없다', async () => {
  const { fam } = await family();
  const other = phone(uid('other'));
  await denied(getDoc(fam(other)));
  await denied(getDocs(collection(fam(other), 'missions')));
  await denied(updateDoc(fam(other), { stars: 5 }));
  await denied(deleteDoc(fam(other)));
  await denied(getDocs(collection(other.db, 'families')));
});

test('연결을 끊으면 그 폰은 시작 화면으로, 모두 지우면 아무것도 남지 않는다', async () => {
  const { mom, kid, fid } = await family();
  await mom.store.removeDevice(kid.uid);
  await kid.until((v) => v.status === 'lost', 'kid lost');
  assert.equal(kid.memo.get(), null);
  const { code } = await mom.store.makeCode('child');
  await kid.store.join(code, 'child');
  await kid.until((v) => v.status === 'ready');
  await mom.store.eraseAll();
  assert.equal(mom.view.status, 'none');
  await kid.until((v) => v.status === 'lost', 'kid lost after erase');
});

test('초기화는 부모만 할 수 있고, 아이는 다시 낼 수 있다', async () => {
  const { mom, kid } = await family();
  const m = kid.view.missions[0];
  await kid.store.run('submitClaim', m.id);
  await mom.until((v) => v.claims.length === 1);
  await mom.store.run('approve', mom.view.claims[0].id);
  await kid.until((v) => v.claims[0]?.status === 'approved' && v.family.stars === m.stars);
  await denied(kid.store.run('resetMissions'));
  await mom.store.run('resetMissions');
  await kid.until((v) => v.claims.length === 0, 'reset');
  assert.equal(kid.view.family.stars, m.stars);
  await kid.store.run('submitClaim', m.id);
  await mom.until((v) => v.claims[0]?.status === 'pending');
});

test('별 초기화는 부모가 하고, 아이 폰에는 0으로 보인다', async () => {
  const { mom, kid } = await family();
  const m = kid.view.missions[0];
  await kid.store.run('submitClaim', m.id);
  await mom.until((v) => v.claims.length === 1);
  await mom.store.run('approve', mom.view.claims[0].id);
  await mom.until((v) => v.family.stars === m.stars);
  await mom.store.run('resetStars');
  await kid.until((v) => v.family.stars === 0 && v.family.total === m.stars, 'stars reset');
});

test('별 줄이기는 부모가 하고, 아이 폰에도 줄어든 개수가 보인다', async () => {
  const { mom, kid } = await family();
  const m = kid.view.missions.find((x) => x.stars >= 2);
  await kid.store.run('submitClaim', m.id);
  await mom.until((v) => v.claims.length === 1);
  await mom.store.run('approve', mom.view.claims[0].id);
  await mom.until((v) => v.family.stars === m.stars);
  await mom.store.run('cutStars', 1);
  await kid.until((v) => v.family.stars === m.stars - 1 && v.family.total === m.stars, 'stars cut');
});
