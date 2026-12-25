// 캐릭터가 사는 노란 벽지 방. 창밖은 실제 시각을 따라간다.
import { useEffect, useRef } from 'preact/hooks';
import { starMark } from './Star.jsx';

const SKY = {
  morning: ['#FFD9B0', '#BFE9F7'], day: ['#7CCDF0', '#CDEFFB'], evening: ['#F58F6C', '#FFD58A'], night: ['#1F2C60', '#4A5C9E'],
};
export const timeOfDay = (h = new Date().getHours()) => (h < 6 || h >= 20 ? 'night' : h < 10 ? 'morning' : h < 17 ? 'day' : 'evening');

const seat = (i) => {
  const row = Math.floor(i / 5), col = i % 5;
  const wob = ((i * 37) % 7) - 3;
  return { x: 25 + col * 12.6 + (row % 2 ? 4 : 0) + wob * 0.5, y: 116 - row * 10.6 + ((i * 13) % 5) - 2, r: (i * 53) % 72 };
};

export function Jar({ stars, x = 0, y = 0, scale = 1 }) {
  const before = useRef(stars);
  const from = before.current;
  useEffect(() => { before.current = stars; }, [stars]);
  const shown = Math.min(stars, 45);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} role="img" aria-label={`별 유리병, 별 ${stars}개`}>
      <ellipse cx="52" cy="131" rx="46" ry="6" fill="#5B2A12" opacity=".22" />
      <path d="M20 22 h64 q0 9 6 14 q8 6 8 18 v60 q0 14 -14 14 h-64 q-14 0 -14 -14 v-60 q0 -12 8 -18 q6 -5 6 -14Z" fill="#fff" opacity=".55" />
      {Array.from({ length: shown }, (_, i) => { const p = seat(i); return <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.r}) scale(.72)`}><g class={i >= from ? 'drop' : ''} style={i >= from ? { animationDelay: `${(i - from) * 110}ms` } : null}>{starMark(i * 3 + Math.floor(i / 5))}</g></g>; })}
      <path d="M20 22 h64 q0 9 6 14 q8 6 8 18 v60 q0 14 -14 14 h-64 q-14 0 -14 -14 v-60 q0 -12 8 -18 q6 -5 6 -14Z" fill="none" stroke="#fff" stroke-width="4" />
      <path d="M17 56 q0 -10 6 -14 M17 66 v34" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" />
      <path d="M16 6 h72 q4 0 4 4 v10 q0 4 -4 4 h-72 q-4 0 -4 -4 v-10 q0 -4 4 -4Z" fill="#E8453A" /><path d="M12 15 h80 v5 q0 4 -4 4 h-72 q-4 0 -4 -4Z" fill="#B92B25" opacity=".55" />
    </g>
  );
}

export function Room({ stars, time = timeOfDay(), children }) {
  const [a, b] = SKY[time];
  return (
    <svg class="room" viewBox="0 -8 400 360" preserveAspectRatio="xMidYMax slice" aria-hidden="false">
      <defs>
        <pattern id="paper" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M11 6 l5 5 -5 5 -5 -5Z M33 28 l5 5 -5 5 -5 -5Z" fill="#FFE396" /></pattern>
        <linearGradient id={`sky-${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={a} /><stop offset="1" stop-color={b} /></linearGradient>
      </defs>
      <rect x="-300" y="-400" width="1000" height="690" fill="#FFD45C" /><rect x="-300" y="-400" width="1000" height="690" fill="url(#paper)" />
      <g transform="translate(0 14)">
        <rect x="26" y="82" width="104" height="116" rx="8" fill="#fff" /><rect x="34" y="90" width="88" height="100" rx="3" fill={`url(#sky-${time})`} />
        {time === 'night' ? <g><circle cx="100" cy="112" r="11" fill="#FFE9A8" /><circle cx="105" cy="108" r="10" fill="#27356C" /><g fill="#fff"><circle cx="52" cy="108" r="1.800" /><circle cx="68" cy="126" r="1.500" /><circle cx="46" cy="140" r="1.500" /><circle cx="84" cy="146" r="1.800" /></g></g>
          : <g><circle cx={time === 'evening' ? 60 : 98} cy={time === 'evening' ? 162 : 112} r="12" fill={time === 'evening' ? '#FFF0B5' : '#FFE27A'} /><path d="M44 134 q2 -12 13 -9 q8 -9 16 2 q10 0 8 9Z" fill="#fff" opacity=".9" /></g>}
        <path d="M34 190 v-20 q22 -18 44 -4 q20 -12 44 4 v20Z" fill={time === 'night' ? '#23486A' : '#6CCB8B'} />
        <path d="M78 90 v100 M34 140 h88" stroke="#fff" stroke-width="6" /><rect x="18" y="194" width="120" height="10" rx="4" fill="#fff" /><rect x="18" y="201" width="120" height="4" rx="2" fill="#E0A92B" opacity=".5" />
        <path d="M20 72 h116" stroke="#B9743C" stroke-width="6" stroke-linecap="round" /><path d="M24 74 q22 6 20 60 q-4 26 -22 34Z M132 74 q-22 6 -20 60 q4 26 22 34Z" fill="#FF8A73" />
      </g>
      <rect x="-300" y="278" width="1000" height="12" fill="#fff" /><rect x="-300" y="290" width="1000" height="200" fill="#D8934F" />
      <path d="M-300 312 h1000 M-300 338 h1000" stroke="#C47F3E" stroke-width="3" /><path d="M40 290 v22 M210 290 v22 M360 290 v22 M120 312 v26 M300 312 v26 M60 338 v30 M240 338 v30" stroke="#C47F3E" stroke-width="3" />
      <ellipse cx="200" cy="328" rx="132" ry="26" fill="#C9372D" /><ellipse cx="200" cy="325" rx="132" ry="25" fill="#E8453A" /><ellipse cx="200" cy="325" rx="112" ry="19" fill="none" stroke="#FFD9D2" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" />
      <g><path d="M306 238 h8 v72 h-8Z M366 238 h8 v72 h-8Z" fill="#8F5426" /><rect x="290" y="228" width="100" height="13" rx="5" fill="#B9743C" /><rect x="290" y="236" width="100" height="5" rx="2.500" fill="#8F5426" /></g>
      <Jar stars={stars} x={291} y={105} scale={0.94} />
      {children}
    </svg>
  );
}

// "참 잘했어요" 도장
const PETALS = Array.from({ length: 12 }, (_, i) => { const t = (i * Math.PI) / 6; return [50 + 38 * Math.cos(t), 50 + 38 * Math.sin(t)]; });
export const Stamp = ({ size = 84, class: cls = '' }) => (
  <svg class={`stamp ${cls}`} width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="참 잘했어요 도장">
    <g fill="none" stroke="#E23D2E" stroke-width="4.500">{PETALS.map(([x, y], i) => { const [nx, ny] = PETALS[(i + 1) % 12]; return <path key={i} d={`M${x.toFixed(1)} ${y.toFixed(1)} A10.500 10.500 0 0 1 ${nx.toFixed(1)} ${ny.toFixed(1)}`} />; })}<circle cx="50" cy="50" r="33" stroke-width="2.500" /></g>
    <g fill="#E23D2E" font-family="Jua, sans-serif" text-anchor="middle"><text x="50" y="46" font-size="21">참</text><text x="50" y="65" font-size="17">잘했어요</text></g>
  </svg>
);
