// 체험판 저장소: 한 화면 안의 두 폰이 같은 상태를 나눠 쓴다
import * as ops from '../core/ops.js';
import { applyWrites, emptyState } from '../core/apply.js';

export function createMemoryWorld(saved) {
  let state = saved?.state ?? emptyState();
  const codes = {};
  const phones = new Set();
  const changed = new Set();
  const emit = () => { phones.forEach((p) => p.emit()); changed.forEach((fn) => fn()); };

  function phone(uid) {
    const listeners = new Set();
    const role = () => state.family?.members?.[uid] ?? null;
    let status = role() ? 'ready' : 'none';
    const view = () => ({ ...state, status, role: role(), uid, syncing: false });
    const self = {
      emit() {
        if (role()) status = 'ready'; else if (status === 'ready') status = state.family ? 'lost' : 'none';
        listeners.forEach((fn) => fn(view()));
      },
    };
    phones.add(self);
    const act = (writes) => { state = applyWrites(state, writes); emit(); };
    return {
      subscribe(fn) { listeners.add(fn); fn(view()); return () => listeners.delete(fn); },
      async start() { self.emit(); },
      async run(name, ...args) { act(ops[name](state, ...args)); },
      async createFamily() { state = emptyState(); act(ops.newFamily(uid)); },
      async makeCode(r) {
        const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
        codes[code] = r;
        return { code, expiresAt: Date.now() + 600000 };
      },
      async join(code, r) {
        if (!codes[code]) throw new ops.OpError('bad-code');
        if (codes[code] !== r) throw new ops.OpError(r === 'child' ? 'code-for-parent' : 'code-for-child');
        delete codes[code];
        act([{ op: 'update', at: 'family', data: { members: { ...state.family.members, [uid]: r } } }]);
      },
      async removeDevice(id) {
        const members = { ...state.family.members };
        delete members[id];
        act([{ op: 'update', at: 'family', data: { members } }]);
      },
      async eraseAll() { state = emptyState(); emit(); },
      restart() { status = 'none'; self.emit(); },
    };
  }
  return { phone, save: () => ({ state }), onChange: (fn) => changed.add(fn), load(next) { state = next; emit(); } };
}
