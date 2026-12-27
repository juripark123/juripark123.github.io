// 비슷한 꼬리를 나란히 견준다: 같은 몸 크기로 활짝 편 두 꼬리와, 한쪽 위에 다른 쪽의 테두리를 겹친 그림
const Alike = (() => {
  // 가장 헷갈리는 짝. 앞이 칠한 꼬리, 뒤가 선으로 겹치는 꼬리
  const PAIRS = [['delta', 'half'], ['plakat', 'hmpk'], ['comb', 'crown'], ['half', 'sun'], ['veil', 'spade'], ['half', 'rose'], ['comb', 'sun']];
  const SAY = {
    delta: '활짝 펴도 반달보다 좁아요', half: '활짝 펴면 반달 모양이에요', plakat: '짧고 부채처럼 좁아요', hmpk: '짧지만 반달처럼 펴져요', comb: '반달보다 좁고 끝이 얕게 갈라져요', crown: '살이 길게 삐죽해요',
    sun: '반달로 펴지고 끝이 갈라져요', veil: '길게 아래로 늘어져요', spade: '가운데 끝이 뾰족해요', rose: '꽃잎처럼 겹겹이 주름져요',
  };
  const of = v => { const own = PAIRS.find(p => p[1] === v) || PAIRS.find(p => p[0] === v); return own || null; };
  const VIEW = { l: 20, r: 465, up: 238, dn: 238, same: 1 }, ROOT = 352;            // 꼬리가 시작하는 자리(몸 그림의 가로 자리)
  const fishOf = v => BookArt.sampleOf({ id: 'alike:' + v, need: { tail: v, pig: 'orange' } });
  const dup = (s, draw) => { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; draw(c.getContext('2d'), c.width, c.height); return c; };
  // 등과 배 지느러미를 뺀 꼬리만
  function only(v, w, h) {
    const s = View.snap(fishOf(v), w, h, { flare: 1, zoom: VIEW, part: { fins: .02 } }), k = Math.min(w / (VIEW.r - VIEW.l), h / (VIEW.up + VIEW.dn)) * s.width / w, x = s.width / 2 + (ROOT - (VIEW.l + VIEW.r) / 2) * k;
    return dup(s, g => { g.beginPath(); g.rect(0, 0, x, s.height); g.clip(); g.drawImage(s, 0, 0); });
  }
  // 나머지는 옅게 두고 꼬리만 또렷하게
  function art(v, w, h, over) {
    const all = View.snap(fishOf(v), w, h, { flare: 1, zoom: VIEW }), tail = only(v, w, h);
    return dup(all, (g, W, H) => { g.globalAlpha = .26; g.drawImage(all, 0, 0); g.globalAlpha = 1; g.drawImage(tail, 0, 0); if (over) g.drawImage(ring(only(over, w, h)), 0, 0); });
  }
  function ring(s) {
    const r = Math.max(1, Math.round(s.width / 110)); return dup(s, (g, W, H) => { for (const [x, y] of [[r, 0], [-r, 0], [0, r], [0, -r]]) g.drawImage(s, x, y); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1d3f4a'; g.fillRect(0, 0, W, H); });
  }
  const name = v => Genes.nameOf('tail', v), tank = c => { c.className = 'pic'; return el('div', { class: 'tank' }, c); };
  function open(v) {
    const p = of(v); if (!p) return; const [a, b] = p;
    sheet('비슷한 꼬리', [el('div', { class: 'two alike' }, p.map(x => el('div', { class: 'fishcard' + (x === v ? ' mine' : '') }, tank(art(x, 160, 150)), el('b', {}, name(x)), el('span', {}, SAY[x])))),
      el('div', { class: 'note alikeover' }, tank(art(a, 160, 150, b)), el('span', {}, el('b', {}, '겹쳐 보기'), el('span', {}, `칠한 꼬리는 ${name(a)}`), el('span', {}, `선은 ${name(b)}`)))], { ic: 'mirror', tap: 1 });
  }
  // 이미 있는 꼬리 그림 칸을 눌러 볼 수 있게 한다
  function link(cell, v, tag) {
    if (!of(v)) return cell; cell.classList.add('cmp'); cell.setAttribute('role', 'button'); cell.tabIndex = 0; cell.setAttribute('aria-label', `${name(v)}. 비슷한 꼬리와 견주기`); if (tag) cell.append(el('span', { class: 'vs' }, '견주기'));
    const go = e => { e.stopPropagation(); Sound.tap(); open(v); }; cell.addEventListener('click', go); cell.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } }); return cell;
  }
  return { PAIRS, SAY, of, open, link };
})();
