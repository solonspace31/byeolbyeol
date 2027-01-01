import test from 'node:test';
import assert from 'node:assert/strict';
import { levelOf } from '../src/core/level.js';
import { dayKey } from '../src/core/day.js';
import * as ops from '../src/core/ops.js';
import { ITEMS } from '../src/core/catalog.js';
import { josa } from '../src/core/josa.js';
import { applyWrites, emptyState } from '../src/core/apply.js';

const D1 = new Date(2026, 11, 25, 21, 0);
const D2 = new Date(2026, 11, 26, 7, 0);

function fresh() {
  let s = emptyState();
  s = applyWrites(s, ops.newFamily('mom'), D1);
  return s;
}
const run = (s, name, ...a) => applyWrites(s, ops[name](s, ...a), D1);
const daily = (s) => s.missions.find((m) => m.repeat === 'daily' && m.stars === 2);
const once = (s) => s.missions.find((m) => m.repeat === 'once');

test('레벨: 누적 별 경계', () => {
  assert.deepEqual([0, 4, 5, 11, 12, 45, 116, 117].map((n) => levelOf(n).level), [1, 1, 2, 2, 3, 6, 9, 10]);
  assert.deepEqual([0, 12, 45, 117].map((n) => levelOf(n).stage), [1, 2, 3, 4]);
  assert.deepEqual(levelOf(7), { level: 2, stage: 1, into: 2, need: 7 });
});

test('dayKey는 폰의 날짜를 쓴다', () => assert.equal(dayKey(D1), '20261225'));

test('새 가족: 기본 미션과 선물, 별 0개, 만든 폰이 부모', () => {
  const s = fresh();
  assert.equal(s.family.stars, 0);
  assert.deepEqual(s.family.members, { mom: 'parent' });
  assert.ok(s.missions.length >= 5 && s.rewards.length >= 4);
});

test('다 했어요 → 도장 → 별이 오른다', () => {
  let s = fresh(); const m = daily(s);
  s = run(s, 'submitClaim', m.id, D1);
  assert.equal(ops.missionState(s, m, D1), 'pending');
  assert.equal(s.family.stars, 0);
  s = run(s, 'approve', s.claims[0].id);
  assert.equal(ops.missionState(s, m, D1), 'done');
  assert.equal(s.family.stars, 2); assert.equal(s.family.total, 2);
});

test('같은 날 두 번 내거나 두 번 도장 찍을 수 없다', () => {
  let s = fresh(); const m = daily(s);
  s = run(s, 'submitClaim', m.id, D1);
  assert.throws(() => run(s, 'submitClaim', m.id, D1), /already/);
  s = run(s, 'approve', s.claims[0].id);
  assert.throws(() => run(s, 'approve', s.claims[0].id), /not-pending/);
});

test('조금 더 해보기 → 다시 낼 수 있고 별은 깎이지 않는다', () => {
  let s = fresh(); const m = daily(s);
  s = run(s, 'submitClaim', m.id, D1);
  s = run(s, 'sendBack', s.claims[0].id);
  assert.equal(ops.missionState(s, m, D1), 'returned');
  assert.equal(s.family.stars, 0);
  s = run(s, 'submitClaim', m.id, D1);
  assert.equal(ops.missionState(s, m, D1), 'pending');
  assert.equal(s.claims.length, 1);
});

test('자정이 지나 어제 미션에 도장을 찍어도 오늘 미션은 새로 할 수 있다', () => {
  let s = fresh(); const m = daily(s);
  s = run(s, 'submitClaim', m.id, D1);
  assert.equal(ops.missionState(s, m, D2), 'todo');
  s = applyWrites(s, ops.approve(s, s.claims[0].id), D2);
  assert.equal(s.family.stars, 2);
  assert.equal(ops.missionState(s, m, D2), 'todo');
  s = applyWrites(s, ops.submitClaim(s, m.id, D2), D2);
  assert.equal(s.claims.length, 2);
});

