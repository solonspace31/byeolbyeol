// 모든 동작을 "쓰기 목록"으로 만든다. 저장소(메모리, Firestore)는 이 목록을 그대로 적용한다.
// 쓰기: { op: 'set'|'update'|'delete', at: 'family'|'missions/<id>'|..., data }
import { MISSIONS, REWARDS, ITEMS, MISSION_ICONS, REWARD_ICONS, BUDDIES } from './catalog.js';
import { dayKey } from './day.js';

export const inc = (n) => ({ $inc: n });
export const now = () => ({ $now: true });
export const union = (v) => ({ $union: v });

export class OpError extends Error {
  constructor(code) { super(code); this.code = code; }
}
const need = (ok, code) => { if (!ok) throw new OpError(code); };

export function newId() {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => abc[b % abc.length]).join('');
}

const text = (v, max, code) => {
  const t = String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max).trim();
  need(t, code);
  return t;
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(n)) || lo));
const find = (list, id, code) => { const x = list.find((i) => i.id === id); need(x, code); return x; };

const cleanMission = (m, order) => ({
  title: text(m.title, 24, 'title'),
  icon: MISSION_ICONS.includes(m.icon) ? m.icon : 'heart',
  stars: clamp(m.stars, 1, 10),
  repeat: m.repeat === 'once' ? 'once' : 'daily',
  finished: false,
  order,
});
const cleanReward = (r, order) => ({
  title: text(r.title, 24, 'title'),
  icon: REWARD_ICONS.includes(r.icon) ? r.icon : 'gift',
  cost: clamp(r.cost, 1, 500),
  order,
});

export function newFamily(uid) {
  return [
    { op: 'set', at: 'family', data: { members: { [uid]: 'parent' }, stars: 0, total: 0, owned: [], equipped: { hat: '', wear: '', face: '' }, buddy: null, lastJoin: '', createdAt: now() } },
    ...MISSIONS.map((m, i) => ({ op: 'set', at: `missions/${newId()}`, data: cleanMission(m, i) })),
    ...REWARDS.map((r, i) => ({ op: 'set', at: `rewards/${newId()}`, data: cleanReward(r, i) })),
  ];
}

const claimId = (m, date) => (m.repeat === 'once' ? `${m.id}_once` : `${m.id}_${dayKey(date)}`);

export function missionState(s, m, date = new Date()) {
  if (m.finished) return 'done';
  const c = s.claims.find((x) => x.id === claimId(m, date));
  return !c ? 'todo' : c.status === 'approved' ? 'done' : c.status;
}

export function submitClaim(s, missionId, date = new Date()) {
  const m = find(s.missions, missionId, 'no-mission');
  const state = missionState(s, m, date);
  need(state === 'todo' || state === 'returned', 'already');
  const at = `claims/${claimId(m, date)}`;
  if (state === 'returned') return [{ op: 'update', at, data: { status: 'pending', at: now() } }];
  return [{ op: 'set', at, data: { missionId: m.id, title: m.title, icon: m.icon, stars: m.stars, repeat: m.repeat, day: dayKey(date), status: 'pending', at: now() } }];
}

export function approve(s, id) {
  const c = find(s.claims, id, 'no-claim');
  need(c.status === 'pending', 'not-pending');
  const w = [
    { op: 'update', at: `claims/${id}`, data: { status: 'approved', at: now() } },
    { op: 'update', at: 'family', data: { stars: inc(c.stars), total: inc(c.stars) } },
  ];
  if (c.repeat === 'once' && s.missions.some((m) => m.id === c.missionId)) w.push({ op: 'update', at: `missions/${c.missionId}`, data: { finished: true } });
  return w;
}

export function sendBack(s, id) {
  need(find(s.claims, id, 'no-claim').status === 'pending', 'not-pending');
  return [{ op: 'update', at: `claims/${id}`, data: { status: 'returned', at: now() } }];
}

