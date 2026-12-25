// 색종이로 접은 별. 유리병에 모인다.
const pt = (r, i, off = 0) => { const a = -Math.PI / 2 + ((i * 2 + off) * Math.PI) / 5; return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)]; };
const OUT = [0, 1, 2, 3, 4].map((i) => pt(9, i));
const IN = [0, 1, 2, 3, 4].map((i) => pt(5.4, i, 1));
const BODY = OUT.flatMap((p, i) => [p, IN[i]]).map((p) => p.join(',')).join(' ');
const CORE = IN.map((p) => p.join(',')).join(' ');

export const PAPERS = [
  ['#FF8A73', '#FFB3A1', '#E8654C'],
  ['#62C4EC', '#9ADDF6', '#3AA3CF'],
  ['#FFC53D', '#FFE08A', '#E9A413'],
  ['#6CCB8B', '#A2E2B5', '#45AC69'],
  ['#B79AF0', '#D6C5FA', '#9474D8'],
];

export const starMark = (tone = 2) => {
  const [base, light, dark] = PAPERS[tone % PAPERS.length];
  return (
    <>
      <polygon points={BODY} fill={base} stroke={base} stroke-width="3.4" stroke-linejoin="round" />
      <polygon points={`0,0 ${OUT[2]} ${IN[2]} ${OUT[3]} ${IN[1]}`} fill={dark} opacity=".45" />
      <polygon points={CORE} fill={light} stroke={light} stroke-width="1" stroke-linejoin="round" />
    </>
  );
};

export const Star = ({ size = 22, tone = 2, label }) => (
  <svg width={size} height={size} viewBox="-12 -12 24 24" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>{starMark(tone)}</svg>
);

export const Stars = ({ n, size = 18 }) => (
  <span class="stars"><Star size={size} /><b>{n}</b><span class="sr">별 {n}개</span></span>
);
