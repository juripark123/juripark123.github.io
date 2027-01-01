// 베타의 꿈: 내 방 어항에서 지내는 아이가 꾼 꿈을 조각 맞추기로 들여다본다. 조각 속에서 내 베타가 정말로 헤엄친다
// 성격마다 꾸는 꿈이 달라서, 여러 아이를 내 방에 재워야 열두 장면이 다 모인다. 맞춘 꿈은 벽에 걸 수 있다(annex.js의 hang)
// S.annex.doze = { day: 꿈값을 받은 날, got: { 꿈 이름: { f: 베타의 그때 모습, day, n: 맞춘 횟수, st: { 조각 수: 별 } } }, all: 열두 장면 선물을 받은 날 }
const Dream = (() => {
  // ---------- 규칙 (화면 없이도 돈다. test/dream.test.js) ----------
  // at: 그림에서 베타가 헤엄치는 자리 [가운데 x, 가운데 y, 베타 너비], 그림 한 장의 가로와 세로를 1로 본다. 차례는 art/flow/wc-dream.webp의 칸과 같다
  const SCENE = [
    { id: 'moon', name: '달 속 호수', temper: 'calm', at: [.6, .42, .62] }, { id: 'cloud', name: '구름 바다', temper: 'calm', at: [.46, .47, .64] },
    { id: 'book', name: '책 숲', temper: 'curious', at: [.52, .44, .56] }, { id: 'cup', name: '커다란 찻잔', temper: 'curious', at: [.42, .4, .5] },
    { id: 'shell', name: '조개껍데기 집', temper: 'shy', at: [.48, .46, .56] }, { id: 'snow', name: '눈 내리는 물속', temper: 'shy', at: [.5, .42, .6] },
    { id: 'fall', name: '무지개 폭포', temper: 'brave', at: [.5, .42, .58] }, { id: 'ship', name: '가라앉은 배', temper: 'brave', at: [.42, .3, .56] },
    { id: 'cake', name: '과자 산호초', temper: 'glut', at: [.5, .5, .6] }, { id: 'boat', name: '과일 배 시장', temper: 'glut', at: [.5, .5, .56] },
    { id: 'field', name: '고향의 논', wild: 1, at: [.5, .6, .56] }, { id: 'home', name: '우리 집', love: 30, at: [.48, .66, .56] }];
  const CUT = [[3, 4], [4, 5], [5, 7]], SLACK = [2, 5], PAY = 120, AGAIN = 20, ALL = 600;
  const of = id => SCENE.find(x => x.id === id), fits = (x, f) => x.wild ? wildOf(f) : x.love ? (f.love || 0) >= x.love : f.temper === x.temper, wildOf = f => !!(Genes.species(f) || Core.isWild(f));
  const hint = x => x.wild ? '야생 베타가 꾸는 꿈' : x.love ? '아주 친한 아이가 꾸는 꿈' : `${{ calm: '느긋한', curious: '호기심 많은', shy: '새침한', brave: '용감한', glut: '먹보' }[x.temper]} 아이가 꾸는 꿈`;
  // 헛바꾼 횟수가 적을수록 별이 많다
  const star = waste => waste <= SLACK[0] ? 3 : waste <= SLACK[1] ? 2 : 1;
  // 조각판. at[자리] = 조각 번호. 제자리에 든 조각은 붙어서 더 움직이지 않는다
  function board(w, h, rnd = Math.random) {
    const n = w * h, at = Array.from({ length: n }, (_, i) => i); do for (let i = n - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [at[i], at[j]] = [at[j], at[i]]; } while (at.some((v, i) => v === i) && n > 3);
    const q = { w, h, at, moves: 0, waste: 0, row: 0, on: i => at[i] === i, left: () => at.filter((v, i) => v !== i).length,
      // 두 자리를 바꾼다. 돌려주는 것은 새로 붙은 자리들. 못 바꾸면 null
      swap(a, b) { if (a === b || q.on(a) || q.on(b)) return null; [at[a], at[b]] = [at[b], at[a]]; q.moves++; const hit = [a, b].filter(q.on); if (hit.length) q.row += hit.length; else { q.waste++; q.row = 0; } return hit; } };
    return q;
  }

  // ---------- 기록 ----------
  const S = () => Core.S, A = () => S().annex || {}, V = () => ({ day: 0, got: {}, all: 0, ...(A().doze || {}) }), W = () => A().doze = A().doze || { day: 0, got: {}, all: 0 };
  const open1 = () => Annex.built('myroom'), sleeper = () => { const t = open1() && Annex.tankOf('myroom'); return t && t.fish ? Core.byId(t.fish) : null; }, count = () => Object.keys(V().got).length, seen = id => !!V().got[id];
  // 오늘 밤의 꿈: 아직 못 본 것이 먼저, 다 봤으면 날마다 바뀐다
  function tonight(f) { const L = SCENE.filter(x => fits(x, f)), N = L.filter(x => !seen(x.id)); return N[0] || L[S().day % L.length]; }
  const fresh = f => !!f && SCENE.some(x => fits(x, f) && !seen(x.id));
  // 아직 못 본 꿈을 꿀 다른 아이. 내 방에 재워 볼 만한 아이를 알려 준다
  const next = () => { const t = Annex.tankOf('myroom'), f = S().fish.find(f => !f.myth && !f.family && fresh(f) && (q => q && q !== t && !q.cup && !q.girls && !q.pot)(Core.tankFor(f))); return f || null; };
  function keep(x, f, cut, st) {
    const v = W(), g = v.got[x.id], first = !g, paid = v.day !== S().day, o = { first, coin: first ? PAY : paid ? AGAIN : 0, all: 0, best: !g || st > ((g.st || {})[cut] || 0) };
    v.got[x.id] = { f: first ? Core.slim(f) : g.f, day: first ? S().day : g.day, n: (g ? g.n : 0) + 1, st: { ...(g ? g.st : null), [cut]: Math.max(st, g && g.st && g.st[cut] || 0) } }; if (paid) { v.day = S().day; Core.love(f, 2); o.love = 1; } if (!v.all && count() === SCENE.length) { v.all = S().day; o.all = ALL; } S().coin += o.coin + o.all; Core.save(); return o;
  }

  // ---------- 그림 ----------
  const pics = {}; function sheetOf(st = View.style) { if (pics[st]) return pics[st]; const i = pics[st] = new Image(); i.onload = () => { i.ok = 1; Pics.came.forEach(f => f()); Scenes.arrive(); }; i.onerror = () => setTimeout(() => delete pics[st], 9000); i.src = `art/flow/${st}-dream.webp`; return i; }
  // 장면 한 장을 w x h 칸에 꽉 채운다. 넘치는 쪽은 베타가 있는 높이에 맞춰 자른다. 돌려주는 것은 [그림이 놓인 x, y, 너비, 높이]
  function scene(g, x, X, Y, w, h) {
    const im = sheetOf(); if (!im.ok) { Scenes.miss++; return null; } const i = SCENE.indexOf(x), cw = im.naturalWidth / 4, ch = im.naturalHeight / 3, k = Math.max(w / cw, h / ch), W = cw * k, H = ch * k, oy = Math.max(h - H, Math.min(0, h / 2 - x.at[1] * H)), ox = (w - W) / 2;
    g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, i % 4 * cw + .5, Math.floor(i / 4) * ch + .5, cw - 1, ch - 1, X + ox, Y + oy, W, H); g.restore(); return [X + ox, Y + oy, W, H];
  }
  // 옆모습을 세로로 잘라 꼬리 쪽이 물결치게 그린다. 눌러 뒤집지 않는다
  function swim(g, f, x, y, w, t, flare = .75) {
    const s = View.snap(f, 300, 225, { flare, gill: 0 }), n = 26, h = w * .75, sw = s.width / n; g.save(); g.imageSmoothingEnabled = true; for (let i = 0; i < n; i++) { const u = 1 - (i + .5) / n; g.drawImage(s, i * sw, 0, Math.min(sw + 1, s.width - i * sw), s.height, x - w / 2 + i * w / n, y - h / 2 + Math.sin(t * 2.6 - u * 3.6) * w * .035 * u * u, w / n + .5, h); } g.restore();
  }
  // 벽에 거는 그림(boon.js의 canvasOf)과 앨범의 작은 그림
  function paint(g, id, f, w, h) { const x = of(id); if (h > w) { const W = h * 1.25; g.save(); g.translate(Math.max(w - W, Math.min(0, w / 2 - x.at[0] * W)), 0); try { return paint(g, id, f, W, h); } finally { g.restore(); } }   // 세로로 걸 때: 아이가 가운데 오게 양옆을 자른다
    const b = scene(g, x, 0, 0, w, h); if (!b) return false; const m = Math.min(b[2] * x.at[2], h * .95), s = View.snap(f, 300, 225, { flare: .8, gill: 0 }); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(s, b[0] + x.at[0] * b[2] - m / 2, b[1] + x.at[1] * b[3] - m * .375, m, m * .75); g.restore(); return true; }
  const still = (id, f, w, h, dim) => Scenes.late(el('canvas', { width: w * 2, height: h * 2, class: dim ? 'dim' : null, 'aria-hidden': 'true' }), g => { g.scale(2, 2); f ? paint(g, id, f, w, h) : scene(g, of(id), 0, 0, w, h); });
  // 벽에 걸 수 있는 꿈들
  const hangs = () => SCENE.filter(x => seen(x.id)).map(x => ({ f: V().got[x.id].f, day: V().got[x.id].day, dm: x.id }));
  // 열두 장면을 다 모으면 저녁부터 내 방 벽 위쪽에 별빛이 돈다. 방 그림을 390 x 844로 본 자리
  function sky(g, k) { if (!V().all || S().slot < 2) return; g.save(); for (let i = 0; i < 34; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 24634.6345, x = (a - Math.floor(a)) * 380 + 5, y = 96 + (b - Math.floor(b)) * 150, r = 1 + i % 3 * .7; g.globalAlpha = (.45 + i % 4 * .14) * k; g.fillStyle = i % 5 ? '#fff3bf' : '#cfe4ff'; g.beginPath(); g.moveTo(x, y - r * 2); g.quadraticCurveTo(x, y, x + r * 2, y); g.quadraticCurveTo(x, y, x, y + r * 2); g.quadraticCurveTo(x, y, x - r * 2, y); g.quadraticCurveTo(x, y, x, y - r * 2); g.fill(); } g.restore(); }

  // ---------- 창 ----------
  const pips = (g, n = 3) => el('span', { class: 'drstars', role: 'img', 'aria-label': `별 ${g} / ${n}` }, Array.from({ length: n }, (_, i) => el('i', { class: 'pict p-star' + (i < g ? '' : ' no') })));
  const sum = g => Object.values(g.st || {}).reduce((a, b) => a + b, 0);
  function open() {
    if (!open1()) return Annex.open(); const p = sheet('베타의 꿈', [], { full: true, ic: 'moon', onclose: () => Home.ui() });
    const draw = () => {
      const f = sleeper(), v = V(), x = f && tonight(f), isNew = x && !seen(x.id), more = f && !fresh(f) && next();
      p.fill(f ? el('div', { class: 'note drnow' }, el('div', { class: 'drpic' }, still(x.id, null, 132, 176, isNew), isNew ? el('b', {}, '?') : null), el('div', { class: 'drsay' }, el('b', {}, `${josa(nameOfFish(f), '이', '가')} 꿈을 꿔요`), el('small', {}, isNew ? '처음 보는 꿈이에요' : of(x.id).name), isNew ? el('span', { class: 'row' }, pict('coin'), el('b', {}, `+${PAY}`)) : v.day !== S().day ? el('span', { class: 'row' }, pict('coin'), el('b', {}, `+${AGAIN}`), pict('breed')) : null, btn('꿈속으로', () => { p.close(); isNew ? play(x, f, 0) : choose(x, f); })), more ? el('p', { class: 'drnext' }, `${josa(nameOfFish(more), '을', '를')} 재우면 새 꿈을 봐요`, btn('어항 바꾸기', () => { p.close(); Annex.choose(more); }, 'sub mini')) : null) :
        el('div', { class: 'note drnone' }, el('p', { class: 'center' }, '내 방에 어항을 놓으면 그 아이가 꿈을 꿔요'), btn('어항 놓기', () => { p.close(); Annex.choose(); }, 'wide')),
      el('div', { class: 'row drhead' }, el('h3', { class: 'grow' }, `꿈 모음 ${count()} / ${SCENE.length}`), v.all ? icon('check') : el('span', { class: 'row' }, '다 모으면', pict('coin'), el('b', {}, `+${ALL}`))), v.all ? el('p', { class: 'muted center' }, '저녁이면 내 방 벽에 별빛이 돌아요') : null,
      el('div', { class: 'drbook' }, SCENE.map(x => { const g = v.got[x.id]; return el('button', { type: 'button', class: 'drcard' + (g ? '' : ' no'), 'aria-label': g ? `${x.name}. ${nameOfFish(g.f)}의 꿈` : `아직 못 본 꿈. ${hint(x)}`, onclick: () => { Sound.tap(); g ? look(x, p) : toast(`${hint(x)}이에요`, 3000); } }, el('span', { class: 'drpic' }, still(x.id, g ? g.f : null, 96, 128, !g), g ? null : el('b', {}, '?')), g ? el('b', {}, x.name) : el('small', {}, hint(x).replace(/ 꾸는 꿈$/, '').replace(/가$/, '')), g ? el('span', { class: 'row drsum' }, pict('star'), `${sum(g)}/${CUT.length * 3}`) : null); })));
    }; draw(); return p;
  }
  // 이미 본 꿈: 크게 보고, 벽에 걸거나 더 잘게 다시 맞춘다
  function look(x, from) {
    const g = V().got[x.id], p = sheet(x.name, [el('div', { class: 'drbig' }, still(x.id, g.f, 240, 320)), el('p', { class: 'center' }, el('b', {}, nameOfFish(g.f)), `${josa(nameOfFish(g.f), '이', '가').slice(nameOfFish(g.f).length)} ${g.day}일째에 꾼 꿈`)], { ic: 'moon', foot: [btn('벽에 걸기', () => { hang(x); p.close(); from && from.close(); }, 'sub'), btn('다시 맞추기', () => { p.close(); from && from.close(); choose(x, Core.byId(g.f.id) || Core.dress({ ...g.f }, { x: g.f.x || { wild: [0, 0], nov: [0, 0] }, name: g.f.name })); })] }); return p;
  }
  function hang(x) { const g = V().got[x.id]; A().myroom.hang = { f: g.f, day: g.day, dm: x.id }; Core.save(); Sound.good(); if (window.place === 'room') World.room(); toast('내 방 벽에 걸었어요'); }
  function choose(x, f) {
    const g = V().got[x.id] || {}, st = g.st || {}; const p = sheet(x.name, [el('p', { class: 'center' }, '몇 조각으로 나눌까요'), el('div', { class: 'drcuts' }, CUT.map(([w, h], i) => { const lock = i && !st[i - 1]; return el('button', { type: 'button', class: 'drcut', 'aria-label': `${w * h}조각${lock ? '. 앞의 것을 먼저 맞춰요' : ''}`, disabled: !!lock, onclick: () => { Sound.tap(); p.close(); play(x, f, i); } }, el('i', { class: 'drgrid', style: `--w:${w};--h:${h}` }), el('b', {}, `${w * h}조각`), pips(st[i] || 0)); }))], { ic: 'moon' }); return p;
  }

  // ---------- 놀이 ----------
  let peek = null; const TAU = Math.PI * 2;
  function play(x, f, cut = 0) {
    const [cw, ch] = CUT[cut], q = board(cw, ch), b = BoonPlay.board('베타의 꿈', null, { tip: '두 조각을 차례로 눌러 자리를 바꿔요', color: '#2c2f56', ic: 'moon', sound: 'tank' }), g = b.g, art = document.createElement('canvas'), a = art.getContext('2d'), n = cw * ch, glow = new Float32Array(n), fly = Array.from({ length: n }, () => null); b.p.el.classList.add('drplay'); peek = { q, b, x };
    let t = 0, pick = -1, held = null, end = 0, idle = 0; const left = el('b', {}), show = () => { left.textContent = `${n - q.left()} / ${n}`; }; b.top.append(pict('moon'), left); show();
    const area = () => { const W = b.W - 24, H = b.H - 124, w = Math.min(W, H * .75, 520), h = w / .75; return [(b.W - w) / 2, 58 + (H - h) / 2, w, h]; }, cell = i => { const [X, Y, w, h] = area(); return [X + i % cw * w / cw, Y + Math.floor(i / cw) * h / ch, w / cw, h / ch]; }, hit = (x, y) => { const [X, Y, w, h] = area(), c = Math.floor((x - X) / w * cw), r = Math.floor((y - Y) / h * ch); return c < 0 || r < 0 || c >= cw || r >= ch ? -1 : r * cw + c; };
    function swap(i, j) {
      const p = [cell(i), cell(j)], from = held && held.moved ? [held.x - p[0][2] / 2, held.y - p[0][3] / 2] : p[0], got = q.swap(i, j); if (!got) return; fly[j] = { x: from[0], y: from[1], t: 0 }; fly[i] = { x: p[1][0], y: p[1][1], t: 0 }; idle = 0; pick = -1; b.tip(''); show();
      if (got.length) { for (const k of got) { glow[k] = 1; const [X, Y, w, h] = cell(k); b.burst(X + w / 2, Y + h / 2, 10, ['#fff3bf', '#cfe4ff', '#ffffff'], 120); } Sound.snap(Math.min(8, q.row)); Sound.buzz(14); if (q.row > 2) { const [X, Y, w] = cell(got[0]); b.say(`${q.row}번 이어서!`, X + w / 2, Y, .9); } } else { Sound.pop(); if (q.waste === 1 && !seen(x.id)) b.tip('제자리를 찾으면 반짝이며 붙어요'); }
      if (!q.left()) { end = .001; Sound.big(); b.tip(''); }
    }
    b.down = (X, Y) => { if (end) return; const i = hit(X, Y); if (i < 0) { pick = -1; return; } if (q.on(i)) { glow[i] = Math.max(glow[i], .5); return; } if (pick >= 0 && pick !== i) return swap(pick, i); const again = pick === i; pick = i; held = { i, x: X, y: Y, x0: X, y0: Y, moved: 0, again }; Sound.tap(); idle = 0; };
    b.move = (X, Y, on) => { if (!on || !held) return; held.x = X; held.y = Y; if (Math.hypot(X - held.x0, Y - held.y0) > 12) held.moved = 1; };
    b.up = () => { if (!held) return; const o = held; if (o.moved) { const j = hit(o.x, o.y); if (j >= 0 && j !== o.i && !q.on(j)) swap(o.i, j); else { fly[o.i] = { x: o.x - cell(o.i)[2] / 2, y: o.y - cell(o.i)[3] / 2, t: 0 }; pick = -1; } } else if (o.again) pick = -1; held = null; };
    b.p.el.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cw, ArrowDown: cw }[e.key]; if (d == null && e.key !== 'Enter' && e.key !== ' ' || e.target.closest('button') || end) return; e.preventDefault(); e.stopPropagation(); if (d != null) { cur = Math.max(0, Math.min(n - 1, cur + d)); return; } if (q.on(cur)) return; pick >= 0 && pick !== cur ? swap(pick, cur) : pick = pick === cur ? -1 : cur; }); let cur = -1;
    b.run(dt => {
      t += dt; idle += dt; const [X, Y, w, h] = area(), D = g.getTransform().a; g.fillStyle = (z => { z.addColorStop(0, '#23264a'); z.addColorStop(1, '#4b4a7c'); return z; })(g.createLinearGradient(0, 0, 0, b.H)); g.fillRect(0, 0, b.W, b.H);
      for (let i = 0; i < 40; i++) { const u = Math.sin(i * 12.99) * 43758.5, v = Math.sin(i * 78.2) * 24634.6; g.globalAlpha = .25 + .35 * Math.abs(Math.sin(t * .8 + i)); g.fillStyle = '#fff3bf'; g.fillRect((u - Math.floor(u)) * b.W, (v - Math.floor(v)) * b.H, 2, 2); } g.globalAlpha = 1;
      const aw = Math.round(w * D), ah = Math.round(h * D); if (art.width !== aw || art.height !== ah) { art.width = aw; art.height = ah; } a.setTransform(D, 0, 0, D, 0, 0); const m = scene(a, x, 0, 0, w, h); if (!m) return;
      const e = Math.min(1, end * 1.6), [ax, ay, as] = x.at, fx = ax * w + Math.sin(t * .55) * w * .07 * (1 - e), fy = ay * h + Math.sin(t * .8 + 1) * h * .025; swim(a, f, fx, fy, as * w * (1 + e * .12), t, end > .3 ? 1 : .75);
      for (let i = 0; i < 7; i++) { const z = (t * .12 + i / 7) % 1; a.globalAlpha = Math.sin(z * Math.PI) * .7; a.fillStyle = '#fffbe6'; a.beginPath(); a.arc(w * (.12 + i * .127) + Math.sin(t + i) * 6, h * (1 - z), 1.6 + i % 3, 0, TAU); a.fill(); } a.globalAlpha = 1;
      const tile = (i, dx, dy, z = 1) => { const v = q.at[i], cwp = aw / cw, chp = ah / ch, W1 = w / cw * z, H1 = h / ch * z; g.imageSmoothingEnabled = true; g.drawImage(art, v % cw * cwp, Math.floor(v / cw) * chp, cwp, chp, dx - (W1 - w / cw) / 2, dy - (H1 - h / ch) / 2, W1, H1); return [dx - (W1 - w / cw) / 2, dy - (H1 - h / ch) / 2, W1, H1]; }, rim = (r, c, l) => { g.strokeStyle = c; g.lineWidth = l; g.strokeRect(r[0] + l / 2, r[1] + l / 2, r[2] - l, r[3] - l); };
      g.fillStyle = 'rgba(10,12,34,.5)'; g.fillRect(X - 5, Y - 5, w + 10, h + 10); const top = [];
      for (let i = 0; i < n; i++) { const [cx, cy, W1, H1] = cell(i), F = fly[i]; if (F) { F.t += dt / .2; if (F.t >= 1) fly[i] = null; } if (held && held.i === i && held.moved || fly[i]) { top.push(i); g.fillStyle = 'rgba(20,24,60,.75)'; g.fillRect(cx, cy, W1, H1); continue; } if (i === pick) { top.push(i); continue; } const r = tile(i, cx, cy); if (!q.on(i)) rim(r, 'rgba(255,250,232,.85)', 1.5); if (glow[i] > 0) { glow[i] = Math.max(0, glow[i] - dt * 1.5); g.fillStyle = `rgba(255,246,206,${glow[i] * .6})`; g.fillRect(...r); } if (i === cur && !end) rim(r, '#ffd34d', 3); }
      for (const i of top) { const [cx, cy, W1, H1] = cell(i), F = fly[i]; let r; if (F) { const u = 1 - (1 - F.t) ** 3; r = tile(i, F.x + (cx - F.x) * u, F.y + (cy - F.y) * u, 1.04); } else if (held && held.i === i && held.moved) r = tile(i, held.x - W1 / 2, held.y - H1 / 2, 1.1); else r = tile(i, cx, cy, 1.06); rim(r, '#ffd34d', 3); }
      // 오래 멈춰 있으면 바꿀 두 자리를 살짝 비춘다
      if (idle > 12 && !end && pick < 0) { const i = q.at.findIndex((v, i) => v !== i), k = Math.abs(Math.sin(t * 3)); if (i >= 0) for (const j of [i, q.at[i]]) rim(cell(j), `rgba(255,211,77,${k})`, 4); }
      if (end) { end += dt; g.fillStyle = `rgba(255,248,214,${Math.max(0, .55 - end) * 1.2})`; g.fillRect(X, Y, w, h); if (end > 1.9 && !b.over) { b.close(); peek = null; done(x, f, cut, q); } }
    }); b.left = () => { peek = null; };
  }
  function done(x, f, cut, q) {
    const st = star(q.waste), o = keep(x, f, cut, st), L = [o.coin ? Easy.loot('coin', null, '+' + o.coin) : null, o.love ? Easy.loot('breed', '친밀도', null, 1) : null, o.all ? Easy.loot('coin', '꿈 열두 장면', '+' + o.all, 2) : null].filter(Boolean); Sound.win(st);
    const more = cut < CUT.length - 1, p = sheet(x.name, [el('div', { class: 'drbig' + (o.first ? ' pop' : '') }, still(x.id, f, 216, 288)), el('div', { class: 'drend' }, pips(st), el('small', {}, q.waste ? `헛바꿈 ${q.waste}번` : '헛바꾼 조각이 없어요')), o.all ? el('p', { class: 'center' }, '이제 저녁이면 내 방 벽에 별빛이 돌아요') : null, L.length ? el('div', { class: 'tiles c3 mid' }, L) : null], { ic: 'moon', foot: [btn('벽에 걸기', () => { hang(x); p.close(); }, 'sub'), more ? btn('더 잘게 맞추기', () => { p.close(); play(x, f, cut + 1); }) : btn('꿈 모음', () => { p.close(); open(); })], onclose: () => Home.ui() }); return p;
  }
  // 지은 뒤 한 번도 꿈을 안 봤으면 사흘 동안 오늘 줄에서 알린다
  function todo() { if (!open1() || Annex.fresh() === 'myroom' || count()) return null; const a = A(), d = a.tellDream = a.tellDream || S().day; return S().day - d < 3 ? { pic: 'moon', name: '베타의 꿈 들여다보기', fn: () => { Annex.go('myroom'); open(); } } : null; }
  return { SCENE, CUT, board, star, fits, tonight, count, fresh, next, keep, open, play, paint, hangs, sky, todo, sleeper, sheetOf, peek: () => peek };
})();
if (typeof module !== 'undefined') module.exports = Dream;
