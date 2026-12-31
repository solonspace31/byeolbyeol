// 캐릭터 4종 × 성장 4단계 × 모자, 옷, 얼굴 꾸미기. 모두 직접 그린 도형이다.
import { useState } from 'preact/hooks';
import { starMark } from './Star.jsx';

const SKIN = {
  rabbit: { base: '#FFFBF6', shade: '#EAD9D3', soft: '#FFB6BC', belly: '#FFFFFF', foot: '#FFFBF6' },
  cat: { base: '#F7A048', shade: '#DC7D22', soft: '#FFC9C2', belly: '#FFF2DF', foot: '#FFF2DF' },
  dino: { base: '#62C486', shade: '#3FA067', soft: '#FF7F62', belly: '#EFF6B8', foot: '#62C486' },
  penguin: { base: '#33508F', shade: '#23386B', soft: '#FFA62B', belly: '#FFFFFF', foot: '#FFA62B' },
};
const INK = '#23254A';
const SIZE = [null,
  { ry: 30, rx: 40, k: 0.76 },
  { ry: 38, rx: 43, k: 0.85 },
  { ry: 46, rx: 47, k: 0.93 },
  { ry: 52, rx: 50, k: 1 },
];
// 머리 위로 올라오는 높이. 적지 않은 모자는 72로 본다
const TALL = { ribbon: 32, flower: 32, cap: 38, beanie: 46 };
let serial = 0;

function Ears({ kind, y, c }) {
  if (kind === 'rabbit') return (
    <g>
      <ellipse cx="88" cy={y - 92} rx="19" ry="48" fill={c.base} transform={`rotate(-9 88 ${y - 50})`} />
      <ellipse cx="88" cy={y - 90} rx="9" ry="35" fill={c.soft} transform={`rotate(-9 88 ${y - 50})`} />
      <path d={`M138 ${y - 48} C134 ${y - 104} 150 ${y - 142} 170 ${y - 134} C196 ${y - 124} 214 ${y - 98} 204 ${y - 84} C194 ${y - 74} 178 ${y - 96} 174 ${y - 100} C176 ${y - 80} 172 ${y - 60} 166 ${y - 46}Z`} fill={c.base} />
      <path d={`M149 ${y - 56} C147 ${y - 96} 156 ${y - 122} 166 ${y - 120} C170 ${y - 104} 164 ${y - 74} 160 ${y - 54}Z`} fill={c.soft} />
      <path d={`M170 ${y - 134} C196 ${y - 124} 214 ${y - 98} 204 ${y - 84} C196 ${y - 76} 182 ${y - 92} 174 ${y - 100} C174 ${y - 112} 172 ${y - 124} 170 ${y - 134}Z`} fill={c.shade} opacity=".55" />
    </g>
  );
  if (kind === 'cat') return (
    <g stroke-linejoin="round">
      <path d={`M56 ${y - 26} L62 ${y - 82} L104 ${y - 54}Z`} fill={c.base} stroke={c.base} stroke-width="10" />
      <path d={`M184 ${y - 26} L178 ${y - 82} L136 ${y - 54}Z`} fill={c.shade} stroke={c.shade} stroke-width="10" />
      <path d={`M66 ${y - 42} L69 ${y - 70} L90 ${y - 55}Z`} fill={c.soft} stroke={c.soft} stroke-width="5" />
      <path d={`M174 ${y - 42} L171 ${y - 70} L150 ${y - 55}Z`} fill={c.soft} stroke={c.soft} stroke-width="5" />
    </g>
  );
  if (kind === 'dino') return (
    <g fill={c.soft} stroke={c.soft} stroke-width="6" stroke-linejoin="round">
      <path d={`M74 ${y - 46} L72 ${y - 68} L94 ${y - 56}Z`} />
      <path d={`M104 ${y - 60} L118 ${y - 88} L134 ${y - 60}Z`} />
      <path d={`M146 ${y - 57} L168 ${y - 70} L166 ${y - 46}Z`} />
    </g>
  );
  return <path d={`M108 ${y - 56} C100 ${y - 78} 112 ${y - 86} 118 ${y - 74} C120 ${y - 92} 138 ${y - 90} 134 ${y - 56}Z`} fill={c.base} />;
}