// 아이 화면의 오늘 미션을 "다 했어요!" 누르기 전으로 되돌린다. 받은 별과 지난 날 기록은 건드리지 않는다.
export function todayClaims(s, date = new Date()) {
  const ids = s.missions.filter((m) => !m.finished).map((m) => claimId(m, date));
  return s.claims.filter((c) => ids.includes(c.id));
}
export function resetMissions(s, date = new Date()) {
  const list = todayClaims(s, date);
  need(list.length, 'nothing');
  return list.map((c) => ({ op: 'delete', at: `claims/${c.id}` }));
}

// 아직 쓰지 않은 별만 0으로. 레벨은 지금까지 받은 별(total)로 정하므로 그대로다.
export function resetStars(s) {
  need(s.family.stars > 0, 'no-stars');
  return [{ op: 'update', at: 'family', data: { stars: 0 } }];
}

export function cutStars(s, n) {
  need(Number.isInteger(n) && n >= 1, 'count');
  need(n <= s.family.stars, 'not-enough');
  return [{ op: 'update', at: 'family', data: { stars: inc(-n) } }];
}

const nextOrder = (list) => list.reduce((n, x) => Math.max(n, x.order + 1), 0);

export function saveMission(s, m) {
  const old = m.id && find(s.missions, m.id, 'no-mission');
  const data = cleanMission(m, old ? old.order : nextOrder(s.missions));
  // 끝난 '한 번' 미션을 다시 저장하면 새 미션으로 되살린다
  if (old?.finished) return [{ op: 'delete', at: `missions/${old.id}` }, { op: 'set', at: `missions/${newId()}`, data }];
  return [{ op: 'set', at: `missions/${old ? old.id : newId()}`, data }];
}
export const removeMission = (s, id) => [{ op: 'delete', at: `missions/${find(s.missions, id, 'no-mission').id}` }];

export function saveReward(s, r) {
  const old = r.id && find(s.rewards, r.id, 'no-reward');
  return [{ op: 'set', at: `rewards/${old ? old.id : newId()}`, data: cleanReward(r, old ? old.order : nextOrder(s.rewards)) }];
}
export const removeReward = (s, id) => [{ op: 'delete', at: `rewards/${find(s.rewards, id, 'no-reward').id}` }];

export function orderReward(s, id) {
  const r = find(s.rewards, id, 'no-reward');
  need(s.family.stars >= r.cost, 'not-enough');
  return [
    { op: 'set', at: `orders/${newId()}`, data: { rewardId: r.id, title: r.title, icon: r.icon, cost: r.cost, status: 'requested', at: now() } },
    { op: 'update', at: 'family', data: { stars: inc(-r.cost) } },
  ];
}

const openOrder = (s, id) => { const o = find(s.orders, id, 'no-order'); need(o.status === 'requested', 'not-requested'); return o; };
export const giveOrder = (s, id) => [{ op: 'update', at: `orders/${openOrder(s, id).id}`, data: { status: 'given', at: now() } }];
export const refundOrder = (s, id) => {
  const o = openOrder(s, id);
  return [
    { op: 'update', at: `orders/${id}`, data: { status: 'refunded', at: now() } },
    { op: 'update', at: 'family', data: { stars: inc(o.cost) } },
  ];
};

export function buyItem(s, id) {
  const it = find(ITEMS, id, 'no-item');
  need(!s.family.owned.includes(id), 'already');
  need(s.family.stars >= it.cost, 'not-enough');
  return [{ op: 'update', at: 'family', data: { stars: inc(-it.cost), owned: union(id), equipped: { ...s.family.equipped, [it.slot]: id } } }];
}

export function equip(s, id) {
  const it = find(ITEMS, id, 'no-item');
  need(s.family.owned.includes(id), 'not-owned');
  const on = s.family.equipped[it.slot] === id;
  return [{ op: 'update', at: 'family', data: { equipped: { ...s.family.equipped, [it.slot]: on ? '' : id } } }];
}

export function setBuddy(s, { kind, name }) {
  need(BUDDIES.some((b) => b.kind === kind), 'kind');
  return [{ op: 'update', at: 'family', data: { buddy: { kind, name: text(name, 8, 'name') } } }];
}
