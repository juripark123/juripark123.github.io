// 놀이. 고르는 창, 공통 화면(점수, 손 그림, 결과), 먹이 사냥, 베타 찾기(공부)
// 규칙은 글로 적지 않고 손 그림이 한 번 보여 준다. 첫날부터 모두 열려 있고, 놀이는 하루의 칸을 쓰지 않는다. 코인은 놀이마다 하루 한 번
// S.play = { hunt: { best, star }, tail: {…}, … }
const Play = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, rec = () => S().play = S().play || {}, pick = L => L[Math.random() * L.length | 0], stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  // ---------- 공통 화면 ----------
  let H = null;
  // 위쪽: 남은 시간 막대, 큰 점수, 그만하기. set(점수, 남은 비율)
  // 판마다 물빛이 돌아가며 바뀐다. S.rounds = { 놀이: 지금까지 한 판 수 }
  const WATERS = ['field', 'forest', 'lake', 'marsh'], round = k => { const r = S().rounds = S().rounds || {}, n = r[k] || 0; r[k] = n + 1; return n; }, water = n => WATERS[n % 4], 
    // 켠 지 얼마 안 되어 물속 그림이 아직 안 왔으면, 오는 대로 다시 그린다
    wet = id => { const paint = (g, W, H) => Land.water(id)(g, W, H), again = () => { if (stage.paint !== paint) return; if (View.art.water.field) stage.backdrop(); else setTimeout(again, 300); }; if (!View.art.water.field) setTimeout(again, 300); return paint; }, scene = n => stage.world(stage.kx, stage.ky, wet(water(n)));
  // top: 숫자면 넘는 순간 "새 기록"으로 바뀐다. 글이면 그대로 보여 준다
  // marks: 별 둘과 셋의 점수. 넘는 순간 위의 별이 켜진다. clock: 막대가 시간이면 한 판의 초. 마지막 다섯을 똑딱 센다. fill: 막대가 차오르는 놀이
  function hud(stop, extra, top, { marks, clock, fill, gain, lives, lv } = {}) {
    Juice.clear(); let lit = 0, sec = 9; const pips3 = marks ? el('span', { class: 'pmarks', 'aria-hidden': 'true' }, [0, 1, 2].map(() => el('i', {}, '★'))) : null;
    const n = el('b', { class: 'pscore' }, '0'), bar = el('i', {}), x = el('button', { class: 'round', 'aria-label': '그만하기', onclick: stop }, icon('x')), ptop = el('small', { class: 'ptop' }, top ? '최고 ' + top : ''); let last = null, beat = false;
    $('#ui').replaceChildren(el('div', { class: 'phud' }, el('div', { class: 'pleft' }, extra || null), el('div', { class: 'pmid' }, n, el('div', { class: 'pbar' }, bar), pips3 || ptop.textContent ? el('div', { class: 'prow' }, lv ? el('small', { class: 'plv' }, '레벨 ' + lv) : null, pips3, ptop) : null), x));
    /* gain: { k: 놀이, at: 걸음 셋의 점수, unit, end, own } 하는 동안 받을 보상을 왼쪽 위에 늘 보인다. 놀이가 스스로 정한 걸음이면 k 대신 steps(reward.js). own이면 놀이가 H.gain.set을 직접 부른다 */
    const G = gain && Reward.show({ host: $('#ui .pleft'), end: gain.end, word: gain.word }); if (G) { G.unit = gain.unit || ''; if (gain.k) G.steps(steps(gain.k, gain.at, gain.L), pity()); if (gain.steps) G.steps(gain.steps, gain.base, '', gain.hold); }
    /* 시간 놀이는 시계 그림과 굵은 막대. 마지막 열에 붉어지고 다섯에 가장자리가 두근거린다. 기록 도전은 막대 자리에 하트 */
    const mid = n.parentNode, track = mid.querySelector('.pbar'); if (clock) { mid.classList.add('timed'); track.before(pict('timer')); } const hp = lives ? el('div', { class: 'plives' }) : null, life = v => { hp.setAttribute('aria-label', `남은 하트 ${v}`); hp.replaceChildren(...Array.from({ length: lives }, (_, i) => el('i', { class: i < v ? '' : 'off' }, icon('heart')))); }; if (hp) { track.replaceWith(hp); life(lives); }
    return H = { gain: G, lives(v) { life(Math.max(0, v)); hp.classList.remove('hurt'); void hp.offsetWidth; hp.classList.add('hurt'); }, set(v, left) { if (G && !gain.own) G.set(+v || 0); if (v !== last) { if (last !== null) { n.classList.remove('hop'); void n.offsetWidth; n.classList.add('hop'); } n.textContent = last = v; if (marks) { const q = v >= marks[1] ? 3 : v >= marks[0] ? 2 : v > 0 ? 1 : 0; while (lit < q) { const i = pips3.children[lit++]; i.classList.add('on'); if (lit > 1) { Sound.slam(lit - 1); Juice.say(lit > 2 ? '별 셋!' : '별 둘!', stage.w / 2, stage.h * .2, { z: 1.4, c: '#ffe48a', t: 1.1, up: 14, at: 'screen' }); if (lit > 2 && lv && !redo) Juice.say(`레벨 ${lv + 1} 열림`, stage.w / 2, stage.h * .2 + 34, { z: 1.1, c: '#c9f7d4', t: 1.6, up: 10, at: 'screen' }); Juice.burst(stage.cam[0] + stage.w / 2, stage.cam[1] + 70, 14, { v: 200, fall: 260 }); } } } if (!beat && typeof top === 'number' && top > 0 && v > top) { beat = true; ptop.textContent = '새 기록'; ptop.classList.add('beat'); Sound.good(); } } if (left != null) { bar.style.width = Math.max(0, Math.min(1, left)) * 100 + '%'; bar.classList.toggle('low', !fill && (clock ? left * clock <= 10 : left < .2)); if (clock) { const s = Math.ceil(left * clock); mid.parentNode.classList.toggle('hurry', s <= 5 && s > 0); if (s <= 5 && s < sec && s > 0) { Sound.clock(s); Sound.heat(1); n.parentNode.classList.remove('tick'); void n.offsetWidth; n.parentNode.classList.add('tick'); } sec = s; } } } };
  }
  // 손 그림: drag 이리저리 끌기, tap 톡, updown 위아래, side 좌우. 화면을 누르면 사라진다
  function hand(kind, say) {                                      // say: 처음 하는 사람에게 할 일을 한 줄로
    if (say) { const q = el('div', { class: 'psay' }, say); $('#ui').append(q); setTimeout(() => q.remove(), 6000); }
    const e = el('div', { class: 'phand ' + kind, 'aria-hidden': 'true' }); e.append(el('img', { src: `art/ui/${View.style}-hand.webp`, alt: '', draggable: 'false', style: 'display:block;width:62px;height:62px;filter:drop-shadow(0 3px 5px rgba(10,40,50,.45))' })); $('#ui').append(e);
    const off = () => { e.remove(); stage.box.removeEventListener('pointerdown', off, true); }; stage.box.addEventListener('pointerdown', off, true); setTimeout(off, 6000); return off;
  }
  // 처음 두 판에만 할 일을 한 줄로 알려 준다
  function tip(k, say, kind) { const t = S().tips, n = t['g' + k] || 0; if (n < 2) t['g' + k] = n + 1; const off = kind && hand(kind, n < 2 ? say : ''); if (!kind && n < 2) { const q = el('div', { class: 'psay' }, say); $('#ui').append(q); setTimeout(() => q.remove(), 6000); } const q = /foam|sort|trio|slide/.test(k) && $('#ui .psay'); if (q) q.classList.add('up'); return off; }
  // ---------- 놀이마다 얻는 것이 다르다 ----------
  // 놀이마다 하루 한 번 몫. 별이 많으면 더 많이 얻고, 같은 날 별을 더 받으면 모자란 만큼 더 준다. s.today[놀이] = 오늘 받은 별
  // where: 0 집에 필요한 것, 1 지금 고른 베타, 2 다음 새끼. give(더 줄 양, 별, 베타)는 [그림, 이름, 숫자]들을 돌려준다
  const least = L => [...L].sort((a, b) => Feed.count(a.id) - Feed.count(b.id)), matsNow = () => ITEMS.filter(i => i.season == null || i.season === Core.season());
  const GAIN = {
    tower: { where: 0, ic: 'coin', name: '코인', n: [25, 40, 60], give: d => { S().coin += d; return [['coin', '코인', d]]; } },
    hunt: { where: 0, ic: 'feed', name: '먹이', n: [1, 2, 3], pics: () => [FeedUI.pic(least(FOODS.filter(x => x.trip))[0].id, 40)], use: '밥 줄 때 골라 줘요', give: d => { const x = least(FOODS.filter(x => x.trip))[0]; Feed.add(x.id, d); return [[FeedUI.pic(x.id, 40), x.name, d]]; } },
    trio: { where: 0, ic: 'bag', name: '재료', n: [1, 2, 3], use: '장식을 만들거나 선물해요', give: d => { const o = {}; for (let i = 0; i < d; i++) { const it = pick(matsNow()); S().mats[it.id] = (S().mats[it.id] || 0) + 1; o[it.id] = (o[it.id] || 0) + 1; } return Object.entries(o).map(([id, n]) => [World.pic(id, 40, 'item'), ITEMS.find(i => i.id === id).name, n]); } },
    sort: { where: 0, ic: 'vigor', name: '영양제', n: [1, 2, 3], each: 1, pics: () => least(SUPPS).map(x => FeedUI.pic(x.id, 40)), use: '밥에 섞으면 윤기와 활력이 올라요', give: d => least(SUPPS).slice(0, d).map(x => { Feed.add(x.id, 1); return [FeedUI.pic(x.id, 40), x.name, 1]; }) },
    rhythm: { where: 1, ic: 'heart', name: '친밀도', n: [2, 3, 4], use: '친해지면 큰 베타 쇼에 나가요', give: (d, star, f) => { const L = f.loveDay, was = L[0] === S().day ? L[1] : 0; f.loveDay = [S().day, 0]; Core.love(f, d); f.loveDay[1] = Math.max(was, 1); const up = typeof Stress !== 'undefined' && Stress.ease && Stress.ease(f, Math.max(1, d - 1)); return [[icon('heart'), up ? '기운이 났어요' : '친밀도', d]]; } },
    trick: { where: 1, ic: 'show', name: '베타 쇼 재주', use: '베타 쇼에서 보여 주고 점수를 받아요' },
    stream: { where: 1, ic: 'boat', name: '모험 능력', n: [1, 2, 3], use: '오늘 모험에서 더 잘해요', give: (d, star, f) => { const a = { ...Able.of(f) }; f.warm = [S().day, star]; const b = Able.of(f), L = Object.keys(b).filter(k => b[k] > a[k]); return L.length ? L.map(k => ['boat', Able.word(k), 1]) : [['boat', '힘이 넘쳐요', 0]]; } },
    slide: { where: 0, ic: 'plant', name: '꾸미기 조각', n: [1, 2, 3], pics: () => [Slide.chip(40)], use: '12개면 수초, 돌, 장식 중 하나를 골라요', give: d => { Slide.add(d); return [[Slide.chip(40), '꾸미기 조각', d]]; } },
    foam: { where: 2, ic: 'fry', name: '새끼', use: '다음 교배에서 고를 새끼가 늘어요' },
    free: { ic: 'play', name: '쉬엄쉬엄' },
    find: { where: 2, ic: 'dna', name: '유전 지도', use: '새끼가 어떻게 나올지 보여요' } };
  let prize = null;
  // 하루 몫을 준다. 결과 창의 코인 자리에는 코인만 돌려준다
  function pay(k, star, f = Home.cur(), L) {
    const up = lift(k, L); star = Math.min(3, star + up); const s = S(), g = GAIN[k], was = +s.today[k] || 0; prize = { k, star, up, L: [], best: was >= 3 }; if (star <= was) return 0; s.today[k] = star;
    if (g.give) prize.L = g.give(g.n[star - 1] - (was ? g.n[was - 1] : 0), star, f); return 0;
  }
  // 오늘 몫을 다 받은 뒤에도 빈손은 아니다. 하루에 모두 13코인까지
  const pity = () => { const n = (S().today.plays || 0) + 1; return n <= 10 ? [['coin', n <= 3 ? 2 : 1]] : []; };
  // 하는 동안 보일 걸음: 오늘 이미 받은 별은 뺀다. pay가 주는 것과 같은 표(GAIN)에서 센다
  function steps(k, at, L) { if (lift(k, L)) at = [at[0], at[0], at[1]]; const g = GAIN[k], was = +S().today[k] || 0, P = g.pics ? g.pics() : []; return at.map((v, i) => ({ at: v, n: g.n[i] - (i ? g.n[i - 1] : 0), ic: P[g.each ? i - was : 0] || g.ic, id: g.each ? i : 0 })).slice(was).map((s, i) => ({ ...s, id: g.each ? 's' + i : 'one' })); }
  // 끝이 없는 놀이는 오늘 깬 판의 수로 별을 정한다
  const DAY3 = [1, 3, 6], daily = (k, n) => { const t = S().today, q = t['n-' + k] = (t['n-' + k] || 0) + n; return DAY3.filter(v => q >= v).length || 1; };
  // 받을 것이 더 없을 때의 말: [한 줄, 다음에 언제]. 그 뒤에 받는 1~2코인은 덤이라고 적어 말이 어긋나지 않게 한다. spent: all 오늘 몫, foam 다음 교배 몫, learned 끝까지 배운 공부
  const SPENT = { all: ['오늘 보상은 다 받았어요', '내일 또 받아요'], foam: ['다음 교배 몫은 다 받았어요', '교배하고 나면 또 받아요'], learned: ['끝까지 배운 주제예요', '시간이 가지 않아요'] };
  const spentRow = (k, now, extra) => el('div', { class: 'pgain pspent' }, el('b', {}, icon('check'), SPENT[k][0]), now ? null : el('small', {}, (extra && k !== 'learned' ? '코인은 덤이에요. ' : '') + SPENT[k][1]));
  // 오늘 몫을 다 받았는지. 놀이 창의 카드가 쓴다
  const spent = (k, f) => k === 'foam' ? Foam.eggs(f) >= 3 && 'foam' : k === 'trick' ? Tricks.spent(f) && 'all' : !!(GAIN[k] || {}).n && +S().today[k] >= 3 && 'all';
  function gotRow(extra) {                                         // 결과 창: 무엇을 얻었고 어디에 쓰는지
    const z = prize; prize = null; if (!z) return null; const g = GAIN[z.k]; if (!g.n) return null; if (!z.L.length && z.best) return spentRow('all', 0, extra); if (!z.L.length) z.star = +S().today[z.k]; const more = z.star >= 3 ? SPENT.all[0] : z.star < 3 && g.n && !z.best ? z.k === 'slide' ? '오늘 점수를 더 올리면 더 받아요' : /sort|trio/.test(z.k) ? `오늘 ${DAY3[z.star]}판을 깨면 더 받아요` : `별 ${z.star + 1 - (z.up || 0)}개면 더 받아요` : '';
    if (!z.L.length) return more ? el('div', { class: 'pgain' }, el('small', { class: 'pmore1' }, more)) : null; return el('div', { class: 'pgain' }, el('div', { class: 'row' }, z.L.map(([ic, name, n], i) => el('span', { class: 'pgot1', style: `animation-delay:${.35 + i * .15}s` }, typeof ic === 'string' ? pict(ic) : ic, el('b', {}, n ? `${name} +${n}` : name)))), g.use ? el('small', {}, g.use) : null, more ? el('small', { class: 'pmore1' }, more) : null);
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
  // spent: 놀이가 스스로 세는 몫을 다 받았으면 SPENT의 이름. 이번 판에 받은 것이 있으면(got) 첫 줄만 적는다
  function result({ name, f, pic, star, big, best, top, coin, line, again, done, more, goal, paid, spent, got = coin || paid, lv, open = star > 2 }) {
    let re = false; if (!coin && !paid && !(prize && prize.L.length)) { const s = S(); coin = (pity()[0] || [0, 0])[1]; s.today.plays = (s.today.plays || 0) + 1; s.coin += coin; Core.save(); }
    const up = lv && open && !redo, me = ME, p = sheet(lv ? `${name} 레벨 ${lv}` : name, [el('div', { class: 'tank pop pshot' }, pic || View.picture(f, 330, 190, { flare: star / 3 })), el('p', { class: 'pstars', 'aria-label': `별 ${star}개` }, [0, 1, 2].map(i => el('i', { class: i < star ? 'on' : '', style: `animation-delay:${.2 + i * .24}s` }, i < star ? '★' : '☆'))), el('div', { class: 'pres' }, el('b', {}, big), best ? el('span', { class: 'tier t4' }, '새 기록') : top && !String(big).includes(top) ? el('small', { class: 'muted' }, '최고 ' + top) : null, coin ? el('span', { class: 'pcoin coin' }, el('i', {}), '+' + coin) : null), gotRow(coin), line || null, spent ? spentRow(spent, got && spent !== 'learned', coin) : null, up ? el('p', { class: 'plvup' }, `레벨 ${lv + 1}${/[2459]$/.test(lv + 1) ? '가' : '이'} 열렸어요`) : near(goal, star, best), more || null, lv && again && me && !up && tops(me()) > 1 ? btn('다른 레벨 고르기', () => choose(me, me.unit || '점', () => { re = true; p.close(); }), 'sub wide plvbtn') : null],
      { foot: [btn('끝내기', () => p.close(), again ? 'sub' : ''), again ? btn(up ? `레벨 ${lv + 1} 하기` : '한 번 더', () => { re = true; p.close(); }) : null], onclose: () => { Home.ui(); re ? again() : done && done(); } }); reveal(p, star, String(big)); return p;
  }
  function note(k, score, star) { const o = rec()[k], best = !o || score > o.best; if (best && typeof Friend !== 'undefined') Friend.beat(k, o ? o.best : 0, score); rec()[k] = { ...o, v: 1, best: Math.max(score, o ? o.best : 0), star: Math.max(star, o ? o.star : 0) }; return !!o && best; }
  // ---------- 두 방식: t 시간 안에, r 기록 도전(시간 없음) ----------
  // S.best = { 놀이: { t: {best, star}, r: {best, star} } }. 예전 최고 기록(S.play)은 그 놀이가 예전에 하던 방식의 기록으로 읽는다
  const OLD = { hunt: 't', trick: 't', tower: 'r', foam: 'r', sort: 'r', trio: 'r' }, mode = () => S().set.goal === 'r' ? 'r' : 't';
  const raw = (k, m) => { const a = ((S().best || {})[k] || {})[m], b = OLD[k] === m ? rec()[k] : null; return a || b && b.best && b || null; }, best = (k, m) => { const o = raw(k, m); return o && o.at ? old1(o) : o && o.best ? o : null; };
  // ---------- 레벨: 별 셋을 받으면 다음 판부터 한 레벨 위에서 시작한다(12-30 주리). 별 셋 점수는 그대로이고 시작부터 어렵다 ----------
  // 별과 최고 기록은 레벨마다 따로. L: 지금 레벨(없으면 1), past: 지난 레벨들의 최고 기록. 물길과 노래의 기록도 같은 이름을 쓴다
  // 셋 모으기와 방울 나누기의 기록 도전은 판마다 이미 어려워지므로 레벨이 없다
  const flat = (k, m) => m === 'r' && (k === 'trio' || k === 'sort'), sum = o => o ? 3 * ((o.L || 1) - 1) + (o.star || 0) : 0, lvOf = o => o && (o.at || o.L) || 1, now = o => !o ? null : o.at ? { L: o.at, star: 3 } : (o.star || 0) >= 3 ? { L: lvOf(o) + 1, star: 0 } : { L: lvOf(o), star: o.star || 0 };
  const climb = o => { if (!o || o.at || (o.star || 0) < 3) return false; (o.past = o.past || []).push(o.best); o.L = lvOf(o) + 1; o.star = 0; o.best = 0; return true; };
  // 깬 레벨은 다시 골라서 할 수 있다(12-30 주리). at: 지금 고른 아래 레벨. 가장 높은 레벨을 고르면 지운다. 다시 하는 판은 그 레벨의 최고 기록(past)만 고친다
  let redo = false, ME = null; const old1 = o => { const b = (o.past || [])[o.at - 1]; return b ? { best: b, star: 3 } : null; }, tops = o => !o ? 1 : (o.L || 1) + ((o.star || 0) >= 3 ? 1 : 0), again1 = (o, b) => { (o.past = o.past || [])[o.at - 1] = b; };
  const own = (k, m = mode()) => { const o = raw(k, m); if (!o) return null; const all = S().best = S().best || {}, at = all[k] = all[k] || {}; return at[m] = at[m] || { best: o.best, star: o.star || 0 }; };
  // 노래와 물길: 판을 시작할 때 부르고 이번 레벨을 돌려준다. me: 그 기록을 찾는 법
  const rise = (me, up) => { const o = me(); if (climb(o) && up) up(o); redo = !!(o && o.at); ME = me; return lvOf(o); };
  function choose(me, unit, go) {
    const o = me(), n = tops(o), at = o.at || n, one = L => { const top = L === n, b = L > (o.L || 1) ? 0 : L === (o.L || 1) ? o.best : (o.past || [])[L - 1], q = L < (o.L || 1) ? 3 : L > (o.L || 1) ? 0 : o.star || 0; return el('button', { class: 'plvrow' + (L === at ? ' on' : ''), 'aria-current': L === at ? 'true' : null, onclick: () => { Sound.tap(); if (typeof me.before === 'function') me.before(o); if (climb(o)) me.up && me.up(o); if (top) delete o.at; else o.at = L; Core.save(); p.close(); go(); } }, el('b', {}, `레벨 ${L}`), el('i', {}, stars(q)), el('small', {}, b ? `최고 ${b}${unit}` : '')); };
    const p = sheet('레벨 고르기', [el('div', { class: 'plvs' }, Array.from({ length: n }, (_, i) => one(n - i)))]); return p;
  }
  // 놀이의 기록 찾기. 밀어서 꾸미기는 하던 판이 어느 레벨의 것인지 적어 두고 바꾼다
  const UNIT = { tower: '층' }, mine = k => Object.assign(() => own(k), k === 'slide' ? { before: o => { const b = mode() === 'r' && S().slide; if (b && !b.L) b.L = lvOf(o); } } : {});
  // 판을 시작할 때 부른다. 별 셋을 받은 레벨이면 다음 레벨로 올린 뒤 이번 레벨을 돌려준다. stay: 하던 판을 이어 하면 올리지 않는다
  function level(k, m = mode(), stay) { redo = false; ME = null; if (flat(k, m)) return 1; const o = own(k, m); ME = mine(k); ME.unit = UNIT[k]; if (!o) return 1; if (!stay) climb(o); redo = !!o.at; return lvOf(o); }
  // 레벨이 얼마나 어려운지 0~1. 뒤로 갈수록 조금씩만 오른다: 0, .2, .36, .49, .59
  const hard = L => 1 - .8 ** (L - 1);
  // 레벨 2부터는 하루 몫을 별 하나만큼 더 쳐 준다. 어려워진 만큼 보상이 줄지 않게
  const lift = (k, L) => (L || (k && !/trio|sort/.test(k) ? lvOf(raw(k, mode())) : 1)) > 1 ? 1 : 0;
  function keep(k, m, score, star) {
    const all = S().best = S().best || {}, q = OLD[k], b = q && rec()[k]; if (b && b.best && !(all[k] || {})[q]) (all[k] = all[k] || {})[q] = { best: b.best, star: b.star || 0 };   /* 예전 기록은 그 방식의 자리에 옮겨 적어 둔다 */ const o = raw(k, m), was = o ? o.at ? (o.past || [])[o.at - 1] || 0 : o.best || 0 : 0; if (o && o.at) again1(o, Math.max(score, was)); else (all[k] = all[k] || {})[m] = { ...(o && o.L ? { L: o.L, past: o.past } : {}), best: Math.max(score, was), star: Math.max(star, o ? o.star || 0 : 0) };
    if (OLD[k] === m) note(k, score, star); else { const r = rec()[k] = rec()[k] || { v: 1, best: 0, star: 0 }; r.star = Math.max(r.star || 0, star); } const r = rec()[k]; if (r) r.sum = Math.max(r.sum || 0, sum(all[k].t), sum(all[k].r)); return was > 0 && score > was;
  }
  // 고르는 창 위의 단추 둘
  function modes(redraw) { const b = (m, ic, name) => el('button', { type: 'button', 'aria-pressed': String(mode() === m), onclick: () => { if (mode() === m) return Sound.tap(); S().set.goal = m; Core.save(); Sound.pop(); redraw(); } }, pict(ic), el('span', {}, name)); return el('div', { class: 'pmodes', role: 'group', 'aria-label': '노는 방식' }, b('t', 'timer', '시간 안에'), b('r', 'infinity', '기록 도전')); }
  const tired = f => Health.sick(f) && (toast('아픈 동안은 쉬어요. 다른 베타와 놀아요'), true);

  // 입 가까운 먹이가 빨려 온다
  function pull(dt, R, V) { const o = stage.mouth(); for (const x of stage.foods) { const dx = o[0] - x.x, dy = o[1] - x.y, d = Math.hypot(dx, dy); if (d < R && d > 1) { const v = Math.min(1, V * dt / d); x.x += dx * v; x.y += dy * v; } } }

  // ---------- 별 선물: 놀이에서 모은 별 여섯 개마다 어항 장식이 하나씩. S.playGift = 받은 개수 ----------
  const GIFT = ['cup', 'shroom', 'leafbed', 'bell', 'bonsai', 'stars', 'house', 'pavilion'], EACH = 6;
  const allStars = () => { const s = S(), all = o => Object.values(o || {}).reduce((n, r) => n + Math.max(r.sum || 0, sum(r)), 0), { foam, ...rest } = s.play || {}; return all(rest) + all(s.stream) + all(s.rhythm) + (foam ? Math.max(foam.sum || 0, foam.star || 0) : s.foam && s.foam.best ? Foam.star(s.foam.best) : 0); };
  function giftBar(again) {
    const s = S(), n = s.playGift || 0, id = GIFT[n]; if (!id) return null; const have = Math.min(EACH, allStars() - n * EACH), d = DECOR.find(d => d.id === id), ready = have >= EACH;
    return el('button', { class: 'pgift' + (ready ? ' ready' : ''), 'aria-label': ready ? '선물 받기' : `별 ${EACH - have}개를 더 모으면 ${d.name}`, onclick: () => {
      if (!ready) { Sound.tap(); toast(`별 ${EACH - have}개 더 모으면 ${josa(d.name, '을', '를')} 받아요`); return; }
      s.playGift = n + 1; s.decor[id] = (s.decor[id] || 0) + 1; Core.save(); Sound.big(); Sound.buzz(30); sheet('별 선물', [el('div', { class: 'pbig pop' }, World.pic(id, 200)), el('p', { style: 'text-align:center' }, `${josa(d.name, '을', '를')} 받았어요`)], { foot: [btn('좋아요', () => { sheets.slice(-1)[0].close(); again(); })] }); } },
      el('span', { class: 'pgoal' }, el('small', {}, ready ? '별을 다 모았어요. 눌러서 선물 받기' : `놀이에서 받은 별 ${EACH}개마다 선물`), el('span', { class: 'pdots' }, Array.from({ length: EACH }, (_, i) => el('i', { class: i < have ? 'on' : '' }, i < have ? '★' : '☆')))), el('span', { class: 'pgot' }, World.pic(id, 60)));
  }

  // ---------- 고르는 창: 그림만 보고 고른다 ----------
  function thumb(draw) { const c = el('canvas', { width: 300, height: 190 }); return View.soon(c, () => Scenes.late(c, g => { g.imageSmoothingEnabled = true; try { View.water('field')(g, 300, 190); } catch (e) {} g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, 300, 190); draw(g); })); }
  const put = (g, f, x, y, w, a = 0, flip) => { const s = View.snap(f, 150, 112); g.save(); g.translate(x, y); g.rotate(a); if (flip) g.scale(-1, 1); g.imageSmoothingEnabled = true; g.drawImage(s, -w / 2, -w * .373, w, w * .747); g.restore(); };
  function ring(g, x, y, r, back) { if (Pics.ring(g, x, y, r, !back)) return; g.lineWidth = 9; g.strokeStyle = back ? '#c98f2f' : '#f2c14e'; g.beginPath(); g.ellipse(x, y, r * .32, r, 0, back ? Math.PI / 2 : -Math.PI / 2, back ? Math.PI * 1.5 : Math.PI / 2); g.stroke(); }
  // 필요한 순간에만 붙는 짧은 까닭. 없으면 빈 글
  function why(k) {
    const s = S(), f = Home.cur(), n = Contest.next(s.day), show = n < 4 && s.act >= 2 && !s.today.show ? n ? n === 1 ? '내일 베타 쇼' : `베타 쇼 ${n}일 뒤` : '오늘 베타 쇼' : '';
    if (s.today[k]) return ''; if (k === 'hunt') return FOODS.filter(x => x.id !== 'pellet').reduce((a, x) => a + Feed.count(x.id), 0) < 3 ? '거의 없어요' : ''; if (k === 'sort') return SUPPS.reduce((a, x) => a + Feed.count(x.id), 0) < 2 ? '거의 없어요' : '';
    if (k === 'trick') return show && !f.family && Tricks.sum(f) < 9 ? show : ''; if (k === 'stream') return !s.today.trip && s.slot < 3 && !f.family && Able.fit(f) ? '모험 가기 전' : ''; if (k === 'rhythm') return typeof Stress !== 'undefined' && Stress.weary && Stress.weary(f) ? '기운 없어요' : '';
    return '';
  }
  // 카드의 딱지: 지금 레벨과 그 레벨에서 받은 별
  // change를 주면 딱지를 눌러 레벨을 고른다
  const badge = (o, change) => el('span', change ? { class: 'pbest pick', role: 'button', 'aria-label': `레벨 ${o.L}. 눌러서 레벨 고르기`, onclick: e => { e.stopPropagation(); e.preventDefault(); Sound.tap(); change(); } } : { class: 'pbest' }, o.L ? `레벨 ${o.L} ` : '최고 ', el('i', {}, stars(o.L ? o.star : o)), change ? icon('down') : null);
  const chooser = (me, unit, go) => tops(me()) > 1 ? () => choose(me, unit, go) : null;
  function open(watch) {
    const f = Home.cur(), s = S(), go = fn => () => { Sound.tap(); p.close(); fn(); }, old = o => now(Object.values(o || {}).sort((a, b) => sum(b) - sum(a))[0]);
    // 카드: 그림, 이름, 얻는 것. 오늘 몫을 다 받으면 얻는 것이 흐려진다
    const card = (name, k, star, draw, fn) => { const g = GAIN[k], got = k === 'find' ? 0 : +s.today[k] || 0, w = why(k), out = spent(k, f); return el('button', { class: 'pcard', 'data-k': k, 'aria-label': `${name}. 얻는 것: ${g.name}${out ? '. ' + SPENT[out][0] : got ? '. 오늘 받았어요' : ''}${star ? star.L ? `. 레벨 ${star.L}, 별 ${star.star}개` : `. 최고 기록 별 ${star}개` : ''}`, onclick: go(fn) }, thumb(draw), el('b', {}, name), el('span', { class: 'pwhy' + (got ? ' got' : '') }, g.ic === 'heart' ? icon('heart') : pict(g.ic), el('span', {}, g.name), got ? el('i', {}, icon('check')) : null), star ? badge(star, star.L && !/find|rhythm|stream/.test(k) && raw(k, mode()) ? chooser(mine(k), UNIT[k] || '점', () => { p.close(); fn(); }) : null) : null, out ? el('small', { class: 'pfull' }, SPENT[out][0]) : null, w ? el('span', { class: 'pneed' }, w) : null); };
    const part = (ic, title, ...L) => el('section', { class: 'psec' }, el('h3', {}, typeof ic === 'string' ? pict(ic) : ic, el('span', {}, title)), el('div', { class: 'pgrid pmini' }, L));
    const face = el('span', { class: 'pface' }, View.picture(f, 72, 54)), top = k => { const o = raw(k, mode()); return flat(k, mode()) ? (o || {}).star : now(o); };
    const p = sheet('놀이', [modes(() => { p.close(); open(watch); }), giftBar(() => { p.close(); open(watch); }),
      part('home', '집에 필요한 것',
        card('어항 쌓기', 'tower', top('tower'), g => { g.fillStyle = '#cfe6e6'; g.fillRect(0, 0, 300, 190); if (Pics.fit(g, 'cloud', 62, 46, 92, 58)) Pics.fit(g, 'cloud', 252, 30, 74, 46); else for (const [x, y, r] of [[40, 50, 18], [62, 42, 24], [90, 52, 17], [226, 34, 15], [246, 28, 20], [268, 38, 14]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } [[150, 190, 'color:오렌지'], [164, 126, ''], [142, 62, 'color:터콰이즈']].forEach(([x, y, c]) => { const art = Pics.fit(g, 'tank', x, y - 31, 116, 62); if (!art) { g.fillStyle = '#93cbd6'; g.fillRect(x - 58, y - 52, 116, 52); } put(g, c ? BookArt.sample((Core.ALL_STAMPS.find(s => s.key === c) || Core.ALL_STAMPS[0]).key) : f, x, y - 27, 82); if (art) return; g.lineWidth = 4; g.strokeStyle = '#3a5c68'; g.strokeRect(x - 58, y - 62, 116, 62); }); }, () => Tower.play()),
        card('먹이 사냥', 'hunt', top('hunt'), g => { huntPic(g, f); }, () => hunt()),
        card('셋 모으기', 'trio', top('trio'), g => { [['treefrog', 84, 62], ['shell', 150, 48], ['berry', 216, 62], ['shell', 116, 112], ['treefrog', 184, 112], ['shell', 150, 150]].forEach(([id, x, y]) => { g.fillStyle = '#a08a68'; g.beginPath(); g.roundRect(x - 33, y - 28, 66, 66, 13); g.fill(); g.fillStyle = '#fbf4e2'; g.beginPath(); g.roundRect(x - 33, y - 33, 66, 66, 13); g.fill(); g.lineWidth = 2; g.strokeStyle = '#8a6b45'; g.stroke(); g.save(); g.translate(x, y); Pics.draw(g, id, 48); g.restore(); }); }, () => Trio.play()),
        card('방울 나누기', 'sort', top('sort'), g => { [[92, [2, 0, 1]], [150, [1, 1, 1, 1]], [208, [0, 2]]].forEach(([x, L]) => { g.lineWidth = 4; g.strokeStyle = '#4a7382'; g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.roundRect(x - 25, 8, 50, 176, [0, 0, 18, 18]); g.fill(); g.stroke(); L.forEach((c, i) => { const y = 160 - i * 41; g.globalAlpha = .65; g.fillStyle = ['#f0776a', '#f7d65c', '#54cfc4'][c]; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); g.globalAlpha = 1; put(g, BookArt.sample(['color:레드', 'color:옐로', 'color:터콰이즈'].find((s, j) => j === c && Core.ALL_STAMPS.some(q => q.key === s)) || Core.ALL_STAMPS[0].key), x, y, 37); }); }); }, () => Sort.play()),
        card('밀어서 꾸미기', 'slide', top('slide'), Slide.thumb, () => Slide.play())),
      part(face, `${josa(nameOfFish(f), '과', '와')} 함께`,
        card('리듬 헤엄', 'rhythm', old(s.rhythm), g => { put(g, f, 84, 100, 160); [[178, 100], [214, 66], [250, 84], [282, 48]].forEach(([x, y]) => { if (Pics.fit(g, 'note1', x, y, 38, 38)) return; Foam.draw(g, x, y, 18, 2); g.fillStyle = '#3d6473'; g.beginPath(); g.ellipse(x - 3, y + 5, 5, 4, -.4, 0, TAU); g.fill(); g.fillRect(x + 1, y - 10, 2.4, 15); }); }, Rhythm.open),
        card('재주 부리기', 'trick', top('trick'), g => { ring(g, 172, 96, 66, true); put(g, f, 136, 98, 190, -.1); ring(g, 172, 96, 66); }, Tricks.open),
        card('물길 달리기', 'stream', old(s.stream), g => Stream.card(g, 300, 190, undefined, (x, y) => { const c = topOf(f, 132); if (c) g.drawImage(c, x - 150, Math.round(y - 158)); else put(g, f, x, y, 150, -Math.PI / 2); }), Stream.open),
        Deep.card(() => p.close())),
      part('fry', '다음 새끼 준비',
        card('거품집 짓기', 'foam', top('foam') || (mode() === 'r' && s.foam ? Foam.star(s.foam.best) : 0), g => { [[70, 40, 34, 4], [128, 34, 27, 3], [178, 40, 34, 4], [226, 30, 20, 2], [258, 52, 25, 3]].forEach(b => Foam.draw(g, b[0], b[1], b[2], b[3])); put(g, f, 70, 41, 52); put(g, BookArt.sample('color:옐로'), 178, 41, 52, 0, true); Foam.draw(g, 150, 118, 58, 5); put(g, BookArt.sample('color:오렌지'), 150, 119, 102); }, Foam.open),
        card('베타 공부', 'find', STUDY.map(t => raw(t.id, mode())).filter(Boolean).sort((a, b) => sum(b) - sum(a)).map(now)[0], g => { ['color:오렌지', 'color:레드', 'color:옐로'].forEach((c, i) => put(g, BookArt.sample(c), [70, 214, 92][i], [52, 92, 146][i], 128, 0, i === 1)); g.lineWidth = 7; g.strokeStyle = '#ffd966'; g.beginPath(); g.arc(214, 92, 62, 0, TAU); g.stroke(); }, study)),
      Yard.card(() => p.close()), giftBar(() => { p.close(); open(watch); }),
      btn('어항 감상', go(watch), 'sub wide', 'eye')], { full: true });
  }

  // ---------- 먹이 사냥: 톡 덮치기(12-30 12:53 주리가 고름). 벌레가 물에 닿는 때에 톡 누르면 베타가 튀어 올라 덮친다. 잎과 꽃은 먹이가 아니다 ----------
  // 위에서 본 베타 한 장. 그래픽 연결이 없으면 false
  const aboves = new Map(); function topOf(f, len) {                 // 놀이 창을 열 때마다 새로 그리지 않게 한 장 들고 있는다
    const key = [View.style, View.round, f.id, S().day, S().slot, Health.sig(f), Core.dull(f).toFixed(1), len].join('|'); if (aboves.has(key)) return aboves.get(key); const c = el('canvas', { width: 300, height: 300 }); if (!fromTop(c.getContext('2d'), f, 150, 150, len)) return null; aboves.set(key, c); View.trim(aboves, 2e5); return c;
  }
  // 놀이 창의 작은 그림에 나오는 베타들을 미리 그린다(book.js)
  const first = () => [() => void View.snap(Home.cur(), 150, 112), () => void topOf(Home.cur(), 132), ...['오렌지', '터콰이즈', '레드', '옐로'].map(c => () => void View.snap(BookArt.sample('color:' + c), 150, 112))];
  function fromTop(g, f, x, y, len) { try { const t = new Above(f), z = len / (t.nose - t.root + t.tail.R); for (let i = 0; i < 24; i++) t.swim(1 / 30, -Math.PI / 2 + Math.sin(i * .28) * .22, .6); const ok = t.paint(g, x, y, z); t.done(); return !!ok; } catch (e) { return false; } }
  // 물 위의 하늘. 어항 쌓기의 낮 하늘과 노을 그림에서 구름이 있는 가운데만 쓴다
  const SKY = {}, skyOf = (i, again) => { const id = `${View.style}-sky${i}`; let m = SKY[id]; if (!m) { m = SKY[id] = new Image(); m.src = `art/flow/${id}.webp`; } if (m.complete && m.naturalWidth) return m; if (again) m.addEventListener('load', again, { once: true }); return null; };
  function skyTo(g, i, W, y, again) { const m = skyOf(i, again); g.fillStyle = i > 1 ? '#f3d3b8' : '#dcecee'; g.fillRect(0, 0, W, y); if (!m) return; const w = m.naturalWidth, h = m.naturalHeight, z = Math.max(W / w, y / (h * .44)), sw = W / z, sh = y / z; g.save(); g.imageSmoothingEnabled = true; g.drawImage(m, (w - sw) / 2, h * .74 - sh, sw, sh, 0, 0, W, y); g.restore(); }
  const SPAN = 45, SNAP = { t: [60, 150], r: [90, 240] }, BUG = [['fly1', 38], ['fly1', 38], ['dragonfly', 58], ['strider', 52]], LEAF = [['maple', 46], ['petal', 38]];
  function hunt() {
    const f = Home.cur(); if (tired(f)) return; Home.arena(f, .42); Sound.ambient('play'); stage.hideMe = 0; const no = round('hunt'), sea = water(no), dusk = no % 3 === 2 ? 2 : 1; let SH = 0;
    const paint = (g, W, H) => { Land.water(sea)(g, W, H); skyTo(g, dusk, W, SH || H * .36, () => { if (stage.paint === paint) stage.backdrop(); }); }; stage.world(1, 1, paint); stage.foods = []; const zoom0 = stage.zoom, W = stage.W, H = stage.H, k = (stage.u || stage.w) / 390, mode = Play.mode(), LV = level('hunt', mode), HD = hard(LV), old = best('hunt', mode), M = SNAP[mode], timed = mode === 't';
    let left = SPAN, age = 0, score = 0, hearts = 3, over = false, L = [], next = .7, chain = 0, wave = [], lane = -1, caught = 0, easy = 0, heal = 0;
    const end = () => { stage.on = {}; stage.goal = null; stage.boost = 1; stage.brisk = 0; stage.zoom = zoom0; stage.rest = null; stage.wander = true; if (stage.me) stage.me.gape = 0; }, stop = () => { if (over) return; if (!score) { over = true; end(); Home.enter(); return; } finish(true); };
    const h = hud(stop, null, old && old.best, { lv: LV, marks: M, lives: 3, gain: { k: 'hunt', at: [1, ...M], unit: '점', word: '받을 상품' } }); hand('tap', '벌레가 물에 닿으면 톡! 잎과 꽃은 빼고요');
    const fill = el('i'), bar = timed ? el('div', { class: 'psnap', 'aria-hidden': 'true' }, fill) : null, mid = $('#ui .pmid'); if (bar) mid.append(bar);
    // 벌레는 점수판과 보상 칸의 아래에서 나타난다. 수면은 거기서 내려올 길을 두고 잡는다
    const box = stage.box.getBoundingClientRect(), low = Math.max(mid.getBoundingClientRect().bottom, ($('#ui .reward') || mid).getBoundingClientRect().bottom) - box.top, TOP = low / (box.height || 1) * stage.h + 24 * k; SH = Math.max(H * .36, Math.min(H * .5, TOP + 92 * k)); stage.backdrop();
    const home = [.5, (SH / H + 1) / 2 - .03]; Object.assign(stage.me, { x: W * home[0], y: H * home[1], vx: 0, vy: 0, rush: null, dash: null, gape: 0 }); stage.cam = [(stage.W - stage.w) / 2, (stage.H - stage.h) / 2]; stage.brisk = 1; stage.wander = false; stage.rest = home;
    // 레벨이 높을수록, 오래 할수록 빨라지고(pace) 누를 수 있는 때가 짧아진다(tight). 시간 안에서는 짧아지는 것이 레벨에만 달렸다
    const heat = () => timed ? age / SPAN * .48 : .62 * (1 - Math.exp(-age / 60)), tight = () => 1 - .55 * Math.min(1, HD + (timed ? 0 : age / 200)), pace = () => (1 - .5 * HD) * (1 - heat()), LANE = 4, X = i => W * (.15 + i * .7 / (LANE - 1));
    function drop() { let i; do i = Math.random() * LANE | 0; while (i === lane); lane = i; const bad = age > 6 - 4 * HD && Math.random() < .28 + .1 * HD, [id, size] = pick(bad ? LEAF : BUG); L.push({ id, size, bad, x: X(i), t: 0, need: 1.35 * pace() + .25, ph: Math.random() * 9, st: 0 }); }
    const rip = (x, n = 1) => { for (let i = 0; i < n; i++) wave.push({ x, t: -i * .16 }); }, at = q => { const u = Math.min(1, q.t / q.need); return SH - (1 - u) * (SH - TOP) + Math.sin(q.t * 5 + q.ph) * 3 * k; }, label = (g, s, x, y, size, c) => { const [a, b, z] = Juice.inside(g, s, x, y, size); Juice.text(g, s, a, b, z, c); };
    const miss = (q, s) => { chain = 0; Juice.say(s, q.x, SH + 40 * k, { z: 1.1, c: '#ffc0ae' }); Sound.no(); if (!caught && ++easy < 5) return; h.lives(--hearts); Sound.buzz(60); Juice.shake(.7); if (hearts <= 0) finish(); };   // 처음 하나를 잡기 전에는 네 번까지 하트가 줄지 않는다
    function tap(x) {
      if (over) return true; let q = null, d = 1e9; for (const b of L) if (!b.st) { const gap = Math.abs(b.x - x), e = gap + Math.abs(b.t - b.need) * 60 * k; if (gap < W * .15 && e < d) { d = e; q = b; } } if (!q) return true; const off = q.t - q.need; if (off < -.42 * tight()) { Juice.say('아직!', q.x, at(q) + 34 * k, { z: 1, c: '#d5f1ff', t: .5 }); return true; }
      const m = stage.me; q.st = 1; q.hit = 0; q.off = Math.abs(off); m.rush = null; stage.rest = null; m.face = q.x < m.x ? -1 : 1; Sound.dash(); return true;
    }
    function bite(q) {
      stage.splash(q.x, SH, 9); rip(q.x, 2); stage.me.gape = 0; if (q.bad) { q.st = 4; q.spit = .01; return miss(q, '퉤! 먹이가 아니에요'); }
      q.st = 3; chain++; caught++; const ok = q.off < .13 * (.4 + .6 * tight()), v = (ok ? 3 : 1) + Math.min(4, chain / (6 + 10 * HD) | 0); score += v; Sound.bite(Math.min(12, chain)); if (ok) Sound.glow(); Sound.buzz(ok ? 30 : 14); Juice.hit(q.x, SH, ok ? 3 : 1); if (ok) Juice.stop(45); Juice.say(ok ? `딱! +${v}` : `+${v}`, q.x, SH - 20 * k, { z: ok ? 1.5 : 1, c: ok ? '#ffe48a' : '#fff' }); if (chain % 10 === 0) Juice.cheer(Math.min(3, chain / 10 - 1));
      if (!timed && hearts < 3 && ++heal >= 20) { heal = 0; h.lives(++hearts); Juice.say('하트 하나!', W / 2, SH + 70 * k, { z: 1.4, c: '#ffd0c6', t: 1 }); Sound.good(); }   // 기록 도전: 하트가 비었을 때 스무 마리를 잡으면 하나 돌아온다
    }
    stage.on = { idle: false, tap: () => true, down: tap, get game() { return { L, tap, k, get score() { return score; }, get hearts() { return hearts; }, get age() { return age; } }; },
      tick: dt => {
        if (over) return; age += dt; if (timed) { left -= dt; fill.style.width = Math.max(0, left / SPAN) * 100 + '%'; bar.classList.toggle('low', left < 8); } h.set(score); if (timed && left <= 0) return finish();
        const m = stage.me, o = stage.mouth(); if ((next -= dt) <= 0) { drop(); next = (.98 * pace() + .12) * (Math.random() < .2 + .2 * HD && age > 12 - 9 * HD ? .42 : 1); }
        const aim = L.find(q => q.st === 1), e6 = Math.min(1, dt * 6);
        if (aim) { aim.hit += dt; const v = 1500 * k, dx = aim.x - o[0], dy = at(aim) + 6 * k - o[1], d = Math.hypot(dx, dy) || 1, e = 1 - Math.exp(-dt * 26); m.vx += (dx / d * Math.min(v, d * 14) - m.vx) * e; m.vy += (dy / d * Math.min(v, d * 14) - m.vy) * e; m.x += m.vx * dt * .55; m.y += m.vy * dt * .55; m.gape = 1; m.dash = null; m.look = -9; if (Math.abs(dx) > 20 * k) m.face = Math.sign(dx); if (d < 24 * k || aim.hit > .42) bite(aim); if (over) return; }
        else { m.gape = 0; stage.rest = home; m.vx += ((W * home[0] - m.x) * 3 - m.vx) * e6; m.vy += ((H * home[1] - m.y) * 3 - m.vy) * e6; }
        L = L.filter(q => { if (q.st === 3) return false; if (q.st === 4) return (q.spit += dt) < .8; if (q.st === 1) return true; const was = q.t; q.t += dt; if (was < q.need && q.t >= q.need) { rip(q.x, 2); if (!q.bad) Sound.pop(); } if (q.bad) return q.t < q.need + 1.5; if (!q.st && q.t > q.need + .5 * tight()) { q.st = 2; q.gone = q.t; if (!over) miss(q, '날아갔어요'); } return q.t < q.need + 1.2; });
        for (const w of wave) w.t += dt; wave = wave.filter(w => w.t < 1);
      },
      under: g => {
        g.save(); const t = stage.t; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(0, SH - 3 * k); for (let x = 0; x <= W; x += 10) g.lineTo(x, SH + Math.sin(x * .03 + t * 1.6) * 3 * k); for (let x = W; x >= 0; x -= 10) g.lineTo(x, SH + 7 * k + Math.sin(x * .026 + t * 1.3) * 3 * k); g.closePath(); g.fill();
        for (const w of wave) if (w.t > 0) { g.globalAlpha = (1 - w.t) * .9; g.lineWidth = 3 * k; g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(w.x, SH + 3 * k, (12 + w.t * 52) * k, (3 + w.t * 10) * k, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
        for (const q of L) {
          const fly = q.st === 2 ? q.t - q.gone : 0, u = q.t / q.need, near = !q.bad && !q.st && u > .35, y = at(q) - fly * 220 * k + (q.spit ? q.spit * 90 * k : 0), x = q.x + fly * 90 * k + (q.spit ? Math.sin(q.spit * 9) * 10 * k : 0);
          if (near) { const gap = Math.max(0, 1 - u) * 1.55, r = (26 + gap * 62) * k, now = Math.abs(q.t - q.need) < .13 * (.4 + .6 * tight()); g.globalAlpha = Math.min(1, (u - .35) * 3); g.lineWidth = (now ? 6 : 3.5) * k; g.strokeStyle = now ? '#ffb52e' : '#fff'; g.beginPath(); g.ellipse(q.x, SH, r, r * .62, 0, 0, TAU); g.stroke(); g.lineWidth = 2 * k; g.strokeStyle = 'rgba(40,80,90,.45)'; g.beginPath(); g.ellipse(q.x, SH, 26 * k, 16 * k, 0, 0, TAU); g.stroke(); }
          g.save(); g.globalAlpha = Math.max(0, q.spit ? 1 - q.spit * 1.2 : fly ? 1 - fly * 1.7 : Math.min(1, q.t * 5)); g.translate(x, y); Pics.draw(g, q.id, q.size * k, { turn: q.bad ? Math.sin(q.t * 2.4 + q.ph) * .5 : Math.sin(t * 26 + q.ph) * .07 }); g.restore(); }
        g.restore();
      },
      draw: g => { if (chain > 2 && !over) label(g, `${chain}번 이어서`, W / 2, H * .92, 19 * k, chain > 11 ? '#ffe48a' : '#fff'); } };
    function finish(quit) { if (over) return; over = true; h.set(score); const good = !quit && score > ((old || {}).best || 1e9); Juice.end(quit ? '' : good ? '새 기록!' : '끝!', leave, { time: quit ? .05 : 1, good }); }
    function leave() { end(); const star = score >= M[1] ? 3 : score >= M[0] ? 2 : 1, isBest = keep('hunt', mode, score, star), top = best('hunt', mode), coin = pay('hunt', star, f); Core.love(f, 1); Core.save(); Home.enter(); result({ name: '먹이 사냥', lv: LV, f, star, big: score + '점', best: isBest, top: top ? top.best : 0, coin, goal: [score, M, '점', top ? top.best : 0], again: () => hunt() }); }
  }
  // 고르는 창의 그림. 하늘 그림이 늦게 오면 그때 다시 그린다
  function huntPic(g, f) { const draw = () => { g.save(); g.beginPath(); g.rect(0, 0, 300, 72); g.clip(); skyTo(g, 1, 300, 72, draw); g.restore(); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 70, 300, 5); g.save(); g.translate(222, 54); Pics.draw(g, 'fly1', 66); g.restore(); }; put(g, f, 140, 128, 176, -.12); draw(); }

  // ---------- 베타 공부(놀이는 lens.js) ----------
  const kindOf = key => key.split(':')[0], W0 = 132, H0 = 99;
  function swim(g, im, x, y, w, face, t, a = 1, bend = 1) {                 // 그림 한 장을 세로로 잘라 물결치게 그린다
    const N = 11, h = w * H0 / W0, sw = im.width / N, dw = w / N; g.save(); g.translate(x, y); g.scale(face, 1); g.globalAlpha *= a; g.imageSmoothingEnabled = true; for (let i = 0; i < N; i++) { const q = 1 - i / N, o = Math.sin(t * 9 + i * .55) * w * .035 * q * q * bend; g.drawImage(im, i * sw, 0, sw, im.height, -w / 2 + i * dw, -h / 2 + o, dw + .7, h); } g.restore();
  }
  const find = id => Lens.play(id);
  const pips = (n, up) => el('div', { class: 'ppips', role: 'img', 'aria-label': `${n} / 4단계` }, [0, 1, 2, 3].map(i => el('i', { class: (i < n ? 'on' : '') + (up && i === n - 1 ? ' lit' : '') })));
  // 주제 고르기: 그림 여덟 장
  function study() {
    Object.keys(Lens.GAMES).forEach(Lens.renew);
    const mix = { tail: 'tail:halfone', shape: 'ear:d', color: 'color:오렌지', shine: 'color:터콰이즈', pattern: 'pat:koi', mutation: 'pat:marble', legend: 'tail:crownone' };
    const p = sheet('베타 공부', [modes(() => { p.close(); study(); }), el('div', { class: 'pgrid' }, STUDY.map(t => { const lv = Core.studyLevel(t.id); return el('button', { class: 'pcard', onclick: () => { Sound.tap(); p.close(); find(t.id); } }, (o => o ? badge(o, chooser(mine(t.id), '점', () => { p.close(); find(t.id); })) : null)(now(raw(t.id, mode()))), thumb(g => { if (t.id === 'nature') { g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.8)'; for (const [x, y, d] of [[52, 34, 1], [40, 50, 1], [54, 66, 1], [262, 118, -1], [276, 134, -1], [260, 150, -1]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - d * 34, y); g.stroke(); } put(g, BookArt.sample('wild:rb'), 132, 52, 150); put(g, BookArt.sample('wild:mh'), 182, 136, 150, 0, true); return; } let f; const key = mix[t.id], all = Core.ALL_STAMPS; f = BookArt.sample((all.find(s => s.key === key) || all.find(s => kindOf(s.key) === kindOf(key))).key); put(g, f, 150, 98, t.id === 'mutation' ? 120 : 220); if (t.id === 'mutation') { put(g, BookArt.sample('color:레드'), 70, 60, 110); put(g, BookArt.sample('color:레드'), 232, 140, 110); } if (t.id === 'legend') { const q = g.createRadialGradient(165, 95, 30, 165, 95, 110); q.addColorStop(0, 'rgba(6,14,38,0)'); q.addColorStop(1, 'rgba(6,14,38,.85)'); g.fillStyle = q; g.fillRect(0, 0, 300, 190); } }), el('b', {}, t.name), el('small', { class: 'pkind' }, Lens.GAMES[t.id].name), pips(lv), (b => b && b.best ? el('span', { class: 'ptopn' }, `${b.best}점`) : null)(best(t.id, mode())), lv >= 4 ? null : S().today['find-' + t.id] ? el('small', { class: 'pfull' }, SPENT.all[0]) : el('span', { class: 'pday', 'aria-label': '시간이 한 칸 가요' }, icon('moon'))); })),
      Object.keys(S().study).length ? btn('유전 지도 읽기', () => GeneMap.map(), 'sub wide', 'book') : null], { full: true });
  }
  return { first, mode, best, keep, level, hard, climb, rise, chooser, old1, again1, lvOf, badge, now, lift, sum, modes, wave: swim, GAIN, DAY3, pity, daily, record: k => rec()[k], round, water, scene, SPENT, open, hunt, find, study, pull, hud, hand, tip, pay, note, result, pips, tired, swim, stars, wet };
})();
