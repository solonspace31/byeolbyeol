// 미션과 선물 그림 (48×48, 색종이를 오려 붙인 느낌)
const R = '#E8453A', S = '#4DB6E2', Y = '#FFC533', G = '#46B277', P = '#A98BEA', N = '#33508F', W = '#FFFFFF', B = '#B9743C', K = '#FFB6BC', L = '#D7E3F0';
const ART = {
  bed: <><path d="M5 14h5v26H5z" fill={B} /><path d="M38 26h5v14h-5z" fill={B} /><rect x="8" y="26" width="34" height="9" rx="2" fill={W} /><path d="M18 22h20q5 0 5 5v6H18z" fill={S} /><path d="M18 28h25v5H18z" fill="#2F97C4" /><rect x="10" y="20" width="12" height="8" rx="4" fill={W} stroke={L} stroke-width="1.500" /></>,
  table: <><path d="M9 28h4v14H9zM35 28h4v14h-4z" fill={B} /><rect x="4" y="24" width="40" height="7" rx="3" fill="#D8934F" /><path d="M10 24q0-7 7-6 3-6 9-3 8-2 9 9z" fill={S} /><path d="M17 18q2 3 1 6M26 15q3 4 2 9" stroke="#2F97C4" stroke-width="2" fill="none" stroke-linecap="round" /><path d="M39 5v8M35 9h8M12 7v5M9.500 9.500h5" stroke={Y} stroke-width="2.800" stroke-linecap="round" /></>,
  shoes: <><path d="M6 14h10v9q7 1 8 7v4H6z" fill={R} /><path d="M5 33h20v4H5z" fill={W} stroke={L} /><path d="M25 18h10v9q7 1 8 7v4H25z" fill="#FF7467" /><path d="M24 37h20v4H24z" fill={W} stroke={L} /><path d="M12 24h7M31 28h7" stroke={W} stroke-width="2.500" stroke-linecap="round" /></>,
  laundry: <><path d="M16 9l-11 7 5 8 4-2v18h20V22l4 2 5-8-11-7q-8 6 -16 0z" fill={Y} stroke={Y} stroke-width="2" stroke-linejoin="round" /><path d="M14 28h20v5H14z" fill={W} /><path d="M16 9q8 6 16 0l-2 5q-6 4 -12 0z" fill="#E09A12" /></>,
  recycle: <><path d="M9 16h30l-3 25q0 2 -2 2H14q-2 0 -2-2z" fill={G} /><rect x="6" y="11" width="36" height="7" rx="3" fill="#2F8F5B" /><path d="M20 5h8v7h-8z" fill={S} /><path d="M18 33l4-9 3 5M31 33H21M30 32l-5-9" stroke={W} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" /></>,
  phone: <><rect x="13" y="4" width="22" height="40" rx="5" fill={N} /><rect x="16" y="9" width="16" height="27" rx="2" fill="#CDEFFC" /><path d="M24 29l-6-6q-2-4 2-5 3 0 4 3 1-3 4-3 4 1 2 5z" fill={R} /><circle cx="24" cy="40" r="2" fill={W} /></>,
  spoon: <><ellipse cx="15" cy="13" rx="7" ry="9" fill={Y} /><path d="M13 20h4v23h-4z" fill={Y} /><ellipse cx="14" cy="12" rx="4" ry="6" fill="#FFE08A" /><path d="M28 5h4l-1 38h-2zM36 5h4l-1 38h-2z" fill={B} /></>,
  bag: <><path d="M17 12q0-7 7-7t7 7" fill="none" stroke={N} stroke-width="4" /><path d="M10 20q0-9 9-9h10q9 0 9 9v20q0 3-3 3H13q-3 0-3-3z" fill={R} /><rect x="14" y="27" width="20" height="12" rx="3" fill="#FF7467" /><path d="M14 31h20" stroke={W} stroke-width="2.500" /><rect x="21" y="29" width="6" height="6" rx="1.500" fill={Y} /></>,
  plant: <><path d="M24 28V14" stroke="#2F8F5B" stroke-width="3.500" /><path d="M24 20q-14 1-14-12 13-1 14 12zM24 16q0-12 13-11 0 12-13 11z" fill={G} /><path d="M12 27h24l-3 15q0 2-3 2H18q-3 0-3-2z" fill="#E98552" /><rect x="10" y="25" width="28" height="6" rx="2" fill="#D06A38" /></>,
  toy: <><circle cx="14" cy="13" r="6" fill={B} /><circle cx="34" cy="13" r="6" fill={B} /><circle cx="24" cy="20" r="14" fill="#D8934F" /><ellipse cx="24" cy="25" rx="7" ry="5.500" fill="#FFE9CF" /><circle cx="18" cy="18" r="2.200" fill={N} /><circle cx="30" cy="18" r="2.200" fill={N} /><ellipse cx="24" cy="23" rx="2.500" ry="1.800" fill={N} /><path d="M14 34q10 7 20 0l3 9H11z" fill={S} /></>,
  dish: <><circle cx="22" cy="26" r="17" fill={W} stroke={L} stroke-width="3" /><circle cx="22" cy="26" r="9" fill="#EAF3FA" /><path d="M27 34l12-9 6 7-12 9q-5 1-6-7z" fill={Y} /><circle cx="37" cy="11" r="5" fill="#BDE9F9" /><circle cx="44" cy="18" r="2.800" fill="#BDE9F9" /><circle cx="10" cy="9" r="3.500" fill="#BDE9F9" /></>,
  broom: <><path d="M34 4l4 3-15 22-4-3z" fill={B} /><path d="M14 23l12 8-6 13Q9 43 4 35z" fill={Y} /><path d="M14 23l12 8-2 4-13-8z" fill={R} /><path d="M12 32l-4 6M17 35l-3 7" stroke="#E09A12" stroke-width="2" stroke-linecap="round" /></>,
  basket: <><path d="M11 22Q13 6 24 6t13 16" fill="none" stroke={B} stroke-width="3.500" /><circle cx="17" cy="19" r="6" fill={R} /><path d="M25 22l6-13 6 13z" fill={G} /><path d="M6 21h36l-4 20q0 2-3 2H13q-3 0-3-2z" fill="#D8934F" /><path d="M8 28h32M10 35h28" stroke={B} stroke-width="2.500" /></>,
  heart: <><path d="M24 42L7 25Q1 14 11 9q9-3 13 6 4-9 13-6 10 5 4 16z" fill={R} /><path d="M12 14q4-3 7 1" stroke="#FFB3A9" stroke-width="3.500" fill="none" stroke-linecap="round" /></>,
  icecream: <><path d="M14 24h20L24 45z" fill="#E9A655" /><path d="M19 25l8 13M29 25l-8 13" stroke="#C97F2E" stroke-width="2" /><circle cx="24" cy="15" r="11" fill={K} /><path d="M12 22q3 6 7 2 3 5 6 1 4 4 7-1 3 2 4-2 1-4-4-4H15q-4 0-3 4z" fill="#FF97A2" /><circle cx="28" cy="5" r="3.500" fill={R} /></>,
  game: <><path d="M14 14h20q10 0 11 13 0 10-6 10-3 0-7-6H16q-4 6-7 6-6 0-6-10 1-13 11-13z" fill={P} /><path d="M15 19v9M10.500 23.500h9" stroke={W} stroke-width="3.500" stroke-linecap="round" /><circle cx="32" cy="21" r="2.600" fill={Y} /><circle cx="37" cy="26" r="2.600" fill={R} /></>,
  meal: <><path d="M6 24h36q0 17-14 18h-8Q6 41 6 24z" fill={R} /><path d="M8 24q2-12 16-12t16 12z" fill={W} /><circle cx="17" cy="20" r="3" fill={G} /><circle cx="26" cy="17" r="3" fill={Y} /><circle cx="32" cy="21" r="2.500" fill="#FF7467" /><path d="M18 8q-3-3 0-6M28 8q-3-3 0-6" stroke="#B9C7DA" stroke-width="2.500" fill="none" stroke-linecap="round" /></>,
  movie: <><path d="M12 18h24l-3 26H15z" fill={W} /><path d="M12 18h6l1 26h-4zM22 18h5v26h-4zM31 18h5l-3 26h-4z" fill={R} /><circle cx="16" cy="13" r="6" fill="#FFE9A8" /><circle cx="25" cy="10" r="7" fill="#FFF3CC" /><circle cx="33" cy="14" r="5.500" fill="#FFE08A" /></>,
  trip: <><circle cx="37" cy="11" r="6" fill={Y} /><path d="M2 40L17 14l12 26z" fill={G} /><path d="M20 40l12-19 14 19z" fill="#2F8F5B" /><path d="M12 23l5-9 5 9-5 3z" fill={W} /></>,
  book: <><path d="M24 12Q14 6 4 9v29q10-3 20 3z" fill={S} /><path d="M24 12q10-6 20-3v29q-10-3-20 3z" fill="#2F97C4" /><path d="M9 16q6-1 10 2M9 23q6-1 10 2" stroke={W} stroke-width="2.500" fill="none" stroke-linecap="round" /><path d="M31 15l3-1v11l-3-2-3 4V16z" fill={Y} /></>,
  gift: <><rect x="8" y="22" width="32" height="21" rx="2" fill={P} /><rect x="5" y="15" width="38" height="9" rx="2" fill="#BFA6F3" /><path d="M21 15h6v28h-6z" fill={Y} /><path d="M24 15Q12 14 13 7q5-5 11 8zM24 15q12-1 11-8-5-5-11 8z" fill={Y} stroke="#E09A12" stroke-width="1.500" /></>,
  moon: <><rect x="3" y="3" width="42" height="42" rx="12" fill={N} /><path d="M29 9q-15 3-12 17t18 11Q17 43 12 29T29 9z" fill="#FFE08A" /><circle cx="34" cy="17" r="2" fill={W} /><circle cx="38" cy="26" r="1.500" fill={W} /></>,
};
const TINT = ['#FFE6E0', '#DDF3FC', '#E0F5E4', '#FFF1C7', '#ECE5FC'];
export const Icon = ({ name, size = 52 }) => {
  const i = Object.keys(ART).indexOf(name);
  return <span class="icon" style={{ width: `${size}px`, height: `${size}px`, background: TINT[(i + 5) % 5] }}><svg viewBox="0 0 48 48" aria-hidden="true">{ART[name] ?? ART.heart}</svg></span>;
};

const LINE = { fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
const UI = {
  home: <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  gift: <path d="M4 12h16v8H4zM3 8h18v4H3zM12 8v12M12 8C6 8 7 3 9 3.500S12 8 12 8s1-4 3-4.500S18 8 12 8" />,
  hanger: <path d="M12 9V7.500a2.200 2.200 0 1 0-2.200-2.200M12 9l9 7.500a1.300 1.300 0 0 1-1 2.500H4a1.300 1.300 0 0 1-1-2.500z" />,
  stamp: <path d="M9 13c0-3-2-4-2-6a5 5 0 0 1 10 0c0 2-2 3-2 6M5 13h14v4H5zM5 21h14" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  link: <path d="M10 14a4 4 0 0 0 6 .500l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.500l-3 3a4 4 0 0 0 5.700 5.700L12 17" />,
  pencil: <path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500" />,
  reset: <path d="M5 12a7 7 0 1 0 2.300-5.200M7 3v4.200h4.200" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  back: <path d="M15 5l-7 7 7 7" />,
  send: <path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" />,
  check: <path d="M5 13l4.500 4.500L19 7" />,
};
export const Glyph = ({ name, size = 24 }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...LINE}>{UI[name]}</svg>;