test('한 번 미션은 확인받으면 끝난다', () => {
  let s = fresh(); const m = once(s);
  s = run(s, 'submitClaim', m.id, D1);
  assert.equal(ops.missionState(s, m, D2), 'pending');
  s = run(s, 'approve', s.claims[0].id);
  const end = s.missions.find((x) => x.id === m.id);
  assert.equal(end.finished, true);
  s = run(s, 'saveMission', end);
  const again = s.missions.find((x) => x.title === m.title);
  assert.equal(ops.missionState(s, again, D2), 'todo');
});

test('확인 전에 미션을 고치거나 지워도 약속한 별을 받는다', () => {
  let s = fresh(); const m = daily(s);
  s = run(s, 'submitClaim', m.id, D1);
  s = run(s, 'saveMission', { ...m, stars: 5 });
  s = run(s, 'removeMission', m.id);
  s = run(s, 'approve', s.claims[0].id);
  assert.equal(s.family.stars, 2);
});

test('선물: 별이 모자라면 못 바꾸고, 바꾸면 별이 줄고 레벨은 그대로', () => {
  let s = fresh(); const r = s.rewards[0];
  assert.throws(() => run(s, 'orderReward', r.id), /not-enough/);
  s.family.stars = r.cost + 1; s.family.total = 40;
  s = run(s, 'orderReward', r.id);
  assert.equal(s.family.stars, 1); assert.equal(s.family.total, 40);
  assert.throws(() => run(s, 'orderReward', r.id), /not-enough/);
  assert.equal(s.orders[0].status, 'requested');
});

test('선물 취소는 별을 돌려주고 누적 별은 늘지 않는다', () => {
  let s = fresh(); const r = s.rewards[0];
  s.family.stars = r.cost; s.family.total = r.cost;
  s = run(s, 'orderReward', r.id);
  s = run(s, 'refundOrder', s.orders[0].id);
  assert.equal(s.family.stars, r.cost); assert.equal(s.family.total, r.cost);
  assert.throws(() => run(s, 'giveOrder', s.orders[0].id), /not-requested/);
});

test('꾸미기: 사고, 입고, 벗는다. 두 번 사지 않는다', () => {
  let s = fresh(); s.family.stars = 100;
  s = run(s, 'buyItem', 'ribbon');
  assert.deepEqual(s.family.owned, ['ribbon']);
  assert.equal(s.family.equipped.hat, 'ribbon');
  assert.throws(() => run(s, 'buyItem', 'ribbon'), /already/);
  s = run(s, 'equip', 'ribbon');
  assert.equal(s.family.equipped.hat, '');
  assert.throws(() => run(s, 'equip', 'crown'), /not-owned/);
});

test('입력 정리: 빈 제목 거절, 길이와 별 개수 제한', () => {
  const s = fresh();
  assert.throws(() => run(s, 'saveMission', { title: '   ', icon: 'bed', stars: 1, repeat: 'daily' }), /title/);
  const t = run(s, 'saveMission', { title: ' 가'.repeat(60), icon: 'bed', stars: 99, repeat: 'daily' });
  const m = t.missions.at(-1);
  assert.ok(m.title.length <= 24); assert.equal(m.stars, 10);
  const u = run(s, 'setBuddy', { kind: 'cat', name: '  콩콩이  ' });
  assert.deepEqual(u.family.buddy, { kind: 'cat', name: '콩콩이' });
});

test('조사: 받침과 숫자 소리에 맞춘다', () => {
  assert.equal(josa('콩콩이', '은', '는'), '콩콩이는');
  assert.equal(josa('몽실', '은', '는'), '몽실은');
  assert.deepEqual([2, 3, 4, 5, 6, 9, 10].map((n) => josa(n, '이', '가')), ['2가', '3이', '4가', '5가', '6이', '9가', '10이']);
});

