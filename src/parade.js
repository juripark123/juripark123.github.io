// 축제 등불 줄. 네 등불을 모두 켠 뒤 등불 축제까지, 하루에 하나씩 우리 집 베타의 빛깔로 종이 등불을 건다. 바탕색마다 하나. 걸어 둔 등불은 마을에 보이고 축제 밤에 물 위를 흘러간다
// S.parade = { 바탕색: { f: 베타 번호, name, day } }, S.today.paper = 오늘 걸었음
const Parade = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, DAY = Core.YEAR + 1, pigs = () => Genes.LOCI.pig.a.map(a => a[0]), hung = () => S().parade || {}, hue = f => Genes.traits(f).pig;
  const on = () => { const s = S(); return !!s && s.mode === 'story' && s.act === 3 && s.day < DAY && !!s.lanterns && s.lanterns.every(Boolean); };
  const left = () => DAY - S().day, count = () => pigs().filter(p => hung()[p]).length, lack = () => pigs().filter(p => !hung()[p]), full = () => !lack().length;
  const fits = p => S().fish.filter(f => !f.family && !hung()[hue(f)] && (!p || hue(f) === p)), ready = () => on() && !S().today.paper && fits().length > 0;
  // 모자란 빛깔이 나올 수 있는 짝. 숨은 유전자는 알려 주지 않고, 아는 확률이나 부모의 겉모습으로만 고른다
  function pair(p) {
    const s = S(); if (!Core.penFree() || s.opened || Core.stage() === 3 || s.coin < Core.fee()) return null;
    const want = p ? [p] : lack().filter(x => !fits(x).length), L = s.fish.filter(f => !f.family && Core.ready(f) && !Health.sick(f)); let b = null;
    for (const m of L) if (m.sex === 'm') for (const f of L) if (f.sex === 'f') { const o = Core.predict(m, f).find(o => o.k === 'pig'); for (const x of o.odds) if (want.includes(x.id)) { const v = o.sure ? x.p : .2; if (v > 0 && (!b || v > b.v)) b = { m, f, v, pig: x.id }; } } return b;
  }
  // 종이 등불 하나. (x, y)는 매단 자리, n은 너비. f가 있으면 그 베타가 비친다
  const lamps = new Map(), tinted = (n, c) => {                   // 흰 종이 등불 그림에 베타의 빛깔을 물들인다
    const a = Pics.art('paper'); if (!a) return a; const px = View.style === 'px', D = px ? .5 : 2, key = [View.style, Math.round(n), c].join(); let o = lamps.get(key); if (o) return o;
    o = document.createElement('canvas'); o.width = Math.max(4, Math.round(n * D)); o.height = Math.max(4, Math.round(n * 1.2 * D)); const q = o.getContext('2d'), all = () => q.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, o.width, o.height); q.imageSmoothingQuality = 'high'; all(); q.globalCompositeOperation = 'multiply'; q.fillStyle = c; q.fillRect(0, o.height * .08, o.width, o.height * .84); q.globalCompositeOperation = 'destination-in'; all(); q.globalCompositeOperation = 'source-over'; if (px) Pics.hard(o); if (lamps.size > 60) lamps.clear(); lamps.set(key, o); return o;
  };
  function paper(g, x, y, n, pig, f, { off = 0, glow = 1 } = {}) {
    const px = View.style === 'px', c = PIG[pig] || '#e8b45a', h = n * 1.12, w = n, ink = px ? '#22303f' : 'rgba(74,52,34,.8)'; g.save(); g.translate(x, y);
    if (!off && glow) { const r = n * 1.05, q = g.createRadialGradient(0, h * .6, n * .2, 0, h * .6, r); q.addColorStop(0, `rgba(255,214,120,${.55 * glow})`); q.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = q; g.fillRect(-r, h * .6 - r, r * 2, r * 2); }
    const shape = () => { g.beginPath(); if (px) { const s = Math.max(1, Math.round(n / 14)); g.moveTo(-w / 2 + s * 2, h * .1); g.lineTo(w / 2 - s * 2, h * .1); g.lineTo(w / 2 - s * 2, h * .1 + s); g.lineTo(w / 2, h * .1 + s); g.lineTo(w / 2, h - s); g.lineTo(w / 2 - s * 2, h - s); g.lineTo(w / 2 - s * 2, h); g.lineTo(-w / 2 + s * 2, h); g.lineTo(-w / 2 + s * 2, h - s); g.lineTo(-w / 2, h - s); g.lineTo(-w / 2, h * .1 + s); g.lineTo(-w / 2 + s * 2, h * .1 + s); g.closePath(); } else { g.moveTo(-w * .34, h * .1); g.lineTo(w * .34, h * .1); g.bezierCurveTo(w * .56, h * .3, w * .56, h * .8, w * .34, h); g.lineTo(-w * .34, h); g.bezierCurveTo(-w * .56, h * .8, -w * .56, h * .3, -w * .34, h * .1); g.closePath(); } };
    shape(); g.lineJoin = 'round'; g.lineWidth = Math.max(1, n * (px ? .05 : .03));
    if (off && tinted(n, c)) { g.globalAlpha = .38; g.imageSmoothingEnabled = !px; g.drawImage(tinted(n, c), -w / 2, -h * .03, w, n * 1.2); g.restore(); return; }   // 아직 안 건 빛깔: 같은 초롱을 흐리게
    if (off) { g.globalAlpha = .5; g.fillStyle = c; g.fill(); g.globalAlpha = 1; g.setLineDash([n * .09, n * .07]); g.strokeStyle = ink; g.stroke(); g.restore(); return; }
    const art = tinted(n, c); if (art === 0) return g.restore(); if (art) { g.imageSmoothingEnabled = !px; g.drawImage(art, -w / 2, -h * .03, w, n * 1.2); const q = g.createRadialGradient(0, h * .52, 0, 0, h * .52, w * .42); q.addColorStop(0, 'rgba(255,250,228,.95)'); q.addColorStop(.6, 'rgba(255,242,206,.55)'); q.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = q; g.fillRect(-w * .42, h * .52 - w * .42, w * .84, w * .84); if (f && n > 40) g.drawImage(View.snap(f, 120, 90), -w * .45, h * .53 - w * .3375, w * .9, w * .675); return g.restore(); }
    g.fillStyle = c; g.fill(); g.save(); shape(); g.clip(); const q = g.createRadialGradient(0, h * .56, 0, 0, h * .56, w * .62); q.addColorStop(0, 'rgba(255,248,222,.97)'); q.addColorStop(.62, 'rgba(255,240,200,.8)'); q.addColorStop(1, 'rgba(255,226,160,.12)'); g.fillStyle = q; g.fillRect(-w, 0, w * 2, h * 1.1);
    if (f) { const k = n > 40 ? w * .94 : 0; if (k) { g.imageSmoothingEnabled = !px; g.drawImage(View.snap(f, 120, 90), -k / 2, h * .56 - k * .375, k, k * .75); } } g.restore();
    g.strokeStyle = ink; shape(); g.stroke(); g.fillStyle = px ? '#8a4a2a' : '#a5673c'; for (const Y of [.02, .97]) { g.fillRect(-w * .3, h * Y, w * .6, h * .1); if (n > 24) g.strokeRect(-w * .3, h * Y, w * .6, h * .1); } g.restore();
  }
  const fishOf = r => r && Core.byId(r.f);
  const thumb = (p, r) => { const c = el('canvas', { width: 128, height: 148, style: 'width:64px;height:74px;display:block' }); return Scenes.late(c, g => paper(g, 64, 4, 108, p, fishOf(r), { off: !r, glow: 0 })); };
  function hang(f, done) {
    const s = S(), p = hue(f); if (!on() || s.today.paper || hung()[p]) return; (s.parade = s.parade || {})[p] = { f: f.id, name: nameOfFish(f), day: s.day }; s.today.paper = 1; const all = full(), coin = all ? 200 : 20; s.coin += coin; s.vital += 3; if (all) s.invites++; Core.love(f, 1); Core.save(); Sound.lantern();
    const c = el('canvas', { width: 700, height: 420, style: 'width:100%;display:block;border-radius:var(--r)' }); Games.run(c, (dt, t) => night(c.getContext('2d'), 700, 420, t, [[p, s.parade[p]]]));
    sheet(`${nameOfFish(f)} 초롱`, [c, el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${coin}`), all ? Easy.loot('invite', '초대장', '+1', 1) : null, Easy.loot('lantern', '초롱 줄', `${count()}/${pigs().length}`, 2))], { tap: 1, onclose: () => { done && done(); Home.ui(); } });
  }
  // 뒤에 깔리는 밤 호수. 한 번 그려 두고 쓴다
  let lake = null, lakeKey = '';
  function still(W, H) {
    const key = [View.style, W, H].join(); if (lake && lakeKey === key) return lake; lakeKey = key; lake = el('canvas', { width: W, height: H });
    return Scenes.late(lake, g => { const w = W * 1.5, h = w * 844 / 390; g.translate((W - w) / 2, H * .24 - h * .432); Scenes.paint(g, 'lake', w, h, { phase: 3, season: 3, vitality: 0, lanterns: 0, style: View.style }); });
  }
  // 밤 물 위를 흘러가는 등불들
  function night(g, W, H, t, L) {
    const px = View.style === 'px', bg = still(W, H); g.fillStyle = '#1f4460'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = !px; g.drawImage(bg, 0, 0, W, H);
    const one = L.length === 1, n = one ? H * .5 : Math.min(W * .27, H * .38), gap = one ? 0 : n * 1.2, span = Math.max(W + n * 1.4, L.length * gap);
    L.map(([p, r], i) => { const x = one ? W / 2 + Math.sin(t * .5) * 24 : ((i * gap + t * 34) % span + span) % span - n * .7, row = one ? 0 : i % 2; return { p, r, x, y: H * (one ? .2 : row ? .4 : .2) + Math.sin(t * 1.5 + i * 1.7) * 5, k: row ? 1.1 : .9 }; }).sort((a, b) => a.k - b.k).forEach(o => {
      const m = n * o.k, Y = o.y + m * 1.26; g.save(); g.translate(o.x, Y); g.globalAlpha = .32; for (let j = 0; j < 5; j++) { const w = m * (.8 - j * .11) * (1 + .1 * Math.sin(t * 3 + j)); g.fillStyle = '#ffd98a'; if (px) g.fillRect(-w / 2 | 0, j * m * .11 | 0, w, m * .05); else { g.beginPath(); g.ellipse(0, j * m * .11, w / 2, m * .028, 0, 0, TAU); g.fill(); } } g.restore(); paper(g, o.x, o.y, m, o.p, fishOf(o.r)); });
  }
  const order = () => Object.entries(hung()).filter(([p]) => pigs().includes(p)).sort((a, b) => a[1].day - b[1].day);
  // 축제 밤의 행렬. 건 등불이 없으면 지나간다
  function march() { const L = order(); if (!L.length) return null; const c = el('canvas', { width: 700, height: 640, style: 'width:100%;display:block;border-radius:var(--r)', role: 'img', 'aria-label': `우리 집 초롱 ${L.length}개가 물 위를 흘러가요. ${L.map(([, r]) => r.name).join(', ')}` }); Games.run(c, (dt, t) => night(c.getContext('2d'), 700, 640, t, L)); return c; }
  function choose(p, done) { const L = fits(p); if (L.length === 1) return hang(L[0], done); World.pickFish('누구의 초롱을 걸까요', L, f => hang(f, done), f => Genes.nameOf('pig', hue(f)) + ' 초롱'); }
  function open() {
    const s = S(), p = sheet('빛깔 초롱 줄', [], { ic: 'lantern' }), again = () => { if (p.el.isConnected) draw(); };
    const tap = k => { if (hung()[k]) return toast(`${hung()[k].name}의 초롱`); if (s.today.paper) return toast('내일 또 하나 걸 수 있어요'); if (fits(k).length) return choose(k, again); toast(`${Genes.nameOf('pig', k)} 베타가 오면 걸 수 있어요`); };
    function draw() {
      const b = pair(), next = full() ? el('p', { class: 'center' }, '모두 걸었어요. 축제 밤에 만나요') : s.today.paper ? el('p', { class: 'muted center' }, '내일 또 하나 걸 수 있어요') : fits().length ? btn('오늘의 초롱 걸기', () => choose(null, again), 'wide') : b ? null : el('p', { class: 'muted center' }, '새 빛깔의 베타를 만나면 걸 수 있어요');
      p.fill(el('div', { class: 'row', role: 'img', 'aria-label': `등불 축제까지 ${left()}일. ${count()} / ${pigs().length}` }, pict('cal'), el('b', { class: 'grow' }, `새해 첫 아침 축제까지 ${left()}일`), el('b', {}, `${count()}/${pigs().length}`)),
        el('div', { class: 'tiles' }, pigs().map(k => el('button', { type: 'button', class: 'tile', 'aria-label': `${Genes.nameOf('pig', k)} 초롱. ${hung()[k] ? hung()[k].name : '비어 있어요'}`, onclick: () => { Sound.tap(); tap(k); } }, el('span', { class: 'face' }, thumb(k, hung()[k]), !hung()[k] && !s.today.paper && fits(k).length ? el('i', { class: 'dot' }) : null), el('span', { class: 'nm', style: 'max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, hung()[k] ? hung()[k].name : Genes.nameOf('pig', k))))), next,
        !full() && b ? btn(`${Genes.nameOf('pig', b.pig)} 빛깔이 나올 짝 보기`, () => { p.close(); Home.breedOpen(b); }, 'sub wide') : null);
    }
    draw();
  }
  // "오늘" 줄에 띄울 한 걸음: 걸 등불, 없으면 모자란 빛깔의 짝
  function step() { if (!on()) return null; if (ready()) return { pic: 'lantern', name: '빛깔 초롱 걸기', fn: open, why: 'star' }; return null; }
  function kin() { if (!on() || full()) return null; const b = pair(); return b ? { pic: 'breed', name: `빛깔 초롱. ${Genes.nameOf('pig', b.pig)} 빛깔이 나올 짝 교배하기`, fn: () => Home.breedOpen(b), why: 'lantern' } : null; }
  const row = make => on() ? make('빛깔 초롱 줄', `축제까지 ${left()}일. ${count()} / ${pigs().length}`, open) : null;
  const card = () => on() ? el('div', { class: 'note goalbox' }, el('b', { class: 'row', style: 'justify-content:center' }, pict('lantern'), '빛깔 초롱 줄'), el('p', { class: 'center' }, '베타의 빛깔마다 초롱 하나씩')) : null;
  // 마을 광장 위에 걸린 작은 등불 줄. a와 b는 줄의 두 끝
  function string(g, a, b, n, t) {
    if (!S().parade || S().act !== 3) return; const L = order(), all = pigs().length; if (!L.length) return; const at = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * n * 1.1]; g.save(); g.strokeStyle = View.style === 'px' ? '#22303f' : 'rgba(74,52,34,.75)'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(...at(i / 20)); g.stroke();
    L.forEach(([p], i) => { const [x, y] = at((i + 1) / (all + 1)); g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.4 + i) * .07); paper(g, 0, 0, n, p, null, { glow: .8 }); g.restore(); }); g.restore();
  }
  return { on, left, all: () => pigs().length, open, step, kin, row, card, march, string, pair, hang, fits, count, DAY };
})();