function Tail({ kind, by, c }) {
  if (kind === 'cat') return <path d={`M156 ${by + 24} C206 ${by + 30} 212 ${by - 14} 194 ${by - 34}`} fill="none" stroke={c.shade} stroke-width="17" stroke-linecap="round" />;
  if (kind === 'dino') return (
    <g>
      <path d={`M150 ${by - 6} C178 ${by + 4} 200 ${by + 22} 220 ${by + 12} C216 ${by + 44} 176 ${by + 50} 142 ${by + 36}Z`} fill={c.shade} stroke={c.shade} stroke-width="6" stroke-linejoin="round" />
      <path d={`M176 ${by + 2} l10 -12 l7 17Z M198 ${by + 12} l13 -9 l3 14Z`} fill={c.soft} stroke={c.soft} stroke-width="4" stroke-linejoin="round" />
    </g>
  );
  if (kind === 'rabbit') return <circle cx="168" cy={by + 20} r="15" fill={c.shade} />;
  return null;
}

function Face({ kind, y, c, happy }) {
  const ey = y + 6;
  return (
    <g>
      {kind === 'cat' && (
        <g>
          <g stroke={c.shade} stroke-width="7" stroke-linecap="round"><path d={`M120 ${y - 56} v15 M102 ${y - 53} v9 M138 ${y - 53} v9`} /></g>
          <ellipse cx="120" cy={y + 28} rx="27" ry="19" fill={c.belly} />
        </g>
      )}
      {kind === 'dino' && <ellipse cx="120" cy={y + 30} rx="42" ry="24" fill="#83D6A0" />}
      {kind === 'penguin' && <path d={`M120 ${y - 24} C104 ${y - 50} 60 ${y - 42} 60 ${y + 4} C60 ${y + 40} 90 ${y + 54} 120 ${y + 54} C150 ${y + 54} 180 ${y + 40} 180 ${y + 4} C180 ${y - 42} 136 ${y - 50} 120 ${y - 24}Z`} fill="#fff" />}
      <ellipse cx="74" cy={y + 25} rx="12" ry="7.5" fill="#FF9C98" opacity=".7" />
      <ellipse cx="166" cy={y + 25} rx="12" ry="7.5" fill="#FF9C98" opacity=".7" />
      {happy ? (
        <g fill="none" stroke={INK} stroke-width="6" stroke-linecap="round"><path d={`M79 ${ey + 3} q12 -15 24 0 M137 ${ey + 3} q12 -15 24 0`} /></g>
      ) : (
        <g class="eyes">
          <ellipse cx="91" cy={ey} rx="10.5" ry="13" fill={INK} /><ellipse cx="149" cy={ey} rx="10.5" ry="13" fill={INK} />
          <circle cx="87.5" cy={ey - 5} r="4.4" fill="#fff" /><circle cx="145.5" cy={ey - 5} r="4.4" fill="#fff" />
          <circle cx="94.5" cy={ey + 5} r="2.1" fill="#fff" opacity=".85" /><circle cx="152.5" cy={ey + 5} r="2.1" fill="#fff" opacity=".85" />
        </g>
      )}
      {kind === 'penguin' ? (
        <g><path d={`M104 ${y + 22} Q120 ${y + 12} 136 ${y + 22} Q120 ${y + (happy ? 44 : 36)} 104 ${y + 22}Z`} fill={c.soft} /><path d={`M106 ${y + 22} Q120 ${y + 26} 134 ${y + 22}`} fill="none" stroke="#DB7F0C" stroke-width="2.6" stroke-linecap="round" /></g>
      ) : (
        <g>
          {kind === 'dino'
            ? <g fill={c.shade}><ellipse cx="110" cy={y + 18} rx="3" ry="2.4" /><ellipse cx="130" cy={y + 18} rx="3" ry="2.4" /></g>
            : <path d={`M113.5 ${y + 18} h13 q1.6 0 .6 1.8 l-5 6 q-2.1 2 -4.2 0 l-5 -6 q-1 -1.8 .6 -1.8Z`} fill={kind === 'cat' ? '#E66A5C' : '#FF8E98'} />}
          {happy
            ? <path d={`M105 ${y + 30} Q120 ${y + 34} 135 ${y + 30} Q133 ${y + 48} 120 ${y + 48} Q107 ${y + 48} 105 ${y + 30}Z`} fill="#A8323B" />
            : <path d={kind === 'dino' ? `M104 ${y + 31} Q120 ${y + 43} 136 ${y + 31}` : `M107 ${y + 30} Q113.500 ${y + 38} 120 ${y + 30} Q126.500 ${y + 38} 133 ${y + 30}`} fill="none" stroke={INK} stroke-width="4" stroke-linecap="round" />}
        </g>
      )}
    </g>
  );
}

