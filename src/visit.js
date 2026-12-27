// 새집 구경. 안부 편지를 읽고, 떠나보낸 베타가 사는 집에 놀러 간다. 집마다 어항과 그 집만의 풍경이 다르다. 칸은 쓰지 않고, 안 가도 잃는 것은 없다
// 밥을 주거나 쓰다듬거나 재주를 보면 그 집의 기념 도장을 받는다. S.homeStamp = { 집 번호: 처음 간 날 }. 넷과 여덟을 모으면 어항 장식이 온다
const Visit = (() => {
  const S = () => Core.S, R = Math.random, TAU = Math.PI * 2, px = () => View.style === 'px', stamps = () => S().homeStamp || {}, count = () => Object.keys(stamps()).length, GIFT = { 4: 'toyball', 8: 'minifount' };
  let now = null;                                                 // 지금 와 있는 곳 { m, f, home, items, fed, done, t }
  // 편지가 온 여덟 집(mail.js FROM과 같은 차례). mark는 도장 그림이 되는 장식, say는 도착했을 때 그 집의 한마디
  const deco = (water, floor, light, ...L) => ({ water, floor, light, items: L.map(([id, x, y, k = 1], n) => ({ id, x, y, s: (DECOR.find(d => d.id === id) || { size: .3 }).size * k, flip: x > .5 ? 1 : 0, n: 1, k: n + 1, on: 0 })) });
  const HOMES = [
    { name: '숲길 작은 집', mark: 'hollow', air: leaves, say: '창밖에서 나뭇잎이 날아와요', tank: deco('forest', 'grass', '', ['fern', .13, .83], ['hollow', .62, .86], ['shroom', .9, .87], ['moss', .34, .92]) },
    { name: '바닷가 등대', mark: 'tower', air: beam, say: '등대 불빛이 지나가요', tank: deco('blue', 'white', '', ['tower', .76, .86], ['conch', .2, .9], ['shellbed', .46, .92], ['vallis', .08, .81]) },
    { name: '언덕 위 도서관', mark: 'lantern', air: dust, say: '아이들이 어항 앞에 모여 있어요', tank: deco('hill', 'pebble', '', ['bonsai', .22, .85], ['lantern', .8, .87], ['cairn', .5, .9]) },
    { name: '골목 국수집', mark: 'teapot', air: steam, say: '국수 삶는 김이 모락모락 나요', tank: deco('dusk', 'soil', 'warm', ['teapot', .7, .88], ['cup', .3, .9], ['anubias', .1, .83], ['redleaf', .92, .82]) },
    { name: '산 너머 꽃집', mark: 'lily', air: petals, say: '꽃잎이 살랑살랑 떨어져요', tank: deco('bloom', 'pink', 'rose', ['lily', .2, .82], ['toad', .72, .87], ['redleaf', .92, .83], ['grass', .46, .92]) },
    { name: '강 건너 음악실', mark: 'bell', air: notes, say: '누가 피아노를 치고 있어요', tank: deco('canal', 'black', '', ['bell', .3, .24], ['pavilion', .7, .86], ['vallis', .1, .81], ['glass', .44, .93]) },
    { name: '기찻길 역무실', mark: 'bridge', air: train, say: '곧 기차가 지나가요', tank: deco('marsh', 'soil', '', ['bridge', .6, .87], ['drift', .24, .86], ['fern', .92, .83]) },
    { name: '달동네 옥상', mark: 'moonlamp', air: moon, say: '달이 아주 가까이 보여요', tank: deco('lake', 'white', 'moon', ['moonlamp', .74, .87], ['stars', .4, .24], ['seiryu', .26, .87], ['bottle', .52, .93]) }];
  const where = m => m.to ? { name: World.person(m.to).name, tank: Birthday.DRESS[m.to] || HOMES[m.home].tank, air: null, say: '반갑게 맞아 주었어요' } : HOMES[m.home], dressed = items => (HOMES.find(h => h.tank.items === items) || {}).tank || null;

  // ---------- 집마다 다른 풍경. 어항 유리 앞에 가볍게 얹는다. h는 와 있은 시간 ----------
  const drift = (g, h, id, n, size, way = 1) => { for (let i = 0; i < n; i++) { const p = i * 1.618 % 1, y = (h * (.045 + p * .03) + p * 3.7) % 1.15 - .08, x = ((i * .37 + Math.sin(h * .6 + i * 2) * .06 + h * .012 * way) % 1.1 + 1.1) % 1.1 - .05; g.save(); g.globalAlpha = .82; g.translate(x * stage.W, y * stage.H); g.rotate(Math.sin(h * 1.1 + i) * .9); Pics.draw(g, id, size * (.8 + p * .5) * (stage.u || stage.w) / 390); g.restore(); } };
  function leaves(g, h) { drift(g, h, 'lfgreen', 5, 24); }
  function petals(g, h) { drift(g, h, 'petal', 8, 20); }
  function beam(g, h) { const W = stage.W, H = stage.H, q = h % 6 / 2.6; if (q > 1) return; const x = W * (-.5 + q * 2), a = Math.sin(q * Math.PI) * .42, e = g.createLinearGradient(x - W * .3, 0, x + W * .3, 0); e.addColorStop(0, 'rgba(255,244,196,0)'); e.addColorStop(.5, `rgba(255,244,196,${a})`); e.addColorStop(1, 'rgba(255,244,196,0)'); g.fillStyle = e; g.beginPath(); g.moveTo(x - W * .1, 0); g.lineTo(x + W * .1, 0); g.lineTo(x + W * .34, H); g.lineTo(x - W * .34, H); g.fill(); }
  function dust(g, h) { const W = stage.W, H = stage.H; g.fillStyle = 'rgba(255,240,190,.75)'; for (let i = 0; i < 16; i++) { const p = i * .618 % 1, x = W * ((p + Math.sin(h * .3 + i) * .04 + 1) % 1), y = H * (1 - (h * .022 + i * .271) % 1), r = 1.4 + p * 1.8; g.globalAlpha = .3 + .5 * Math.abs(Math.sin(h + i)); px() ? g.fillRect(x, y, r * 2, r * 2) : (g.beginPath(), g.arc(x, y, r, 0, TAU), g.fill()); } g.globalAlpha = 1; }
  function steam(g, h) { const W = stage.W, H = stage.H; for (let i = 0; i < 9; i++) { const q = (h * .13 + i / 9) % 1, x = W * (.12 + i * .37 % 1 * .8) + Math.sin(h + i * 2) * 14, y = H * (1.02 - q * .62), r = W * (.05 + q * .09), a = Math.sin(q * Math.PI) * .2; const e = g.createRadialGradient(x, y, 0, x, y, r); e.addColorStop(0, `rgba(255,252,244,${a})`); e.addColorStop(1, 'rgba(255,252,244,0)'); g.fillStyle = e; g.fillRect(x - r, y - r, r * 2, r * 2); } }
  function notes(g, h) { for (let i = 0; i < 4; i++) { const q = (h * .16 + i / 4) % 1, x = stage.W * (.16 + i * .24) + Math.sin(h * 1.6 + i) * 12, y = stage.H * (.96 - q * .6); g.save(); g.globalAlpha = Math.sin(q * Math.PI) * .85; g.translate(x, y); g.rotate(Math.sin(h * 1.4 + i) * .25); Pics.draw(g, 'note1', 25 * (stage.u || stage.w) / 390); g.restore(); } }
  function train(g, h) { const W = stage.W, H = stage.H, q = h % 9 - 2.2; if (q < 0 || q > 2.6) { now.train = 0; return; } if (!now.train) { now.train = 1; Sound.whoosh && Sound.whoosh(); stage.me.flick = 1; stage.me.look = -9; stage.me.vx += stage.me.face * 60; stage.splash(stage.me.x, stage.me.y, 4); } const a = Math.sin(q / 2.6 * Math.PI) * .3; g.fillStyle = `rgba(255,226,150,${a})`; for (let i = -1; i < 6; i++) { const x = W * (i * .34 + (q * 1.9) % .34); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + W * .2, 0); g.lineTo(x + W * .08, H); g.lineTo(x - W * .12, H); g.fill(); } }
  function moon(g, h) { const W = stage.W, H = stage.H, x = W * .5, y = H * .5, e = g.createRadialGradient(x, y, 0, x, y, W * .5); e.addColorStop(0, `rgba(214,228,255,${.26 + .05 * Math.sin(h)})`); e.addColorStop(1, 'rgba(214,228,255,0)'); g.fillStyle = e; g.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const a = Math.sin(h * .9 + i * 2.1); if (a < .2) continue; const X = W * (.06 + i * .618 % 1 * .88), Y = H * (.2 + i * .37 % 1 * .16), r = W * .012 * a; g.strokeStyle = `rgba(255,250,214,${a * .9})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X - r, Y); g.lineTo(X + r, Y); g.moveTo(X, Y - r); g.lineTo(X, Y + r); g.stroke(); } }

  // ---------- 놀러 가기 ----------
  function go(m, after) {
    const kin = Core.byId(m.f); if (!kin) return; const f = { ...kin, name: m.name || kin.name, temper: m.temper || kin.temper || 'calm', love: kin.love || (m.love ? 24 : 6), trk: kin.trk || (m.trick ? { [m.trick]: [Tricks.NEED, 0] } : {}) }, h = where(m), close = f.love >= 10;   // 떠난 아이는 가족 기록에 짧게만 남아, 편지에 적힌 성격과 재주로 채운다
    while (sheets.length) { const q = sheets.at(-1); q.close(); if (sheets.at(-1) === q) break; }
    Home.arena(f, .72); stage.put(f); stage.glass = 1; $('#app').classList.add('tanked'); stage.items = h.tank.items; stage.world(1, 1); stage.soft = .5; stage.wander = true; now = { m, f, h, t: 0, fed: 0, done: 0, after, home: m.to ? -1 : m.home };
    const me = stage.me; me.x = stage.W * (close ? .86 : .7); me.y = stage.H * (close ? .5 : .62); me.vx = me.vy = 0; me.face = -1; if (close) setTimeout(() => { if (now && now.f === f) { stage.rush(stage.W * .42, stage.H * .46); setTimeout(() => { if (now && now.f === f) stage.me.look = stage.t; }, 620); } }, 700);
    Sound.ambient('tank'); const mine = now; stage.on = { hand: 1, touch: () => { heart(); mark(); }, tap: (x, y) => { const i = !stage.foods.length && Math.hypot(x - me.x, y - me.y) > stage.w * .2 && Decorate.at(stage, x, y); if (!i || !Idle.play(stage, i)) return false; Sound.pop(); return true; },
      tick: dt => { mine.t += dt; for (const q of hearts) q.t += dt; if (mine.fed === 1 && !stage.foods.length) { mine.fed = 2; stage.hungry = 0; stage.me.look = stage.t; heart(); mark(); ui(); } },
      draw: g => { if (now !== mine) return; g.save(); h.air && h.air(g, mine.t); g.restore(); const k = (stage.u || stage.w) / 390; for (const q of hearts) { const e = q.t / 1.4; if (e > 1) continue; g.save(); g.globalAlpha = Math.min(1, (1 - e) * 2); g.translate(q.x + Math.sin(e * 6) * 7, q.y - e * 66 * k); Pics.draw(g, 'heart2', 24 * k); g.restore(); } while (hearts.length && hearts[0].t > 1.4) hearts.shift(); } };
    ui(); Easy.tell('mail', close ? `${josa(nameOfFish(f), '이', '가')} 알아보고 달려와요!` : `${josa(nameOfFish(f), '이', '가')} 여기 살아요`, h.say, 3000); setTimeout(() => { if (now === mine && !mine.done && !sheets.length) toast(h.say, 2800); }, 3600);
  }
  const hearts = [], heart = () => { for (let i = 0; i < 3; i++) hearts.push({ x: stage.me.x + (R() - .5) * 60, y: stage.me.y - 26 - R() * 20, t: -i * .16 }); };
  function feed() { if (now.fed) return; now.fed = 1; stage.soft = 0; stage.hungry = 1; Sound.splash(); for (let i = 0; i < 4; i++) stage.drop('pellet', stage.W * (.3 + i * .13 + R() * .05), stage.H * (.19 + R() * .03)); ui(); }
  function trick() { const f = now.f, L = Tricks.known(f), t = L[(now.turn = (now.turn || 0) + 1) % L.length]; stage.hungry = 0; if (Tricks.show(f, t, { stage: 1, at: 'swim', done: () => { stage.soft = .5; heart(); mark(); } })) stage.soft = 0; }
  // 기념 도장. 한 집에 한 번
  function mark() {
    if (now.done) return; now.done = 1; const s = S(), k = now.home; if (k < 0 || stamps()[k]) return; (s.homeStamp ||= {})[k] = s.day; const n = count(), id = GIFT[n]; if (id) s.decor[id] = (s.decor[id] || 0) + 1; Core.save(); const mine = now;
    setTimeout(() => { if (now !== mine) return; Sound.win(id ? 3 : 1); if (id) document.querySelectorAll('.polaroid').forEach(e => e.remove()); if (id) sheet(n === 8 ? '여덟 집을 다 가 봤어요!' : '새집 네 곳에 다녀왔어요!', [board(), el('p', {}, n === 8 ? '여덟 집이 함께 선물을 보냈어요.' : '모두가 선물을 보냈어요.'), el('div', { class: 'tiles' }, Easy.loot(Easy.decor(id, 56), Core.decorOf(id).name, '+1'))], { tap: 1 }); else Easy.tell('star', `기념 도장 ${n} / 8`, now.h.name, 2600); ui(); }, 1300);
  }
  function out() { const a = now && now.after; now = null; hearts.length = 0; Tricks.wipe(); stage.on = {}; stage.goal = null; stage.foods = []; stage.hungry = 0; const own = S().fish[Math.max(0, S().cur)] || S().fish[0]; if (own) stage.put(own); $('#app').classList.remove('tanked'); World.room(); Home.ui(); a && a(); }
  function ui() {
    if (!now) return; const f = now.f, T = Tricks.known(f), b = (ic, name, fn, done) => el('button', { type: 'button', class: done ? 'done' : '', onclick: () => { Sound.tap(); fn(); } }, ic === 'camera' ? icon(ic) : pict(ic), name, done ? icon('check') : null);
    $('#ui').replaceChildren(el('div', { class: 'top' }, el('span', { class: 'chip visitname' }, sexMark(f), el('b', {}, now.m.name || nameOfFish(f)), el('small', {}, now.home < 0 ? now.h.name : Mail.FROM[now.home][0])), el('button', { type: 'button', class: 'round', 'aria-label': '집으로', style: 'margin-left:auto', onclick: out }, icon('x'))),
      el('div', { class: 'tray' }, b('feed', '밥 주기', feed, now.fed > 1), T.length ? b('show', '재주 보기', trick) : null, b('camera', '사진 찍기', () => { Book.shoot(f); mark(); })));
  }
  // 여덟 집의 도장. 아직 안 가 본 집은 흐리게
  function board() { const D = stamps(); return el('div', { class: 'homestamps', role: 'img', 'aria-label': `새집 도장 ${count()} / 8` }, HOMES.map((h, i) => el('span', { class: i in D ? 'on' : '' }, i in D ? Easy.decor(h.mark, 44) : el('i', {}, '?'), el('small', {}, h.name)))); }
  const line = () => el('details', { class: 'homebook', open: count() ? '' : null }, el('summary', {}, el('b', {}, '새집 도장'), ` ${count()} / 8`, el('small', {}, count() < 4 ? '넷 모으면 장식 선물' : count() < 8 ? '여덟 모으면 장식 선물' : '다 모았어요')), board());
  return { HOMES, where, go, line, board, count, stamps, dressed, out, get now() { return now; }, _: { mark, feed } };
})();
