// 눈에 보이는 빛깔. 유전자가 아니라 화면에 그려진 그림에서 몸과 지느러미의 빛깔을 따로 잰다.
// 가게 손님, 상인의 주문, 유리 공방이 모두 이것으로 고르므로 보이는 것과 맞는 것이 언제나 같다
const See = (() => {
  // 이름, 꾸미는 말, 그 이름으로 치는 빛깔의 폭
  const HUES = { red: ['빨강', '빨간빛', ['#b3152a', '#ea4a55']], orange: ['주황', '주황빛', ['#e8621c', '#f2a05c']], yellow: ['노랑', '노란빛', ['#eeb61e', '#f7de80']], green: ['초록', '초록빛', ['#4f8a3c', '#9ab84f']], blue: ['파랑', '파란빛', ['#2348d2', '#1fa3b5', '#8db2d8']], violet: ['보라', '보랏빛', ['#6a3fa6', '#b39ad8']],
    pink: ['분홍', '분홍빛', ['#e88aa4', '#f5c3cc']], brown: ['갈색', '갈색빛', ['#55301e', '#9a6442']], black: ['검정', '검은빛', ['#1d1a24', '#474650']], white: ['하양', '하얀빛', ['#ffffff', '#dfe3e6']] };
  const KEYS = Object.keys(HUES), PART = { cb: '몸', cf: '지느러미' }, W = 132, H = 98, SHOW = .15, CLEAR = .36, memo = new Map();
  // 화면의 색 하나 -> 이름. 가운데 회색은 어느 이름도 아니다
  function name(r, g, b) {
    const M = Math.max(r, g, b), c = (M - Math.min(r, g, b)) / 255, y = (r * .3 + g * .6 + b * .1) / 255; let h = 0; if (c) h = 60 * (M === r ? ((g - b) / c / 255 + 6) % 6 : M === g ? (b - r) / c / 255 + 2 : (r - g) / c / 255 + 4);
    if (y < .15 || c < .2 && y < .34) return 'black'; if (c < .11) return y < .4 ? 'black' : y > .66 ? 'white' : ''; if (c < .2 && y > .76) return 'white';
    if (h < 14 || h >= 342) return c < .45 && y > .56 ? 'pink' : c < .4 && y < .4 && h > 4 && h < 14 ? 'brown' : 'red';
    if (h < 40) return y < .4 || c < .4 && y < .56 ? 'brown' : c < .3 && y > .74 ? 'white' : 'orange';
    if (h < 66) return y < .36 ? 'brown' : c < .24 && y > .7 ? 'white' : 'yellow';
    if (h < 160) return 'green'; if (h < 246) return 'blue'; if (h < 304) return 'violet'; return c > .4 && y < .5 ? 'red' : 'pink';
  }
  const pixels = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  // { cb: { 빛깔: 몫 }, cf: {...} }. 몫은 그 자리에서 차지하는 넓이(0~1)
  // 쉬는 틈에 잴 때는 그림 두 장을 한 장씩 나눠 그린다(half 먼저, of가 나머지). 느린 폰에서 끊김이 반으로 준다
  const keyOf = f => [View.style, Object.values(f.g).join(), f.sex, f.fin, f.tint, f.pt.seed, f.turn || 0, JSON.stringify(f.x || 0), Feed.level(f)].join('|'), wellOf = f => ({ ...f, ill: null, cared: Core.S.day }), shot = f => pixels(View.snap({ ...wellOf(f), id: 'see:' + f.id }, W, H));
  let first = null; const half = f => { const key = keyOf(f); if (!memo.has(key)) first = [key, shot(f)]; };
  function of(f) {
    const key = keyOf(f); if (memo.has(key)) return memo.get(key);
    const well = wellOf(f), real = first && first[0] === key ? first[1] : shot(f), m = { ...well, id: 'map:' + f.id }, lk = View.lookOf(m), A = [1, 0, 0], B = [0, 0, 1];   // 몸은 빨강, 지느러미는 파랑으로 칠한 같은 그림으로 자리를 가린다
    Object.assign(lk, { pig: A, irid: A, finc: B, ink1: B, ink2: B, edgec: B, dots: B, shine: 0, finShine: 0, metal: 0, pat: 0, finp: 0, face: 0, pine: 0, cello: false, glass: false, solid: 1, coat: [...A, 1, ...A, 0, ...A, 0] });
    const map = pixels(View.snap(m, W, H)), n = { cb: 0, cf: 0 }, out = { cb: {}, cf: {} };
    for (let i = 0; i < real.length; i += 4) {
      if (real[i + 3] < 110 || map[i + 3] < 110) continue; const d = map[i] - map[i + 2]; if (Math.abs(d) < 60) continue; const k = d > 0 ? 'cb' : 'cf', x = name(real[i], real[i + 1], real[i + 2]); n[k]++;
      if (x) out[k][x] = (out[k][x] || 0) + 1;
    }
    for (const k of ['cb', 'cf']) for (const v in out[k]) out[k][v] /= n[k];
    if (memo.size > 300) memo.delete(memo.keys().next().value); memo.set(key, out); first = null; return out;
  }
  const share = (f, k, v) => of(f)[k][v] || 0;
  Genes.lookBy((f, L) => L.every(([V, n]) => { if (V === 'kinds') return new Set([...list(f, 'cb'), ...list(f, 'cf')]).size >= n; const s = V.reduce((a, v) => a + share(f, 'cb', v), 0); return n < 0 ? s <= -n : s >= n; }));   // 카드의 shown: 몸에서 그 빛깔들이 차지하는 몫이 n을 넘어야 한다. n이 0보다 작으면 -n까지만. 'kinds'는 몸과 지느러미에서 보이는 빛깔의 가짓수
  const has = (f, k, v) => share(f, k, v) >= SHOW, clear = (f, k, v) => share(f, k, v) >= CLEAR;             // 빛깔 점이 있으면 맞고, 손님은 뚜렷한 빛깔만 찾는다
  const list = (f, k) => Object.entries(of(f)[k]).filter(([, n]) => n >= SHOW).sort((a, b) => b[1] - a[1]).map(([v]) => v);
  const main = (f, k) => list(f, k)[0] || '';                      // 가장 넓은 빛깔
  // 빛깔 점. 그 이름으로 치는 색들이 한 점 안에 들어 있다
  const dot = v => { const L = HUES[v][2], n = L.length; return el('i', { class: 'hue', role: 'img', 'aria-label': HUES[v][0], style: `background:linear-gradient(115deg,${L.map((c, i) => `${c} ${i / n * 100}% ${(i + 1) / n * 100}%`).join(',')})` }); };
  const dots = (f, k, v) => el('span', { class: 'hues', 'aria-label': `${PART[k]} 빛깔` }, el('small', {}, PART[k]), list(f, k).map(x => { const d = dot(x); if (x === v) d.classList.add('hit'); return d; }));
  const label = (k, v) => `${PART[k]} ${HUES[v][0]}`, say = (k, v) => `${PART[k]}에 ${HUES[v][1]}이 있는`;
  // 찾는 빛깔의 그림: 그 자리만 색이 있고 나머지는 회색
  function art(k, v, w = 84, h = 62) {
    const f = { ...BookArt.sampleOf({ id: 'see', need: { tail: 'half', pig: 'orange' } }), id: 'hue:' + k + v }, lk = View.lookOf(f), c = HUES[v][2][0], C = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), N = [.66, .67, .68], a = k === 'cb' ? C : N, b = k === 'cf' ? C : N;
    Object.assign(lk, { pig: a, irid: a, finc: b, ink1: b, ink2: b, shine: 0, finShine: 0, metal: 0 }); const c1 = View.picture(f, w, h); c1.setAttribute('aria-label', label(k, v)); return el('div', { class: 'tank' }, c1);
  }
  return { HUES, KEYS, PART, name, half, of, share, has, clear, list, main, dot, dots, label, say, art };
})();
