// 레벨 L에 필요한 누적 별 = (L-1)*(L+3)
export const starsFor = (level) => (level - 1) * (level + 3);

export function levelOf(total) {
  let level = 1;
  while (starsFor(level + 1) <= total) level++;
  const stage = level >= 10 ? 4 : level >= 6 ? 3 : level >= 3 ? 2 : 1;
  return { level, stage, into: total - starsFor(level), need: starsFor(level + 1) - starsFor(level) };
}
