// 이웃의 특별한 보답 열 장면 (boon.js). 그만두면 아무것도 잃지 않고, 끝까지 하면 그때 한 번 한 것으로 친다
const BoonPlay = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, R = Math.random, px = () => View.style === 'px', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const shuffle = L => L.map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), who = id => World.person(id).name;
  const pics = {};
  function image(name) { const k = View.style + '-' + name; if (pics[k]) return pics[k]; const i = pics[k] = new Image(); i.onload = () => { i.ok = 1; }; i.onerror = () => { setTimeout(() => delete pics[k], 9000); }; i.src = `art/flow/${k}.webp`; return i; }

  // ---------- 놀이판: 화면을 가득 채우는 캔버스 하나 ----------
  function board(title, id, { bg, year, tip, ic = 'gift', color = '#26384a', sound, at = .5 } = {}) {
    const c = el('canvas', { role: 'img', 'aria-label': `${title}. ${tip}` }), tipBox = el('p', { class: 'nmtip' }, tip), top = el('div', { class: 'nmgoal' }), foot = el('div', { class: 'boonfoot' }), bar = el('i', {}), time = el('i', { class: 'nmtime', hidden: true }, bar);
    let over = false, worn = null, W = 0, H = 0, g = c.getContext('2d'); const D = () => px() ? 1 : Math.min(Games.slow ? 1.25 : 2, devicePixelRatio || 1);
    const p = sheet(title, [el('div', { class: 'nmbox', style: `background:${color}` }, c, time, top, tipBox, foot)], { full: true, ic, onclose: () => { over = true; Home.ui(); b.left && b.left(); } }); p.el.classList.add('nmarket', 'boonplay'); if (sound) Sound.hold(sound, p.el); if (bg) image(bg);
    const b = { p, c, g, top, foot, touch: null, get W() { return W; }, get H() { return H; }, get over() { return over; }, set over(v) { over = v; }, get k() { return Math.min(1.35, W / 390, H / 600); },
      tip(t) { tipBox.textContent = t || ''; tipBox.classList.toggle('off', !t); }, clock(v) { time.hidden = false; bar.style.width = clamp(v, 0, 1) * 100 + '%'; },
      back(dim = 0) { const im = bg && image(bg); if (im && im.ok) { const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; if (year) worn ||= Scenes.inSeason(im, `${View.style}-${bg}`, Core.season()); g.imageSmoothingEnabled = !px(); b.box = [(W - w) / 2, (H - h) * at, w, h]; g.drawImage(worn || im, ...b.box); } else { g.fillStyle = color; g.fillRect(0, 0, W, H); b.box = b.box || [0, 0, W, H]; } if (dim) { g.fillStyle = `rgba(16,22,40,${dim})`; g.fillRect(0, 0, W, H); } },
      run(f) { Games.run(c, dt => { if (over) return; const r = c.parentNode, w = r.clientWidth, h = r.clientHeight, d = D(); if (!w) return; if (w !== W || h !== H || c.width !== Math.round(w * d)) { W = w; H = h; c.width = Math.round(W * d); c.height = Math.round(H * d); c.style.cssText = `width:${W}px;height:${H}px`; b.box = null; } g.setTransform(d, 0, 0, d, 0, 0); f(dt); bits(dt); }); } };
    const at1 = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    c.addEventListener('pointerdown', e => { if (over) return; try { c.setPointerCapture(e.pointerId); } catch (x) {} b.touch = at1(e); b.down && b.down(...b.touch); });
    c.addEventListener('pointermove', e => { if (over) return; const q = at1(e); if (b.touch || e.pointerType === 'mouse') b.move && b.move(...q, !!b.touch); if (b.touch) b.touch = q; });
    for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, () => { b.touch = null; b.up && b.up(); });
    // 튀는 조각과 떠오르는 글자
    const L = []; b.burst = (x, y, n = 12, col = ['#ffe48a', '#fff6d8', '#ffc46b'], v = 170) => { for (let i = 0; i < n && L.length < 160; i++) { const a = R() * TAU, q = v * (.35 + R() * .8); L.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .35, t: 1, r: 2 + R() * 3.4, c: col[i % col.length] }); } };
    b.say = (s, x, y, z = 1) => L.push({ s, x, y, t: 1.25, z });
    function bits(dt) {
      for (const q of L) { q.t -= dt * 1.25; if (q.t <= 0) continue; g.globalAlpha = Math.min(1, q.t * 2.2); if (q.s) { q.y -= dt * 34; g.font = `700 ${Math.round(23 * q.z)}px ${getComputedStyle(c).fontFamily}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(30,36,52,.86)'; const w = g.measureText(q.s).width / 2 + 10, x = clamp(q.x, w, W - w); g.strokeText(q.s, x, q.y); g.fillStyle = '#fff6d8'; g.fillText(q.s, x, q.y); } else { q.vy += 380 * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.fillStyle = q.c; if (px()) g.fillRect(Math.round(q.x), Math.round(q.y), 4, 4); else { g.beginPath(); g.arc(q.x, q.y, q.r, 0, TAU); g.fill(); } } }
      g.globalAlpha = 1; for (let i = L.length; i--;) if (L[i].t <= 0) L.splice(i, 1);
    }
    b.close = () => { if (over) return; over = true; p.close(); }; return b;
  }
  // 끝난 뒤: 이웃의 말 한 줄과 얻은 것
  function finish(title, id, line, loot, { extra, after } = {}) { Core.save(); Sound.win(3); return sheet(title, [World.portrait(id, `"${line}"`), extra, loot.length ? el('div', { class: 'tiles c3 mid' }, loot) : null], { tap: 1, onclose: () => { Home.ui(); after && after(); } }); }
  const item = (id, n, i = 0) => { Core.give(id, n); return Easy.loot(World.pic(id, 56, 'item'), ITEMS.find(x => x.id === id).name, '+' + n, i); }, coins = (n, i = 0) => { S().coin += n; return Easy.loot('coin', null, '+' + n, i); }, deco = (id, i = 0) => { S().decor[id] = (S().decor[id] || 0) + 1; return Easy.loot(Easy.decor(id, 56), Core.decorOf(id).name, '+1', i); };
  const glow = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const put = (g, id, x, y, n, turn = 0, flip = 0, foot = 0) => { g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); Pics.draw(g, id, n, { turn, foot }); g.restore(); };
  // 문지른 자리를 센다. 물건이 있는 칸만 치고, 0에서 1까지
  function rubbed(im, n = 12) {
    const c = document.createElement('canvas'); c.width = c.height = n; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, n, n); const d = q.getImageData(0, 0, n, n).data, need = new Set(); for (let i = 0; i < n * n; i++) if (d[i * 4 + 3] > 90) need.add(i); const all = need.size || 1;
    return { hit(u, v, r) { for (const i of [...need]) if (Math.hypot((i % n + .5) / n - u, (Math.floor(i / n) + .5) / n - v) < r) need.delete(i); return 1 - need.size / all; } };
  }

  // ---------- 할머니: 떼에서 바라는 모습의 치어를 뜬다 ----------
  // 새로 만들지 않는다. 떼에는 고를 새끼 8마리 말고도 형제가 수십 마리 있고, 할머니가 그 가운데서 바라는 모습을 찾아 바꿔 넣는다. 그래서 그 짝에게서 나올 수 있는 모습만 나온다
  const SEEK = ['tail', 'pat', 'pig', 'finc', 'finp', 'dbl', 'si', 'met', 'body', 'face', 'tone'], shows = (f, k) => String(Genes.traits(f)[k]);
  function sibling(n, k, id, tries = 90) {
    const a = Core.byId(n.a), b = Core.byId(n.b), A = Core.awake(a), Z = Core.awake(b), odd = Genes.KEYS.filter(q => A.g[q].join() !== a.g[q].join() || Z.g[q].join() !== b.g[q].join());
    for (let i = 0; i < tries; i++) { const c = Genes.breed(A, Z, R); if (shows(c, k) !== String(id)) continue; const x = {}; for (const w of ['wild', 'nov']) x[w] = [a, b].map(p => (p.x ? p.x[w] : [0, 0])[R() < .5 ? 0 : 1]); if (odd.length) c.odd = [...new Set([...(c.odd || []), ...odd])]; return Core.dress(c, { x, gen: Math.max(a.gen, b.gen) + 1, muts: c.muts, parents: c.parents }); } return null;
  }
  // 부모의 겉모습과 이미 아는 유전자로 나올 수 있는 것만 보여 준다. 모르는 숨은 유전자를 미리 알려 주지 않는다
  function hopes(n) {
    const L = Core.predict(Core.byId(n.a), Core.byId(n.b)).filter(o => SEEK.includes(o.k) && o.odds.length > 1).flatMap(o => o.odds.map(x => ({ k: o.k, id: x.id, p: o.sure ? x.p : .4 }))).filter(x => x.p > 0 && x.p < .95 && !(x.id === 'nm'));
    const out = [], per = {}; for (const x of L.sort((a, b) => a.p - b.p || SEEK.indexOf(a.k) - SEEK.indexOf(b.k))) { if ((per[x.k] = (per[x.k] || 0) + 1) > 2) continue; out.push(x); if (out.length === 6) break; } return out;
  }
  function granny() {
    const n = Boon.brood('eye'); if (!n) return; const L = hopes(n); if (!L.length) return void sheet('치어 골라 보기', [World.portrait('granny', '"이 떼는 모두 꼭 닮았구나. 다음 떼를 같이 보자."')], { tap: 1 });
    const p = sheet('어떤 모습을 바라니', [el('div', { class: 'tiles c3 boonhope' }, L.map(x => Easy.chip(x.k, x.id, null, () => { if (!sibling(n, x.k, x.id)) return toast('할머니: 이 떼에는 그 모습이 안 보이는구나', 3000); p.close(); scoop(n, x); })))], { ic: 'fry' }); BookArt.watch(p.box);
  }
  function scoop(n, want) {
    const b = board('치어 골라 보기', 'granny', { bg: 'tank-clear', tip: '반짝이는 치어를 뜰채로 떠요', ic: 'fry', color: '#a9d6d4', sound: 'tank' }), g = b.g, P = Array.from({ length: 26 }, (_, i) => ({ x: R(), y: .25 + R() * .55, a: R() * TAU, t: R() * 9, v: .05 + R() * .05, star: i < 3, s: 17 + R() * 7 })); let net = null, got = 0, t = 24, end = 0;
    const show = () => b.top.replaceChildren(Easy.chip(want.k, want.id), Easy.pips(got, 3)); show(); BookArt.watch(b.top); b.top.classList.add('tight');
    b.down = b.move = (x, y, held) => { if (held === false) return; net = [x, y]; };
    b.run(dt => {
      b.back(); const k = b.k, q = 40 * k; if (!end) { t -= dt; b.clock(t / 24); }
      for (const f of P) {
        if (f.out) continue; const X = f.x * b.W, Y = f.y * b.H; if (net && b.touch) { const d = Math.hypot(X - net[0], Y - net[1]); if (d < q * 2.4 && d > 1) f.a += Math.atan2(Math.sin(Math.atan2(Y - net[1], X - net[0]) - f.a), Math.cos(Math.atan2(Y - net[1], X - net[0]) - f.a)) * dt * (f.star ? 3.2 : 6); if (f.star && d < q * .8 && !end) { f.out = 1; got++; show(); BookArt.watch(b.top); Sound.caught(); Sound.buzz(16); b.burst(X, Y, 16); b.say(['잘했다!', '또 있구나!', '다 찾았다!'][got - 1], X, Y - 24); if (got === 3) end = .001; } }
        f.a += (R() - .5) * dt * 5; const v = f.v * (net && b.touch && Math.hypot(X - net[0], Y - net[1]) < q * 2.4 ? 2.7 : 1); f.x += Math.cos(f.a) * v * dt * 390 / Math.max(390, b.W) * 1.4; f.y += Math.sin(f.a) * v * dt * .7; if (f.x < .05 || f.x > .95) { f.a = Math.PI - f.a; f.x = clamp(f.x, .05, .95); } if (f.y < .2 || f.y > .86) { f.a = -f.a; f.y = clamp(f.y, .2, .86); } f.t += dt * 13;
        if (f.star) glow(g, X, Y, 26 * k, '255,236,150', .55 + Math.sin(f.t * .4) * .25); Games.drawFry(g, X, Y, f.s * k, f.a, f.t, f.star ? '#fff0b8' : '#d9cdb0', px());
      }
      if (net) put(g, 'netbag', net[0] + q * .2, net[1] + q * .55, q * 2.5, b.touch ? -.15 : 0);
      if (!end && t <= 0) end = .001; if (end) { end += dt; if (end > 1 && !b.over) { b.close(); chosen(n, want, Math.max(1, got)); } }
    });
  }
  function chosen(n, w, m) {
    if (n.eye || !Core.broodsNow().includes(n)) return; const free = shuffle(n.kids.map((c, i) => i).filter(i => shows(n.kids[i], w.k) !== String(w.id) && !n.kids[i].novel)); let put1 = 0; for (const i of free.slice(0, m)) { const c = sibling(n, w.k, w.id, 160); if (!c) break; n.kids[i] = c; put1++; }
    n.eye = 1; Boon.used('granny'); const p = finish('치어 골라 보기', 'granny', put1 ? '다 크면 네가 바라던 모습일 게다.' : '이미 바라던 모습이 가득하구나.', [], { extra: el('div', { class: 'row', style: 'justify-content:center' }, Easy.chip(w.k, w.id), put1 ? el('b', { class: 'big' }, `${put1}마리 더`) : null) }); BookArt.watch(p.box);
  }

  // ---------- 뱃사공: 별이 비친 못에서 배를 몰아 별빛을 건진다 ----------
  function boat() {
    const b = board('별못 밤배', 'boat', { bg: 'boon-pond', tip: '손가락을 따라 배가 가요. 별빛을 건져요', ic: 'boat', color: '#16264a', sound: 'field', at: 0 }), g = b.g, LEN = 34, L = []; let x = 0, to = 0, t = 0, got = 0, slow = 0, end = 0, wake = 0;
    // 별 줄이 물결처럼 이어진다. 사이사이에 수련잎이 떠 있다
    { let z = 2.4, c = 0; while (z < LEN - 5) { const n = 5 + Math.floor(R() * 3), a = clamp(c + (R() - .5) * 1.5, -.75, .75), s = (R() - .5) * 1.1; for (let i = 0; i < n; i++) L.push({ z: z + i * .42, x: clamp(a + s * i / n, -.86, .86), k: 1 }); if (R() < .85) L.push({ z: z + n * .2, x: a + s * .5 > 0 ? -.55 : .55, k: 0 }); c = clamp(a + s, -.8, .8); z += n * .42 + 1.25; } L.push({ z: LEN - 2.4, x: 0, k: 5 }); }
    const num = el('b', {}, '0'), show = () => { num.textContent = got; }; b.top.append(Boon.pic('bojar', 34), num); b.down = b.move = (X, Y, held) => { if (held !== false) to = clamp((X - b.W / 2) / half(), -.95, .95); }; const half = () => Math.min(b.W / 2 - 54 * b.k, 330), fly = [];   /* 배가 끝까지 가도 화면 밖으로 잘리지 않는 너비 */
    /* 배의 옆구리: 뱃머리(0)에서 고물(1)까지 가운데에서 벌어진 너비. 별은 뱃머리뿐 아니라 배 어디에 닿아도 담긴다 */
    const LONG = 165, side = v => v < 0 ? .5 : v < .6 ? Math.max(.5, Math.sqrt(1 - ((.6 - v) / .6) ** 2)) : v < .85 ? 1 : .8; image('boon-boat');
    const key = e => { if (e.key === 'ArrowLeft') to = clamp(to - .35, -.95, .95); if (e.key === 'ArrowRight') to = clamp(to + .35, -.95, .95); }; b.p.el.addEventListener('keydown', key);
    b.run(dt => {
      b.back(); const W = b.W, H = b.H, hor = b.box[1] + b.box[3] * .345, k = Math.min(b.k, (H - hor) * .56 / (LONG + 16)), base = H - (LONG + 16) * k, S0 = 1 / 7, sp = 1 * (slow > 0 ? .45 : 1); slow -= dt; if (!end) t += dt * sp; b.clock(1 - t / LEN); x += (to - x) * (1 - Math.exp(-dt * 5));
      const at = (u, d) => { const s = 1 / (1 + Math.max(-.85, d) * 1.05), f = Math.max(0, (s - S0) / (1 - S0)); return [W / 2 + u * half() * (.12 + .88 * f), hor + (base - hor) * f, .16 + .84 * Math.min(1.6, f)]; };
      for (const o of L.slice().sort((p, q) => q.z - p.z)) {
        const d = o.z - t; if (o.out || d > 6) continue; const [X, Y, s] = at(o.x, d); if (Y > H + 90 * k || d < -.84) { o.out = 1; continue; } const a = clamp((6 - d) / 1.2, 0, 1); g.globalAlpha = a;
        if (o.k) { const n = (o.k > 1 ? 62 : 30) * s * k, bob = Math.sin(t * 3 + o.z * 2) * 3 * s; glow(g, X, Y, n * 1.7, '255,228,130', .5); g.save(); g.globalAlpha = a * .28; g.translate(X, Y + n * .75); g.scale(1, -.6); Pics.draw(g, 'fallen', n); g.restore(); g.globalAlpha = a; put(g, 'fallen', X, Y - n * .35 + bob, n, Math.sin(t + o.z) * .2); } else put(g, 'pad', X, Y, 88 * s * k);
        g.globalAlpha = 1; const v = (Y - base) / (LONG * k); if (v > -.12 && v < 1 && !o.miss) { if (Math.abs(X - W / 2 - x * half()) < (45 * side(v) + (o.k > 1 ? 26 : o.k ? 13 : 16)) * k) { if (o.k) { o.out = 1; fly.push([X, Y, 1, (o.k > 1 ? 62 : 30) * s * k]); got += o.k; show(); o.k > 1 ? Sound.big() : Sound.pop(); Sound.buzz(o.k > 1 ? 30 : 8); b.burst(X, Y - 10, o.k > 1 ? 34 : 9); if (o.k > 1) b.say('큰 별이다!', X, Y - 50, 1.2); } else { slow = .8; Sound.splash(); b.burst(X, Y, 12, ['#d9f0ff', '#9fc6ea']); o.miss = 1; } } }
      }
      // 노를 저을 때마다 물빛이 번진다
      wake += dt * sp; for (let i = 0; i < 4; i++) { const e = (wake * .5 + i / 4) % 1, y = base + 34 * k + e * 26 * k, w = (30 + e * 90) * k, X = W / 2 + x * half(); g.strokeStyle = `rgba(150,214,255,${(1 - e) * .4})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(X, y, w, w * .17, 0, Math.PI, TAU); g.stroke(); }
      const tilt = clamp((to - x) * .16, -.12, .12), X = W / 2 + x * half(); g.save(); g.translate(X, H - 16 * k + Math.sin(t * 2.2) * 3); g.rotate(tilt); const im = image('boon-boat'); if (im.ok) { const h = LONG * k, w = h * im.naturalWidth / im.naturalHeight; g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h, w, h); } glow(g, 0, -LONG * .81 * k, 62 * k, '255,204,120', .5 + Math.sin(t * 5) * .05); g.restore();
      /* 담긴 별은 배 안으로 쏙 들어간다 */
      for (const q of fly) { q[2] -= dt * 3.6; if (q[2] > 0) { const u = 1 - q[2]; put(g, 'fallen', mix(q[0], X, u), mix(q[1], H - (16 + LONG * .45) * k, u) - Math.sin(u * Math.PI) * 34 * k, q[3] * (1 - u * .5), u * 3); } } while (fly.length && fly[0][2] <= 0) fly.shift();
      if (t > 5) b.tip(''); if (!end && t >= LEN) end = .001; if (end) { end += dt; if (end > .7 && !b.over) { b.close(); landed(got); } }
    });
  }
  function landed(n) {
    const s = Boon.B(), was = s.star, L = [], full = was + n >= Boon.JAR; Boon.used('boat'); s.star = full ? (was + n) % Boon.JAR : was + n;
    if (full) { if (!S().decor.starjar) L.push(deco('starjar')); else L.push(coins(150), item(['blossom', 'berry', 'mapleaf', 'frost'][Core.season()], 3, 1)); }
    finish('별못 밤배', 'boat', full ? '병이 가득 찼군. 네 것이다.' : '별을 젓는 솜씨가 제법이군. 또 타라.', L, { extra: el('div', { class: 'boonjar' }, Boon.pic('bojar', 96), el('b', {}, `별빛 +${n}`), el('span', { class: 'meter', role: 'img', 'aria-label': `별빛 ${full ? Boon.JAR : s.star} / ${Boon.JAR}` }, el('i', { style: `width:${full ? 100 : s.star / Boon.JAR * 100}%` }))) });
  }

  // ---------- 잡화점 오빠: 나무를 깎아 내고 내 색을 칠한다 ----------
  const PAINT = ['#e4685c', '#f29a4b', '#f4cf52', '#8fbf5a', '#4fa592', '#5b9fd6', '#5a6cc0', '#a479c8', '#ee9bb4', '#f6efe0', '#6b6470', ''], CNAME = ['빨강', '주황', '노랑', '연두', '청록', '하늘', '남색', '보라', '분홍', '하양', '먹색', '나무색'];
  function bro() { const p = sheet('무엇을 깎을까', el('div', { class: 'tiles c3' }, Boon.WOOD.map((w, i) => Easy.tile(Boon.pic(w, 84), Boon.WOODS[i], () => { p.close(); carve(i); }))), { ic: 'gift' }); }
  function carve(i) {
    const part = Boon.WOOD[i], b = board('나무 깎기', 'bro', { bg: 'boon-counter', tip: '문질러서 나무를 깎아요', color: '#e9d3ad', ic: 'gift', sound: 'shop', at: 1 }), g = b.g, N = 320, cover = document.createElement('canvas'); cover.width = cover.height = N; const q = cover.getContext('2d'); let ready = 0, rub = null, last = null, done = 0, color = '', phase = 0, born = 0, dust = 0;
    function block() { const a = Pics.art('bolog'), art = Boon.wood(part, ''); if (!a || !art) return false; q.imageSmoothingEnabled = !px(); q.imageSmoothingQuality = 'high'; q.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, N, N); rub = rubbed(cover, 11); q.globalCompositeOperation = 'destination-out'; return true; }
    const size = () => Math.min(b.W - 48, b.H - 220, 420), mid = () => [b.W / 2, Math.max(size() / 2 + 58, b.box[1] + b.box[3] * .8 - size() / 2)];
    b.down = (x, y) => { last = [x, y]; b.move(x, y, true); }; b.up = () => { last = null; };
    b.move = (x, y, held) => {
      if (!held || phase || !rub) return; const n = size(), [cx, cy] = mid(), r = .095, from = last || [x, y], d = Math.hypot(x - from[0], y - from[1]), m = Math.max(1, Math.ceil(d / 9)); if (d < 2 && last !== from) return;
      for (let j = 1; j <= m; j++) { const u = (mix(from[0], x, j / m) - cx) / n + .5, v = (mix(from[1], y, j / m) - cy) / n + .5; q.beginPath(); if (px()) q.rect(Math.round((u - r) * N / 8) * 8, Math.round((v - r) * N / 8) * 8, Math.round(r * 2 * N / 8) * 8, Math.round(r * 2 * N / 8) * 8); else q.arc(u * N, v * N, r * N, 0, TAU); q.fill(); done = rub.hit(u, v, r * 1.12); }
      last = [x, y]; dust += d; if (dust > 24) { dust = 0; Sound.wipe(); Sound.buzz(5); b.burst(x, y, 4, ['#d9ad74', '#b98652', '#f0d6a8'], 130); } if (done > .86) { phase = 1; Sound.good(); b.tip('무슨 색으로 칠할까요'); paints(); }
    };
    function paints() { b.foot.replaceChildren(el('div', { class: 'boonpaint', role: 'group', 'aria-label': '색' }, PAINT.map((c, j) => el('button', { type: 'button', 'aria-label': CNAME[j], 'aria-pressed': String(c === color), style: `--c:${c || '#e2b981'}`, onclick: () => { color = c; born = 1; Sound.pour(); const [x, y] = mid(); b.burst(x, y, 16, [c || '#e2b981', '#fff6d8']); paints(); } }))), btn('이 색으로', () => { b.close(); keep(); }, 'wide')); }
    const keep = () => { const s = Boon.B(); if (s.cv.length >= Boon.CARVES) return; s.cv.push({ p: i, c: color }); Boon.used('bro'); finish('나무 깎기', 'bro', '와, 이건 진열장 맨 앞자리감인데? 네 거니까 가져가!', [deco('carve' + (s.cv.length - 1))]); };
    b.run(dt => {
      b.back(); ready = ready || block(); const n = size(), [cx, cy] = mid(); born = Math.max(0, born - dt * 3); g.fillStyle = 'rgba(80,50,24,.2)'; g.beginPath(); g.ellipse(cx, cy + n * .46, n * .46, n * .06, 0, 0, TAU); g.fill();
      const art = Boon.wood(part, color); if (art) { const z = n * .84 * (1 + Math.sin(born * Math.PI) * .06), k = z / Math.max(art.width, art.height); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.drawImage(art, cx - art.width * k / 2, cy - art.height * k / 2, art.width * k, art.height * k); }
      if (phase) phase = Math.min(2, phase + dt * 2.4); if (phase < 2) { g.globalAlpha = 1 - Math.max(0, phase - 1); g.imageSmoothingEnabled = !px(); g.drawImage(cover, cx - n / 2, cy - n / 2, n, n); g.globalAlpha = 1; }
    });
  }

  // ---------- 잡화점 동생: 저금통을 흔들어 턴다 ----------
  function sis() {
    const b = board('둘만의 저금통', 'sis', { bg: 'boon-counter', tip: '저금통을 잡고 흔들어요', color: '#f0dcc0', ic: 'coin', sound: 'shop', at: 1 }), g = b.g, sum = Boon.peek().pig, N = clamp(Math.round(sum / 12), 6, 26), C = []; let left = N, up = 0, x = 0, y = 0, vx = 0, hold = null, power = 0, end = 0, a = 0, t = 0, seen = 0; const num = el('b', {}, '0'); b.top.append(pict('coin'), num);
    const floor = () => b.box[1] + b.box[3] * .81, home = () => [b.W / 2, floor() - 66 * b.k - up * Math.min(170 * b.k, floor() - 170)]; b.down = (X, Y) => { hold = [X, Y]; }; b.up = () => { hold = null; };
    b.move = (X, Y, held) => { if (!held || !hold || end) return; const dx = X - hold[0], dy = Y - hold[1]; hold = [X, Y]; x = clamp(x + dx, -110, 110); y = clamp(y + dy, -70, 70); a = clamp(a + dx * .012, -.5, .5); power += Math.hypot(dx, dy); while (power > 58 && left) { power -= 58; left--; drop(); } };
    b.p.el.addEventListener('keydown', e => { if (/Arrow/.test(e.key) && left && !end) { a = e.key === 'ArrowLeft' ? -.4 : .4; left--; drop(); } });
    function drop() { const [hx, hy] = home(); C.push({ x: hx + x + (R() - .5) * 30, y: hy + y + 40, vx: (R() - .5) * 190, vy: 40, r: 15 + R() * 3, a: R() * 6 }); Sound.coin(); Sound.buzz(9); seen = N - left; num.textContent = Math.round(sum * seen / N); if (!left) { end = .001; b.tip(''); } }
    b.run(dt => {
      b.back(); t += dt; const k = b.k, [hx, hy] = home(); up += ((hold || end ? 1 : 0) - up) * (1 - Math.exp(-dt * 7)); g.fillStyle = 'rgba(70,44,22,.22)'; g.beginPath(); g.ellipse(hx + x, floor() + 2, (95 - up * 30) * k, (11 - up * 3) * k, 0, 0, TAU); g.fill();
      if (!hold) { x += -x * dt * 7; y += -y * dt * 7; } a += -a * dt * 6; const wob = !hold && !end ? Math.sin(t * 9) * .05 * (Math.sin(t * 1.3) > .5 ? 1 : 0) : 0;
      put(g, 'bopig', hx + x, hy + y, 210 * k, a + wob);
      C.forEach((c, i) => { const rest = floor() + 14 + i % 4 * 7; if (c.y < rest || c.vy < 0) { c.vy += 1100 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.vx * dt * .05; if (c.x < 20 || c.x > b.W - 20) { c.vx *= -.6; c.x = clamp(c.x, 20, b.W - 20); } if (c.y >= rest) { c.y = rest; c.vy = c.vy > 130 ? -c.vy * .32 : 0; c.vx *= .5; } } put(g, 'coin', c.x, c.y - 8, c.r * 2.1 * k, c.a); });
      if (end) { end += dt; if (end > 1.5 && !b.over) { b.close(); const s = Boon.B(), n = Math.min(sum, s.pig); s.pig -= n; Boon.used('sis'); finish('둘만의 저금통', 'sis', '장부에는 "비밀"이라고만 적어 뒀어. 또 모으자!', [coins(n)]); } }
    });
  }

  // ---------- 박사님: 현미경 초점을 맞춰 치어의 앞날을 본다 ----------
  // 다 클 때까지 색은 알 수 없다. 모양 하나만 그림자로 보여 주고, 그 모양에 대해 부모에게 숨은 유전자도 알려 준다
  const EYE = .55, FORM = { tail: 3, dbl: 5, size: 2, ear: 2, len: 1 };
  function doctor() {
    const n = Boon.brood('scope'); if (!n) return; const count = (k, v) => n.kids.filter(f => shows(f, k) === v).length, L = Object.keys(FORM).flatMap(k => [...new Set(n.kids.map(f => shows(f, k)))].map(v => ({ k, v, c: count(k, v) }))).filter(x => x.k === 'tail' || x.c < n.kids.length), best = L.sort((a, b) => FORM[b.k] * (1.3 - b.c / n.kids.length) - FORM[a.k] * (1.3 - a.c / n.kids.length))[0], kid = n.kids.find(f => shows(f, best.k) === best.v);
    const b = board('현미경 보기', 'doctor', { tip: '아래 손잡이를 밀어 또렷하게 맞춰요', color: '#2b2f38', ic: 'loupe', sound: 'shop' }), g = b.g, STEP = ['알', '치어', '다 큰 그림자'], small = document.createElement('canvas'), q = small.getContext('2d'); let v = 50, goal = 22, i = 0, hold = 0, t = 0, end = 0, shade = null;
    const knob = el('input', { type: 'range', min: 0, max: 100, step: .5, value: 50, class: 'wtheat', 'aria-label': '초점', oninput: () => { v = +knob.value; } }); b.foot.append(el('div', { class: 'boonknob' }, Boon.pic('boscope', 54), knob)); b.top.replaceChildren(el('b', {}, STEP[0]), Easy.pips(0, 3));
    function sample(g, r) {                                        // 가운데가 원점, r은 접안경의 반지름
      if (i < 2) return i ? (g.rotate(Math.sin(t * .7) * .2), Games.drawFry(g, 0, 0, r * 1.1, 0, t * 9, '#d9cdb0', px())) : void [[-.3, -.1], [.28, -.24], [.02, .3]].forEach(([x, y], j) => put(g, 'egg', x * r, y * r + Math.sin(t + j) * 3, r * .52));
      if (!shade) { const s = View.snap(kid, 300, 220, { flare: .9, gill: 0 }); shade = document.createElement('canvas'); shade.width = s.width; shade.height = s.height; const z = shade.getContext('2d'); z.drawImage(s, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#4b5a66'; z.fillRect(0, 0, s.width, s.height); } const w = r * 1.75; g.drawImage(shade, -w / 2, -w * 11 / 30, w, w * 22 / 30);
    }
    b.run(dt => {
      b.back(); t += dt; const r = Math.min(b.W * .36, (b.H - 200) * .46, 260), cx = b.W / 2, cy = 66 + r + Math.max(0, (b.H - 190 - r * 2) / 2 - 20), off = Math.abs(v - goal) / 100, f = Math.max(0, off - .02) * 5;
      const n1 = Math.max(12, Math.round(r * 2 * (px() ? .5 : 1 + Math.max(0, 1 - f * 8)) / (1 + f * 13))); small.width = small.height = n1; q.fillStyle = '#e6efe4'; q.fillRect(0, 0, n1, n1); q.save(); q.translate(n1 / 2, n1 / 2); q.scale(n1 / r / 2, n1 / r / 2); sample(q, r); q.restore();
      g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip(); g.imageSmoothingEnabled = !px() || f > .1; g.drawImage(small, cx - r, cy - r, r * 2, r * 2); const e = g.createRadialGradient(cx, cy, r * .6, cx, cy, r); e.addColorStop(0, 'rgba(20,24,34,0)'); e.addColorStop(1, 'rgba(20,24,34,.6)'); g.fillStyle = e; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.restore();
      Pics.fit(g, 'boeye', cx, cy, r * 2 / EYE, r * 2 / EYE);
      if (end) { end += dt; if (end > 1.5 && !b.over) { b.close(); looked(n, best, kid); } return; }
      hold = off < .035 ? hold + dt : 0; if (hold) { g.strokeStyle = '#8fd46a'; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, r + 5, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, hold / .7)); g.stroke(); }
      if (hold > .7) { hold = 0; Sound.good(); Sound.buzz(16); b.burst(cx, cy - r * .6, 14); if (i === 2) { end = .001; knob.disabled = true; b.tip(''); b.top.replaceChildren(el('b', {}, STEP[2]), Easy.pips(3, 3)); } else { i++; goal = i === 1 ? 74 : 40; b.top.replaceChildren(el('b', {}, STEP[i]), Easy.pips(i, 3)); } }
    });
  }
  function looked(n, x, kid) {
    if (n.scope) return; n.scope = 1; const found = []; if (!Genes.COD[x.k]) for (const f of [n.a, n.b].map(Core.byId)) if (f && S().fish.includes(f) && !f.family && !Core.knows(f, x.k)) { const id = Core.hiddenOf(f, x.k); f.poss[x.k] = [Genes.LOCI[x.k].a.findIndex(a => a[0] === id)]; found.push([f, id]); }
    Boon.used('doctor'); const v = Genes.COD[x.k] ? +x.v : x.v, p = finish('현미경 보기', 'doctor', (x.c === n.kids.length ? '이 떼는 거의 다 이런 모습으로 크겠네!' : `이 떼에 이런 모습이 자라고 있네! 여덟에 ${x.c}마리쯤일세.`).replace('여덟', ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][n.kids.length] || n.kids.length), [], { extra: el('div', { class: 'boonsee' }, Easy.chip(x.k, v), found.length ? el('div', {}, found.map(([f, id]) => el('p', {}, el('b', {}, nameOfFish(f)), `에게 숨은 ${Genes.seen(x.k, id)}`))) : null) }); BookArt.watch(p.box);
  }

  // ---------- 떠돌이 상인: 바라는 물건을 부탁하고, 다음에 올 때 꾸러미를 푼다 ----------
  function peddler() {
    const b = Boon.B(); if (b.want) return unwrap(b.want); const s = S(), L = Rare.list().slice().sort((x, y) => (s.decor[x.id] || 0) - (s.decor[y.id] || 0));
    const p = sheet('무엇을 구해 올까요', [el('div', { class: 'two' }, L.map(d => el('div', { class: 'fishcard good cart' }, Easy.decor(d.id, 76), el('b', {}, d.name, s.decor[d.id] ? el('small', {}, ` ×${s.decor[d.id]}`) : null), btn(`사기 · ${d.cart}코인`, () => { if (s.coin < d.cart) return toast(lackCoin(d.cart)); s.coin -= d.cart; b.want = { id: d.id, day: s.day }; b.use.peddler = { ...(b.use.peddler || {}), seen: 1 }; Core.save(); Sound.coin(); p.close(); sheet('구해 주세요', [World.portrait('peddler', '"알겠어요. 이레 뒤에 꼭 들고 올게요. 덤도 기대해요!"')], { tap: 1, onclose: () => Home.ui() }); }, s.coin < d.cart ? 'sub' : ''))))], { full: true, ic: 'bag' });
  }
  function unwrap(w) {
    const b = board('꾸러미 풀기', 'peddler', { bg: 'boon-counter', tip: '꾸러미를 톡톡 두드려요', color: '#e8d6b4', ic: 'bag', sound: 'shop', at: 1 }), g = b.g; let n = 0, hop = 0, end = 0, t = 0; b.down = () => { if (end) return; n++; hop = 1; Sound.rustle(); Sound.buzz(12); const x = b.W / 2, y = b.box[1] + b.box[3] * .7; b.burst(x, y, 6, ['#d9ad74', '#f0d6a8']); if (n >= 4) { end = .001; Sound.big(); b.tip(''); b.burst(x, y, 40); } };
    b.p.el.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') b.down(); });
    b.run(dt => { b.back(); t += dt; hop = Math.max(0, hop - dt * 3.4); const x = b.W / 2, y = b.box[1] + b.box[3] * .81, k = b.k; g.fillStyle = 'rgba(80,50,24,.2)'; g.beginPath(); g.ellipse(x, y, 110 * k, 15 * k, 0, 0, TAU); g.fill(); const j = Math.sin(hop * Math.PI);
      if (!end) { g.save(); g.translate(x, y); g.rotate(Math.sin(hop * 14) * .1 * hop + (hop ? 0 : Math.sin(t * 7) * .025)); g.scale(1 + j * .08, 1 - j * .09); Pics.draw(g, 'sack', 230 * k, { foot: 1 }); g.restore(); } else { end += dt; const e = Math.min(1, end * 2.4), z = e < 1 ? e * (2 - e) : 1; glow(g, x, y - 90 * k, 170 * k, '255,232,150', .6); g.save(); g.translate(x, y - (1 - z) * 20); Scenes.decor(g, w.id, 190 * k * z + 1, { style: View.style }); g.restore(); if (end > 1.6 && !b.over) { b.close(); got(w); } } });
  }
  function got(w) { const s = Boon.B(); if (!s.want) return; s.want = null; Boon.used('peddler'); const far = ['blossom', 'berry', 'mapleaf', 'frost'][(Core.season() + 2) % 4]; finish('구해 주세요', 'peddler', '찾느라 산을 두 개 넘었어요. 이건 그 산에서 주운 덤이에요!', [deco(w.id), item(far, 2, 1)]); }

  // ---------- 빵집 이웃: 노릇해진 빵을 제때 꺼낸다 ----------
  function guest1() {
    const b = board('물고기빵 굽기', 'guest1', { bg: 'boon-oven', tip: '노릇노릇할 때 톡 꺼내요', color: '#5c3524', ic: 'gift', sound: 'shop' }), g = b.g, V = shuffle([.105, .135, .17]), P = V.map((v, i) => ({ h: -i * .12, v, out: 0, s: 0 })); let t = 0, end = 0; const good = () => P.filter(p => p.s === 1).length, show = () => b.top.replaceChildren(...P.map(p => { const c = Boon.pic('bobread', 34); if (p.s !== 1) c.style.opacity = p.s ? .15 : .4; return c; })); show();
    const spot = i => { const w = Math.min(b.W, 620); return [b.W / 2 + (i - 1) * w * .27, b.box[1] + b.box[3] * (.595 + (i === 1 ? .035 : 0))]; }, take = i => { const p = P[i]; if (p.out || end) return; p.out = .001; p.s = p.h > .62 && p.h < .9 ? 1 : 2; const [x, y] = spot(i); p.s === 1 ? Sound.good() : Sound.no(); Sound.buzz(12); b.say(p.s === 1 ? '노릇노릇!' : p.h <= .62 ? '아직 하얘요' : '조금 탔어요', x, y - 50); if (p.s === 1) b.burst(x, y, 16); show(); if (P.every(p => p.out)) end = .001; };
    b.down = (x, y) => { const L = P.map((_, i) => [Math.hypot(spot(i)[0] - x, spot(i)[1] - y), i]).filter(q => !P[q[1]].out).sort((a, z) => a[0] - z[0])[0]; if (L && L[0] < 90 * b.k) take(L[1]); }; b.p.el.addEventListener('keydown', e => { if (/^[123]$/.test(e.key)) { e.stopPropagation(); take(e.key - 1); } });
    const loaf = {}; function bread(h) {                          // 반죽에서 갈색, 까만색으로
      const a = Pics.art('bobread'); if (!a) return null; const n = Math.round(clamp(h, 0, 1.25) * 24), key = View.style + n; if (loaf[key]) return loaf[key]; const c = document.createElement('canvas'); c.width = a.w; c.height = a.h; const q = c.getContext('2d'); q.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h); q.globalCompositeOperation = 'source-atop'; const u = n / 24; if (u < .64) { q.fillStyle = `rgba(252,240,214,${Math.pow((.64 - u) / .64, .6) * .9})`; q.fillRect(0, 0, a.w, a.h); } if (u > .84) { q.fillStyle = `rgba(46,24,14,${Math.min(.78, (u - .84) * 2.3)})`; q.fillRect(0, 0, a.w, a.h); } return loaf[key] = c;
    }
    b.run(dt => {
      b.back(.12); t += dt; const k = b.k; glow(g, b.W / 2, b.box[1] + b.box[3] * .56, Math.min(b.W, 620) * .62, '255,150,60', .2 + Math.sin(t * 7) * .03 + Math.sin(t * 11.3) * .02);
      P.forEach((p, i) => { if (!p.out) { p.h += p.v * dt * (t > 1 ? 1 : 0); if (p.h > 1.22) take(i); } else p.out += dt; const c = bread(p.h), [x, y0] = spot(i), e = Math.min(1, p.out * 2.2), y = y0 + e * 96 * k; if (!c) return; const n = 104 * k * (.92 + Math.min(.08, Math.max(0, p.h) * .1)) * (1 + e * .12), z = n / Math.max(c.width, c.height); g.fillStyle = 'rgba(20,8,4,.35)'; g.beginPath(); g.ellipse(x, y + c.height * z * .46, n * .44, n * .08, 0, 0, TAU); g.fill(); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.drawImage(c, x - c.width * z / 2, y - c.height * z / 2, c.width * z, c.height * z);
        if (!p.out && p.h > .5) for (let j = 0; j < 3; j++) { const e = (t * .5 + j / 3 + i * .2) % 1; g.fillStyle = p.h > .9 ? `rgba(60,48,44,${(1 - e) * .5})` : `rgba(255,248,236,${(1 - e) * .4})`; g.beginPath(); g.arc(x + Math.sin(e * 5 + j * 2) * 9 * k, y - 30 * k - e * 60 * k, (5 + e * 9) * k, 0, TAU); g.fill(); } });
      if (end) { end += dt; if (end > 1.3 && !b.over) { b.close(); const n = Math.max(1, good()), s = Boon.B(); s.bread = Math.min(9, s.bread + n); Boon.used('guest1'); finish('물고기빵 굽기', 'guest1', good() === 3 ? '이제 화덕을 물려줘도 되겠구나!' : good() ? '잘 구웠다! 든든하게 먹고 다니렴.' : '탄 빵도 추억이지. 내가 구운 걸 하나 가져가렴.', [Easy.loot(Boon.pic('bobread', 60), '물고기빵', '+' + n)], { extra: el('p', { class: 'center' }, '하루에 하나, 저절로 먹고 시간을 아껴요') }); } }
    });
  }

  // ---------- 화가: 밑그림 위에 붓질해 색을 살린다 ----------
  function guest2() { World.pickFish('누구를 그릴까요', S().fish.slice(), paint); }
  function paint(f) {
    const b = board('베타 초상화', 'guest2', { bg: 'boon-studio', tip: '붓으로 문질러 색을 칠해요', color: '#e6dcc8', ic: 'gift', sound: 'shop' }), g = b.g, a = { f, day: S().day, bg: (S().day + Boon.peek().art.length) % 4 }, W1 = 480, H1 = 384, mask = document.createElement('canvas'), m = mask.getContext('2d'), out = document.createElement('canvas'), o = out.getContext('2d'); mask.width = out.width = W1; mask.height = out.height = H1;
    const sketch = document.createElement('canvas'); sketch.width = W1; sketch.height = H1; let full = null; const ready = () => { if (full || !(full = Boon.canvasOf(a, W1, H1))) return !!full; const q = sketch.getContext('2d', { willReadFrequently: true }); q.drawImage(full, 0, 0); const im = q.getImageData(0, 0, W1, H1), d = im.data, L = new Float32Array(W1 * H1); for (let i = 0; i < L.length; i++) L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; const z = px() ? 4 : 2; for (let y = 0; y < H1; y++) for (let x = 0; x < W1; x++) { const i = y * W1 + x, e = Math.min(1, (Math.abs(L[i] - L[y * W1 + Math.min(W1 - 1, x + z)]) + Math.abs(L[i] - L[Math.min(H1 - 1, y + z) * W1 + x])) / 70); d[i * 4] = 250 - 130 * e; d[i * 4 + 1] = 244 - 136 * e; d[i * 4 + 2] = 228 - 128 * e; d[i * 4 + 3] = 255; } q.putImageData(im, 0, 0); return true; };
    const box = document.createElement('canvas'); box.width = box.height = 24; box.getContext('2d').fillRect(2, 2, 20, 20); const rub = rubbed(box, 10); let last = null, brush = null, ok = 0, end = 0, done = 0, dab = 0;
    const size = () => Math.min(b.W - 26, (b.H - 170) / .8, 640), mid = () => [b.W / 2, Math.max(size() * .4 + 62, (b.H - 40) / 2)]; b.down = (x, y) => { last = [x, y]; b.move(x, y, true); }; b.up = () => { last = null; };
    b.move = (x, y, held) => { brush = [x, y]; if (!held || end || !full) return; const n = size(), [cx, cy] = mid(), w = n * .86, h = n * .8 * .82, from = last || [x, y], d = Math.hypot(x - from[0], y - from[1]), k = Math.max(1, Math.ceil(d / 10)); for (let j = 1; j <= k; j++) { const u = (mix(from[0], x, j / k) - cx) / w + .5, v = (mix(from[1], y, j / k) - cy) / h + .5, r = 40; m.beginPath(); if (px()) m.rect(Math.round((u * W1 - r) / 12) * 12, Math.round((v * H1 - r) / 12) * 12, 84, 84); else for (let i = 0; i < 5; i++) m.ellipse(u * W1 + Math.sin(i * 2.4) * 12, v * H1 + Math.cos(i * 1.9) * 12, r * .8, r * .55, i, 0, TAU); m.fill(); done = rub.hit(u, v, .115); } last = [x, y]; dab += d; if (dab > 40) { dab = 0; Sound.stroke(); Sound.buzz(4); } if (done > .88) { end = .001; ok = 1; Sound.big(); b.tip(''); b.burst(cx, cy, 36); } };
    b.run(dt => {
      b.back(); if (!ready()) return; const n = size(), [cx, cy] = mid(); if (end) { end += dt; m.globalAlpha = .12; m.fillRect(0, 0, W1, H1); m.globalAlpha = 1; } o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W1, H1); o.drawImage(mask, 0, 0); o.globalCompositeOperation = 'source-in'; o.drawImage(full, 0, 0);
      const w = n * .86, h = n * .8 * .82; g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.fillStyle = 'rgba(70,50,30,.2)'; g.fillRect(cx - n / 2 + 5, cy - n * .4 + 8, n, n * .8); g.drawImage(sketch, cx - w / 2, cy - h / 2, w, h); g.drawImage(out, cx - w / 2, cy - h / 2, w, h); Pics.fit(g, 'boframe', cx, cy, n, n * .83);
      if (brush && !end) { g.save(); g.translate(...brush); g.rotate(.6); Pics.draw(g, 'bobrush', 150, { foot: 1 }); g.restore(); }
      if (end > 1.6 && !b.over) { b.close(); Boon.paint(f, a.bg); Boon.used('guest2'); finish('베타 초상화', 'guest2', '이 색은 오늘 이 아이에게만 있는 색이에요.', [], { extra: el('div', { class: 'boonart' }, Boon.framed(Boon.portrait(), Math.min(320, innerWidth - 70))) }); }
    });
  }

  // ---------- 꼬마: 보물 지도를 파 보며 뜨거운 쪽을 찾는다 ----------
  function guest3() {
    const b = board('보물찾기', 'guest3', { bg: 'boon-map', tip: '지도를 톡 파 봐요. 가까우면 뜨거워요', color: '#d8b98a', ic: 'gift', sound: 'village' }), g = b.g, X = [.16 + R() * .68, .2 + R() * .55], D = [], MOST = 7; let end = 0, found = 0, t = 0; const HOT = ['#e5523f', '#f2994a', '#f4cf52', '#6fb3dc'], show = () => b.top.replaceChildren(Easy.face('guest3', 34), el('b', {}, `${MOST - D.length}번`)); show();
    // 지도 그림에서의 자리로 잰다. 화면이 넓거나 낮아도 보물은 늘 보이는 곳에 있다
    const area = () => { const w = Math.min(b.W - 20, 560), h = b.H - 130; return [(b.W - w) / 2, 60, w, h]; }, at = p => { const [x, y, w, h] = area(); return [x + p[0] * w, y + p[1] * h]; };
    const far = p => { const [, , w, h] = area(), s = Math.sqrt(w * h); return Math.hypot((p[0] - X[0]) * w, (p[1] - X[1]) * h) / s; };
    b.down = (x, y) => {
      if (end) return; const [ax, ay, w, h] = area(), p = [(x - ax) / w, (y - ay) / h]; if (p[0] < -.02 || p[0] > 1.02 || p[1] < -.02 || p[1] > 1.02 || D.some(d => Math.hypot(at(d.p)[0] - x, at(d.p)[1] - y) < 16)) return;
      const d = far(p), was = D.length ? D[D.length - 1].d : 9, n = d < .085 ? 0 : d < .2 ? 1 : d < .36 ? 2 : 3; Sound.dig(); Sound.buzz(14); D.push({ p, d, n, t: 0 }); show(); b.burst(x, y, 9, ['#8a5a34', '#b98652'], 120);
      if (!n) { found = 1; end = .001; b.tip(''); setTimeout(Sound.big, 250); b.burst(...at(X), 36); } else { b.say([, '앗, 뜨거워!', '따뜻해!', '차가워!'][n], x, y - 34, n === 1 ? 1.2 : 1); if (D.length > 1) b.tip(Math.abs(was - d) < .02 ? '아까랑 비슷해' : d < was ? '아까보다 가까워졌어!' : '아까보다 멀어졌어'); if (D.length >= MOST) end = .001; }
    };
    b.run(dt => {
      b.back(); t += dt; const k = b.k; for (const d of D) { d.t += dt; const [x, y] = at(d.p); if (!d.n) continue; put(g, 'bohole', x, y, 40 * k); g.lineWidth = 4; g.strokeStyle = HOT[d.n]; const e = Math.min(1, d.t * 3); g.beginPath(); g.arc(x, y, (15 + 13 * e) * k, 0, TAU); g.stroke(); if (d.n === 1) for (let i = 0; i < 3; i++) glow(g, x + (i - 1) * 8 * k, y - 12 * k - Math.sin(t * 6 + i) * 4, 12 * k, '255,150,60', .5); }
      if (end) { end += dt; const [x, y] = at(X); g.save(); g.translate(x, y + 24 * k); if (found) glow(g, 0, -20, 90 * k, '255,226,130', .6); Pics.chest(g, 78 * k, found && end > .55, Math.min(1, Math.max(0, end - .55) * 2)); g.restore(); if (end > 1.9 && !b.over) { b.close(); dug(found); } }
    });
  }
  function dug(ok) {
    const s = Boon.B(); Boon.used('guest3'); if (!ok) return finish('보물찾기', 'guest3', '헤헤, 내가 이겼다! 그래도 이건 줄게.', [item('shell', 2)]); s.map++; const L = [coins(60), item(['marble', 'relic', 'stone'][s.map % 3], 2, 1)]; if (s.map === 3) L.push(deco('starflag', 2));
    finish('보물찾기', 'guest3', s.map === 3 ? '세 번이나 찾다니! 내 별표 깃발, 특별히 줄게!' : '우아, 찾았다! 반씩 나누자. 다음엔 더 어렵게 숨길 거야!', L);
  }

  // ---------- 의자 할아버지: 가만히 있으면 물가의 동물이 찾아온다. 손을 대면 놀라 달아난다 ----------
  const COME = { sparrow: ['sparrow', .335, .655, 40, 'flap'], squirrel: ['squirrel', .82, .77, 56, 'chit'], duck: ['duck', .3, .56, 58, 'quack'], dragonfly: ['dragonfly', .68, .4, 44, 'pop'], bfly: ['bfly', .16, .7, 32, 'pop'], treefrog: ['treefrog', .665, .735, 36, 'croak'], leapfish: ['leapfish', .55, .5, 44, 'splash'], snail: ['snail', .46, .83, 34, 'pop'] }, CALLED = { sparrow: '참새', squirrel: '다람쥐', duck: '오리', dragonfly: '잠자리', bfly: '나비', treefrog: '청개구리', leapfish: '뛰는 물고기', snail: '달팽이' };
  function guest4() {
    const winter = Core.season() === 3, seat = Boon.peek().seat, L = shuffle(winter ? ['sparrow', 'squirrel', 'duck'] : Boon.SEATS).sort((x, y) => (seat[x] || 0) - (seat[y] || 0)).slice(0, 5), b = board('빈 의자', 'guest4', { bg: winter ? 'boon-seat-ice' : 'boon-seat', year: !winter, tip: '손을 떼고 가만히 있어 봐요', color: '#a8c8b4', ic: 'gift', sound: 'field', at: 1 }), g = b.g, V = [], LEN = 27; let calm = 0, t = 0, end = 0, wait = 3; const snow = Array.from({ length: 40 }, () => [R(), R(), R()]), queue = [...L], show = () => b.top.replaceChildren(Easy.face('guest4', 34), el('b', {}, '쉿'), Easy.pips(V.filter(v => !v.off).length, L.length)); show();
    b.down = () => { if (end) return; calm = 0; wait = 3; const stay = V.filter(v => !v.off); if (stay.length) { const v = stay[stay.length - 1]; v.off = .001; queue.unshift(v.id); Sound.flap(); b.tip('앗, 놀랐나 봐요. 가만히'); show(); } else b.tip('손을 떼고 가만히 있어 봐요'); };
    b.run(dt => {
      b.back(); if (!end) { t += dt; b.clock(1 - t / LEN); } const W = b.W, H = b.H, k = b.k, [bx, by, bw, bh] = b.box, w = Math.min(W, 620); if (winter) { g.fillStyle = '#fff'; for (const q of snow) { q[1] = (q[1] + dt * (.05 + q[2] * .05)) % 1; g.beginPath(); g.arc((q[0] + Math.sin(t + q[2] * 9) * .01) * W, q[1] * H, 1.4 + q[2] * 2, 0, TAU); g.fill(); } }
      if (S().slot > 1) { g.fillStyle = S().slot === 3 ? 'rgba(20,28,72,.4)' : 'rgba(200,100,40,.14)'; g.fillRect(0, 0, W, H); }
      if (!end && !b.touch) { calm += dt; if (calm > 1.5) b.tip(''); if (calm > wait && queue.length) { const id = queue.shift(); V.push({ id, t: 0, off: 0 }); Sound[COME[id][4]](); wait = calm + 3.9; show(); } }
      for (const v of V) { const [art, u, y0, n, ] = COME[v.id]; v.t += dt; if (v.off) v.off += dt * 1.6; if (v.off > 1.2) continue; const e = Math.min(1, v.t / 1.1), z = e * (2 - e), side = u < .5 ? -1 : 1, fly = /dragonfly|bfly/.test(v.id), x = W / 2 + (u - .5) * w + side * (1 - z) * w * .4 + (v.off || 0) * side * w * .6, base = Math.max(by + y0 * bh, H * (y0 - .06)), y = Math.min(base, H - 40) + (fly ? Math.sin(v.t * 2.2) * 9 : v.id === 'leapfish' ? -Math.abs(Math.sin(v.t * 1.1)) * 46 * k + 20 : v.id === 'duck' ? Math.sin(v.t * 1.6) * 2 : -Math.abs(Math.sin(v.t * 5)) * (v.t % 4 < .9 || e < 1 ? 7 : 0)) - (v.off || 0) * (fly || v.id === 'sparrow' ? 160 : 20); if (v.id === 'leapfish' && Math.sin(v.t * 1.1) < .1 && Math.sin(v.t * 1.1) > -.1) continue; g.globalAlpha = Math.min(1, z * 1.5) * (1 - clamp(v.off || 0, 0, 1)); if (v.id === 'duck') { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + n * k * .48, n * k * .6, n * k * .13, 0, 0, TAU); g.stroke(); } g.save(); if (v.id === 'duck') { g.beginPath(); g.rect(0, 0, W, y + n * k * .5); g.clip(); } put(g, v.off && v.id === 'sparrow' ? 'sparrowfly' : art, x, y + (v.id === 'duck' ? n * k * .16 : 0), n * k * 1.15, 0, v.id === 'dragonfly' ? 0 : (side > 0) !== !!v.off ? /sparrow|duck|leapfish|snail/.test(v.id) : 0); g.restore(); g.globalAlpha = 1; }   // 오리 발은 물에 잠겨 보이지 않는다
      if (!end && (t >= LEN || !queue.length && calm > wait - 1.4)) { end = .001; Sound.love(); } if (end) { end += dt; if (end > 1 && !b.over) { b.close(); rested(V.filter(v => !v.off).map(v => v.id)); } }
    });
  }
  function rested(L) {
    const s = Boon.B(), first = L.filter(id => !s.seat[id]), had = Boon.SEATS.every(id => s.seat[id]); for (const id of L) s.seat[id] = 1; const all = !had && Boon.SEATS.every(id => s.seat[id]); for (const f of S().fish) Stress.calm(f, 14 + L.length * 2); Boon.used('guest4');
    const n = Boon.SEATS.filter(id => s.seat[id]).length; finish('빈 의자', 'guest4', all ? '모두 다녀갔구먼. 이 작은 의자는 자네 베타 자리일세.' : L.length ? '가만히 있으니 다들 오는구먼.' : '바람 소리도 좋지 않은가.', [...L.map((id, i) => Easy.loot(Boon.pic(id, 54), CALLED[id], first.includes(id) ? 'NEW' : null, i)), all ? deco('emptyseat', 5) : null].filter(Boolean), { extra: el('p', { class: 'center' }, '베타들도 푹 쉬었어요 ', el('b', {}, `${n} / ${Boon.SEATS.length}`)) });
  }
  return { granny, boat, bro, sis, doctor, peddler, guest1, guest2, guest3, guest4, sibling, hopes, chosen, board };   // board는 유리 공방(glass.js)도 쓴다
})();