const Bloom = ({ x, y, fill, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <g fill={fill}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cy="-7" r="6.4" transform={`rotate(${a})`} />)}</g><circle r="4.6" fill={fill === '#FFD45C' ? '#F08A3C' : '#FFC533'} />
  </g>);

function Hat({ id, top }) {
  switch (id) {
    case 'flower': return (
      <g transform={`translate(120 ${top + 4})`}>
        <path d="M-60 26 Q0 -22 60 26" fill="none" stroke="#3FA067" stroke-width="8" stroke-linecap="round" />
        <g fill="#62C486"><ellipse cx="-36" cy="17" rx="9" ry="5" transform="rotate(20 -36 17)" /><ellipse cx="-13" cy="-7" rx="9" ry="5" transform="rotate(-30 -13 -7)" /><ellipse cx="14" cy="10" rx="9" ry="5" transform="rotate(30 14 10)" /><ellipse cx="38" cy="1" rx="9" ry="5" transform="rotate(20 38 1)" /></g>
        <Bloom x={-54} y={21} fill="#FF8FA8" k={0.9} /><Bloom x={-28} y={6} fill="#FFFFFF" /><Bloom x={0} y={1} fill="#FF6F8F" k={1.25} /><Bloom x={28} y={6} fill="#FFD45C" /><Bloom x={54} y={21} fill="#A98BE6" k={0.9} />
      </g>);
    case 'beanie': return (
      <g transform={`translate(120 ${top + 8})`}>
        <circle cy="-40" r="13" fill="#FFA59B" /><circle cx="-4" cy="-44" r="4" fill="#fff" opacity=".45" /><path d="M-61 18 C-60 -46 60 -46 61 18 Q0 -8 -61 18Z" fill="#E8574A" />
        <path d="M-52 -6 Q0 -34 52 -6 L56 4 Q0 -24 -56 4Z" fill="#FFF7E6" opacity=".9" />
        <path d="M-65 12 Q0 -16 65 12 Q70 26 61 31 Q0 5 -61 31 Q-70 26 -65 12Z" fill="#C93F35" />
        <path d="M-46 9 l2 14 M-23 2 l1 15 M0 0 v15 M23 2 l-1 15 M46 9 l-2 14" stroke="#F08A7F" stroke-width="4" stroke-linecap="round" />
      </g>);
    case 'cap': return (
      <g transform={`translate(120 ${top + 8})`}>
        <path d="M-60 16 C-60 -55 60 -55 60 16 Q0 -8 -60 16Z" fill="#2F7FD1" /><path d="M22 -34 C46 -27 59 -8 60 16 Q46 8 30 4 C32 -10 30 -24 22 -34Z" fill="#2466AE" />
        <path d="M-20 -34 C-28 -22 -31 -8 -31 4 M20 -34 C28 -22 31 -8 31 4" fill="none" stroke="#1F5A9B" stroke-width="2.5" opacity=".6" /><circle cy="-38" r="5.5" fill="#1F5A9B" />
        <path d="M-60 14 Q0 -12 60 14 Q58 36 0 27 Q-58 36 -60 14Z" fill="#FFC533" /><path d="M-60 14 Q0 -12 60 14 L59 19 Q0 -4 -59 19Z" fill="#E09A12" />
        <g transform="translate(0 -17) scale(.75)">{starMark(2)}</g>
      </g>);
    case 'wizard': return (
      <g transform={`translate(120 ${top + 10})`} stroke-linejoin="round">
        <ellipse cy="7" rx="72" ry="14" fill="#4B3A9E" />
        <path d="M-43 3 C-34 -26 -22 -52 4 -70 C16 -78 34 -72 38 -58 C28 -62 22 -56 24 -46 C28 -28 36 -14 43 3 Q0 17 -43 3Z" fill="#6B55C8" /><path d="M24 -46 C28 -28 36 -14 43 3 Q32 7 18 9 C20 -10 20 -28 14 -44Z" fill="#5643AE" />
        <path d="M-43 3 Q0 17 43 3 L38 -9 Q0 4 -38 -9Z" fill="#FFC533" />
        <g transform="translate(-6 -24) scale(.62)">{starMark(2)}</g><g transform="translate(10 -48) scale(.4)">{starMark(2)}</g>
      </g>);
    case 'ribbon': return (
      <g transform={`translate(162 ${top + 16}) rotate(18)`} stroke-linejoin="round">
        <path d="M0 0 L-26 -17 L-26 17Z M0 0 L26 -17 L26 17Z" fill="#E8453A" stroke="#E8453A" stroke-width="9" /><path d="M0 0 L26 17 L26 2Z M0 0 L-26 17 L-26 2Z" fill="#B92B25" opacity=".55" /><circle r="9" fill="#FF7467" />
      </g>);
    case 'party': return (
      <g transform={`translate(120 ${top + 10}) rotate(-6)`}>
        <path d="M-30 2 L0 -66 L30 2 Q0 14 -30 2Z" fill="#4DB6E2" stroke="#4DB6E2" stroke-width="5" stroke-linejoin="round" /><path d="M-19 -22 L10 -44 L15 -32 L-26 -6Z M-24 2 L22 -16 L28 -2 L-2 8Z" fill="#FFD45C" /><circle cy="-70" r="10" fill="#FF7467" />
      </g>);
    case 'straw': return (
      <g transform={`translate(120 ${top + 14})`}>
        <ellipse cy="2" rx="74" ry="15" fill="#E2A93B" /><ellipse cy="-2" rx="74" ry="14" fill="#F6CB62" /><path d="M-40 -4 C-40 -46 40 -46 40 -4 Q0 8 -40 -4Z" fill="#F6CB62" /><path d="M-40.500 -12 Q0 2 40.500 -12 L40 -2 Q0 11 -40 -2Z" fill="#E8453A" />
      </g>);
    case 'chef': return (
      <g transform={`translate(120 ${top + 8})`}>
        <path d="M-34 -14 C-66 -26 -48 -66 -24 -56 C-14 -78 18 -78 26 -56 C52 -64 64 -26 34 -14Z" fill="#fff" /><path d="M26 -56 C52 -64 64 -26 34 -14 L14 -14 C34 -24 36 -42 26 -56Z" fill="#DCE6F2" /><path d="M-34 -18 h68 v18 q-34 9 -68 0Z" fill="#F3F7FC" /><path d="M-34 -16 q34 7 68 0" fill="none" stroke="#C9D6E6" stroke-width="3" />
      </g>);
    case 'crown': return (
      <g transform={`translate(120 ${top + 10})`} stroke-linejoin="round">
        <path d="M-38 0 L-44 -40 L-20 -22 L0 -50 L20 -22 L44 -40 L38 0 Q0 10 -38 0Z" fill="#FFC533" stroke="#FFC533" stroke-width="6" /><path d="M-38 0 Q0 10 38 0 L39 -9 Q0 1 -39 -9Z" fill="#E09A12" /><circle cy="-14" r="7" fill="#E8453A" /><circle cx="-24" cy="-11" r="4.500" fill="#4DB6E2" /><circle cx="24" cy="-11" r="4.500" fill="#4DB6E2" />
      </g>);
    default: return null;
  }
}

