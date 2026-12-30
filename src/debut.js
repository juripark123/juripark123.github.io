// 어린 베타의 첫인사. 집에서 태어나 갓 다 자란 아이가 이웃 셋 앞에 처음 선다. 점수도 순위도 심사위원도 없다. 모두 첫 리본을 받는다
// 이웃이 보고 싶은 곳(얼굴, 빛깔, 꼬리, 등지느러미)을 말하면 베타의 그곳을 톡 누른다. 베타가 그곳을 뽐내고, 이웃이 그 아이의 진짜 모습을 말해 준다
// 못 찾으면 그 자리가 빛나고, 그래도 안 누르면 베타가 스스로 보여 준다. 하루의 칸을 쓰지 않는다. 베타 쇼(show.js)의 점수와는 이어지지 않는다
// 저장: 베타마다 f.bud(간직한 날), f.first(첫인사를 한 날). S.today.debut 하루에 한 마리
const Debut = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px', wait = ms => new Promise(r => setTimeout(r, ms)), R = Math.random, DAYS = 10, TELL = 3, GIFT = 20, LOVE = 5;
  // ---------- 누가 설 수 있나 ----------
  const young = f => !!f && !f.family && !f.first && f.bud && S().day - f.bud < DAYS && S().fish.includes(f), fit = f => young(f) && !Health.sick(f) && !(Core.tankFor(f) || { cup: 1 }).cup;
  const open3 = () => S().day > 2 && !S().today.debut, can = f => open3() && fit(f), next = () => open3() ? S().fish.filter(f => fit(f) && S().day - f.bud < TELL).sort((a, b) => b.bud - a.bud)[0] || null : null;
  const kept = f => { if (f && S().fish.includes(f)) { f.bud = S().day; Core.save(); } };
  // 오늘 줄: 간직하고 사흘 동안만 알린다. 그 뒤에는 베타 정보 창에서 열흘까지 설 수 있다
  function todo() { const f = next(); if (!f) return null; const c = View.picture(f, 40, 30); c.style.cssText = 'width:40px;height:30px'; return { pic: c, name: `${nameOfFish(f)}의 첫인사`, fn: () => start(f), why: el('i', { class: 'hiheart' }, icon('heart')) }; }

  // ---------- 보고 싶은 곳. at은 그림의 자리(가로는 머리 쪽이 크다) ----------
  const PART = {
    face: { tap: '얼굴을', ask: '얼굴 보고 싶어!', at: () => [655, 0], say: f => ({ calm: '느긋한 눈이네', curious: '눈이 반짝반짝해!', shy: '수줍은 얼굴이야', brave: '씩씩한 얼굴이네!', glut: '입이 오물오물해' }[f.temper] || '눈이 참 맑아') },
    body: { tap: '몸을', ask: '빛깔 보여 줘!', at: () => [430, 0], say: f => Genes.traits(f).pat === 'tancho' ? '흰 빛이 곱다!' : `${Core.colorName(f)} 빛이 곱다!` },
    tail: { tap: '꼬리를', ask: '꼬리 보여 줘!', at: e => [(e.l + 290) / 2, 0], say: f => { const t = Genes.traits(f); return `${t.dbl === '2' ? '더블 ' : ''}${Genes.nameOf('tail', t.tail)} 꼬리네!`; } },
    back: { tap: '등지느러미를', ask: '등지느러미는?', at: e => [350, -e.up * .62], say: () => '깃발처럼 활짝 폈네!' } };
  const mixup = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  // 할머니와, 나와 가장 친한 이웃 둘
  const crowd = () => { const fr = S().friend || {}; return ['granny', ...['bro', 'sis', 'doctor', 'boat', 'guest1', 'guest2', 'guest3', 'guest4'].map(id => [id, (fr[id] || 0) + (fr['met' + id] ? .5 : 0) + ((S().day * 7 + id.length * 3 + id.charCodeAt(id.length - 1)) % 9) / 20]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0])]; };
  const LOOKS = { guest1: 'guest3', guest2: 'guest4', guest3: 'guest1', guest4: 'guest2' }, src = id => `art/flow/people/${View.style}-${LOOKS[id] || id}-full.webp`;   // 그림 번호와 주민 번호가 다르다(world.js)
  let G = null; const gone = g => g !== G || g.dead || window.place !== 'show';

  function start(f) {
    if (!can(f)) return toast(S().today.debut ? '첫인사는 하루에 한 마리씩 해요' : '지금은 인사하러 갈 수 없어요'); sheets.slice().forEach(p => p.close());
    const from = window.place; World.leave(); World.stageFull(); window.place = 'show'; const P = mixup(['face', 'body', 'back']).slice(0, 2); G = { f, from, who: crowd(), ask: mixup(['tail', ...P]), n: 0, got: [], dead: false, cloth: Show.cloths(f).find(x => !x.mark).col, pose: Strike.deck(f)[0] };
    Object.assign(stage, { foods: [], other: null, goal: null, hungry: 0, flaring: 0, air: 0, floor: 0, home: null, follow: false, hideMe: 0, shade: '', items: [], zoom: .62, stageOf: 3, cam: [0, 0], on: {}, wander: false, rest: null }); stage.put(f); stage.me.strike = null; $('#stage').style.visibility = '';
    layout(); stage.me.x = -stage.w * .2; stage.me.y = stage.h * .52; Sound.ambient('show'); Sound.good(); play(G);
  }
  function layout() {
    const box = $('#scene'), W = box.clientWidth, H = box.clientHeight, P = px(), d = P ? 1 : Math.min(1.5, devicePixelRatio || 1), t = G.t = { x: Math.round(W * .07), y: Math.round(H * .2), w: Math.round(W * .86), h: Math.round(H * .34) }, fit = Fit.wide && (t.w = Math.min(t.w, Math.round(t.h * 3.3)), t.x = Math.round((W - t.w) / 2)), c = el('canvas', { width: Math.round(W * d), height: Math.round(H * d), style: `width:${W}px;height:${H}px` }); G.size = W + 'x' + H;
    Scenes.late(c, g => { g.scale(d, d); yard(g, W, H, P); if (Pics.ready(View.style)) for (let i = 0; i < 3; i++) Pics.fit(g, 'bunting', W * (i + .5) / 3, H * .135, W / 3 + 4, H * .08); shelf(g, t, P); }); box.replaceChildren(c);
    const head = t.y + t.h + 48, foot = Math.round(Math.max(H * .845, Math.min(H * .96, head + H * .25))), ph = Math.round(Math.min(H * .25, W * .52, foot - head));   // 말풍선이 어항 받침에 가리지 않게 그 아래에 선다
    G.folk = G.who.map((id, i) => { const im = el('img', { src: src(id), alt: World.person(id).name, draggable: 'false' }), say = el('span', { class: 'gaze' }), e = el('div', { class: 'fan', style: `left:${W * (.19 + i * .31)}px;top:${foot - ph}px;height:${ph}px` }, im, say); im.onerror = () => { im.onerror = null; im.replaceWith(Easy.face(id, Math.round(ph * .5))); }; box.append(e); return { e, say, im, id }; });
    Object.assign($('#stage').style, { transition: '', inset: 'auto', left: t.x + 'px', top: t.y + 'px', width: t.w + 'px', height: t.h + 'px' }); stage.world(1, 1, cloth(G.cloth));
    const pips = el('span', { class: 'palpips hipips' }), hearts = () => [0, 1, 2].map(i => el('i', { class: 'h' + (i < G.n ? ' on' : '') }, icon('heart'))); pips.append(...hearts()); G.pips = () => pips.replaceChildren(...hearts());
    const cue = G.cue || (G.cue = el('div', { class: 'hicue', 'aria-live': 'polite' })); cue.style.top = Math.max(66, t.y - 56) + 'px';
    $('#ui').replaceChildren(cue, el('div', { class: 'top' }, el('div', { class: 'chip row', style: 'flex-wrap:nowrap;gap:8px' }, el('b', {}, '첫인사'), pips), el('button', { class: 'round', style: 'margin-left:auto', 'aria-label': '그만하기', onclick: () => leave() }, icon('x'))));
  }
  // 할머니네 분양소 앞. 배경은 조금 옅게 해서 무대가 먼저 보이게 한다
  function yard(g, W, H, P) { const h = Math.max(H, W * 844 / 390), w = h * 390 / 844; g.save(); g.translate((W - w) / 2, -(h - H) * .3); Scenes.paint(g, 'adopt', w, h, { ...World.look(), phase: 1 }); g.restore(); g.fillStyle = P ? 'rgba(244,236,210,.36)' : 'rgba(251,246,234,.5)'; g.fillRect(0, 0, W, H); }
  function shelf(g, t, P) { const y = t.y + t.h; g.fillStyle = 'rgba(40,30,20,.2)'; g.fillRect(t.x - 8, y + 12, t.w + 16, 8); g.fillStyle = P ? '#8a5a38' : '#a9794f'; g.fillRect(t.x - 14, y - 2, t.w + 28, 15); g.fillStyle = 'rgba(255,240,210,.35)'; g.fillRect(t.x - 14, y - 2, t.w + 28, 3); if (P) { g.strokeStyle = '#22303f'; g.lineWidth = 2; g.strokeRect(t.x - 14, y - 2, t.w + 28, 15); } }
  // 무대 뒤의 천과, 양쪽으로 걷어 묶은 막
  function cloth(col) {
    const n = parseInt(col.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], css = (k, a = 1) => `rgba(${c.map(x => Math.round(Math.min(255, x * k))).join()},${a})`, P = px(); return (g, W, H) => {
      g.fillStyle = css(1); g.fillRect(0, 0, W, H); const hang = Pics.art('cloth'); if (hang) { g.drawImage(hang.im, hang.x, hang.y, hang.w, hang.h, 0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = css(1); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; } else if (P) for (let i = 0; i < 9; i++) { g.fillStyle = css(.9); g.fillRect(Math.round((i + .3) * W / 9), 0, Math.round(W / 40), H); } else for (let i = 0; i < 9; i++) { const x = (i + .5) * W / 9, l = g.createLinearGradient(x - W / 20, 0, x + W / 20, 0); l.addColorStop(0, css(.86, 0)); l.addColorStop(.5, css(.84, .6)); l.addColorStop(1, css(.86, 0)); g.fillStyle = l; g.fillRect(x - W / 20, 0, W / 10, H); }
      const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, 'rgba(255,255,255,.22)'); l.addColorStop(1, 'rgba(20,50,60,.2)'); g.fillStyle = l; g.fillRect(0, 0, W, H);
      for (const s of [0, 1]) { const side = Pics.art('drape'); if (side) { const h = H * 1.03, w = Math.min(W * .3, h * side.w / side.h); g.save(); if (s) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(side.im, side.x, side.y, side.w, side.h, 0, -2, w, h); g.restore(); continue; } g.save(); if (s) { g.translate(W, 0); g.scale(-1, 1); } g.beginPath(); g.moveTo(0, 0); g.lineTo(W * .2, 0); g.quadraticCurveTo(W * .17, H * .34, W * .035, H * .52); g.quadraticCurveTo(W * .1, H * .78, W * .075, H); g.lineTo(0, H); g.closePath(); g.fillStyle = '#b8503f'; g.fill(); g.lineWidth = P ? 4 : 1.6; g.strokeStyle = P ? '#22303f' : 'rgba(90,30,24,.6)'; g.stroke(); g.clip(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(W * (.03 + i * .05), -2); g.quadraticCurveTo(W * (.03 + i * .035), H * .3, W * .02, H * .52); g.quadraticCurveTo(W * (.02 + i * .02), H * .75, W * (.015 + i * .02), H); g.lineWidth = P ? 3 : 2.4; g.strokeStyle = i % 2 ? 'rgba(255,190,160,.3)' : 'rgba(90,24,20,.3)'; g.stroke(); } g.restore(); g.save(); if (s) { g.translate(W, 0); g.scale(-1, 1); } g.fillStyle = '#e8b43c'; g.fillRect(0, H * .5, W * .05, H * .04); g.restore(); }
      g.strokeStyle = P ? '#22303f' : '#6f9a99'; g.lineWidth = P ? 6 : 5; g.strokeRect(0, 0, W, H);
    };
  }

  // ---------- 무대 ----------
  const spot = k => { const s = stage.scaleOf(), e = View.extent(G.f, 3), m = stage.me, [x, y] = PART[k].at(e); return [m.x + (x - (e.l + e.r) / 2) * s * m.face, m.y + y * s]; };
  const talk = (p, t, cls) => { p.say.textContent = t; p.say.className = 'gaze ' + cls; }, hush = p => { p.say.className = 'gaze'; p.e.classList.remove('up'); };
  const paused = g => sheets.length || document.hidden || g.hold;
  const nap = async (g, ms) => { for (let t = 0; t < ms && !gone(g); t += 50) { await wait(50); while (!gone(g) && paused(g)) await wait(120); } };
  async function play(g) {
    const m = stage.me, f = g.f; let want = '', late = 0, hit = null, to = [.5, .52];
    const base = { idle: false, tap: () => true, down: (x, y) => { if (!want || hit || gone(g)) return true; const e = View.extent(f, 3), d = Object.keys(PART).map(k => { const [a, b] = spot(k); return [Math.hypot(x - a, y - b), k]; }).sort((a, b) => a[0] - b[0]), mine = d.find(q => q[1] === want)[0]; if (d[0][0] > (e.r - e.l) * stage.scaleOf() * .55) return true; if (mine < d[0][0] * 1.25 + 8) hit = want; else miss(); return true; },
      tick: dt => { if (gone(g)) return; if (want && !hit) late += dt; const q = 1 - Math.exp(-dt * 2.4), x = stage.w * to[0], y = stage.h * to[1] + Math.sin(stage.t * 1.7) * stage.h * .018; m.x += (x - m.x) * q; m.y += (y - m.y) * q; m.vx = m.vy = 0; if (late > 10) hit = want; },
      draw: c => { if (!want || hit || late < 2.6) return; const [x, y] = spot(want), r = stage.w * .085 * (1 + Math.sin(stage.t * 5) * .1); c.save(); c.globalAlpha = Math.min(1, (late - 2.6) * 2); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = 'rgba(255,240,170,.3)'; c.fill(); c.lineWidth = px() ? 7 : 5; c.strokeStyle = px() ? '#22303f' : 'rgba(120,80,20,.45)'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ffe58a'; c.stroke(); c.restore(); } };
    const miss = () => { Sound.pop(); const p = g.folk[g.n]; p.say.classList.remove('oops'); void p.say.offsetWidth; p.say.classList.add('oops'); late = Math.max(late, 2); };
    stage.on = base; m.face = 1; await nap(g, 1100); if (gone(g)) return; stage.splash(m.x, m.y, 8); g.folk.forEach(p => p.e.classList.add('up')); await nap(g, 500); if (gone(g)) return; g.folk.forEach(p => p.e.classList.remove('up'));
    for (let i = 0; i < 3; i++) {
      const k = g.ask[i], p = g.folk[i]; if (i) m.face = -m.face; to = [.5 + .03 * m.face, .52]; await nap(g, 450); if (gone(g)) return;
      late = 0; hit = null; p.e.classList.add('up'); talk(p, PART[k].ask, 'look'); Sound.pop(); want = k; late = i ? 1.2 : 2.6; g.cue.replaceChildren(pict('hand'), el('b', {}, `베타의 ${PART[k].tap} 톡 눌러 주세요`)); g.cue.classList.add('on');   // 어디를 누를지 말하고, 첫 자리는 바로 빛난다
      while (!hit) { await wait(40); if (gone(g)) return; }
      want = ''; g.cue.classList.remove('on'); Sound.good(); Sound.buzz(15); const [x, y] = spot(k); stage.splash(x, y, 12, ['#f0bd4e', '#ffd9c9', '#fff3d6'][i]); g.n = i + 1; g.pips(); const line = PART[k].say(f); g.got.push([p.id, line]); talk(p, line, 'talk');
      await show(g, k); if (gone(g)) return; hush(p);
    }
    finish(g);
  }
  // 그곳을 뽐낸다
  async function show(g, k) {
    const m = stage.me, ramp = async (id, up, stay) => { for (let t = 0; t < up + stay + 450 && !gone(g); t += 40) { const a = t < up ? t / up : t < up + stay ? 1 : 1 - (t - up - stay) / 450, q = Math.max(0, a); m.strike = { id, k: q * q * (3 - 2 * q) }; await wait(40); } if (!gone(g)) m.strike = null; };
    if (k === 'tail') { stage.flaring = 1; await ramp(g.pose, 700, 1000); stage.flaring = 0; }
    if (k === 'face') { m.look = stage.t; await nap(g, 2300); }
    if (k === 'body') { for (let i = 0; i < 2 && !gone(g); i++) { m.face = -m.face; await nap(g, 850); } await nap(g, 300); }
    if (k === 'back') { stage.flaring = 1; await nap(g, 1700); stage.flaring = 0; await nap(g, 300); }
  }
  async function finish(g) {
    const s = S(), f = g.f; f.first = s.day; s.today.debut = 1; s.coin += GIFT; s.vital += 2; const before = f.love; Core.love(f, LOVE); g.warm = f.love - before; Core.save();   // 상을 먼저 저장한다. 여기서 꺼도 리본이 남는다
    Sound.big(); g.folk.forEach((p, i) => { p.e.classList.add('up'); talk(p, ['짝짝짝!', '잘했어!', '또 보자!'][i], 'talk'); }); for (let i = 0; i < 5; i++) setTimeout(() => { if (!gone(g)) stage.splash(stage.w * (.1 + .8 * R()), stage.h * (.15 + .4 * R()), 12, ['#f0bd4e', '#e58a97', '#6fa58f', '#fff3d6'][i % 4]); }, i * 130);
    stage.me.look = stage.t; await nap(g, 1900); if (gone(g)) return; let photo = null;
    const p = sheet(`${nameOfFish(f)}의 첫 리본`, [el('div', { class: 'firstwin' }, el('div', { class: 'tank pop' }, Strike.picture(f, 230, 180, g.pose, 1)), ribbon(84)), el('div', { class: 'note firstsay' }, g.got.map(([id, t]) => el('div', { class: 'row' }, head(g, id), el('b', {}, t)))), el('p', { class: 'row', style: 'justify-content:center' }, g.warm ? [icon('heart'), '더 친해졌어요'] : null, `+${GIFT}코인`)],
      { lock: true, foot: [btn('기념사진', () => { if (photo && S().photos.includes(photo)) return Book.photo(photo, () => {}); photo = Book.keep(portrait(g), `${nameOfFish(f)}의 첫인사`, true); }, 'sub'), btn('좋아요', () => p.close())], onclose: () => { Sound.coin(); leave(); } });
  }
  // 이웃의 얼굴. 온몸 그림의 위쪽만 잘라 쓴다
  function head(g, id) { const p = g.folk.find(q => q.id === id), im = p.im; if (!im.naturalWidth) return Easy.face(id, 44); const c = el('canvas', { width: 88, height: 88, style: 'width:44px;height:44px;flex:none', role: 'img', 'aria-label': World.person(id).name }), q = c.getContext('2d'), w = im.naturalHeight * .27; q.imageSmoothingEnabled = !px(); q.imageSmoothingQuality = 'high'; q.drawImage(im, (im.naturalWidth - w) / 2, 0, w, w, 0, 0, 88, 88); return c; }
  function leave() { const g = G; if (!g || g.dead) return; g.dead = true; stage.on = {}; stage.flaring = 0; stage.boost = 1; stage.wander = true; if (stage.me) { stage.me.strike = null; stage.me.look = -9; stage.me.x = stage.w / 2; } $('#ui').replaceChildren(); S().cur = Math.max(0, S().fish.indexOf(g.f)); World.stageFull(); if (g.from === 'tank') { World.leave(); Home.enter(); } else World.room(); }
  addEventListener('resize', () => setTimeout(() => { if (window.place !== 'show' || !G || G.dead) return; const b = $('#scene'); if (b.clientWidth + 'x' + b.clientHeight !== G.size) layout(); }, 260));

  // ---------- 첫 리본과 기념사진 ----------
  // 쇼의 금, 은, 동 리본과 헷갈리지 않게 분홍 꽃 모양에 새싹을 넣는다
  function rosette(g, n) {
    if (Pics.draw(g, 'sprout', n)) return;
    const P = px(), u = n / 100, ink = P ? '#22303f' : 'rgba(96,46,52,.75)'; g.save(); g.scale(u, u); g.translate(-50, -50); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = P ? 4 : 2; g.fillStyle = '#cf6d7f';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(50 + s * 3, 54); g.lineTo(50 + s * 27, 93); g.lineTo(50 + s * 15, 89); g.lineTo(50 + s * 8, 99); g.lineTo(50 - s * 5, 62); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#efa3ad'; g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = 33 + 5 * Math.abs(Math.cos(a * 4)); g.lineTo(50 + Math.cos(a) * r, 40 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(50, 40, 23, 0, TAU); g.fillStyle = '#fff8e8'; g.fill(); g.lineWidth = P ? 3 : 1.6; g.strokeStyle = '#cf6d7f'; g.stroke();
    g.strokeStyle = '#4f8a52'; g.lineWidth = P ? 5 : 3.4; g.beginPath(); g.moveTo(50, 55); g.quadraticCurveTo(49, 46, 50, 37); g.stroke(); g.fillStyle = '#74b266'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(50, 39); g.quadraticCurveTo(50 + s * 4, 25, 50 + s * 16, 27); g.quadraticCurveTo(50 + s * 15, 39, 50, 39); g.fill(); g.lineWidth = P ? 2.6 : 1.4; g.stroke(); } g.restore();
  }
  function ribbon(n) { const q = px() ? Math.round(n / 1.6) : n * 2, c = el('canvas', { width: q, height: q, class: 'rib', style: `width:${n}px;height:${n}px`, role: 'img', 'aria-label': '첫 리본' }), g = c.getContext('2d'); Scenes.late(c, g => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q, q); g.translate(q / 2, q / 2); rosette(g, q * .98); }); return c; }
  function portrait(g0) {
    const W = 600, H = 800, M = 20, w = W - M * 2, h = 620, P = px(), c = el('canvas', { width: W, height: H }), g = c.getContext('2d'), v = n => getComputedStyle($('#app')).getPropertyValue(n).trim(), d = S().day; g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H); g.save(); g.translate(M, M); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.imageSmoothingEnabled = !P; g.imageSmoothingQuality = 'high';
    yard(g, w, h, P); if (Pics.ready(View.style)) for (let i = 0; i < 3; i++) Pics.fit(g, 'bunting', w * (i + .5) / 3, 34, w / 3 + 4, 60); const t = { x: 70, y: 78, w: 420, h: 270 }; g.save(); g.translate(t.x, t.y); g.beginPath(); g.rect(0, 0, t.w, t.h); g.clip(); cloth(g0.cloth)(g, t.w, t.h); g.imageSmoothingEnabled = !P; g.drawImage(View.posed(g0.f, t.w - 60, t.h - 24, g0.pose, 1), 30, 12, t.w - 60, t.h - 24); g.restore(); shelf(g, t, P);
    const fh = 236; g0.folk.forEach((p, i) => { const im = p.im; if (!im.naturalWidth) return; const iw = fh * im.naturalWidth / im.naturalHeight; g.drawImage(im, w * (.36 + i * .235) - iw / 2, h - fh - 6, iw, fh); }); const me = Hero.create({ style: View.style, look: S().look, still: true }); me.act('joy'); for (let i = 0; i < 14; i++) me.update(.03, {}); me.draw(g, w * .13, h - 8, 236 * Hero.SIZE);
    g.restore(); g.strokeStyle = 'rgba(60,50,35,.25)'; g.lineWidth = 1.5; g.strokeRect(M, M, w, h); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = P ? '#22303f' : '#4b3a2b'; g.font = `700 46px ${v('--title')}`; g.fillText(nameOfFish(g0.f), M + 8, M + h + 62, 400); g.fillStyle = '#7d6b57'; g.font = `24px ${v('--body')}`; g.fillText(`첫인사, ${Core.year()}년째 ${Core.SEASONS[Core.season()]} ${(d - 1) % 14 + 1}일`, M + 8, M + h + 106, 400); g.save(); g.translate(W - 88, M + h + 62); g.rotate(.08); rosette(g, 138); g.restore(); return c;
  }
  // 베타 정보 창: 받은 첫 리본, 또는 아직 설 수 있으면 인사하러 가는 단추
  function card(f) { if (f.myth) return null; if (f.first) return el('div', { class: 'row showown' }, el('span', {}, ribbon(38), '이웃과 첫인사를 했어요')); return can(f) ? btn('이웃에게 첫인사 하기', () => start(f), 'sub wide') : null; }
  return { start, can, next, todo, kept, card, ribbon, portrait, leave, PART, get G() { return G; } };
})();
