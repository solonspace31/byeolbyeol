// 쓰기 목록을 평범한 상태에 적용한다 (체험판과 시험에서 사용)
export const LISTS = ['missions', 'claims', 'rewards', 'orders'];
export const emptyState = () => ({ family: null, missions: [], claims: [], rewards: [], orders: [] });

const value = (v, old, at) => {
  if (v?.$inc !== undefined) return (old ?? 0) + v.$inc;
  if (v?.$now) return at.getTime();
  if (v?.$union !== undefined) return [...new Set([...(old ?? []), v.$union])];
  return v;
};
const merge = (base, data, at) => {
  const out = { ...base };
  for (const [k, v] of Object.entries(data)) out[k] = value(v, out[k], at);
  return out;
};

export function sortState(s) {
  const order = (a, b) => a.order - b.order;
  const recent = (a, b) => (b.at ?? Infinity) - (a.at ?? Infinity) || 0;
  return { ...s, missions: [...s.missions].sort(order), rewards: [...s.rewards].sort(order), claims: [...s.claims].sort(recent), orders: [...s.orders].sort(recent) };
}

export function applyWrites(state, writes, at = new Date()) {
  const s = { ...state };
  for (const w of writes) {
    if (w.at === 'family') { s.family = merge(w.op === 'set' ? {} : s.family, w.data, at); continue; }
    const [list, id] = w.at.split('/');
    const old = s[list].find((x) => x.id === id);
    const rest = s[list].filter((x) => x.id !== id);
    s[list] = w.op === 'delete' ? rest : [...rest, { ...merge(w.op === 'set' ? {} : old, w.data, at), id }];
  }
  return sortState(s);
}
