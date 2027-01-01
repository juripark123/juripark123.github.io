// 쇼 춤 연습(재주 부리기 자리). 베타 쇼의 춤을 내 베타가 나갈 수 있는 부문의 몸짓과 음악으로 미리 춘다. 춤은 divshow.js의 것을 그대로 쓴다
// f.dn = { 부문: [[별, 최고 점수] 레벨마다] }. 가장 많이 받은 별 하나에 쇼 점수 Contest.TRICK점. 별 셋이면 다음 레벨(더 빠른 음악)이 열린다
const Drill = (() => {
  const S = () => Core.S, MARK = [40, 70, 90], TOP = 3, TEMPO = ['보통 빠르기', '조금 빠르게', '아주 빠르게'];
  const rec = (f, id) => (f && f.dn || {})[id] || [], star = (f, id) => Math.max(0, ...rec(f, id).map(x => x ? x[0] : 0)), point = (f, id) => star(f, id) * Contest.TRICK, starOf = v => MARK.filter(m => v >= m).length;
  const open1 = (f, id) => { let n = 0; while (n < TOP - 1 && (rec(f, id)[n] || [0])[0] > 2) n++; return n; };   // 지금 열려 있는 가장 높은 레벨(0부터)
  const now = (f, id) => { const n = open1(f, id); return { L: n + 1, star: (rec(f, id)[n] || [0])[0] }; };
  const divs = f => Contest.DIVS.filter(d => DivShow.IDS.includes(d.id) && Contest.can(f, d)), short = id => Contest.div(id).name.replace(' 부문', '');
  const top = f => divs(f).map(d => now(f, d.id)).sort((a, b) => b.L - a.L || b.star - a.star)[0];
  // 며칠 안에 열리는 쇼의 부문이면 그 말. 없으면 빈 글
  function soon(id) { const s = S(), from = s.day + (Contest.isDay(s.day) && s.today.show ? 1 : 0), n = Contest.next(from) + from - s.day; return n < 4 && Contest.today(from).some(d => d.id === id) ? n ? n === 1 ? '내일 쇼' : `${n}일 뒤 쇼` : '오늘 쇼' : ''; }
  const why = f => divs(f).some(d => soon(d.id) && star(f, d.id) < 3) ? divs(f).map(d => soon(d.id)).find(Boolean) : '';
  function note(f, id, lv, v) { const all = f.dn = f.dn || {}, L = all[id] = all[id] || [], was = L[lv] || [0, 0], n = starOf(v); L[lv] = [Math.max(was[0], n), Math.max(was[1], v)]; for (let i = 0; i < lv; i++) L[i] = L[i] || [0, 0]; const P = S().play = S().play || {}, o = P.drill = P.drill || { v: 1, best: 0, star: 0, sum: 0 }; if (v > o.best && typeof Friend !== 'undefined') Friend.beat('drill', o.best, v); o.best = Math.max(o.best, v); o.star = Math.max(o.star, n); o.sum = Math.max(o.sum, lv * 3 + n); return was; }

  // ---------- 고르는 창: 이 베타가 나갈 수 있는 부문만 ----------
  function open(f = Home.cur()) {
    if (Play.tired(f)) return; const L = divs(f); if (!L.length) return toast('이 아이는 베타 쇼에 나가지 않아요. 다른 베타와 춰요'); if (L.length < 2 && !open1(f, L[0].id)) return play(f, L[0].id, 0);
    const p = sheet('어느 부문의 춤을 연습할까요', el('div', { class: 'pgrid drills' }, L.map(d => { const o = now(f, d.id), n = point(f, d.id), w = soon(d.id); return el('button', { class: 'pcard', 'aria-label': `${d.name}. ${DivShow.NAME[d.id]}. 레벨 ${o.L}, 별 ${o.star}개. 쇼 점수 ${n}점${w ? '. ' + w : ''}`, onclick: () => { Sound.tap(); p.close(); play(f, d.id, o.L - 1); } }, photo(f, d.id), el('b', {}, short(d.id)), el('small', { class: 'dkind' }, DivShow.NAME[d.id]), el('span', { class: 'pwhy' }, pict('show'), el('span', {}, n ? `쇼 점수 +${n}` : '아직 연습 전')), Play.badge(o, o.L > 1 ? () => choose(f, d.id, () => p.close()) : null), w ? el('span', { class: 'pneed' }, w) : null); })), { full: L.length > 2 });
  }
  function choose(f, id, go) {
    const n = open1(f, id), p = sheet('레벨 고르기', [el('div', { class: 'plvs' }, Array.from({ length: n + 1 }, (_, k) => n - k).map(i => { const [z, b] = rec(f, id)[i] || [0, 0]; return el('button', { class: 'plvrow' + (i === n ? ' on' : ''), onclick: () => { Sound.tap(); p.close(); go && go(); play(f, id, i); } }, el('b', {}, `레벨 ${i + 1}`), el('i', {}, '★'.repeat(z) + '☆'.repeat(3 - z)), el('small', {}, TEMPO[i] + (b ? ` · 최고 ${b}점` : ''))); }))]);
  }
  // 부문의 천 앞에서 자세를 잡은 내 베타. 천은 쇼 그림을 쓴다
  function curtain(g, W, H, col) { g.fillStyle = col; g.fillRect(0, 0, W, H); const c = Pics.art('cloth'); if (c) { g.drawImage(c.im, c.x, c.y, c.w, c.h, 0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; } }
  const posed = (g, f, W, H) => { const id = ({ plakat: 'rise', hmpk: 'rise' })[Genes.traits(f).tail] || 'skirt'; g.imageSmoothingEnabled = true; g.drawImage(View.posed(f, W, H, id, 1), W * .1, H * .1, W * .8, H * .8); };
  const photo = (f, id) => { const c = el('canvas', { width: 300, height: 190 }); return View.soon(c, () => Scenes.late(c, g => { curtain(g, 300, 190, DivShow.CLOTH[id][DivShow.CLOTH[id].length - 1]); posed(g, f, 300, 190); })); };
  // 놀이 창의 그림: 천 앞에서 친구와 나란히 춤추는 모습
  function thumb(g, f, put) { curtain(g, 300, 190, '#a9cfdc'); if (Pics.ready(View.style)) for (let i = 0; i < 3; i++) Pics.fit(g, 'bunting', 50 + i * 100, 20, 104, 34); put(g, BookArt.sample('color:옐로'), 72, 112, 128, -.28); put(g, f, 206, 106, 178, -.28); }

  // ---------- 춤추기: 쇼와 같은 무대에서 춤만 ----------
  function play(f, id, lv = 0) {
    if (Play.tired(f)) return; let over = false, sum = 0, n = 0; const N = id === 'giant' ? 5 : 6, was = star(f, id);
    const back = () => { Show.leave(); };
    const drill = { lv, quit: () => { if (over) return; over = true; back(); },
      // 위쪽의 별: 구절마다 차오르고, 켜진 별만큼 쇼 점수가 오른다
      meter(g) { const L = [0, 1, 2].map(() => el('i', {}, el('u', {}))), num = el('b', {}, '쇼 +0'), e = el('div', { class: 'chip dvcheer dmeter', role: 'img', 'aria-label': '지금까지 받은 별과 쇼 점수' }, num, L), bar = $('#ui .top'); let lit = 0; bar.insertBefore(e, bar.lastChild); g.cheer = () => {}; g.loud = () => false;
        g.scored = s => { sum += s; n++; const v = sum / N * 100; L.forEach((q, i) => { const a = i ? MARK[i - 1] : 0; q.firstChild.style.width = Math.max(0, Math.min(1, (v - a) / (MARK[i] - a))) * 100 + '%'; }); const z = starOf(Math.round(v)); if (z > lit) { lit = z; num.textContent = `쇼 +${z * Contest.TRICK}`; e.classList.remove('full'); void e.offsetWidth; e.classList.add('full'); setTimeout(() => Sound.slam(z - 1), 250); } }; },
      go(k) { const g = k.G; DivShow.play({ ...k, hud: (t, ...b) => { k.hud(`${short(id)} 춤`, ...b); $('#ui .slots').replaceWith(el('small', { class: 'dlv' }, `연습 레벨 ${lv + 1}`)); }, verdict: async () => true, result: () => { if (over) return; over = true; done(Math.round(g.avg.reduce((a, x) => a + x, 0) / g.avg.length * 100)); } }); } };
    function done(v) {
      const high = (rec(f, id)[lv] || [0, 0])[1], n = starOf(v), [z0, b0] = note(f, id, lv, v), got = star(f, id) - was, up = lv < TOP - 1 && n > 2 && z0 < 3, pts = point(f, id); Core.love(f, 1); Core.save(); back(); Play.level('drill'); if (got) setTimeout(() => Sound.learn(), 500);
      Play.result({ name: `${short(id)} 춤 연습`, lv: lv + 1, open: up, f, star: n, big: v + '점', best: b0 > 0 && v > b0, top: Math.max(high, v), goal: n ? [v, [MARK[1], MARK[2]], '점', Math.max(high, v)] : null, paid: got > 0,
        line: el('div', { class: 'pgain' }, el('div', { class: 'row' }, el('span', { class: 'pgot1' }, pict('show'), el('b', {}, pts ? `${short(id)} 부문에서 쇼 점수 +${pts}` : '별을 받으면 베타 쇼 점수가 올라요'))), el('small', {}, !n ? '친구가 춘 박자를 그대로 따라 해요' : got ? was ? `별이 늘어 ${got * Contest.TRICK}점 올랐어요` : '이제 베타 쇼에서 점수를 더 받아요' : pts < 3 * Contest.TRICK ? '별을 더 받으면 더 올라요' : '쇼 점수는 가득 찼어요')),
        again: () => play(f, id, up ? lv + 1 : lv), more: !up && open1(f, id) ? btn('다른 레벨 고르기', () => { const q = sheets.at(-1); choose(f, id, () => q.close()); }, 'sub wide plvbtn') : null });
    }
    Show.start(Contest.div(id), f, true, { drill, kinds: [0, 0, 0] });
  }
  // ---------- 춤을 연습한 베타는 어항에서 쓰다듬으면 가끔 춤 자세를 보여 준다 ----------
  const known = f => Object.keys(f.dn || {}).filter(id => star(f, id));
  const card = f => { const L = known(f).filter(id => DivShow.IDS.includes(id)); return L.length ? el('p', { class: 'muted' }, `연습한 춤: ${L.map(id => `${short(id)} ${'★'.repeat(star(f, id))}`).join(', ')}`) : null; };
  // opt.at: 놀러 간 집에서 볼 때의 자리, opt.done: 끝나면 부를 것, opt.sure: 꼭 보여 준다
  function show(f, opt = {}) {
    if (!known(f).length || stage.goal || stage.me.dash || !opt.sure && (Math.random() > .4 || S().slot === 3)) return false;
    const at = opt.at || 'tank', keep = stage.on, m = stage.me, id = Strike.deck(f)[0], T = 2.8, x = Math.min(stage.w * .64, Math.max(stage.w * .36, m.x)), y = m.y;   // 벽에 붙어 있으면 지느러미가 잘리니 조금 안쪽으로
    let e = 0;
    const stop = () => { m.strike = null; if (stage.on.trick !== keep) return; stage.on = keep; stage.goal = null; };
    stage.on = { ...keep, trick: keep, tick: dt => {
      if (stage.f !== f || stage.me !== m || window.place !== at || stage.down && !opt.at) return stop(); e += dt;
      const k = Strike.ready(Math.min(1, e * 1.8, (T - e) * 2)); stage.goal = [x + m.face * 24, y + Math.sin(e * 5) * 5]; m.vx *= Math.exp(-5 * dt); m.x += (x - m.x) * Math.min(1, dt * 3); m.strike = { id, k: k * (.86 + .14 * Math.cos(e * 7)) }; m.flare = Math.max(m.flare, k);
      if (e > T) { stop(); opt.done ? opt.done() : toast(`${josa(nameOfFish(f), '이', '가')} 연습한 춤을 보여 줬어요`, 1800); } } }; return true;
  }
  return { open, play, star, point, divs, now, top, why, note, thumb, soon, known, card, show };
})();