test('초기화: 오늘 미션은 처음으로, 별과 어제 기록은 그대로', () => {
  let s = fresh(); const m = daily(s), o = once(s), other = s.missions.find((x) => x.repeat === 'daily' && x.id !== m.id);
  assert.throws(() => run(s, 'resetMissions', D1), /nothing/);
  s = run(s, 'submitClaim', m.id, D1);
  s = run(s, 'approve', s.claims[0].id);
  s = applyWrites(s, ops.submitClaim(s, other.id, D1), D1);
  for (const x of [m, o]) s = applyWrites(s, ops.submitClaim(s, x.id, D2), D2);
  s = applyWrites(s, ops.approve(s, `${m.id}_20261226`), D2);
  s = applyWrites(s, ops.resetMissions(s, D2), D2);
  assert.deepEqual([m, o].map((x) => ops.missionState(s, x, D2)), ['todo', 'todo']);
  assert.equal(s.family.stars, 4); assert.equal(s.family.total, 4);
  assert.deepEqual(s.claims.map((c) => [c.day, c.status]).sort(), [['20261225', 'approved'], ['20261225', 'pending']]);
  s = applyWrites(s, ops.submitClaim(s, m.id, D2), D2);
  assert.equal(ops.missionState(s, m, D2), 'pending');
});

test('별 초기화: 모은 별만 0이 되고 레벨, 꾸미기, 미션 기록은 그대로', () => {
  let s = fresh(); const m = daily(s);
  assert.throws(() => run(s, 'resetStars'), /no-stars/);
  s = run(s, 'submitClaim', m.id, D1);
  s = run(s, 'approve', s.claims[0].id);
  s = { ...s, family: { ...s.family, owned: ['ribbon'] } };
  const before = s;
  s = run(s, 'resetStars');
  assert.equal(s.family.stars, 0);
  assert.equal(s.family.total, before.family.total);
  assert.deepEqual(s.family.owned, ['ribbon']);
  assert.deepEqual(s.claims, before.claims);
});

test('별 줄이기: 고른 만큼만 줄고, 가진 것보다 많이 줄이거나 늘릴 수 없다', () => {
  let s = fresh();
  s = { ...s, family: { ...s.family, stars: 7, total: 9 } };
  for (const n of [0, -3, 1.5, NaN, undefined]) assert.throws(() => ops.cutStars(s, n), /count/);
  assert.throws(() => ops.cutStars(s, 8), /not-enough/);
  s = run(s, 'cutStars', 3);
  assert.equal(s.family.stars, 4); assert.equal(s.family.total, 9);
  s = run(s, 'cutStars', 4);
  assert.equal(s.family.stars, 0);
});

test('꾸미기: 모자, 옷, 얼굴마다 고를 것이 넉넉하고 번호가 겹치지 않는다', () => {
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
  const count = (slot) => ITEMS.filter((i) => i.slot === slot).length;
  assert.deepEqual(['hat', 'wear', 'face'].map(count), [9, 10, 4]);
  for (const label of ['축구 유니폼', '야구 유니폼']) assert.equal(ITEMS.find((i) => i.label === label)?.slot, 'wear', label);
  assert.ok(ITEMS.length <= 60);
  // 하루에 별 3~5개를 받는 아이가 며칠 안에 살 수 있어야 한다
  assert.ok(Math.min(...ITEMS.map((i) => i.cost)) <= 2); assert.ok(Math.max(...ITEMS.map((i) => i.cost)) <= 12);
  for (const i of ITEMS) assert.ok(i.label && Number.isInteger(i.cost) && i.cost > 0, i.id);
});

test('꾸미기: 얼굴 칸이 없던 가족도 안경을 사면 쓰고, 모자와 옷은 그대로다', () => {
  let s = fresh();
  s = { ...s, family: { ...s.family, stars: 30, owned: ['ribbon'], equipped: { hat: 'ribbon', wear: '' } } };
  s = run(s, 'buyItem', 'glasses');
  assert.deepEqual(s.family.equipped, { hat: 'ribbon', wear: '', face: 'glasses' });
  s = run(s, 'equip', 'glasses');
  assert.deepEqual(s.family.equipped, { hat: 'ribbon', wear: '', face: '' });
});
