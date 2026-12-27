// 놀이. 고르는 창, 공통 화면(점수, 손 그림, 결과), 먹이 사냥, 베타 찾기(공부)
// 규칙은 글로 적지 않고 손 그림이 한 번 보여 준다. 첫날부터 모두 열려 있고, 놀이는 하루의 칸을 쓰지 않는다. 코인은 놀이마다 하루 한 번
// S.play = { hunt: { best, star }, tail: {…}, … }
const Play = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px', rec = () => S().play = S().play || {}, pick = L => L[Math.random() * L.length | 0], stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  // ---------- 공통 화면 ----------
  let H = null;
  // 위쪽: 남은 시간 막대, 큰 점수, 그만하기. set(점수, 남은 비율)
  // 판마다 물빛이 돌아가며 바뀐다. S.rounds = { 놀이: 지금까지 한 판 수 }
  const WATERS = ['field', 'forest', 'lake', 'marsh'], round = k => { const r = S().rounds = S().rounds || {}, n = r[k] || 0; r[k] = n + 1; return n; }, water = n => WATERS[n % 4], 
    // 켠 지 얼마 안 되어 물속 그림이 아직 안 왔으면, 오는 대로 다시 그린다
    wet = id => { const paint = (g, W, H) => Land.water(id)(g, W, H), again = () => { if (stage.paint !== paint) return; if (View.art.water.field) stage.backdrop(); else setTimeout(again, 300); }; if (!View.art.water.field) setTimeout(again, 300); return paint; }, scene = n => stage.world(stage.kx, stage.ky, wet(water(n)));
  // top: 숫자면 넘는 순간 "새 기록"으로 바뀐다. 글이면 그대로 보여 준다
  // marks: 별 둘과 셋의 점수. 넘는 순간 위의 별이 켜진다. clock: 막대가 시간이면 한 판의 초. 마지막 다섯을 똑딱 센다. fill: 막대가 차오르는 놀이
  function hud(stop, extra, top, { marks, clock, fill, gain } = {}) {
    Juice.clear(); let lit = 0, sec = 9; const pips3 = marks ? el('span', { class: 'pmarks', 'aria-hidden': 'true' }, [0, 1, 2].map(() => el('i', {}, '★'))) : null;
    const n = el('b', { class: 'pscore' }, '0'), bar = el('i', {}), x = el('button', { class: 'round', 'aria-label': '그만하기', onclick: stop }, icon('x')), ptop = el('small', { class: 'ptop' }, top ? '최고 ' + top : ''); let last = null, beat = false;
    $('#ui').replaceChildren(el('div', { class: 'phud' }, el('div', { class: 'pleft' }, extra || null), el('div', { class: 'pmid' }, n, el('div', { class: 'pbar' }, bar), pips3 || ptop.textContent ? el('div', { class: 'prow' }, pips3, ptop) : null), x));
    /* gain: { k: 놀이, at: 걸음 셋의 점수, unit, end, own } 하는 동안 받을 보상을 왼쪽 위에 늘 보인다. 놀이가 스스로 정한 걸음이면 k 대신 steps(reward.js). own이면 놀이가 H.gain.set을 직접 부른다 */
    const G = gain && Reward.show({ host: $('#ui .pleft'), end: gain.end }); if (G) { G.unit = gain.unit || ''; if (gain.k) G.steps(steps(gain.k, gain.at), pity()); if (gain.steps) G.steps(gain.steps, gain.base); }
    return H = { gain: G, set(v, left) { if (G && !gain.own) G.set(+v || 0); if (v !== last) { if (last !== null) { n.classList.remove('hop'); void n.offsetWidth; n.classList.add('hop'); } n.textContent = last = v; if (marks) { const q = v >= marks[1] ? 3 : v >= marks[0] ? 2 : v > 0 ? 1 : 0; while (lit < q) { const i = pips3.children[lit++]; i.classList.add('on'); if (lit > 1) { Sound.slam(lit - 1); Juice.say(lit > 2 ? '별 셋!' : '별 둘!', stage.w / 2, stage.h * .2, { z: 1.4, c: '#ffe48a', t: 1.1, up: 14, at: 'screen' }); Juice.burst(stage.cam[0] + stage.w / 2, stage.cam[1] + 70, 14, { v: 200, fall: 260 }); } } } if (!beat && typeof top === 'number' && top > 0 && v > top) { beat = true; ptop.textContent = '새 기록'; ptop.classList.add('beat'); Sound.good(); } } if (left != null) { bar.style.width = Math.max(0, Math.min(1, left)) * 100 + '%'; bar.classList.toggle('low', !fill && left < .2); if (clock) { const s = Math.ceil(left * clock); if (s <= 5 && s < sec && s > 0) { Sound.clock(s); Sound.heat(1); n.parentNode.classList.remove('tick'); void n.offsetWidth; n.parentNode.classList.add('tick'); } sec = s; } } } };
  }
  // 손 그림: drag 이리저리 끌기, tap 톡, updown 위아래, side 좌우. 화면을 누르면 사라진다
  function hand(kind, say) {                                      // say: 처음 하는 사람에게 할 일을 한 줄로
    if (say) { const q = el('div', { class: 'psay' }, say); $('#ui').append(q); setTimeout(() => q.remove(), 6000); }
    const e = el('div', { class: 'phand ' + kind, 'aria-hidden': 'true' }); e.append(el('img', { src: `art/ui/${View.style}-hand.webp`, alt: '', draggable: 'false', style: 'display:block;width:62px;height:62px;filter:drop-shadow(0 3px 5px rgba(10,40,50,.45))' })); $('#ui').append(e);
    const off = () => { e.remove(); stage.box.removeEventListener('pointerdown', off, true); }; stage.box.addEventListener('pointerdown', off, true); setTimeout(off, 6000); return off;
  }
  // 처음 두 판에만 할 일을 한 줄로 알려 준다
  function tip(k, say, kind) { const t = S().tips, n = t['g' + k] || 0; if (n < 2) t['g' + k] = n + 1; const off = kind && hand(kind, n < 2 ? say : ''); if (!kind && n < 2) { const q = el('div', { class: 'psay' }, say); $('#ui').append(q); setTimeout(() => q.remove(), 6000); } const q = /foam|sort|trio/.test(k) && $('#ui .psay'); if (q) q.classList.add('up'); return off; }
  // ---------- 놀이마다 얻는 것이 다르다 ----------
  // 놀이마다 하루 한 번 몫. 별이 많으면 더 많이 얻고, 같은 날 별을 더 받으면 모자란 만큼 더 준다. s.today[놀이] = 오늘 받은 별
  // where: 0 집에 필요한 것, 1 지금 고른 베타, 2 다음 새끼. give(더 줄 양, 별, 베타)는 [그림, 이름, 숫자]들을 돌려준다
  const least = L => [...L].sort((a, b) => Feed.count(a.id) - Feed.count(b.id)), matsNow = () => ITEMS.filter(i => i.season == null || i.season === Core.season());
  const GAIN = {
    tower: { where: 0, ic: 'coin', name: '코인', n: [25, 40, 60], use: '가게에서 써요', give: d => { S().coin += d; return [['coin', '코인', d]]; } },
    hunt: { where: 0, ic: 'feed', name: '먹이', n: [1, 2, 3], pics: () => [FeedUI.pic(least(FOODS.filter(x => x.trip))[0].id, 40)], use: '밥 줄 때 골라 줘요', give: d => { const x = least(FOODS.filter(x => x.trip))[0]; Feed.add(x.id, d); return [[FeedUI.pic(x.id, 40), x.name, d]]; } },
    trio: { where: 0, ic: 'bag', name: '재료', n: [1, 2, 3], use: '장식을 만들거나 선물해요', give: d => { const o = {}; for (let i = 0; i < d; i++) { const it = pick(matsNow()); S().mats[it.id] = (S().mats[it.id] || 0) + 1; o[it.id] = (o[it.id] || 0) + 1; } return Object.entries(o).map(([id, n]) => [World.pic(id, 40, 'item'), ITEMS.find(i => i.id === id).name, n]); } },
    sort: { where: 0, ic: 'vigor', name: '영양제', n: [1, 2, 3], each: 1, pics: () => least(SUPPS).map(x => FeedUI.pic(x.id, 40)), use: '밥에 섞으면 윤기와 활력이 올라요', give: d => least(SUPPS).slice(0, d).map(x => { Feed.add(x.id, 1); return [FeedUI.pic(x.id, 40), x.name, 1]; }) },
    rhythm: { where: 1, ic: 'heart', name: '마음', n: [2, 3, 4], use: '친해지면 큰 쇼에 나가요', give: (d, star, f) => { const L = f.loveDay, was = L[0] === S().day ? L[1] : 0; f.loveDay = [S().day, 0]; Core.love(f, d); f.loveDay[1] = Math.max(was, 1); const up = typeof Stress !== 'undefined' && Stress.ease && Stress.ease(f, Math.max(1, d - 1)); return [[icon('heart'), up ? '기운이 났어요' : '친밀도', d]]; } },
    trick: { where: 1, ic: 'show', name: '쇼 재주', use: '베타 쇼에서 보여 주고 점수를 받아요' },
    stream: { where: 1, ic: 'boat', name: '모험 힘', n: [1, 2, 3], use: '오늘 모험에서 더 잘해요', give: (d, star, f) => { const a = { ...Able.of(f) }; f.warm = [S().day, star]; const b = Able.of(f), L = Object.keys(b).filter(k => b[k] > a[k]); return L.length ? L.map(k => ['boat', Able.word(k), 1]) : [['boat', '힘이 넘쳐요', 0]]; } },
    foam: { where: 2, ic: 'fry', name: '새끼', use: '다음 교배에서 고를 새끼가 늘어요' },
    free: { ic: 'play', name: '쉬엄쉬엄' },
    find: { where: 2, ic: 'dna', name: '유전 지도', use: '새끼가 어떻게 나올지 보여요' } };
  let prize = null;
  // 하루 몫을 준다. 결과 창의 코인 자리에는 코인만 돌려준다
  function pay(k, star, f = Home.cur()) {
    const s = S(), g = GAIN[k], was = +s.today[k] || 0; prize = { k, star, L: [], best: was >= 3 }; if (star <= was) return 0; s.today[k] = star;
    if (g.give) prize.L = g.give(g.n[star - 1] - (was ? g.n[was - 1] : 0), star, f); return 0;
  }
  // 오늘 몫을 다 받은 뒤에도 빈손은 아니다. 하루에 모두 13코인까지
  const pity = () => { const n = (S().today.plays || 0) + 1; return n <= 10 ? [['coin', n <= 3 ? 2 : 1]] : []; };
  // 하는 동안 보일 걸음: 오늘 이미 받은 별은 뺀다. pay가 주는 것과 같은 표(GAIN)에서 센다
  function steps(k, at) { const g = GAIN[k], was = +S().today[k] || 0, P = g.pics ? g.pics() : []; return at.map((v, i) => ({ at: v, n: g.n[i] - (i ? g.n[i - 1] : 0), ic: P[g.each ? i - was : 0] || g.ic, id: g.each ? i : 0 })).slice(was).map((s, i) => ({ ...s, id: g.each ? 's' + i : 'one' })); }
  // 끝이 없는 놀이는 오늘 깬 판의 수로 별을 정한다
  const DAY3 = [1, 3, 6], daily = (k, n) => { const t = S().today, q = t['n-' + k] = (t['n-' + k] || 0) + n; return DAY3.filter(v => q >= v).length || 1; };
  function gotRow() {                                              // 결과 창: 무엇을 얻었고 어디에 쓰는지
    const z = prize; prize = null; if (!z) return null; const g = GAIN[z.k], more = z.star < 3 && g.n && !z.best ? /sort|trio/.test(z.k) ? `오늘 ${DAY3[z.star]}판을 깨면 더 받아요` : `별 ${z.star + 1}개면 더 받아요` : '';
    if (!z.L.length) return null; return el('div', { class: 'pgain' }, el('div', { class: 'row' }, z.L.map(([ic, name, n], i) => el('span', { class: 'pgot1', style: `animation-delay:${.35 + i * .15}s` }, typeof ic === 'string' ? pict(ic) : ic, el('b', {}, n ? `${name} +${n}` : name)))), el('small', {}, g.use), more ? el('small', { class: 'pmore1' }, more) : null);
  }
  // 다음 별까지, 별이 셋이면 최고 기록까지 얼마나 남았는지. goal: [이번 점수, [별 둘, 별 셋], 단위]
  function near(goal, star, best) {
    if (!goal) return null; const [v, M, unit] = goal, rec = parseInt(goal[3]) || 0, to = v < M[0] ? M[0] : v < M[1] ? M[1] : 0, from = to === M[1] ? M[0] : 0; if (!to && (best || rec <= v)) return null; const need = to ? to - v : rec - v + 1, u = to ? (v - from) / (to - from) : v / (rec + 1);
    return el('div', { class: 'pnear' }, el('span', {}, to ? `별 ${to === M[1] ? '셋' : '둘'}까지` : '새 기록까지', el('b', {}, ` ${need}${unit}`)), el('i', { class: 'pbar' }, el('i', { style: `width:${Math.max(3, u * 100)}%` })));
  }
  // 점수가 올라가고 별이 하나씩 쿵 박힌다
  function reveal(p, star, big) {
    const b = p.el.querySelector('.pres>b'), m = /^\d+/.exec(big), S3 = [...p.el.querySelectorAll('.pstars i')], still = stage.calm; if (m && !still) { const to = +m[0], rest = big.slice(m[0].length), t0 = performance.now(), T = Math.min(700, 250 + to * 12), go = () => { if (!b.isConnected) return; const u = Math.min(1, (performance.now() - t0) / T); b.textContent = Math.round(to * (1 - (1 - u) ** 3)) + rest; if (u < 1) requestAnimationFrame(go); }; go(); }
    for (let i = 0; i < star; i++) setTimeout(() => { if (!p.el.isConnected) return; Sound.slam(i); Sound.buzz(12 + i * 10); if (still) return; const e = S3[i]; if (e) for (let j = 0; j < 7; j++) { const a = j / 7 * TAU, q = el('em', { style: `--x:${(Math.cos(a) * 44).toFixed()}px;--y:${(Math.sin(a) * 40).toFixed()}px` }); e.append(q); setTimeout(() => q.remove(), 700); } }, 330 + i * 240);
  }
  function result({ name, f, pic, star, big, best, top, coin, line, again, done, more, goal, paid }) {
    let re = false; if (!coin && !paid && !(prize && prize.L.length)) { const s = S(); coin = (pity()[0] || [0, 0])[1]; s.today.plays = (s.today.plays || 0) + 1; s.coin += coin; Core.save(); }
    const p = sheet(name, [el('div', { class: 'tank pop pshot' }, pic || View.picture(f, 330, 190, { flare: star / 3 })), el('p', { class: 'pstars', 'aria-label': `별 ${star}개` }, [0, 1, 2].map(i => el('i', { class: i < star ? 'on' : '', style: `animation-delay:${.2 + i * .24}s` }, i < star ? '★' : '☆'))), el('div', { class: 'pres' }, el('b', {}, big), best ? el('span', { class: 'tier t4' }, '새 기록') : top && !String(big).includes(top) ? el('small', { class: 'muted' }, '최고 ' + top) : null, coin ? el('span', { class: 'pcoin coin' }, el('i', {}), '+' + coin) : null), gotRow(), line || null, near(goal, star, best), more || null],
      { foot: [btn('끝내기', () => p.close(), again ? 'sub' : ''), again ? btn('한 번 더', () => { re = true; p.close(); }) : null], onclose: () => { Home.ui(); re ? again() : done && done(); } }); reveal(p, star, String(big)); return p;
  }
  function note(k, score, star) { const o = rec()[k], best = !o || score > o.best; if (best && typeof Friend !== 'undefined') Friend.beat(k, o ? o.best : 0, score); rec()[k] = { ...o, v: 1, best: Math.max(score, o ? o.best : 0), star: Math.max(star, o ? o.star : 0) }; return !!o && best; }
  const tired = f => Health.sick(f) && (toast('아픈 동안은 쉬어요. 다른 베타와 놀아요'), true);

  // 입 가까운 먹이가 빨려 온다
  function pull(dt, R, V) { const o = stage.mouth(); for (const x of stage.foods) { const dx = o[0] - x.x, dy = o[1] - x.y, d = Math.hypot(dx, dy); if (d < R && d > 1) { const v = Math.min(1, V * dt / d); x.x += dx * v; x.y += dy * v; } } }

  // ---------- 별 선물: 놀이에서 모은 별 여섯 개마다 어항 장식이 하나씩. S.playGift = 받은 개수 ----------
  const GIFT = ['cup', 'shroom', 'leafbed', 'bell', 'bonsai', 'stars', 'house', 'pavilion'], EACH = 6;
  const allStars = () => { const s = S(), sum = o => Object.values(o || {}).reduce((n, r) => n + (r.star || 0), 0), { foam, ...rest } = s.play || {}; return sum(rest) + sum(s.stream) + sum(s.rhythm) + (foam ? foam.star || 0 : s.foam && s.foam.best ? Foam.star(s.foam.best) : 0); };
  function giftBar(again) {
    const s = S(), n = s.playGift || 0, id = GIFT[n]; if (!id) return null; const have = Math.min(EACH, allStars() - n * EACH), d = DECOR.find(d => d.id === id), ready = have >= EACH;
    return el('button', { class: 'pgift' + (ready ? ' ready' : ''), 'aria-label': ready ? '선물 받기' : `별 ${EACH - have}개를 더 모으면 ${d.name}`, onclick: () => {
      if (!ready) { Sound.tap(); toast(`별 ${EACH - have}개 더 모으면 ${josa(d.name, '을', '를')} 받아요`); return; }
      s.playGift = n + 1; s.decor[id] = (s.decor[id] || 0) + 1; Core.save(); Sound.big(); Sound.buzz(30); sheet('별 선물', [el('div', { class: 'pbig pop' }, World.pic(id, 200)), el('p', { style: 'text-align:center' }, `${josa(d.name, '을', '를')} 받았어요`)], { foot: [btn('좋아요', () => { sheets.slice(-1)[0].close(); again(); })] }); } },
      el('span', { class: 'pgoal' }, ready ? null : el('small', {}, `별 ${EACH}개를 모으면 선물`), el('span', { class: 'pdots' }, Array.from({ length: EACH }, (_, i) => el('i', { class: i < have ? 'on' : '' }, i < have ? '★' : '☆')))), el('span', { class: 'pgot' }, World.pic(id, 60)));
  }

  // ---------- 고르는 창: 그림만 보고 고른다 ----------
  function thumb(draw) { return Scenes.late(el('canvas', { width: 300, height: 190 }), g => { g.imageSmoothingEnabled = !px(); try { View.water('field')(g, 300, 190); } catch (e) {} g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, 300, 190); draw(g); }); }
  const put = (g, f, x, y, w, a = 0, flip) => { const s = View.snap(f, 150, 112); g.save(); g.translate(x, y); g.rotate(a); if (flip) g.scale(-1, 1); g.imageSmoothingEnabled = !px(); g.drawImage(s, -w / 2, -w * .373, w, w * .747); g.restore(); };
  const food = (g, kind, x, y, z = 2, i = 1) => { g.save(); g.translate(x, y); g.scale(z, z); drawFood(g, { kind, x: 0, y: 0, vx: 1, ph: i, t: 0 }, i, .8, px()); g.restore(); };
  function ring(g, x, y, r, back) { if (Pics.ring(g, x, y, r, !back)) return; g.lineWidth = 9; g.strokeStyle = back ? '#c98f2f' : '#f2c14e'; g.beginPath(); g.ellipse(x, y, r * .32, r, 0, back ? Math.PI / 2 : -Math.PI / 2, back ? Math.PI * 1.5 : Math.PI / 2); g.stroke(); }
  // 필요한 순간에만 붙는 짧은 까닭. 없으면 빈 글
  function why(k) {
    const s = S(), f = Home.cur(), n = Contest.next(s.day), show = n < 4 && s.act >= 2 && !s.today.show ? n ? n === 1 ? '쇼가 내일' : `쇼 ${n}일 뒤` : '오늘 쇼' : '';
    if (s.today[k]) return ''; if (k === 'hunt') return FOODS.filter(x => x.id !== 'pellet').reduce((a, x) => a + Feed.count(x.id), 0) < 3 ? '거의 없어요' : ''; if (k === 'sort') return SUPPS.reduce((a, x) => a + Feed.count(x.id), 0) < 2 ? '거의 없어요' : '';
    if (k === 'trick') return show && !f.family && Tricks.sum(f) < 9 ? show : ''; if (k === 'stream') return !s.today.trip && s.slot < 3 && !f.family && Able.fit(f) ? '모험 가기 전' : ''; if (k === 'rhythm') return typeof Stress !== 'undefined' && Stress.weary && Stress.weary(f) ? '기운 없어요' : '';
    return '';
  }
  function open(watch) {
    const f = Home.cur(), s = S(), go = fn => () => { Sound.tap(); p.close(); fn(); }, old = o => o ? Math.max(0, ...Object.values(o).map(r => r.star || 0)) : 0;
    // 카드: 그림, 이름, 얻는 것. 오늘 몫을 다 받으면 얻는 것이 흐려진다
    const card = (name, k, star, draw, fn) => { const g = GAIN[k], got = k === 'find' ? 0 : +s.today[k] || 0, w = why(k); return el('button', { class: 'pcard', 'data-k': k, 'aria-label': `${name}. 얻는 것: ${g.name}${got ? '. 오늘 받았어요' : ''}${star ? `. 별 ${star}개` : ''}`, onclick: go(fn) }, thumb(draw), el('b', {}, name), el('span', { class: 'pwhy' + (got ? ' got' : '') }, g.ic === 'heart' ? icon('heart') : pict(g.ic), el('span', {}, g.name), got ? el('i', {}, icon('check')) : null), star ? el('small', { class: 'pst' }, stars(star)) : null, w ? el('span', { class: 'pneed' }, w) : null); };
    const part = (ic, title, ...L) => el('section', { class: 'psec' }, el('h3', {}, typeof ic === 'string' ? pict(ic) : ic, el('span', {}, title)), el('div', { class: 'pgrid pmini' }, L));
    const face = el('span', { class: 'pface' }, View.picture(f, 72, 54));
    const p = sheet('놀이', [
      part('home', '집에 필요한 것',
        card('어항 쌓기', 'tower', (rec().tower || {}).star, g => { g.fillStyle = '#cfe6e6'; g.fillRect(0, 0, 300, 190); if (Pics.fit(g, 'cloud', 62, 46, 92, 58)) Pics.fit(g, 'cloud', 252, 30, 74, 46); else for (const [x, y, r] of [[40, 50, 18], [62, 42, 24], [90, 52, 17], [226, 34, 15], [246, 28, 20], [268, 38, 14]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } [[150, 190, 'color:오렌지'], [164, 126, ''], [142, 62, 'color:터콰이즈']].forEach(([x, y, c]) => { const art = Pics.fit(g, 'tank', x, y - 31, 116, 62); if (!art) { g.fillStyle = '#93cbd6'; g.fillRect(x - 58, y - 52, 116, 52); } put(g, c ? BookArt.sample((Core.ALL_STAMPS.find(s => s.key === c) || Core.ALL_STAMPS[0]).key) : f, x, y - 27, 82); if (art) return; g.lineWidth = 4; g.strokeStyle = '#3a5c68'; g.strokeRect(x - 58, y - 62, 116, 62); }); }, () => Tower.play()),
        card('먹이 사냥', 'hunt', (rec().hunt || {}).star, g => { put(g, f, 105, 104, 190); [[196, 70], [226, 92], [250, 124], [214, 138], [272, 82]].forEach(([x, y], i) => food(g, ['flea', 'larva', 'shrimp', 'flea', 'flea'][i], x, y, 2, i)); }, () => hunt()),
        card('셋 모으기', 'trio', (rec().trio || {}).star, g => { [['treefrog', 84, 62], ['shell', 150, 48], ['berry', 216, 62], ['shell', 116, 112], ['treefrog', 184, 112], ['shell', 150, 150]].forEach(([id, x, y]) => { g.fillStyle = '#a08a68'; g.beginPath(); g.roundRect(x - 33, y - 28, 66, 66, 13); g.fill(); g.fillStyle = '#fbf4e2'; g.beginPath(); g.roundRect(x - 33, y - 33, 66, 66, 13); g.fill(); g.lineWidth = 2; g.strokeStyle = '#8a6b45'; g.stroke(); g.save(); g.translate(x, y); Pics.draw(g, id, 48); g.restore(); }); }, () => Trio.play()),
        card('방울 나누기', 'sort', (rec().sort || {}).star, g => { [[92, [2, 0, 1]], [150, [1, 1, 1, 1]], [208, [0, 2]]].forEach(([x, L]) => { g.lineWidth = 4; g.strokeStyle = '#4a7382'; g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.roundRect(x - 25, 8, 50, 176, [0, 0, 18, 18]); g.fill(); g.stroke(); L.forEach((c, i) => { const y = 160 - i * 41; g.globalAlpha = .65; g.fillStyle = ['#f0776a', '#f7d65c', '#54cfc4'][c]; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); g.globalAlpha = 1; put(g, BookArt.sample(['color:레드', 'color:옐로', 'color:터콰이즈'].find((s, j) => j === c && Core.ALL_STAMPS.some(q => q.key === s)) || Core.ALL_STAMPS[0].key), x, y, 37); }); }); }, () => Sort.play())),
      part(face, `${josa(nameOfFish(f), '과', '와')} 함께`,
        card('리듬 헤엄', 'rhythm', old(s.rhythm), g => { put(g, f, 84, 100, 160); [[178, 100], [214, 66], [250, 84], [282, 48]].forEach(([x, y]) => { if (Pics.fit(g, 'note1', x, y, 38, 38)) return; Foam.draw(g, x, y, 18, 2); g.fillStyle = '#3d6473'; g.beginPath(); g.ellipse(x - 3, y + 5, 5, 4, -.4, 0, TAU); g.fill(); g.fillRect(x + 1, y - 10, 2.4, 15); }); }, Rhythm.open),
        card('재주 부리기', 'trick', (rec().trick || {}).star, g => { ring(g, 172, 96, 66, true); put(g, f, 136, 98, 190, -.1); ring(g, 172, 96, 66); }, Tricks.open),
        card('물길 달리기', 'stream', old(s.stream), g => { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(10 + i * 33, 30 + i * 53 % 140); g.lineTo(74 + i * 33, 30 + i * 53 % 140); g.stroke(); } ring(g, 178, 94, 58, true); put(g, f, 150, 96, 180); ring(g, 178, 94, 58); ring(g, 262, 66, 44, true); ring(g, 262, 66, 44); }, Stream.open),
        card('자유 헤엄', 'free', 0, g => { put(g, f, 150, 96, 190); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.75)'; for (const [x, y, r] of [[262, 60, 9], [276, 84, 6], [256, 100, 5]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); } }, () => hunt(true))),
      part('fry', '다음 새끼 준비',
        card('거품집 짓기', 'foam', (rec().foam || {}).star || (s.foam ? Foam.star(s.foam.best) : 0), g => { [[70, 40, 34, 4], [128, 34, 27, 3], [178, 40, 34, 4], [226, 30, 20, 2], [258, 52, 25, 3]].forEach(b => Foam.draw(g, b[0], b[1], b[2], b[3])); put(g, f, 70, 41, 52); put(g, BookArt.sample('color:옐로'), 178, 41, 52, 0, true); Foam.draw(g, 150, 118, 58, 5); put(g, BookArt.sample('color:오렌지'), 150, 119, 102); }, Foam.open),
        card('베타 찾기', 'find', Math.max(0, ...STUDY.map(t => (rec()[t.id] || {}).star || 0)), g => { ['color:오렌지', 'color:레드', 'color:옐로'].forEach((c, i) => put(g, BookArt.sample(c), [70, 214, 92][i], [52, 92, 146][i], 128, 0, i === 1)); g.lineWidth = 7; g.strokeStyle = '#ffd966'; g.beginPath(); g.arc(214, 92, 62, 0, TAU); g.stroke(); }, study)),
      Yard.card(() => p.close()), giftBar(() => { p.close(); open(watch); }),
      btn('어항 감상', go(watch), 'sub wide', 'eye')], { full: true });
  }

  // ---------- 먹이 사냥: 누른 채 끌면 달려가며 줄줄이 먹는다. 빛나는 먹이를 물면 잠깐 아주 빨라진다 ----------
  const TIME = 28, KEEP = 1.5, MIX = { field: ['flea', 'flea', 'larva', 'shrimp'], forest: ['larva', 'larva', 'flea', 'shrimp'], lake: ['flea', 'flea', 'flea', 'larva'], marsh: ['shrimp', 'shrimp', 'flea', 'larva'] };
  function hunt(free) {
    const f = Home.cur(); if (tired(f)) return; Home.arena(f, .4); if (!free) Sound.ambient('play'); stage.hideMe = 0; const no = free ? 0 : round('hunt'), sea = water(no); stage.world(2.6, 1.7, wet(sea)); const was = rec().hunt; if (was && !was.v) { was.v = 1; was.best = Math.round(was.best * .8); }   /* 한 판이 짧아져 예전 기록도 그만큼 줄인다 */ stage.me.x = stage.W / 2; stage.me.y = stage.H * .5; stage.cam = [(stage.W - stage.w) / 2, (stage.H - stage.h) / 2];
    const k = stage.w / 390, W = stage.W, HH = stage.H; let left = TIME, score = 0, chain = 0, hot = 0, hold = 0, most = 0, over = false, begun = !!free, gold = 6, glow = 0, golds = 0; S().tips.swim = 1; let grown = 0; const zoom0 = stage.zoom, HUNT = [400, 1000], GROW = [40, 130, 280, 480, 720];
    const drop = (kind, x, y, o) => { stage.drop(kind, Math.max(30, Math.min(W - 30, x)), Math.max(HH * .12, Math.min(HH * .88, y))); return Object.assign(stage.foods[stage.foods.length - 1], o); };
    // 먹이는 떼로 온다: 줄, 물결, 동그라미. 가는 길을 눈으로 정할 수 있게
    function shoal(near) {
      const m = stage.me, a = Math.random() * TAU, d = stage.w * (near || .5 + Math.random() * .4), x = Math.max(80 * k, Math.min(W - 80 * k, m.x + Math.cos(a) * d)), y = Math.max(HH * .2, Math.min(HH * .8, m.y + Math.sin(a) * d * .9)), dir = x < W / 2 ? 1 : -1, kind = pick(MIX[sea]), form = Math.random() * (no ? 5 : 3) | 0;
      if (kind === 'shrimp') { for (let i = 0; i < 3; i++) drop(kind, x + (i - 1) * 40 * k, y + (i % 2) * 30 * k, { pts: 2 }); return; }
      const n = kind === 'larva' ? 5 : 7; for (let i = 0; i < n; i++) form === 2 ? drop(kind, x + Math.cos(i / n * TAU) * 52 * k, y + Math.sin(i / n * TAU) * 52 * k) : form === 3 ? drop(kind, x + dir * i * 28 * k, y + Math.abs(i - (n >> 1)) * 26 * k) : form === 4 ? drop(kind, x + Math.cos(i * .95) * (20 + i * 9) * k, y + Math.sin(i * .95) * (20 + i * 9) * k) : drop(kind, x + dir * i * 30 * k, y + (form ? Math.sin(i * .9) * 34 : i * 10) * k);
    }
    for (let i = 0; i < 8; i++) shoal(.3 + i * .12);
    const stop = () => { if (over) return; if (free || !score) { over = true; end(); Home.enter(); return; } finish(); }, end = () => { stage.on = {}; stage.goal = null; stage.boost = 1; stage.brisk = 0; stage.zoom = zoom0; };
    const h = hud(stop, null, (rec().hunt || {}).best, free ? {} : { marks: HUNT, clock: TIME, gain: { k: 'hunt', at: [1, ...HUNT], unit: '점' } }); if (free) document.querySelector('.pmid').style.visibility = 'hidden'; hand('drag'); stage.brisk = 1;
    const mult = () => Math.min(5, 1 + (chain / 8 | 0));
    stage.on = { idle: free ? undefined : false, eat: x => {
        chain++; hold = KEEP * (1.06 - mult() * .06); most = Math.max(most, chain); const up = chain % 8 === 0 && chain <= 32, v = (x.pts || 1) * mult(); if (free) return; score += v;
        if (x.gold) { const more = Math.max(1, 4 - golds++); left = Math.min(TIME, left + more); hot = 5; glow = 1; Sound.good(); Sound.buzz(40); Juice.hit(x.x, x.y, 4); Juice.stop(60); Juice.shake(.5); Juice.say(`+${more}초`, x.x, x.y - 26 * k, { z: 1.5, c: '#ffe48a', t: 1 }); }
        else { Juice.burst(x.x, x.y, 3 + mult(), { v: 120 + mult() * 14, r: 5, life: .5, col: mult() > 2 ? Juice.GOLD : ['#fff', '#ffe9c9'] }); if (!up && (mult() < 4 || chain % 2)) Juice.say('+' + v, x.x, x.y - 16 * k, { z: .8 + mult() * .08, t: .45 }); } if (up) { Sound.snap(mult()); Juice.hit(x.x, x.y, 2); Juice.cheer(mult() - 2); Sound.heat(mult() / 8); glow = .6; }
        // 많이 먹을수록 몸이 조금씩 커지고, 큰 입에는 먹이가 더 잘 빨려 온다
        while (grown < GROW.length && score >= GROW[grown]) { grown++; Juice.ring(stage.me.x, stage.me.y, 120, '#c9f7d4', 8); if (grown < 5) Juice.say('쑥!', stage.me.x, stage.me.y - 60 * k, { z: 1.4, c: '#c9f7d4' }); Sound.pop(); }
      },
      tick: dt => {
        if (over) return; if (stage.goal || stage.me.dash) begun = true; if (begun && !free) left -= dt; hold -= dt; if (hold <= 0) chain = 0; hot = Math.max(0, hot - dt); glow = Math.max(0, glow - dt * 1.5); stage.boost = hot ? 1.45 : 1 + (mult() - 1) * .05;   /* 이어 먹을수록 조금 빨라지고, 끊기면 제 빠르기로 */
        stage.zoom += (zoom0 * (1 + grown * .055) - stage.zoom) * Math.min(1, dt * 5); if (stage.goal || hot) pull(dt, (hot ? 120 : 46 + grown * 5) * k, (hot ? 520 : 240) * k);
        if (stage.foods.length < 48) shoal(); if (begun && !free && (gold -= dt) <= 0) { gold = 11; const a = Math.random() * TAU; drop('flea', stage.me.x + Math.cos(a) * stage.w * .42, stage.me.y + Math.sin(a) * stage.h * .25, { gold: 1 }); }
        if (hot && Math.random() < dt * 40) stage.splash(stage.me.x - stage.me.face * 40 * k, stage.me.y, 1, 'rgba(255,214,90,.9)'); h.set(score, left / TIME); if (!free && left <= 0) finish();
      },
      under: g => { for (const x of stage.foods) if (x.gold) { const r = (26 + Math.sin(stage.t * 8) * 5) * k, q = g.createRadialGradient(x.x, x.y, 2, x.x, x.y, r); q.addColorStop(0, 'rgba(255,226,110,.95)'); q.addColorStop(1, 'rgba(255,226,110,0)'); g.fillStyle = q; g.beginPath(); g.arc(x.x, x.y, r, 0, TAU); g.fill(); } },
      draw: (g, dt) => {
        g.save(); g.textAlign = 'center';
        if (chain > 2 && !free) { const me = stage.me, m = { x: Math.max(stage.cam[0] + 24 * k, Math.min(stage.cam[0] + stage.w - 24 * k, me.x)), y: Math.max(stage.cam[1] + 100 + 72 * k, me.y) }, a = Math.max(0, Math.min(1, hold / KEEP)); g.lineCap = 'round'; g.lineWidth = 5 * k; g.strokeStyle = hot ? '#ffd23e' : 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(m.x, m.y - 58 * k, 13 * k, -Math.PI / 2, -Math.PI / 2 + TAU * a); g.stroke(); g.font = `700 ${14 * k}px ${Juice.face()}`; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(28,58,68,.8)'; g.lineWidth = 3; g.strokeText(mult() + '배', m.x, m.y - 53 * k); g.fillText(mult() + '배', m.x, m.y - 53 * k); }
        if (glow || hot) { const c = stage.cam, a = Math.max(glow, hot ? .45 : 0), q = g.createRadialGradient(c[0] + stage.w / 2, c[1] + stage.h / 2, stage.h * .3, c[0] + stage.w / 2, c[1] + stage.h / 2, stage.h * .62); q.addColorStop(0, 'rgba(255,214,90,0)'); q.addColorStop(1, `rgba(255,214,90,${a * .55})`); g.fillStyle = q; g.fillRect(c[0], c[1], stage.w, stage.h); }
        g.restore();
      } };
    function finish() { if (over) return; over = true; const good = score > ((rec().hunt || {}).best || 1e9); Juice.end(left <= 0 ? good ? '새 기록!' : '끝!' : '', leave, { time: left <= 0 ? 1 : .05, good: good && left <= 0 }); }
    function leave() { end(); const star = score >= HUNT[1] ? 3 : score >= HUNT[0] ? 2 : 1, best = note('hunt', score, star), top = rec().hunt.best, coin = pay('hunt', star, f); Core.love(f, 1); Core.save(); Home.enter(); result({ name: '먹이 사냥', f, star, big: score + '점', best, top, coin, goal: [score, HUNT, '점', top], again: () => hunt() }); }
  }

  // ---------- 베타 찾기(공부): 위의 그림과 같은 특징을 가진 아이를 찾아 톡. 눈썰미가 늘면 유전 지도가 밝아진다 ----------
  const LAB = { tail: ['tail'], shape: ['size', 'len', 'ear', 'scale'], color: ['color'], shine: ['color'], pattern: ['pat', 'finp'], mutation: ['odd'], nature: ['life'], legend: ['tail'] }, SPAN = 22, W0 = 132, H0 = 99;
  const SHINE = ['스틸', '로얄블루', '터콰이즈', '코퍼', '플래티넘', '골드'], kindOf = key => key.split(':')[0];
  // 겉으로 뚜렷이 다른 것만 고른다. 특징마다 [이름, 그림들]
  const lazy = F => { const a = []; F.forEach((f, i) => Object.defineProperty(a, i, { configurable: true, enumerable: true, get() { const v = f(); Object.defineProperty(a, i, { value: v }); return v; } })); return a; };
  // 물가의 생태에는 물속에 사는 것만 나온다(잠자리, 소금쟁이처럼 물 밖이나 물 위에 사는 것은 뺀다). floor는 바닥만 다닌다. left는 그림의 머리가 왼쪽
  const WET = () => [...FIELD.critters.filter(c => c.where !== 'land' && !['strider', 'duckweed'].includes(c.id)), { id: 'fry', name: '베타 치어' }, { id: 'snakehead', name: '가물치' }, { id: 'worm', name: '실지렁이', where: 'floor' }, { id: 'crab', name: '민물게', where: 'floor' }].map(c => ({ ...c, floor: ['snail', 'crab', 'worm'].includes(c.id), left: c.id === 'tadpole' }));
  function cast(id) {
    if (id === 'nature') return WET().sort(() => Math.random() - .5).slice(0, 7).map(c => { const d = px() ? 1 : 2, e = el('canvas', { width: W0 * d, height: H0 * d }), g = e.getContext('2d'); g.scale(d, d); g.translate(W0 / 2, H0 / 2); if (c.left) g.scale(-1, 1); Scenes.critter(g, c.id, H0 * .84, { style: View.style, px: 2 }); return { name: c.name, pics: [e], floor: c.floor }; });
    const all = Core.ALL_STAMPS.filter(s => LAB[id].includes(kindOf(s.key))), plain = s => { const v = s.key.split(':')[1]; return !['one', 'solid', 'match', 'normal', 'n', '0'].includes(v); };
    const snap = f => View.snap(f, W0, H0, { flare: .8 }), hue = (f, p) => ({ ...f, id: 'find:' + f.id + p, g: { ...f.g, pig: [p, p] } });
    let L = all; if (id === 'color') L = all.filter(s => !SHINE.some(x => s.key.includes(x))); if (id === 'shine') L = SHINE.map(x => all.find(s => s.key === 'color:' + x)).filter(Boolean); if (id === 'tail' || id === 'legend') L = all; if (id === 'shape' || id === 'pattern') L = all.filter(plain);
    L = [...L].sort(() => Math.random() - .5).slice(0, 7); return L.map(s => { const f = BookArt.sample(s.key), more = id === 'tail' || id === 'shape' || id === 'legend' ? ['orange', 'black', 'yellow'] : []; return { name: s.name, pics: lazy([() => snap(f), ...more.map(p => () => snap(hue(f, p)))]) }; });
  }
  // 단서의 갈래. 단계가 오르면 그림 그대로, 색이 다른 아이, 확대한 조각, 그림자, 이름만 차례로 어려워진다
  const CLUE = { tail: ['same', 'hue', 'shade', 'name'], shape: ['same', 'hue', 'name'], color: ['same', 'part', 'name'], shine: ['same', 'part', 'name'], pattern: ['same', 'part', 'name'], nature: ['same', 'part', 'shade', 'name'], legend: ['same', 'shade', 'name'] };
  function clue(c, how) {
    const im = c.pics[how === 'hue' && c.pics.length > 1 ? 1 + (Math.random() * (c.pics.length - 1) | 0) : 0], e = el('canvas', { width: im.width, height: im.height }), g = e.getContext('2d'); g.imageSmoothingEnabled = !px();
    if (how === 'part') { const z = .36, w = im.width * z, h = im.height * z; g.drawImage(im, im.width * .4, im.height * .33, w, h, 0, 0, im.width, im.height); return e; } g.drawImage(im, 0, 0); if (how === 'shade') { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#29434d'; g.fillRect(0, 0, e.width, e.height); } return e;
  }
  // 돌연변이: 형제들 사이에 하나만 다른 아이
  function family() {
    const T = ['color', 'tail', 'pat', 'finp'], a = BookArt.sample(pick(Core.ALL_STAMPS.filter(s => kindOf(s.key) === 'color' && !s.key.includes(' '))).key), t = pick(T), same = Core.ALL_STAMPS.filter(s => kindOf(s.key) === t), b = { ...BookArt.sample(pick(same).key) }, g = { ...a.g };
    if (t === 'color') { const L = Genes.LOCI.pig.a.map(x => x[0]).filter(p => p !== a.g.pig[0]), p = pick(L); g.pig = [p, p]; } else g[t] = b.g[t]; if (Genes.traits({ ...a, g })[t === 'color' ? 'pig' : t] === Genes.traits(a)[t === 'color' ? 'pig' : t]) return family();
    return [a, { ...a, id: 'odd:' + t + JSON.stringify(g[t] || g.pig), g }].map(f => View.snap(f, W0, H0, { flare: .8 }));
  }
  function swim(g, im, x, y, w, face, t, a = 1, bend = 1) {                 // 그림 한 장을 세로로 잘라 물결치게 그린다
    const N = 11, h = w * H0 / W0, sw = im.width / N, dw = w / N; g.save(); g.translate(x, y); g.scale(face, 1); g.globalAlpha *= a; g.imageSmoothingEnabled = !px(); for (let i = 0; i < N; i++) { const q = 1 - i / N, o = Math.sin(t * 9 + i * .55) * w * .035 * q * q * bend; g.drawImage(im, i * sw, 0, sw, im.height, -w / 2 + i * dw, -h / 2 + o, dw + .7, h); } g.restore();
  }
  function find(id) {
    const t = STUDY.find(t => t.id === id), odd = id === 'mutation', dark = id === 'legend'; let C = odd ? null : cast(id);
    Home.arena(Home.cur(), .3); if (Sound.glow) Sound.ambient('play'); stage.hideMe = 1; scene([0, 1, 3][round('find') % 3]); let pace = 0;   /* 호수의 남색 물에서는 검은 베타가 묻혀서 뺀다 */ const W = stage.W, HH = stage.H, k = Math.min(W / 390, HH / 560), size = 118 * k, top = 118, rows = Math.max(3, Math.min(6, Math.floor((HH - top - 20) / (78 * k)))), rowH = (HH - top - 16) / rows, L = []; let want = null, wants = 0, sets = 0, left = SPAN, score = 0, over = false, wait = 0, light = [W / 2, HH * .6], run = 0, how = 'same', pair = null, swap = 0, lastRow = -1;
    const pic = el('canvas', { width: W0 * 2, height: H0 * 2 }), nm = el('b', {}), card = el('div', { class: 'pwant' }, pic, nm), stop = () => { if (over) return; if (!score) { over = true; end(); Home.enter(); return; } finish(); }, end = () => { stage.on = {}; stage.hideMe = 0; stage.goal = null; }, FIND = odd ? [16, 40] : [35, 90], h = hud(stop, card, (rec()[id] || {}).best, { marks: FIND, clock: SPAN, gain: { own: 1 } }), fresh = !S().today['find-' + id] && Core.studyLevel(id) < 4; h.gain.unit = '점'; h.gain.steps(fresh ? [{ at: 1, n: 2 }, { at: FIND[0], n: 1 }, { at: FIND[1], n: 1 }].map(s => ({ ...s, ic: 'dna' })) : [], pity()); tip(dark ? 'dark' : 'find', dark ? '빛을 비춰 위에 보이는 모습을 찾아요' : '위에 보이는 모습을 찾아 눌러요', dark ? 'drag' : 'tap');
    function aim() { wants = 0; if (odd) { pair = family(); want = pair[1]; for (const q of L) if (!q.got) q.away = 1; } else { const L2 = C.filter(c => c !== want), here = L2.filter(c => L.some(q => !q.got && q.c === c && (q.dir > 0 ? q.x > 0 && q.x < W * .7 : q.x < W && q.x > W * .3))); want = pick(here.length ? here : L2); } const g = pic.getContext('2d'); g.clearRect(0, 0, pic.width, pic.height); g.imageSmoothingEnabled = !px(); if (odd) { g.font = '700 120px sans-serif'; g.textAlign = 'center'; g.fillStyle = getComputedStyle($('#app')).getPropertyValue('--coral'); g.fillText('?', pic.width / 2, 142); nm.textContent = '혼자 다른 아이'; } else { const C1 = CLUE[id] || ['same'], n = sets; how = n < C1.length * 1.5 ? C1[Math.min(C1.length - 1, n / 1.5 | 0)] : C1[1 + (Math.random() * (C1.length - 1) | 0)]; pic.style.display = how === 'name' ? 'none' : ''; nm.style.fontSize = how === 'name' ? '19px' : ''; nm.style.padding = how === 'name' ? '14px 2px' : ''; if (how !== 'name') g.drawImage(clue(want, how), 0, 0, pic.width, pic.height); nm.textContent = how === 'same' || how === 'name' ? want.name : '?'; } card.classList.remove('hop'); void card.offsetWidth; card.classList.add('hop'); }
    const hits = q => odd ? q.im === want : q.c === want;
    function spawn(x) {
      const live = L.filter(q => !q.got && !q.away), need = !live.some(hits), yes = need || !odd && Math.random() < .3, dir = Math.random() < .5 ? 1 : -1; let row; do row = Math.random() * rows | 0; while (row === lastRow && rows > 1); lastRow = row;
      const c = odd ? null : yes ? want : pick(C.filter(c => c !== want)), im = odd ? pair[yes ? 1 : 0] : pick(c.pics); L.push({ c, im, dir, x: x == null ? dir > 0 ? -size * .6 : W + size * .6 : x, y: c && c.floor ? HH - (34 + Math.random() * 46) * k : top + rowH * (row + .5) + (Math.random() - .5) * 14, v: (c && c.floor ? .8 : 1) * (62 + Math.random() * 40 + pace * 3.4 + (need ? 60 : 0)) * k, back: !odd && sets > 3 && Math.random() < Math.min(.5, sets * .06) ? .2 + Math.random() * .5 : 0, ph: Math.random() * 9, got: 0, no: 0, lit: 0 });
    }
    aim(); for (let i = 0; i < 6; i++) spawn(W * (.08 + i * .17));
    function catchIt(q) { q.got = .01; run++; const v = Math.min(5, 1 + (run / 5 | 0)); score += v; pace++; Sound.bite(Math.min(9, run)); Sound.buzz(12); Juice.hit(q.x, q.y, Math.min(3, v)); Juice.say('+' + v, q.x, q.y - 20, { c: '#ffe48a', z: 1 + v * .06 }); if (run % 5 === 0 && run <= 20) { Juice.cheer(run / 5 - 1); Sound.snap(run / 5); Sound.heat(run / 25); } if (++wants >= (odd ? 1 : 3)) { const more = odd ? .5 : Math.max(1.1, 4.4 - sets * .22); sets++; Juice.say(sets + 1 + '단계', W / 2, HH * .5, { z: 1.9, c: '#ffe48a', t: .9, up: 10 }); left = Math.min(SPAN, left + more); Sound.good(); swap = .35; if (!odd) Juice.say(`+${+more.toFixed(1)}초`, q.x, q.y - 50, { c: '#c9f7d4', t: 1 }); } }
    stage.on = { idle: false, tap: () => true, others: () => L.filter(q => !q.got && !q.away && !hits(q) && q.x > 10 && q.x < W - 10).map(q => [q.x, q.y]), targets: () => L.filter(q => !q.got && !q.away && hits(q) && q.x > 10 && q.x < W - 10).map(q => [q.x, q.y]),
      down: (x, y) => { light = [x, y]; if (dark || over) return true; const near = L.filter(q => !q.got && !q.away && Math.abs(q.x - x) < size * .52 && Math.abs(q.y - y) < size * .42).sort((a, b) => hits(b) - hits(a) || Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!near) return true; if (hits(near)) catchIt(near); else { near.no = .5; run = 0; left -= 2; pace = Math.max(0, pace - 3); Sound.no(); Sound.heat(0); Juice.shake(.45); Juice.say('-2초', near.x, near.y - 20, { c: '#ffc0ae' }); } return true; },
      drag: (x, y) => { light = [x, y]; },
      tick: dt => {
        if (over) return; left -= dt; if (swap && (swap -= dt) <= 0) { swap = 0; aim(); } wait -= dt; if (wait <= 0 && !swap) { wait = Math.max(.26, .7 - pace * .02); if (L.filter(q => !q.got && !q.away).length < 9 + Math.min(5, sets >> 1)) spawn(); }
        for (const q of L) { q.no = Math.max(0, q.no - dt); if (q.got) { q.got += dt * 2.4; continue; } q.x += q.dir * q.v * (q.away ? 4 : 1) * dt; if (q.back && (q.dir > 0 ? q.x / W : 1 - q.x / W) > q.back) { q.back = 0; q.dir *= -1; } if (dark && Math.hypot(q.x - light[0], q.y - light[1]) < 52 * k) { q.lit += dt; if (hits(q) && q.lit > .28) catchIt(q); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].got > 1 || L[i].x < -size || L[i].x > W + size) L.splice(i, 1); h.set(score, left / SPAN); h.gain.set(score); if (left <= 0) finish();
      },
      draw: (g, dt) => {
        g.save(); for (const q of L) { const s = q.got ? 1 + q.got * .35 : 1; swim(g, q.im, q.x + (q.no ? Math.sin(q.no * 60) * 5 : 0), q.y + (q.c && q.c.floor ? 0 : Math.sin(stage.t * 1.6 + q.ph) * 6), size * s, q.dir, stage.t + q.ph, q.got ? 1 - q.got : 1, q.c && q.c.floor ? 0 : 1); if (q.got) { g.globalAlpha = 1 - q.got; g.lineWidth = 5; g.strokeStyle = '#ffdf7a'; g.beginPath(); g.arc(q.x, q.y, size * (.35 + q.got * .45), 0, TAU); g.stroke(); g.globalAlpha = 1; } }
        if (dark) { const r = 118 * k, q = g.createRadialGradient(light[0], light[1], r * .35, light[0], light[1], r); q.addColorStop(0, 'rgba(6,14,38,0)'); q.addColorStop(1, 'rgba(6,14,38,.9)'); g.fillStyle = q; g.fillRect(0, 0, W, HH); }
        g.restore();
      } };
    function finish() { if (over) return; over = true; const good = score > ((rec()[id] || {}).best || 1e9), done = left <= 0; Juice.end(done ? good ? '새 기록!' : '끝!' : '', leave, { time: done ? 1 : .05, good: good && done }); }
    function leave() {
      end(); const s = S(), star = score >= FIND[1] ? 3 : score >= FIND[0] ? 2 : 1, best = note(id, score, star), first = !s.today['find-' + id], was = Core.studyLevel(id), up = first ? Core.learn(id, 1 + star) : 0, lv = Core.studyLevel(id); s.today['find-' + id] = 1; Core.save(); Home.enter(); if (up) setTimeout(() => Sound.learn(), 500);
      const c = el('canvas', { width: 660, height: 300, style: 'width:100%;display:block' }), g = c.getContext('2d'); g.imageSmoothingEnabled = !px(); View.water('field')(g, 660, 300); (odd ? [pair[0], pair[1], pair[0]] : C.slice(0, 3).map(c => c.pics[0])).forEach((im, i) => g.drawImage(im, 20 + i * 210, 80, 200, 150));
      result({ name: t.name, pic: c, star, big: `${sets + 1}단계 · ${score}점`, best, top: rec()[id].best + '점', goal: [score, FIND, '점', rec()[id].best], coin: 0, paid: up || first && was < 4, again: () => find(id), done: () => first && Home.spend(1), line: pips(lv, up), more: up ? el('details', { class: 'pmore' }, el('summary', {}, `새로 알게 된 것${!t.keys.length ? '' : up === 4 ? ' · 숨은 유전자가 보여요' : up === 3 ? ' · 새끼 확률이 보여요' : ''}`), t.levels.slice(was, up).map(x => el('p', {}, x))) : null });
    }
  }
  const pips = (n, up) => el('div', { class: 'ppips', role: 'img', 'aria-label': `${n} / 4단계` }, [0, 1, 2, 3].map(i => el('i', { class: (i < n ? 'on' : '') + (up && i === n - 1 ? ' lit' : '') })));
  // 주제 고르기: 그림 여덟 장
  function study() {
    const mix = { tail: 'tail:halfone', shape: 'len:short', color: 'color:오렌지', shine: 'color:터콰이즈', pattern: 'pat:koi', mutation: 'pat:marble', legend: 'tail:crownone' };
    const p = sheet('베타 찾기', [el('div', { class: 'pgrid' }, STUDY.map(t => { const lv = Core.studyLevel(t.id); return el('button', { class: 'pcard', onclick: () => { Sound.tap(); p.close(); find(t.id); } }, thumb(g => { if (t.id === 'nature') { g.save(); g.translate(150, 98); try { Scenes.critter(g, FIELD.critters[0].id, 130, { style: View.style, px: 2 }); } catch (e) {} g.restore(); return; } let f; const key = mix[t.id], all = Core.ALL_STAMPS; f = BookArt.sample((all.find(s => s.key === key) || all.find(s => kindOf(s.key) === kindOf(key))).key); put(g, f, 150, 98, t.id === 'mutation' ? 120 : 220); if (t.id === 'mutation') { put(g, BookArt.sample('color:레드'), 70, 60, 110); put(g, BookArt.sample('color:레드'), 232, 140, 110); } if (t.id === 'legend') { const q = g.createRadialGradient(165, 95, 30, 165, 95, 110); q.addColorStop(0, 'rgba(6,14,38,0)'); q.addColorStop(1, 'rgba(6,14,38,.85)'); g.fillStyle = q; g.fillRect(0, 0, 300, 190); } }), el('b', {}, t.name), pips(lv), S().today['find-' + t.id] ? null : el('span', { class: 'pday', 'aria-label': '하루의 한 칸을 써요' }, icon('moon'))); })),
      Object.keys(S().study).length ? btn('유전 지도 읽기', () => GeneMap.map(), 'sub wide', 'book') : null], { full: true });
  }
  return { wave: swim, GAIN, DAY3, pity, daily, record: k => rec()[k], round, water, scene, open, hunt, find, study, pull, hud, hand, tip, pay, note, result, pips, tired, swim, stars, wet };
})();