// 별 모양 테두리
const starPath = (R, r) => `${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2, d = i % 2 ? r : R; return `${i ? 'L' : 'M'}${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}`; }).join(' ')}Z`;
const HEART = 'M0 23 C-36 1 -28 -23 -13 -22 C-5 -21 0 -16 0 -11 C0 -16 5 -21 13 -22 C28 -23 36 1 0 23Z';

function FaceItem({ id, kind, y }) {
  const eyes = [91, 149];
  switch (id) {
    case 'glasses': return (
      <g fill="none" stroke="#8A4B24" stroke-width="5" stroke-linecap="round"><path d={`M112 ${y + 3} Q120 ${y - 4} 128 ${y + 3} M69 ${y + 3} L50 ${y - 3} M171 ${y + 3} L190 ${y - 3}`} />{eyes.map((x) => <circle key={x} cx={x} cy={y + 6} r="22" fill="#fff" fill-opacity=".22" />)}</g>);
    case 'hearts': return (
      <g><path d={`M112 ${y} Q120 ${y - 6} 128 ${y} M68 ${y - 2} L50 ${y - 5} M172 ${y - 2} L190 ${y - 5}`} fill="none" stroke="#E23D6D" stroke-width="5" stroke-linecap="round" />{eyes.map((x) => <path key={x} d={HEART} transform={`translate(${x} ${y + 7}) scale(1.08)`} fill="#FF9DBB" fill-opacity=".5" stroke="#E23D6D" stroke-width="5" stroke-linejoin="round" />)}</g>);
    case 'shades': return (
      <g stroke-linejoin="round"><path d={`M108 ${y + 2} Q120 ${y - 5} 132 ${y + 2} M68 ${y - 1} L50 ${y - 4} M172 ${y - 1} L190 ${y - 4}`} fill="none" stroke="#F0A81C" stroke-width="6" stroke-linecap="round" />{eyes.map((x) => <g key={x} transform={`translate(${x} ${y + 7})`}><path d={starPath(27, 17)} fill="#2B2F63" stroke="#FFC533" stroke-width="7" /><path d="M-10 -3 l9 -9 M-7 5 l13 -13" stroke="#8C95DD" stroke-width="3" stroke-linecap="round" /></g>)}</g>);
    case 'mustache': return (
      <path transform={`translate(120 ${y + (kind === 'penguin' ? 39 : 31)}) scale(.86)`} d="M0 -3 C-8 -12 -21 -9 -27 0 C-31 6 -39 5 -42 -2 C-46 13 -28 20 -15 14 C-8 11 -3 8 0 4 C3 8 8 11 15 14 C28 20 46 13 42 -2 C39 5 31 6 27 0 C21 -9 8 -12 0 -3Z" fill="#6A4027" />);
    default: return null;
  }
}

