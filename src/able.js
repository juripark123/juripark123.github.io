// 베타마다 다른 모험 능력: 속도, 눈(찾기), 힘(튼튼함). 하나에 1~5점
// 저장하지 않고 타고난 모습과 성격에서 계산한다. 그래서 예전 저장의 베타에게도 바로 있고, 새끼는 부모를 닮는다. 친해지면(친밀도 30) 조금씩 오른다
const Able = (() => {
  const LIST = [['speed', '속도', '물속에서 빨라요'], ['eye', '눈', '재료와 베타를 잘 찾아요'], ['grit', '힘', '물살에 덜 밀리고 덜 아파요']];
  const TAIL = { plakat: 1.1, hmpk: .8, spade: .5, delta: 0, veil: -.2, crown: 0, comb: 0, round: .3, half: -.5, sun: -.8, rose: -1 };   // 지느러미가 짧을수록 빠르다
  const TEMPER = { brave: { speed: .5, grit: .4 }, curious: { eye: 1 }, shy: { eye: .5, speed: .3, grit: -.4 }, calm: { grit: .9, speed: -.3 }, glut: { eye: .4, grit: .4, speed: -.3 } };
  const roll = (f, n) => { let h = 2166136261 ^ n; for (const c of String(f.id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296 * 2.6 - 1.3; };   // 형제끼리도 조금씩 다르게
  // 물길 달리기로 몸을 풀면 그날 하루 능력이 1씩 오른다. f.warm = [날, 별]. 별이 많을수록 더 여러 가지가 오른다
  const warmed = f => f && f.warm && typeof Core !== 'undefined' && Core.S && f.warm[0] === Core.S.day ? LIST.slice(0, f.warm[1]).map(x => x[0]) : [];
  function of(f) {
    const t = Genes.traits(f), m = TEMPER[f.temper] || {}, near = f.love >= 30 ? .5 : 0, big = t.size === 'G' ? 2 : 0, out = {
      speed: (TAIL[t.tail] || 0) - .3 * big - (t.len === 'short' ? .8 : 0) - (t.dbl === '2' ? .2 : 0),
      eye: t.eyes === 'big' ? .6 : 0,
      grit: .6 * big + (f.wild ? .6 : 0) - (t.len === 'short' ? .3 : 0) };
    LIST.forEach(([k], i) => { out[k] = Math.max(1, Math.min(5, Math.round(2.6 + out[k] + (m[k] || 0) + near + roll(f, i + 1)))) + (warmed(f).includes(k) ? 1 : 0); out[k] = Math.min(5, out[k]); }); return out;
  }
  const get = (f, k) => f ? of(f)[k] : 3;
  // 모험을 다녀온 다음 날은 쉰다. 다녀온 그날에 한 번 더 나서는 것은 된다. f.went: 마지막으로 다녀온 날, f.trips: 그날 다녀온 횟수
  const resting = f => f.went != null && f.went === Core.S.day - 1;
  const fit = f => !Health.sick(f) && !resting(f);
  const went = f => { const d = Core.S.day; f.trips = f.went === d ? (f.trips || 1) + 1 : 1; f.went = d; if (typeof Stress !== 'undefined') Stress.trip(f); };
  // 능력의 그림: 속도는 물살을 가르는 지느러미, 눈은 큰 눈, 힘은 둥근 방패
  const ART = { speed: 'swift', eye: 'sight', grit: 'sturdy' }, mark = (k, w = 22) => { const c = el('canvas', { width: w * 2, height: w * 2, style: `width:${w}px;height:${w}px;flex:none` }); Scenes.late(c, g => { g.clearRect(0, 0, w * 2, w * 2); g.translate(w, w); Pics.draw(g, ART[k], w * 1.9); }); return c; };
  const word = k => LIST.find(x => x[0] === k)[1];
  const bars = (f, like) => { const v = of(f); return el('span', { class: 'able', role: 'img', 'aria-label': LIST.map(([k, n]) => `${n} ${v[k]}`).join(', ') }, LIST.map(([k, n]) => el('span', { class: k === like ? 'like' : '' }, mark(k, 17), el('b', {}, n), el('i', {}, Array.from({ length: 5 }, (_, i) => el('u', { class: i < v[k] ? 'on' : '' })))))); };
  // 베타 창에 놓는 카드
  const card = f => el('div', { class: 'note' }, el('div', { class: 'row' }, pict('boat'), el('b', { class: 'grow' }, '모험 능력'), resting(f) ? el('span', { class: 'row muted' }, pict('moon'), '오늘은 쉬어요') : warmed(f).length ? el('span', { class: 'row muted' }, pict('shine'), '오늘 몸이 풀렸어요') : null), bars(f), Easy.more(...LIST.map(x => `${x[1]}: ${x[2]}`)));
  return { LIST, warmed, of, get, resting, fit, went, word, mark, bars, card };
})();
if (typeof module !== 'undefined') module.exports = Able;
