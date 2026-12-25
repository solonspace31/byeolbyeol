// 실제 두 폰을 잇는 저장소 (Firebase 익명 로그인 + Firestore)
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signInAnonymously, connectAuthEmulator } from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator,
  doc, collection, query, orderBy, limit, onSnapshot, writeBatch, getDoc, getDocs, setDoc, deleteField,
  serverTimestamp, increment, arrayUnion, Timestamp,
} from 'firebase/firestore';
import * as ops from '../core/ops.js';
import { emptyState, sortState, LISTS } from '../core/apply.js';

const KEY = 'byeolbyeol.session';
const CODE_MINUTES = 10;
const RECENT = 120;

const native = (v) => (v?.$inc !== undefined ? increment(v.$inc) : v?.$now ? serverTimestamp() : v?.$union !== undefined ? arrayUnion(v.$union) : v);
const encode = (data) => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, native(v)]));
const millis = (d) => ({ ...d, at: d.at?.toMillis ? d.at.toMillis() : d.at === undefined ? undefined : null });

export function browserMemo() {
  return {
    get: () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
    set: (v) => { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); },
  };
}

export function connectFirebase(config, { emulator } = {}) {
  const app = initializeApp(config);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (emulator) {
    connectAuthEmulator(auth, `http://${emulator}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, emulator, 8080);
  }
  const uid = async () => { await auth.authStateReady(); return (auth.currentUser ?? (await signInAnonymously(auth)).user).uid; };
  return createFirebaseStore({ db, uid, memo: browserMemo() });
}

// status: 'loading' | 'none'(연결 전) | 'ready' | 'lost'(부모님이 연결을 끊음)
export function createFirebaseStore({ db, uid, memo }) {
  let state = emptyState();
  let status = 'loading';
  let session = null;
  let myUid = null;
  let stops = [];
  let syncing = false;
  const seen = new Set();
  const listeners = new Set();

  const view = () => ({ ...state, status, role: session?.role ?? null, uid: myUid, syncing });
  const emit = () => listeners.forEach((fn) => fn(view()));
  const famRef = (fid = session.fid) => doc(db, 'families', fid);
  const refOf = (at, fid) => (at === 'family' ? famRef(fid) : doc(famRef(fid), ...at.split('/')));

  function stop() { stops.forEach((fn) => fn()); stops = []; seen.clear(); }
  function lose() { stop(); session = null; memo.set(null); state = emptyState(); status = 'lost'; emit(); }

  function got(part, data, pending) {
    state = sortState({ ...state, ...data });
    syncing = pending;
    seen.add(part);
    if (seen.size === LISTS.length + 1) status = 'ready';
    emit();
  }

  function open(next) {
    stop();
    session = next;
    memo.set(next);
    status = 'loading';
    emit();
    const fail = (e) => { if (e.code === 'permission-denied') lose(); else console.error(e); };
    stops.push(onSnapshot(famRef(), { includeMetadataChanges: true }, (d) => {
      if (!d.exists()) { if (!d.metadata.fromCache) lose(); return; }
      got('family', { family: d.data() }, d.metadata.hasPendingWrites);
    }, fail));
    for (const name of LISTS) {
      const base = collection(famRef(), name);
      const q = name === 'claims' || name === 'orders' ? query(base, orderBy('at', 'desc'), limit(RECENT)) : base;
      stops.push(onSnapshot(q, (snap) => got(name, { [name]: snap.docs.map((d) => ({ ...millis(d.data({ serverTimestamps: 'estimate' })), id: d.id })) }, syncing), fail));
    }
  }

  async function commit(writes, fid = session.fid) {
    const batch = writeBatch(db);
    for (const w of writes) {
      const ref = refOf(w.at, fid);
      if (w.op === 'delete') batch.delete(ref);
      else if (w.op === 'set') batch.set(ref, encode(w.data));
      else batch.update(ref, encode(w.data));
    }
    return batch.commit();
  }

  const store = {
    subscribe(fn) { listeners.add(fn); fn(view()); return () => listeners.delete(fn); },
    async start() {
      const saved = memo.get();
      if (!saved) { status = 'none'; emit(); }
      try { myUid = await uid(); } catch (e) { if (saved) throw e; return; }
      if (saved) open(saved);
    },
    // 오프라인이면 폰에 쌓아 두었다가 연결되면 보낸다. 그래서 끝날 때까지 기다리지 않는다.
    run(name, ...args) {
      const writes = ops[name](state, ...args);
      return commit(writes).catch((e) => { console.error(name, e); throw e; });
    },
    async createFamily() {
      myUid = await uid();
      const fid = ops.newId() + ops.newId();
      // 규칙이 '가족이 있는지'를 먼저 보므로 가족부터 만든다
      const [family, ...rest] = ops.newFamily(myUid);
      await commit([family], fid);
      await commit(rest, fid);
      open({ fid, role: 'parent' });
    },
    async makeCode(role) {
      for (let i = 0; i < 6; i++) {
        const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
        const expiresAt = Date.now() + CODE_MINUTES * 60000;
        try {
          await setDoc(doc(db, 'codes', code), { fid: session.fid, role, expiresAt: Timestamp.fromMillis(expiresAt) });
          return { code, expiresAt };
        } catch (e) { if (e.code !== 'permission-denied') throw e; }
      }
      throw new ops.OpError('code-failed');
    },
    async join(code, role) {
      myUid = await uid();
      const ref = doc(db, 'codes', code);
      let snap;
      try { snap = await getDoc(ref); } catch (e) { throw new ops.OpError(e.code === 'permission-denied' ? 'bad-code' : 'offline'); }
      if (!snap.exists()) throw new ops.OpError('bad-code');
      const { fid, role: given } = snap.data();
      if (given !== role) throw new ops.OpError(given === 'parent' ? 'code-for-parent' : 'code-for-child');
      const batch = writeBatch(db);
      batch.update(famRef(fid), { [`members.${myUid}`]: role, lastJoin: code });
      batch.delete(ref);
      try { await batch.commit(); } catch (e) { throw new ops.OpError(e.code === 'permission-denied' ? 'bad-code' : 'offline'); }
      open({ fid, role });
    },
    removeDevice: (id) => writeBatch(db).update(famRef(), { [`members.${id}`]: deleteField() }).commit(),
    async eraseAll() {
      const refs = (await Promise.all(LISTS.map((n) => getDocs(collection(famRef(), n))))).flatMap((s) => s.docs.map((d) => d.ref));
      while (refs.length) { const b = writeBatch(db); refs.splice(0, 400).forEach((r) => b.delete(r)); await b.commit(); }
      const last = writeBatch(db); last.delete(famRef());
      stop();
      await last.commit();
      session = null; memo.set(null); state = emptyState(); status = 'none'; emit();
    },
    restart() { status = 'none'; emit(); },
  };
  return store;
}