// 옷마다 그리는 자리: 몸 위, 팔 앞, 턱 밑. 망토와 날개는 등 뒤에도 그린다
const PLACE = { apron: 'body', overalls: 'body', soccer: 'body', baseball: 'body', tube: 'front', wings: 'back' };
// 유니폼 소매: 팔 위쪽 절반을 덮는다
const SLEEVE = { soccer: ['#E8453A', '#C5342B', '#fff'], baseball: ['#F7FAFF', '#DCE5F3', '#2F6FC4'] };
const Sleeve = ({ x, y, fill, cuff }) => <g><path d={`M${x - 13} ${y + 2} V${y - 2} A13 21 0 0 1 ${x + 13} ${y - 2} V${y + 2}Z`} fill={fill} /><path d={`M${x - 11.5} ${y + 1} H${x + 11.5}`} stroke={cuff} stroke-width="4.500" stroke-linecap="round" /></g>;

function Wear({ id, neck, by, s, torso }) {
  switch (id) {
    case 'medal': return (
      <g><path d={`M88 ${neck - 1} L120 ${neck + 25} L152 ${neck - 1}`} fill="none" stroke="#4C62C9" stroke-width="9" stroke-linejoin="round" /><path d={`M88 ${neck - 1} L120 ${neck + 25} L152 ${neck - 1}`} fill="none" stroke="#fff" stroke-width="2.5" /><circle cx="120" cy={neck + 27} r="16" fill="#E09A12" /><circle cx="120" cy={neck + 26} r="15" fill="#FFC533" /><path d={starPath(9, 5)} transform={`translate(120 ${neck + 26})`} fill="#FFF3C4" stroke="#FFF3C4" stroke-width="2" stroke-linejoin="round" /></g>);
    case 'overalls': { const w = by - s.ry * 0.02, b = by - s.ry * 0.5; return (
      <g><g clip-path={`url(#${torso})`}><path d={`M60 ${w} Q120 ${w + 12} 180 ${w} V270 H60Z`} fill="#4A78C4" /><path d={`M150 ${w} Q168 ${w + 2} 180 ${w} V270 H138Z`} fill="#3A62A8" opacity=".6" /></g>
        <path d={`M92 ${neck} L99 ${b + 4} M148 ${neck} L141 ${b + 4}`} stroke="#3A62A8" stroke-width="8" stroke-linecap="round" /><path d={`M95 ${b} h50 l4 ${w - b + 8} h-58Z`} fill="#4A78C4" stroke="#4A78C4" stroke-width="4" stroke-linejoin="round" />
        <path d={`M106 ${b + 8} h28 v7 q0 9 -9 9 h-10 q-9 0 -9 -9Z`} fill="#6E98DC" /><circle cx="99" cy={b + 3} r="4.2" fill="#FFC533" /><circle cx="141" cy={b + 3} r="4.2" fill="#FFC533" /></g>); }
    case 'soccer': case 'baseball': {
      const ball = id === 'baseball', w = by + s.ry * 0.52, room = w - neck - 8, k = Math.min(1.3, room / 29), mid = w - room * 0.4, dip = neck + Math.min(26, 12 + room * 0.3), bx = 120 - s.rx - 13;
      return (
        <g>
          <g clip-path={`url(#${torso})`}>
            <rect x="60" y={neck - 10} width="120" height={w - neck + 10} fill={ball ? '#F7FAFF' : '#E8453A'} />
            <rect x="60" y={w} width="120" height="70" fill={ball ? '#E4EBF6' : '#2B3A78'} />
            {ball && <path d={[-45, -36, -27, -18, -9, 9, 18, 27, 36, 45].map((d) => `M${120 + d} ${neck - 10} V270`).join(' ')} stroke="#8FB0E4" stroke-width="1.8" />}
            {!ball && <path d={`M${120 - s.rx + 7} ${neck - 10} V270 M${120 + s.rx - 7} ${neck - 10} V270`} stroke="#fff" stroke-width="5" />}
            <path d={`M${120 + s.rx * 0.55} ${neck - 10} q12 ${s.ry} -6 ${s.ry * 2} h70 V${neck - 10}Z`} fill="#1D2A5C" opacity=".13" />
            <path d={`M120 ${w + 6} V270`} stroke={ball ? '#B9C8E0' : '#1D2A5C'} stroke-width="3" />
            {ball && <g><path d={`M120 ${neck} V${w}`} stroke="#2F6FC4" stroke-width="3" /><rect x="60" y={w - 3} width="120" height="7" fill="#23305E" /><rect x="114" y={w - 4} width="12" height="9" rx="2.5" fill="#FFC533" /></g>}
          </g>
          <path d={`M94 ${neck - 2} Q120 ${dip} 146 ${neck - 2}`} fill="none" stroke={ball ? '#2F6FC4' : '#fff'} stroke-width={room < 20 ? 4 : 6} />
          {ball
            ? <g transform={`translate(${120 + s.rx * 0.42} ${mid}) scale(${k * 0.62})`}>{starMark(0)}</g>
            : <path transform={`translate(120 ${mid}) scale(${k})`} d="M-6.500 -8 H6 L-1.500 8.500" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />}
          <circle cx={bx} cy="249" r="12" fill="#fff" stroke={ball ? '#D5DDEA' : '#23254A'} stroke-width="2" />
          {ball
            ? <path d={`M${bx - 8} 241 q6 8 0 16 M${bx + 8} 241 q-6 8 0 16`} fill="none" stroke="#E8453A" stroke-width="2.2" stroke-linecap="round" />
            : <g><path d={`M${bx} 244 l5 3.600 l-1.900 5.800 h-6.200 l-1.900 -5.800Z`} fill="#23254A" /><path d={`M${bx} 244 V238 M${bx + 5} 247.600 l6 -2 M${bx + 3.1} 253.400 l3.600 5 M${bx - 3.1} 253.400 l-3.600 5 M${bx - 5} 247.600 l-6 -2`} stroke="#23254A" stroke-width="2" /></g>}
        </g>);
    }
    case 'tube': { const r = s.rx + 14, a = by + s.ry * 0.3, front = `M${120 - r} ${a} A${r} 17 0 0 0 ${120 + r} ${a}`; return (
      <g fill="none" stroke-linecap="round"><path d={front} stroke="#D9443A" stroke-width="25" /><path d={front} stroke="#FF6B5E" stroke-width="21" /><path d={front} stroke="#fff" stroke-width="21" stroke-linecap="butt" stroke-dasharray="20 24" stroke-dashoffset="-14" /><path d={`M${120 - r + 2} ${a - 5} A${r} 17 0 0 0 ${120 - r * 0.3} ${a + 11}`} stroke="#fff" stroke-width="3.5" opacity=".55" /></g>); }
    case 'wings': { const a = by - s.ry * 0.25, x = 120 - s.rx; const wing = <g><path d={`M${x + 16} ${a + 4} C${x - 6} ${a - 42} ${x - 52} ${a - 48} ${x - 60} ${a - 26} C${x - 68} ${a - 8} ${x - 56} ${a + 4} ${x - 46} ${a + 6} C${x - 54} ${a + 18} ${x - 40} ${a + 28} ${x - 28} ${a + 24} C${x - 28} ${a + 38} ${x - 4} ${a + 38} ${x + 18} ${a + 24}Z`} fill="#fff" stroke="#BFD0E8" stroke-width="3.5" stroke-linejoin="round" /><path d={`M${x - 46} ${a + 6} Q${x - 28} ${a + 8} ${x - 14} ${a - 2} M${x - 28} ${a + 24} Q${x - 14} ${a + 22} ${x - 4} ${a + 12}`} fill="none" stroke="#BFD0E8" stroke-width="3.5" stroke-linecap="round" /></g>; return <g>{wing}<g transform="translate(240 0) scale(-1 1)">{wing}</g></g>; }
    case 'scarf': return (
      <g><path d={`M134 ${neck + 4} l20 -2 l6 44 l-20 5Z`} fill="#2F8F5B" stroke="#2F8F5B" stroke-width="5" stroke-linejoin="round" /><path d={`M70 ${neck - 6} Q120 ${neck + 26} 170 ${neck - 6} Q176 ${neck + 8} 164 ${neck + 13} Q120 ${neck + 34} 76 ${neck + 13} Q64 ${neck + 8} 70 ${neck - 6}Z`} fill="#46B277" /><path d={`M92 ${neck + 5} l-3 13 M120 ${neck + 9} v14 M148 ${neck + 5} l3 13`} stroke="#EAF7D8" stroke-width="6" stroke-linecap="round" /></g>);
    case 'bowtie': return (
      <g transform={`translate(120 ${neck + 8})`} stroke-linejoin="round"><path d="M0 0 L-24 -13 L-24 13Z M0 0 L24 -13 L24 13Z" fill="#4C62C9" stroke="#4C62C9" stroke-width="7" /><g fill="#fff"><circle cx="-18" cy="-3" r="2.600" /><circle cx="-15" cy="6" r="2.600" /><circle cx="18" cy="-3" r="2.600" /><circle cx="15" cy="6" r="2.600" /></g><rect x="-7" y="-8" width="14" height="16" rx="5" fill="#7488E6" /></g>);
    case 'apron': return (
      <g><path d={`M94 ${neck + 2} L98 ${by - 10} M146 ${neck + 2} L142 ${by - 10}`} stroke="#E8453A" stroke-width="6" /><path d={`M96 ${by - s.ry * 0.42} h48 l4 ${s.ry * 0.36} q16 4 17 14 l-5 ${s.ry * 0.72} q-40 12 -80 0 l-5 -${s.ry * 0.72} q1 -10 17 -14Z`} fill="#FF7467" stroke="#FF7467" stroke-width="4" stroke-linejoin="round" /><path d={`M102 ${by + s.ry * 0.22} h36 v11 q0 9 -9 9 h-18 q-9 0 -9 -9Z`} fill="#FFE4DE" /></g>);
    case 'cape': return (
      <g><path d={`M78 ${neck - 2} Q120 ${neck + 22} 162 ${neck - 2} L158 ${neck + 10} Q120 ${neck + 32} 82 ${neck + 10}Z`} fill="#C92F27" /><g transform={`translate(120 ${neck + 17}) scale(.95)`}>{starMark(2)}</g></g>);
    default: return null;
  }
}

