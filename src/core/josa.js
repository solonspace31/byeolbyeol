// 한글 받침이나 숫자 읽는 소리에 맞춰 조사를 고른다: josa('콩콩이', '은', '는') → '콩콩이는'
const DIGIT = { 0: 1, 1: 1, 2: 0, 3: 1, 4: 0, 5: 0, 6: 1, 7: 1, 8: 1, 9: 0 };
export function josa(word, closed, open) {
  const c = String(word).at(-1) ?? '';
  const code = c.charCodeAt(0) - 0xac00;
  const has = code >= 0 && code < 11172 ? code % 28 > 0 : DIGIT[c] === 1;
  return `${word}${has ? closed : open}`;
}
