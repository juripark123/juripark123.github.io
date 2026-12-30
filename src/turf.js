// 텃세 겨루기: 초록 논의 물속에서 그곳에 사는 야생 수컷이 길을 막는다. 몸은 닿지 않고 지느러미와 아가미로 물결을 밀어낸다. 져도 다치거나 잃지 않는다
// 논문에서 읽은 것: 정면으로 아가미를 펴고(밀기), 옆모습을 보이고(버티기), 아가미를 펴는 동안은 숨이 차서 물 위 공기로 숨을 채운다. 밀리는 물결 선은 게임의 표현이다
// S.turf = { day: 마지막으로 만난 날, n: 겨룬 수, w: 이긴 수, got: 받은 기념 장식 }. 없으면 아직 만난 적이 없다
const Turf = (() => {
  const S = () => Core.S, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), LAND = 'field', T = 40, NAME = { push: '밀기', hold: '버티기', up: '숨쉬기' };
  // ---------- 규칙. 화면을 모른다 ----------
  // 내 동작과 상대 동작이 만났을 때 1초에 물결 선이 상대 쪽으로 가는 정도. 버티기만 하면 상대가 편히 숨을 쉬고, 밀기만 하면 상대가 버티며 되민다
  const GAIN = { push: { push: 0, hold: -.1, up: .13 }, hold: { push: .05, hold: -.02, up: -.07 }, up: { push: -.13, hold: 0, up: 0 } };
  const AIR = { push: -.34, hold: -.16, up: .72 };
  // 성격마다 [미는 힘, 숨이 주는 빠르기, 숨이 차는 빠르기]. 더 좋은 성격은 없다(test/turf.test.js로 잰다)
  const WAY = { brave: [1.12, 1.16, 1], calm: [.95, .86, .95], curious: [1, 1, 1.08], shy: [.93, .95, 1.2], glut: [1.04, 1, .95] };
  const level = () => Math.min(4, (S().turf || {}).w || 0);
  // 상대: do 지금 동작, next 다음 동작, left 남은 시간, tell 몸짓으로 알리는 중
  function make(temper, lv, first, r = Math.random) { return { line: .5, air: 1, foe: 1, tired: 0, t: T, way: WAY[temper] || WAY.curious, lv, first, step: 0, do: 'hold', next: 'up', left: first ? 1.2 : .9, tell: 0, r }; }
  function plan(q) {
    if (q.first && q.step < 3) return ['up', 'push', 'hold'][q.step]; if (q.foe < .24) return 'up';
    const L = [['push', (q.foe > .5 ? 3 : 1.4) * (q.tired ? 3 : 1)], ['hold', q.act === 'push' ? 3 : 1.4], ['up', q.foe < .6 ? 2.4 : .7]].filter(x => x[0] !== q.do); let x = q.r() * L.reduce((a, b) => a + b[1], 0); return (L.find(b => (x -= b[1]) < 0) || L[0])[0];
  }
  const span = q => q.first && q.step <= 3 ? 2.8 : (q.do === 'up' ? 1.45 : 1.35 + q.r() * .8) * (1 - .06 * q.lv), warn = q => q.first && q.step < 3 ? .9 : .62 - .06 * q.lv;
  // want: 플레이어가 누르고 있는 동작. 숨이 다하면 반쯤 찰 때까지 쉰다
  function step(q, want, dt) {
    q.act = q.tired ? 'up' : want; const [power, use, fill] = q.way; let g = GAIN[q.act][q.do]; if (q.act === 'push' && g > 0) g *= power; q.gain = g; q.line = clamp(q.line + g * dt, 0, 1);
    q.air = clamp(q.air + AIR[q.act] * (q.act === 'up' ? fill : use) * dt, 0, 1); q.foe = clamp(q.foe + AIR[q.do] * (q.do === 'up' ? 1 : .8) * dt, 0, 1);
    if (q.air <= 0) q.tired = 1; else if (q.tired && q.air >= .45) q.tired = 0;
    q.t -= dt; q.left -= dt; if (!q.tell && q.left <= warn(q)) { q.next = plan(q); q.tell = 1; } if (q.left <= 0) { q.do = q.next; q.step++; q.tell = 0; q.left = span(q); }
    q.over = q.line >= 1 || q.line <= 0 || q.t <= 0; return q.over;
  }
  const won = q => q.line > .52, best = d => ({ push: 'hold', hold: 'up', up: 'push' })[d];

  // ---------- 기념 장식. 여기서 이긴 수로만 얻는다. 그림은 art/flow/wc-turf.webp (합치기/텃세겨루기/bake.py) ----------
  const PRIZE = [[1, 'strawman', 'tfstraw'], [5, 'paddylord', 'tfstone']], after = d => PRIZE.find(x => !(d.got || []).includes(x[1])) || null, prize = d => { const x = after(d); return x && d.w >= x[0] ? x : null; };   // 장식이 없던 첫 판에서 이미 이긴 저장은 다음에 이길 때 받는다
  const PLACE = /*PLACE*/{"wc": {"tfstraw": [0, 0, 314, 400, 41], "tfstone": [316, 0, 293, 400, 41]}}/*PLACE*/;
  if (typeof DECOR !== 'undefined' && typeof Scenes !== 'undefined') {
    for (const st in PLACE) Object.assign(THINGS[st], PLACE[st]);
    DECOR.push({ id: 'strawman', name: '꼬마 허수아비', cat: 'deco', size: .36, use: 'around', price: null, craft: null, mood: ['warm'], text: '초록 논에서 처음 이긴 날의 기념이에요.' },
      { id: 'paddylord', name: '논 주인 석상', cat: 'stone', size: .42, use: 'around', price: null, craft: null, mood: ['cool', 'green'], text: '논 주인을 다섯 번 이긴 아이의 기념이에요.' });
    const old = Scenes.decor; Scenes.decor = (g, id, size, o = {}) => { const x = PRIZE.find(x => x[1] === id); if (!x) return old(g, id, size, o); if (!Pics.draw(g, x[2], size, { style: o.style || 'wc', foot: 1 })) old(g, 'pebble', size, o); };
  }
  const goal = d => { const x = after(d); return x ? el('div', { class: 'turfgoal' }, World.pic(x[1], 46), el('span', {}, el('b', {}, Core.decorOf(x[1]).name), el('small', {}, d.w ? `${Math.max(1, x[0] - d.w)}번 더 이기면` : '처음 이기면'))) : null; };

  // ---------- 만나기 ----------
  const due = t => !!(t && t.land === LAND && t.f && t.f.sex === 'm' && !(typeof Health !== 'undefined' && Health.sick(t.f)) && !(typeof Stress !== 'undefined' && Stress.level(t.f) > 1) && (S().turf || {}).day !== S().day && (((S().turf || {}).n || 0) < 3 || Math.random() < .65));
  let live = 0;
  // 물속 구간을 잠깐 맡았다가 그대로 돌려준다. back: 뒤 소품 그리기
  function meet(trip, back) {
    const s = S(), f = trip.f, ui = $('#ui'), was = { on: stage.on, foods: stage.foods, ui: [...ui.childNodes] }, m = stage.me, k = (stage.u || stage.w) / 390, wide = Math.min(stage.w, 560 * k), foe = Object.assign(Core.wildKin('sp', 'm'), { name: '논 주인' }), D = s.turf = s.turf || { day: 0, n: 0, w: 0 }; D.day = s.day; Core.save(); live = 1;
    const cx = clamp(m.x + 100 * k, stage.w / 2, stage.W - stage.w / 2), cy = clamp(m.y, stage.H * .1 + 215 * k, Math.max(stage.H * .1 + 215 * k, (stage.floor || stage.H * .8) - 95 * k)), cam = [cx - stage.w / 2, clamp(cy - stage.h * .47, -(stage.head || 0), stage.H - stage.h)];
    const o = stage.other = { f: foe, x: cx + stage.w * .75, y: cy, vx: 0, vy: 0, face: -1, near: 1, flare: 0, full: 0, ph: 3, shadow: true, a: .7, cover: 0 }, say = el('div', { class: 'swimsay turfsay', role: 'status' }), talk = t => { if (say.textContent !== t) say.textContent = t; };
    const eye = [...stage.cam], zoom = stage.zoom, slim = stage.w < 480 * k ? 1 : 0;   // 좁은 화면에서는 둘 다 끝까지 보이게 조금 작게 본다
     let phase = 'come', q = null, e = 0, want = 'up', glow = 0, shown = '', rings = [], pops = [], done = false; stage.goal = null; stage.foods = []; stage.wander = false; Sound.good();
    const mine = { p: 'up', lift: 0, dx: 0 }, his = { p: 'up', lift: 0, dx: 0 };
    const leave = () => { if (done) return; done = true; live = 0; off(); stage.other = null; stage.zoom = zoom; stage.rest = null; stage.wander = false; stage.flaring = 0; m.fan = 0; m.gape = 0; stage.on = was.on; stage.foods = was.foods; ui.replaceChildren(...was.ui); };
    const pass = () => { phase = 'go'; e = 0; ui.replaceChildren(say); talk('조용히 비켜 갔어요'); };
    // ----- 단추 -----
    const held = new Map(), sync = () => { want = [...held.values()].pop() || 'up'; for (const b of ui.querySelectorAll('.turfkey')) b.classList.toggle('on', b.dataset.k === want); };
    const lift = ev => { if (held.delete(ev.pointerId)) sync(); }, KEY = { ArrowRight: 'push', ArrowLeft: 'hold' }, down = ev => { if (phase !== 'duel' || !KEY[ev.key] || sheets.length) return; ev.preventDefault(); ev.stopPropagation(); held.set(ev.key, KEY[ev.key]); sync(); }, rise = ev => { if (held.delete(ev.key)) sync(); }, drop = () => { held.clear(); sync(); };
    addEventListener('pointerup', lift); addEventListener('pointercancel', lift); addEventListener('keydown', down, true); addEventListener('keyup', rise, true); addEventListener('blur', drop);
    const off = () => { removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); removeEventListener('keydown', down, true); removeEventListener('keyup', rise, true); removeEventListener('blur', drop); };
    const key = (id, o) => { const b = el('button', { type: 'button', class: 'turfkey', 'aria-label': `${NAME[id]}. 꾹 누르기` }, el('span', { class: 'turfpic ' + id }, View.picture(f, 160, 116, o)), el('b', {}, NAME[id])); b.dataset.k = id; b.addEventListener('pointerdown', ev => { ev.preventDefault(); Sound.wake(); try { b.releasePointerCapture(ev.pointerId); } catch (x) { } held.set(ev.pointerId, id); sync(); Sound.buzz(10); }); b.addEventListener('contextmenu', ev => ev.preventDefault()); return b; };
    const air = Easy.gauge('water', '남은 숨'), clock = el('b', {}, T + '초'), quit = el('button', { class: 'chip', style: 'margin-left:auto', 'aria-label': '그만하기', onclick: () => { if (phase === 'duel') { q.line = Math.min(q.line, .49); finish(); } } }, '물러나기');
    function duel() {
      q = make(f.temper, level(), !D.n); D.n++; phase = 'duel'; e = 0; Sound.dash();
      ui.replaceChildren(el('div', { class: 'top' }, el('div', { class: 'chip turfair' }, el('b', {}, '숨'), air.box), el('div', { class: 'chip', role: 'img', 'aria-label': '남은 시간' }, clock), quit), say, el('div', { class: 'turfkeys' }, key('hold', { flare: 1, gill: 0 }), el('span', { class: 'turfup' }, '손을 떼면', el('br'), '숨쉬기'), key('push', { flare: 1 }))); 
    }
    ui.replaceChildren(say);
    const ask = () => { phase = 'ask'; e = 0; o.shadow = false; o.a = 1; talk('이 논에 사는 수컷이 길을 막았어요'); ui.append(el('div', { class: 'tray turfask', style: 'bottom:calc(30px + env(safe-area-inset-bottom))' }, el('button', { class: 'sub', onclick: () => { Sound.tap(); pass(); } }, '비켜 가기'), el('button', { class: 'go', onclick: () => { Sound.tap(); duel(); } }, '겨루기')), el('div', { class: 'turfnote' }, goal(D), el('p', {}, '몸은 닿지 않아요. 져도 다치지 않아요'))); };
    // ----- 끝 -----
    function finish() {
      if (phase !== 'duel') return; phase = 'end'; e = 0; const ok = won(q); q.ok = ok; ui.replaceChildren(say); held.clear(); talk(ok ? '상대가 지느러미를 접고 물러나요' : `${josa(f.name, '이', '가')} 지느러미를 접고 돌아와요`); ok ? Sound.big() : Sound.no();
      if (ok) { D.w++; const L = Land.of(trip.land).item; q.item = L[Math.random() * L.length | 0]; trip.got[q.item] = (trip.got[q.item] || 0) + 1; const x = prize(D); if (x) { q.gift = x[1]; (D.got = D.got || []).push(x[1]); S().decor[x[1]] = (S().decor[x[1]] || 0) + 1; } } Core.love(f, 1); if (typeof Stress !== 'undefined') Stress.add(f, 'flare', 4); Core.save();
    }
    function result() {
      phase = 'sheet'; const p = sheet(q.ok ? '물결을 밀어냈어요!' : '이번에는 물러났어요', [el('div', { class: 'tank pop' }, View.picture(q.ok ? f : foe, 330, 190, { flare: 1 })), el('div', { class: 'tiles turfgot mid' }, q.gift ? Easy.loot(World.pic(q.gift, 60), Core.decorOf(q.gift).name, 'NEW', 2) : null, q.ok ? Easy.loot(World.pic(q.item, 60, 'item'), Trip.itemName(q.item), '+1') : null, Easy.loot(icon('heart'), '친밀도', '+1', 1)), q.gift ? el('p', { class: 'center' }, '어항 꾸미기에서 놓을 수 있어요') : goal(D), el('p', { class: 'center muted' }, q.ok ? `이 논에서 ${D.n}번 겨뤄 ${D.w}번 이겼어요` : '상대가 숨 쉬러 올라갈 때가 밀 때예요')], { foot: [btn('계속 헤엄치기', () => p.close(), 'wide')], onclose: leave });
    }
    // ----- 몸짓. lift는 물 위로 올라간 정도 -----
    const act = (z, p, dt, calm) => { const a = 1 - Math.exp(-dt * 7); z.p = p; z.lift += ((p === 'up' ? 1 : 0) - z.lift) * a; z.dx += ((p === 'push' ? 17 : p === 'hold' ? -4 : -14) - z.dx) * a; z.open = (z.open || 0) + ((p === 'up' ? .06 : 1) - (z.open || 0)) * (1 - Math.exp(-dt * 9)); z.gill = (z.gill || 0) + ((p === 'push' ? 1 : 0) - (z.gill || 0)) * (1 - Math.exp(-dt * 11)); z.beat = (z.beat || 0) + dt; };
    const wear = (b, z, x, y, face, dt) => { const bx = b.x, by = b.y, a = 1 - Math.exp(-dt * 9), quiet = stage.calm; b.x += (x + face * (z.dx + (z.p === 'push' && !quiet ? 5 * Math.sin(z.beat * 9) : 0)) * k - b.x) * a; b.y += (y - z.lift * 88 * k - b.y) * a; b.vx = (b.x - bx) / dt * .5; b.vy = (b.y - by) / dt * .5; b.face = face; b.flare = z.open; b.cover = z.open > .05 ? clamp(z.gill / z.open, 0, 1) : 0; b.lean = z.p === 'push' ? .07 : z.p === 'up' ? -.24 : 0; b.sweep = quiet ? 0 : z.p === 'hold' ? .95 * Math.sin(z.beat * 5) : z.p === 'push' ? .3 * Math.sin(z.beat * 7) : 0; b.gape = z.p === 'up' && z.lift > .7 ? .5 * Math.max(0, Math.sin(z.beat * 7)) : 0; b.fan = 0; b.puff = 0; if (z.p === 'up' && z.lift > .6 && Math.random() < dt * 7) stage.bits.push({ x: b.x + face * 58 * k, y: b.y - 8 * k, vx: 0, vy: -50 * k, r: 2 + Math.random() * 3, life: .8, k: .9, up: 1 }); };
    const X = () => cx + slim * 16 * k + (clamp(q ? q.line : .5, 0, 1) - .5) * wide * (slim ? .24 : .34);
    const TELL = { push: '상대가 밀어와요', hold: '상대가 버텨요', up: '상대가 숨 쉬러 가요' }, DO = { push: '밀기를 꾹!', hold: '버티기를 꾹!', up: '손을 떼고 숨쉬기' };
    stage.on = { idle: false, down: () => true, tap: () => true, under: g => { back && back(g); water(g); },
      tick: dt => {
        if (done || !(dt > 0)) return; e += dt; const a = 1 - Math.exp(-dt * 5); stage.goal = null; eye[0] += (cam[0] - eye[0]) * a; eye[1] += (cam[1] - eye[1]) * a; stage.cam[0] = eye[0]; stage.cam[1] = eye[1];   // 화면이 내 베타를 따라가 상대가 옆으로 밀려나지 않게 둘 사이에 멈춰 둔다
        let line = X(), mx = line - (slim ? 92 : 104) * k, ox = line + (slim ? 76 : 86) * k; stage.zoom += (zoom * (slim ? .88 : 1) - stage.zoom) * a;
        if (phase === 'come') { act(mine, 'rest', dt); mine.open = Math.min(mine.open, .3); act(his, 'rest', dt); his.open = .3; mine.gill = his.gill = 0; if (e > 1.3) ask(); }
        else if (phase === 'ask') { act(mine, 'hold', dt); mine.open = Math.min(mine.open, .45); act(his, Math.sin(e * 1.6) > 0 ? 'push' : 'hold', dt); }
        else if (phase === 'go') { act(mine, 'rest', dt); mine.open = .2; act(his, 'hold', dt); ox += e * 260 * k; o.a = clamp(1 - e, 0, 1); if (e > 1.1) return leave(); }
        else if (phase === 'duel') {
          if (sheets.length) return; const had = q.do, over = step(q, want, dt); act(mine, q.act, dt); act(his, q.tell && q.next === 'up' ? 'hold' : q.do, dt); if (q.tell) { his.dx += (q.next === 'push' ? -60 : 0) * dt; if (q.next === 'up') { his.open = Math.min(his.open, .5); his.lift = Math.max(his.lift, .22); } }
          if (q.do !== had && best(q.do) === q.act && q.act !== 'up') { Sound.pop(); } if (q.gain > .05 && Math.random() < dt * 9) rings.push({ x: line, d: 1, t: 0 }); if (q.gain < -.05 && Math.random() < dt * 9) rings.push({ x: line, d: -1, t: 0 }); glow += ((q.gain > .01 ? 1 : q.gain < -.01 ? -1 : 0) - glow) * a;
          air.set(q.air); air.box.classList.toggle('low', !!q.tired || q.air < .25); clock.textContent = Math.max(0, Math.ceil(q.t)) + '초'; const see = q.tell ? q.next : q.do, tip = q.tired ? '숨이 찼어요. 잠깐 쉬어요' : D.n < 4 ? `${TELL[see]}. ${DO[best(see)]}` : TELL[see]; talk(tip);
          const hot = D.n < 4 && !q.tired ? best(see) : ''; if (hot !== shown) { shown = hot; for (const b of ui.querySelectorAll('.turfkey')) b.classList.toggle('hot', b.dataset.k === hot); const u = ui.querySelector('.turfup'); if (u) u.classList.toggle('hot', hot === 'up'); }
          if (over) finish();
        } else if (phase === 'end') { act(mine, q.ok ? 'push' : 'rest', dt); act(his, q.ok ? 'rest' : 'push', dt); const z = q.ok ? his : mine; z.gill = 0; z.open = Math.min(z.open, .12); if (q.ok) { ox += Math.max(0, e - .9) * 230 * k; o.a = clamp((1.6 - e) / .7, 0, 1); } else mx -= Math.max(0, e - .6) * 90 * k; if (e > 2.3) result(); }
        else if (phase === 'sheet') { act(mine, 'rest', dt); mine.open = .2; if (q.ok) o.a = 0; else { act(his, 'hold', dt); mx -= 130 * k; } }
        wear(m, mine, mx, cy, 1, dt); if (phase === 'go' || phase === 'end' && q.ok && e > .9) { wear(o, his, ox, cy, 1, dt); } else wear(o, his, ox, cy, -1, dt); if (phase === 'come') o.a = Math.min(1, .5 + e * .4);
        m.near = 1; m.look = -9; stage.rest = [m.x / stage.W, m.y / stage.H];
      },
      draw: (g, dt) => { for (const r of rings) r.t += dt * 1.6; rings = rings.filter(r => r.t < 1); } };
    // 물결 선. 내 쪽은 따뜻한 빛, 상대 쪽은 푸른 빛
    function water(g) {
      if (phase !== 'duel' && !(phase === 'end' && e < .8)) return; const x = X(), top = stage.cam[1], H = stage.h, L = stage.cam[0], R = L + stage.w, fade = phase === 'end' ? 1 - e / .8 : Math.min(1, e * 2), wave = (y, p) => x + p + Math.sin(y / (26 * k) + stage.t * 4) * 5 * k; g.save();
      for (const [a, b, c] of [[L, x, '255,214,140'], [x, R, '120,190,235']]) { const d = g.createLinearGradient(a === L ? x : x, 0, a === L ? Math.max(L, x - 150 * k) : Math.min(R, x + 150 * k), 0); d.addColorStop(0, `rgba(${c},${.24 * fade})`); d.addColorStop(1, `rgba(${c},${.07 * fade})`); g.fillStyle = d; g.fillRect(a, top, b - a, H); }
      const draw = (p, w, c) => { g.beginPath(); for (let y = top; y <= top + H; y += 6) { const xx = wave(y, p); g.lineTo(xx, y); } g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
      draw(0, 9 * k, glow > 0 ? `rgba(255,222,130,${.55 * fade})` : glow < 0 ? `rgba(130,200,245,${.55 * fade})` : `rgba(255,255,255,${.35 * fade})`); draw(0, 3 * k, `rgba(255,255,255,${.9 * fade})`); for (const r of rings) draw(r.d * r.t * 70 * k, 2.4 * k, `rgba(255,255,255,${(1 - r.t) * .6 * fade})`); g.restore();
    }
    Turf.now = { get q() { return q; }, get phase() { return phase; }, duel, hold: x => { x ? held.set('t', x) : held.delete('t'); sync(); }, leave };
  }
  return { due, meet, make, step, won, best, WAY, T, LAND, prize, after, get on() { return !!live; }, now: null };
})();
if (typeof module !== 'undefined') module.exports = Turf;