export function Buddy({ kind = 'rabbit', stage = 1, hat = '', wear = '', face = '', happy = false, tight = false, label, class: cls = '', ...svg }) {
  const [uid] = useState(() => `b${serial++}`);
  const c = SKIN[kind] ?? SKIN.rabbit;
  const s = SIZE[stage] ?? SIZE[1];
  const by = 256 - s.ry;
  const y = by - s.ry - 34;
  const neck = y + 56;
  const arm = by - s.ry * 0.2;
  // tight: 머리 위 빈 곳을 잘라 낸다 (모자나 토끼 귀만큼은 남긴다)
  const above = Math.max(kind === 'rabbit' ? 86 : 32, hat ? TALL[hat] ?? 72 : 0);
  const top = tight ? Math.round(260 - s.k * (260 - (y - 62 - above))) - 6 : -6;
  return (
    <svg viewBox={`0 ${top} 240 ${274 - top}`} class={`buddy ${cls}`} role="img" aria-label={label ?? '캐릭터'} {...svg}>
      <defs>
        <clipPath id={`${uid}h`}><ellipse cx="120" cy={y} rx="74" ry="62" /></clipPath>
        <clipPath id={`${uid}t`}><ellipse cx="120" cy={by} rx={s.rx} ry={s.ry} /></clipPath>
      </defs>
      <ellipse cx="122" cy="260" rx={62 * s.k} ry="9" fill="#5B2A12" opacity=".2" />
      <g transform={`translate(120 260) scale(${s.k}) translate(-120 -260)`}>
        <g class="bob">
          <Tail kind={kind} by={by} c={c} />
          {PLACE[wear] === 'back' && <Wear id={wear} neck={neck} by={by} s={s} />}
          {wear === 'baseball' && <g transform={`translate(114 ${by + 4}) rotate(-64)`}><path d="M-3.500 0 L-4 -40 C-5 -60 -9 -68 -9 -90 Q-9 -101 0 -101 Q9 -101 9 -90 C9 -68 5 -60 4 -40 L3.500 0Z" fill="#D99A55" /><path d="M2 -40 C4 -60 6 -70 5 -96 Q9 -96 9 -90 C9 -68 5 -60 4 -40Z" fill="#B87A3A" /></g>}
          {wear === 'cape' && <path d={`M82 ${neck} C60 ${by} 50 ${by + s.ry - 8} 46 ${by + s.ry - 2} Q84 ${by + s.ry + 10} 120 ${by + s.ry - 2} Q156 ${by + s.ry + 10} 194 ${by + s.ry - 2} C190 ${by + s.ry - 8} 180 ${by} 158 ${neck}Z`} fill="#E8453A" />}
          <g fill={c.foot}><ellipse cx="98" cy="252" rx="19" ry="10" /><ellipse cx="142" cy="252" rx="19" ry="10" /></g>
          <ellipse cx="120" cy={by} rx={s.rx} ry={s.ry} fill={c.base} />
          <g clip-path={`url(#${uid}t)`}>
            <ellipse cx="117" cy={by + 7} rx={s.rx * 0.68} ry={s.ry * 0.92} fill={c.belly} />
            <path d={`M${120 + s.rx * 0.6} ${by - s.ry} q30 ${s.ry} -10 ${s.ry * 2.1} h60 v-${s.ry * 2.2}Z`} fill={c.shade} opacity=".5" />
          </g>
          {stage >= 2 && <g transform={`translate(117 ${by + s.ry * 0.36}) scale(${stage === 2 ? 0.85 : stage === 3 ? 1.1 : 1.35})`}>{starMark(stage === 4 ? 2 : stage === 3 ? 1 : 3)}</g>}
          {PLACE[wear] === 'body' && <Wear id={wear} neck={neck} by={by} s={s} torso={`${uid}t`} />}
          <g fill={c.base} class="arms">
            <ellipse cx={120 - s.rx - 2} cy={arm} rx="12" ry="21" transform={`rotate(${happy ? 140 : 32} ${120 - s.rx + 4} ${arm - 12})`} />
            <ellipse cx={120 + s.rx + 2} cy={arm} rx="12" ry="21" fill={c.shade} transform={`rotate(${happy ? -140 : -32} ${120 + s.rx - 4} ${arm - 12})`} />
            {SLEEVE[wear] && <g>
              <g transform={`rotate(${happy ? 140 : 32} ${120 - s.rx + 4} ${arm - 12})`}><Sleeve x={120 - s.rx - 2} y={arm} fill={SLEEVE[wear][0]} cuff={SLEEVE[wear][2]} /></g>
              <g transform={`rotate(${happy ? -140 : -32} ${120 + s.rx - 4} ${arm - 12})`}><Sleeve x={120 + s.rx + 2} y={arm} fill={SLEEVE[wear][1]} cuff={SLEEVE[wear][2]} /></g>
            </g>}
          </g>
          {PLACE[wear] === 'front' && <Wear id={wear} neck={neck} by={by} s={s} />}
          <g class="head">
            <Ears kind={kind} y={y} c={c} />
            <ellipse cx="120" cy={y} rx="74" ry="62" fill={c.base} />
            <g clip-path={`url(#${uid}h)`}>
              <path d={`M176 ${y - 62} q22 78 -58 128 h90 v-130Z`} fill={c.shade} opacity=".5" />
              <ellipse cx="84" cy={y - 42} rx="24" ry="9" fill="#fff" opacity=".28" transform={`rotate(-24 84 ${y - 42})`} />
            </g>
            <Face kind={kind} y={y} c={c} happy={happy} />
            {wear && !PLACE[wear] && <Wear id={wear} neck={neck} by={by} s={s} />}
            <FaceItem id={face} kind={kind} y={y} />
            <Hat id={hat} top={y - 62} />
          </g>
          {stage === 4 && <g class="twinkle"><g transform="translate(24 96) scale(.8)">{starMark(2)}</g><g transform="translate(218 74) scale(.65)">{starMark(0)}</g><g transform="translate(212 178) scale(.55)">{starMark(1)}</g></g>}
        </g>
      </g>
    </svg>
  );
}
