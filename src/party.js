// 집들이. 이웃 한 사람이 보고 싶은 방을 귀띔하면, 모아 둔 벽지와 장식을 섞어 꾸미고 초대한다. 나흘에 한 번, 하루의 칸은 쓰지 않는다
// 새 손님은 연꽃 테마(nook.js의 lotus)를 한 가지씩 선물로 가져온다. 일곱 사람이 다녀가면 한 벌이 된다
// S.party = { last: 마지막 집들이 날, now: { id, day, want: [[자리, 테마, 말 번호] 셋] }, got: { 주민: { day, n: 마음 1~4, look: { 자리: 테마 } } } }
const Party = (() => {
  const S = () => Core.S, R = Math.random, px = () => View.style === 'px', GAP = 4, NEED = 5, GIFTS = ['seat', 'table', 'rug', 'curtain', 'top', 'hang', 'wall'], PAY = 40;
  const FEEL = { cherry: ['봄이 온 듯한', '꽃잎 날리는'], xmas: ['눈 오는 밤 같은', '선물이 기다리는'], moon: ['밤하늘 같은', '별을 세고 싶은'], hanok: ['옛날이야기 같은', '한지처럼 담백한'], sea: ['파도 소리 들리는', '조개가 떠오르는'], berry: ['숲속 같은', '새콤한 향이 나는'], maple: ['낙엽 밟는 듯한', '알밤이 떠오르는'], lotus: ['연못가 같은', '물 위의 꽃 같은'], sunny: ['햇살 가득한', '해를 닮은'], rain: ['빗소리 들리는', '수국이 떠오르는'], cake: ['달콤한 냄새가 나는', '딸기 크림 같은'], book: ['책 냄새가 나는', '조용히 책 읽고 싶은'], mush: ['이끼 낀 숲 같은', '버섯이 자라는'], betta: ['물속에 있는 듯한', '베타 지느러미 같은'] };
  const P = () => S().party = S().party || { last: -9, now: null, got: {} }, name = id => World.person(id).name, part = id => Nook.PART.find(p => p.id === id), short = id => part(id).name.replace('의자 ', ''), say = ([p, t, k]) => `${FEEL[t][k]} ${short(p)}`;
  // 가진 것: 자리마다 고를 수 있는 테마
  const have = () => { const own = (S().nook || {}).own || {}; return Nook.PART.map(p => [p.id, Nook.THEME.filter(t => own[t.id + ':' + p.id]).map(t => t.id)]).filter(x => x[1].length); };
  const can = () => { const L = have(); return S().act >= 2 && L.length >= 3 && L.reduce((a, x) => a + x[1].length, 0) >= NEED && new Set(L.flatMap(x => x[1])).size > 1; };
  const wait = () => Math.max(0, P().last + GAP - S().day), mix = L => L.map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  // 이번 손님과 귀띔. 가진 것으로 꼭 맞출 수 있는 것만 말한다
  function now() {
    const p = P(); if (p.now) return p.now; if (!can() || wait()) return null;
    const L = Bond.here().filter(id => id !== 'peddler'), id = mix(L).sort((a, b) => (p.got[a] ? p.got[a].day : -1) - (p.got[b] ? p.got[b].day : -1))[0], used = new Set(), want = mix(have()).sort((a, b) => (b[1].length > 1) - (a[1].length > 1)).slice(0, 3).map(([k, T]) => { const t = mix(T).sort((a, b) => used.has(a) - used.has(b))[0]; used.add(t); return [k, t, R() < .5 ? 0 : 1]; });
    p.now = { id, day: S().day, want }; Core.save(); return p.now;
  }
  const todo = () => { if (S().act < 2 || !can()) return null; const n = now(); return n && S().day - n.day < 3 && !n.seen ? { name: `${josa(name(n.id), '이', '가')} 놀러 오고 싶대요. 집들이 귀띔 보기`, fn: () => Nook.open() } : null; };
  // 집 꾸미기 창의 맨 위 줄. shut은 창을 닫는다
  function bar(shut) {
    if (S().act < 2) return null; if (!can()) return el('p', { class: 'partyline' }, pict('home'), `두 테마를 섞어 ${NEED}가지 모으면 이웃을 초대해요`); const n = now(); if (!n) return el('p', { class: 'partyline' }, pict('home'), `다음 손님은 ${wait()}일 뒤에 와요`); if (!n.seen) { n.seen = 1; Core.save(); }
    return el('div', { class: 'partybar' }, Easy.face(n.id, 34), el('b', {}, `${name(n.id)}의 귀띔`), btn('초대', () => { shut(); start(); }), el('p', {}, n.want.map(w => el('span', {}, say(w)))));
  }
  // 그 차림의 방 그림. 780 x 1688
  const room = look => Scenes.late(el('canvas', { width: 780, height: 1688 }), g => { Nook.as(look, () => { Scenes.paint(g, 'home', 780, 1688, { ...World.look(), phase: 1, rain: false }); Nook.draw(g, 780, 1688); }); const f = Home.cur(); if (f) { const im = View.snap(f, 300, 225, { flare: .5 }); g.imageSmoothingEnabled = !px(); g.drawImage(im, 330, 660, 300, 225); } });
  const EYE = { wall: [70, 262, 150], curtain: [195, 238, 270], top: [195, 200, 270], hang: [195, 150, 250], rug: [262, 628, 230], seat: [190, 590, 190], table: [236, 520, 250] };   // 손님이 볼 때의 화면 가운데와 너비(390 x 844로 본 자리)

  // 거실과 같은 잣대(world.js의 TALL)로 선 주인공과 손님. 둘은 어항의 양옆에 서서 베타를 가리지 않는다
  const ME = [66, 634, 287], YOU = [332, 648], TALL = 322;

  function start() {
    const p = P(), n = p.now; if (!n) return; const on = { ...((S().nook || {}).on || {}) }, hit = n.want.map(([k, t]) => on[k] === t), score = 1 + hit.filter(Boolean).length, fresh = !p.got[n.id], W = 340, H = 400;
    // 보상은 시작할 때 정해 적어 둔다. 보다가 닫아도 잃지 않는다
    const piece = fresh ? GIFTS.find(k => !S().nook.own['lotus:' + k]) : null, coin = PAY * score + (fresh && !piece ? 200 : 0), old = p.got[n.id]; if (piece) S().nook.own['lotus:' + piece] = S().day; p.got[n.id] = { day: S().day, n: Math.max(score, old ? old.n : 0), look: old && old.n > score ? old.look : on }; p.last = S().day; p.now = null; S().coin += coin; S().vital += 4; Pal.add(n.id, score); Core.save();
    const c = el('canvas', { width: W * 2, height: H * 2, class: 'fairplay' }), g = c.getContext('2d'), R0 = room(on), hero = Hero.create({ style: View.style, look: S().look, face: 1 }), cap = el('b', { class: 'grow' }, '똑똑, 손님이 왔어요'), hearts = [], folk = el('canvas', { width: 780, height: 1688 }), q = folk.getContext('2d');
    const pair = (hero, id, x, joy, sway, face) => { q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, 390, 844); q.imageSmoothingEnabled = !px(); stand(q, ME[0], ME[1]); hero.draw(q, ME[0], ME[1], ME[2] * Hero.SIZE); stand(q, x, YOU[1]); World.put(q, id, x, YOU[1] - joy, TALL, sway, face); }; let t = 0, k = -1, over = false, shown = 1, cam = [195, 470, 390], flash = 0;
    const box = sheet(`${josa(name(n.id), '과', '와')} 집들이`, [el('div', { class: 'tank fairbox' }, c), el('div', { class: 'legend' }, Easy.face(n.id, 34), cap)], { onclose: () => { if (!over) end(); } });
    const end = () => { over = true; box.close(); result(n.id, score, coin, piece, on); }, pop = (x, y) => { for (let i = 0; i < 5; i++) hearts.push([x + (R() - .5) * 60, y + (R() - .5) * 16, -i * .12]); };
    c.onpointerdown = () => { if (!over && k < 3) t = Math.max(t, 1.5 + (k + 1) * 2.1); };                            // 톡 누르면 다음으로
    Games.run(c, dt => {
      if (over) return; t += dt; hero.update(dt, {}); const i = Math.min(3, Math.floor((t - 1.5) / 2.1)); if (i > k) { k = i; if (k < 3) { const w = n.want[k]; cap.textContent = say(w); setTimeout(() => { if (over || k !== n.want.indexOf(w)) return; if (hit[n.want.indexOf(w)]) { shown++; pop(W / 2, H * .5); Sound.love(); Sound.buzz(14); cap.textContent = `${short(w[0])}! 마음에 쏙 들어요`; } else { Sound.tap(); cap.textContent = `${josa(short(w[0]), '은', '는')} 귀띔과 조금 달라요`; } }, 900); } else { cap.textContent = score === 4 ? '귀띔을 모두 맞췄어요!' : '초대해 줘서 고마워요!'; hero.act('joy'); pop(W * .4, H * .62); setTimeout(() => { if (!over) { flash = 1; Sound.photo(); } }, 900); setTimeout(() => { if (!over) end(); }, 2300); } }
      const to = k >= 0 && k < 3 ? EYE[n.want[k][0]] : [195, 480, 390], q = 1 - Math.exp(-dt * 4.5); cam = cam.map((v, i) => v + (to[i] - v) * q); const z = W / cam[2], vw = cam[2], vh = H / z, x0 = Math.max(0, Math.min(390 - vw, cam[0] - vw / 2)), y0 = Math.max(0, Math.min(844 - vh, cam[1] - vh / 2));
      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = !px(); g.fillStyle = '#f0e2c4'; g.fillRect(0, 0, W, H); g.drawImage(R0, x0 * 2, y0 * 2, vw * 2, vh * 2, 0, 0, W, H); g.save(); g.scale(z, z); g.translate(-x0, -y0);
      const step = Math.min(1, t / 1.3), gx = -70 + step * (YOU[0] + 70), who = Math.max(0, Math.min(1, (cam[2] - 285) / 75)), joy = k === 3 ? Math.abs(Math.sin(t * 6)) * 7 : 0; stool(g, on);
      if (who > 0) { pair(hero, n.id, gx, joy, step < 1 ? t * 9 : Math.sin(t * 2) * .4, step < 1 ? 1 : -1); if (who > .99) g.drawImage(folk, 0, 0, 390, 844); else { g.globalAlpha = who; g.drawImage(folk, 0, 0, 390, 844); } } g.restore();   // 가까이 볼 때는 손님의 눈으로 보는 것이라 사람은 비켜 있다
      for (const h of hearts) { h[2] += dt; const e = h[2] / 1.3; if (e < 0 || e > 1) continue; g.save(); g.globalAlpha = Math.min(1, (1 - e) * 2); g.translate(h[0] + Math.sin(e * 6) * 7, h[1] - e * 80); Pics.draw(g, 'heart2', 30); g.restore(); }
      g.fillStyle = px() ? '#fbf1d8' : 'rgba(255,250,238,.88)'; g.beginPath(); g.roundRect(W / 2 - 70, 7, 140, 34, px() ? 0 : 17); g.fill();
      for (let i = 0; i < 4; i++) { g.save(); g.globalAlpha = i < shown ? 1 : .22; g.translate(W / 2 - 48 + i * 32, 24); Pics.draw(g, 'heart2', 27); g.restore(); } if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash})`; g.fillRect(0, 0, W, H); flash -= dt * 1.6; }
    });
  }
  // 의자는 방 그림에 없어서 따로 놓는다. 방석을 걸었으면 그 방석이 놓인 의자다
  const bare = {}; function stool(g, look) {
    let own; Nook.as(look, () => { own = Nook.stool(); }); let im = own && own.im, at = own && own.at; if (own === 0) return;
    if (!own) { const st = View.style; im = bare[st] || (bare[st] = Object.assign(new Image(), { src: `art/hero/${st}-stool.webp` })); if (!im.complete || !im.naturalWidth) return; at = [0, 0, im.naturalWidth, im.naturalHeight]; }
    const w = 89 * (own ? own.wide : 1), h = w * at[3] / at[2]; stand(g, 196, 640); g.drawImage(im, ...at, 196 - w / 2, 645 - h, w, h);
  }
  const stand = (g, x, y) => { g.fillStyle = 'rgba(52,30,16,.24)'; g.beginPath(); g.ellipse(x, y, 46, 9, 0, 0, 7); g.fill(); };
  // 다녀간 날의 방과 손님 한 장
  function photo(id, look, low) {   // low: 키가 낮은 화면의 결과 창. 두 사람의 얼굴과 베타를 넓게 담는다
    const H = low ? 335 : 640, top = low ? 316 : 290;
    const R0 = room(look), c = el('canvas', { width: 680, height: H, class: 'pic', style: `width:100%;border-radius:12px${low ? ';height:auto' : ''}`, role: 'img', 'aria-label': `${name(id)}의 집들이 사진` }), hero = Hero.create({ style: View.style, look: S().look, face: 1 }).update(.016);
    const g = c.getContext('2d'), paint = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = !px(); g.drawImage(R0, 0, top * 2, 780, H * 780 / 680, 0, 0, 680, H); g.scale(680 / 390, 680 / 390); g.translate(0, -top); stool(g, look); stand(g, ME[0], ME[1]); hero.draw(g, ME[0], ME[1], ME[2] * Hero.SIZE); stand(g, ...YOU); World.put(g, id, ...YOU, TALL, 0, -1); }; paint(); [60, 200, 500, 1000, 1800, 3200].forEach(t => setTimeout(() => c.isConnected && paint(), t)); return c;   // 사람과 방 그림이 늦게 와도 채워진다
  }
  const love = n => el('span', { class: 'hearts', role: 'img', 'aria-label': `마음 ${n} / 4` }, Array.from({ length: 4 }, (_, i) => { const h = icon('heart'); if (i >= n) h.style.opacity = .25; return h; }));
  function result(id, n, coin, piece, look) {
    Sound.win(n > 2 ? 3 : 2); sheet(`${josa(name(id), '과', '와')} 집들이`, [el('div', { class: 'tank fairbox' }, photo(id, look, innerHeight < 620)), el('p', { class: 'center' }, love(n)), el('div', { class: 'tiles', style: 'grid-template-columns:repeat(auto-fit,84px);justify-content:center' }, Easy.loot('coin', null, '+' + coin), piece ? Easy.loot(thumb(piece), `연꽃 ${part(piece).name}`, '선물', 1) : null), piece ? el('p', { class: 'center' }, '이웃이 집들이 선물을 가져왔어요. 집 꾸미기의 연꽃 테마에 있어요') : null], { tap: 1, onclose: () => { World.room(); Home.ui(); } });
  }
  const thumb = k => { const c = Nook.thumb(Nook.THEME.find(t => t.id === 'lotus'), part(k)); c.style.cssText = 'width:64px;height:auto;border-radius:8px'; return c; };
  // 도감 사진 탭의 갈래. 다녀간 이웃을 누르면 그날의 방을 본다
  function pages() {
    const p = P(), L = VILLAGERS.filter(v => v.id !== 'peddler').map(v => v.id); return [el('p', { class: 'muted' }, `다녀간 이웃 ${Object.keys(p.got).length} / ${L.length}`), el('div', { class: 'note gbook' }, el('div', { class: 'gfaces' }, L.map(id => { const x = p.got[id]; return el('button', { type: 'button', class: x ? '' : 'yet', disabled: !x, 'aria-label': x ? `${name(id)}. 마음 ${x.n}` : `${name(id)}. 아직이에요`, onclick: () => { Sound.tap(); sheet(`${x.day}일째 집들이`, [el('div', { class: 'tank fairbox' }, photo(id, x.look, innerHeight < 620)), el('p', { class: 'center' }, love(x.n))], { tap: 1 }); } }, Easy.face(id, 50), x ? love(x.n) : null); })))];
  }
  return { bar, todo, now, can, wait, start, pages, count: () => Object.keys((S().party || {}).got || {}).length, say, photo };
})();
