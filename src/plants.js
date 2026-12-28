// 수초 가게와 푹 쉬는 어항. 잡화점 동생이 여는 작은 온실 가게로, 잡화점의 기본 수초에 스물여덟 가지를 더 판다
// 수초는 하는 일이 넷이다: 숨을 풀숲, 쉴 잎, 물 위 풀, 바닥 풀. 한 어항에 세 가지가 모이면 "푹 쉬는 어항"이 되어 아침마다 조금 더 친해지고 스트레스가 더 잘 풀린다
// 시들지 않고 돌볼 것도 없다. 닷새에 한 번, 어항에 심은 수초 하나를 골라 포기를 나누면 공짜로 하나가 는다
// 저장: S.plants = { split: 마지막으로 나눈 날, n: 나눈 횟수, met: 1 }, 어항의 t.cozy(알림을 한 번만). 들어온 물건은 S.stock. 근거: test/수초자료.md
const Plants = (() => {
  const S = () => Core.S, EVERY = 5, NEED = 3, FIRST = 'pa', OPEN = Core.YEAR + 3;   // 여는 날: 둘째 해 봄 3일. 1일은 축제, 4일은 쇼, 5일은 동생 생일
  const JOB = { hide: ['숨을 풀숲', 'fern'], bed: ['쉴 잎', 'anubias'], top: ['물 위 풀', 'duckweed'], floor: ['바닥 풀', 'grass'] }, KEYS = Object.keys(JOB);
  const OLD = { fern: 'hide', vallis: 'hide', redleaf: 'hide', lily: 'bed', anubias: 'bed', leafbed: 'bed', duckweed: 'top', grass: 'floor', moss: 'floor' };   // 전부터 있던 것
  const job = id => OLD[id] || (DECOR.find(d => d.id === id) || {}).job || '', P = () => S().plants = S().plants || { split: 0, n: 0 };
  const jobs = t => KEYS.filter(k => ((t && t.items) || []).some(i => job(i.id) === k)), cozy = t => jobs(t).length >= NEED;
  const tanks = () => Object.values(S().tanks).filter(t => !t.cup), full = t => t.fish || (t.girls && t.girls.length);
  const planted = () => tanks().reduce((n, t) => n + t.items.filter(i => Core.decorOf(i.id).cat === 'plant').length, 0), cozies = () => tanks().filter(t => full(t) && cozy(t)).length;
  Stock.add('plant', [
    { id: 'pa', say: '둘째 해 봄', when: () => 0, need: 1, day: OPEN, min: OPEN },
    { id: 'pb', say: '어항에 수초 다섯 포기 심기', when: planted, need: 5, day: OPEN + 7, min: OPEN + 3 },
    { id: 'pc', say: '푹 쉬는 어항 하나 만들기', when: cozies, need: 1, day: OPEN + 14, min: OPEN + 7 },
    { id: 'pd', say: '포기 나누기 세 번', when: () => P().n, need: 3, day: OPEN + 22, min: OPEN + 13 },
    { id: 'pe', say: '어항에 수초 열두 포기 심기', when: planted, need: 12, day: OPEN + 30, min: OPEN + 17 },
    { id: 'pf', say: '푹 쉬는 어항 셋 만들기', when: cozies, need: 3, day: OPEN + 38, min: OPEN + 21 },
    { id: 'pg', say: '포기 나누기 여섯 번', when: () => P().n, need: 6, day: OPEN + 46, min: OPEN + 25 },
    { id: 'ph', say: '수초 스무 가지 모으기', when: () => DECOR.filter(d => d.cat === 'plant' && S().decor[d.id] > 0).length, need: 20, day: OPEN + 54, min: OPEN + 29 },
  ], { name: '수초 가게', go: () => World.enter('plants'), door: 1, shut: () => { delete P().met; } });
  // 가게는 첫 선반과 함께 아침에 문을 연다. 그 전에는 동생이 잡화점에 있고, 푹 쉬는 어항은 잡화점의 기본 수초로 만든다
  const on = () => !!S() && !!Stock.box().open[FIRST], opened = () => on() && Stock.box().open[FIRST] === S().day;
  const list = () => DECOR.filter(d => d.cat === 'plant' && d.price && Stock.open(d));
  function buy(id) { const d = Core.decorOf(id), s = S(); if (!(d.price > 0) || !Stock.open(d) || s.coin < d.price) return false; s.coin -= d.price; if (typeof Boon !== 'undefined') Boon.spend(d.price); s.decor[id] = (s.decor[id] || 0) + 1; Core.save(); return true; }

  // ---------- 포기 나누기 ----------
  const wait = () => Math.max(0, P().split ? P().split + EVERY - S().day : 0), kinds = () => DECOR.filter(d => d.cat === 'plant' && tanks().some(t => t.items.some(i => i.id === d.id))), ready = () => on() && !wait() && kinds().length > 0;
  function split(id) { if (!ready() || !kinds().some(d => d.id === id)) return false; const p = P(), s = S(); p.split = s.day; p.n++; s.decor[id] = (s.decor[id] || 0) + 1; Core.save(); return true; }
  // 진짜 수초가 느는 법. 확인한 것만 종류대로 적고, 나머지는 그냥 나눴다고 한다
  const RUN = { vallis: 1, corkscrew: 1, hyacinth: 1, lettuce: 1 }, CUT = { cabomba: 1, ludwigia: 1, foxtail: 1, hornwort: 1, octopus: 1, mermaid: 1 }, ROOT = { fern: 1, anubias: 1, buce: 1, bolbitis: 1, pinto: 1 }, TUFT = { mossy: 1, riccia: 1 }, FLOAT = { duckweed: 1 };
  const how = id => RUN[id] ? '옆으로 뻗은 줄기 끝에 아기 포기가 달렸어' : CUT[id] ? '줄기를 똑 잘라 심으면 새 포기가 돼' : ROOT[id] ? '굵은 뿌리줄기를 잎과 함께 나눴어' : TUFT[id] ? '한 줌 떼어 두면 다시 자라' : FLOAT[id] ? '물 위에 잔뜩 퍼져서 한 줌 덜었어' : '뿌리가 다치지 않게 살살 나눴어';

  // 아침: 푹 쉬는 어항의 베타와 조금 더 친해진다
  function morning() { let n = 0; for (const t of tanks()) if (cozy(t)) for (const id of Core.folk(t)) { const f = S().fish.find(f => f.id === id); if (f) { Core.love(f, 1); n++; } } return n; }
  // 자는 동안 더 풀리는 스트레스(stress.js). 하는 일이 하나 늘 때마다 2씩
  const rest = f => 2 * Math.max(0, jobs(Core.tankFor(f)).length - 1);
  // 꾸미기 화면에서 어항이 바뀔 때마다
  function check(t, f) { const y = cozy(t); if (y && !t.cozy) { t.cozy = 1; Core.save(); Sound.love(); toast(`${josa(nameOfFish(f), '이', '가')} 푹 쉬는 어항이 됐어요`, 3400); } else if (!y && t.cozy) delete t.cozy; }

  // ---------- 화면 ----------
  const mark = (k, on = 1, n = 30) => el('span', { class: 'pjob' + (on ? '' : ' no'), role: 'img', 'aria-label': JOB[k][0] + (on ? ' 있음' : ' 없음') }, Easy.decor(JOB[k][1], n)), chip = id => job(id) ? el('span', { class: 'pchip j-' + job(id) }, JOB[job(id)][0]) : null;
  const legend = () => el('div', { class: 'note plwhy' }, el('div', { class: 'row pfour' }, KEYS.map(k => el('span', {}, mark(k, 1, 40), el('small', {}, JOB[k][0])))), el('b', {}, '셋이 모이면 푹 쉬는 어항'), el('span', { class: 'muted' }, '아침마다 더 친해지고 덜 지쳐요'));
  function shop() {
    const L = Stock.sort(list()), foot = [btn('어항에 심으러 가기', () => { p.close(); board(); }, 'wide')], p = sheet('수초 사기', [], { full: true, ic: 'plant', foot, onclose: () => { Stock.saw(L.map(d => d.id)); World.ui(); } }); let kind = '';
    const draw = () => p.fill(Stock.hint('plant'), legend(), el('div', { class: 'stocktabs', role: 'group', 'aria-label': '수초 종류' }, [['', '모두'], ...KEYS.map(k => [k, JOB[k][0].split(' ').pop() === '풀' ? JOB[k][0].split(' ')[0] + (k === 'top' ? ' 위' : '') : JOB[k][0]])].map(([k, t]) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(kind === k), onclick: () => { Sound.tap(); kind = k; draw(); } }, t))),
      el('div', { class: 'plooks', role: 'img', 'aria-label': '사면 어린 모습, 보통 모습, 우거진 모습으로 바꿔 심을 수 있어요' }, [1, 0, 2].map(v => Easy.decor('lily' + (v ? '~' + v : ''), 46)), el('span', {}, '하나를 사면 세 모습으로', el('br'), '바꿔 심을 수 있어요')),
      el('div', { class: 'two' }, L.filter(d => !kind || job(d.id) === kind).map(d => { const ok = S().coin >= d.price; return el('div', { class: 'fishcard good' + (ok ? '' : ' far'), 'aria-label': `${d.name}. ${d.text}` }, Stock.badge(d.id), Easy.decor(d.id, 76), el('b', {}, d.name, S().decor[d.id] ? el('small', {}, ` ×${S().decor[d.id]}`) : null), d.real ? el('small', { class: 'muted preal' }, d.real) : null, chip(d.id), btn(`사기 · ${d.price}코인`, () => { if (!buy(d.id)) return toast(lackCoin(d.price)); Sound.coin(); toast(`${josa(d.name, '을', '를')} 샀어요`, 1500); draw(); World.ui(); }, ok ? '' : 'sub')); })));
    draw(); return p;
  }
  function divide() {
    const w = wait(), K = kinds(); if (w) return sheet('포기 나누기', [World.portrait('sis', `"지금은 새 뿌리가 자라는 중이야. ${w}일 뒤에 또 나누자."`)], { tap: 1 }); if (!K.length) return sheet('포기 나누기', [World.portrait('sis', '"어항에 수초를 심고 와. 심은 것 하나를 두 포기로 나눠 줄게."')], { tap: 1 });
    const p = sheet('포기 나누기', [World.portrait('sis', '"어느 걸 나눠 줄까? 하나는 공짜야."'), el('div', { class: 'tiles c3' }, K.map(d => Easy.tile(Easy.decor(d.id, 66), d.name, () => {
      if (!split(d.id)) return; p.close(); Sound.good(); World.ui(); sheet(d.name, [el('div', { class: 'psplit' }, Easy.decor(d.id, 110), el('b', {}, '+'), el('span', { class: 'pop' }, pict('cutting'))), World.portrait('sis', `"${how(d.id)}. 닷새 뒤에 또 와."`), el('div', { class: 'tiles c3 mid' }, Easy.loot(Easy.decor(d.id, 58), d.name, '+1'))], { tap: 1 });
    }, { full: d.name + ' 나누기' })))], { ic: 'cutting' }); return p;
  }
  // 우리 어항마다 무엇이 모자란지. 누르면 바로 꾸미러 간다
  function board() {
    const L = tanks().filter(full).sort((a, b) => cozy(a) - cozy(b) || jobs(b).length - jobs(a).length);
    const p = sheet('푹 쉬는 어항', [legend(), el('div', { class: 'ptanks' }, L.map(t => { const f = S().fish.find(f => f.id === (t.girls ? t.girls[0] : t.fish)); if (!f) return null; const J = jobs(t), y = cozy(t); return el('button', { type: 'button', class: 'note row ptank' + (y ? ' ok' : ''), 'aria-label': `${t.girls ? '암컷 어항' : Couple.names(f)}. ${y ? '푹 쉬는 어항' : `${J.length}가지`}. 꾸미러 가기`, onclick: () => { Sound.tap(); p.close(); S().cur = Math.max(0, S().fish.indexOf(f)); Home.enter(); Decorate.open(f); } }, el('b', { class: 'grow' }, t.girls ? '암컷 어항' : Couple.both(f).map(x => [sexMark(x), nameOfFish(x), ' '])), KEYS.map(k => mark(k, J.includes(k))), y ? el('span', { class: 'pok' }, icon('heart')) : icon('right')); }))], { full: true, ic: 'plant' }); return p;
  }
  // 가게에 처음 들어온 날 한 번
  function hello() { const p = P(); if (p.met) return; p.met = 1; Core.save(); World.talk('sis', [], '어서 와! 수초를 심으면 베타가 숨고 쉴 곳이 생겨. 여기 있는 건 다 내가 골랐어.'); }
  // 문을 여는 날 아침
  function news() {
    const a = (DECOR_ART[View.style] || {}).plantshop, c = el('canvas', { width: 440, height: 400, class: 'pnew', role: 'img', 'aria-label': '수초 가게' }), im = new Image(); im.onload = () => { const g = c.getContext('2d'), k = Math.min(430 / a[2], 390 / a[3]); g.imageSmoothingEnabled = View.style !== 'px'; g.drawImage(im, a[0], a[1], a[2], a[3], 220 - a[2] * k / 2, 396 - a[3] * k, a[2] * k, a[3] * k); }; if (a) im.src = `art/flow/${View.style}-decor3.webp`;
    Sound.good(); return new Promise(ok => { const p = sheet('수초 가게가 문을 열었어요', [c, World.portrait('sis', '"드디어 내 가게야! 잡화점은 오빠한테 맡겼어. 놀러 와."')], { ic: 'plant', foot: [btn('나중에', () => p.close(), 'sub'), btn('가 보기', () => { p.close(); World.enter('plants'); })], onclose: ok }); });
  }

  // ---------- 마을 지도의 가게 건물 ----------
  const pics = {}; function build(g, scene, night, cold) {
    if (!on()) return; const st = View.style, art = (DECOR_ART[st] || {}).plantshop, B = scene.map.shop; if (!art || !B) return; const im = pics[st] ||= Object.assign(new Image(), { onload: () => World.arrived(scene.art, st), src: `art/flow/${st}-decor3.webp` }); if (!im.naturalWidth) return;
    const [x, y, w] = B, W = w * scene.W, H = W * art[3] / art[2], X = x * scene.W, Y = scene.map.y + y * scene.map.h; g.save(); g.fillStyle = 'rgba(60,70,40,.2)'; g.beginPath(); g.ellipse(X, Y - H * .07, W * .5, H * .1, 0, 0, 7); g.fill(); g.filter = night || 'none'; g.imageSmoothingEnabled = st !== 'px'; g.imageSmoothingQuality = 'high'; g.drawImage(im, art[0], art[1], art[2], art[3], X - W / 2, Y - H, W, H); g.filter = 'none';
    if (S().slot > 1) { g.globalCompositeOperation = 'lighter'; const r = W * .6, q = g.createRadialGradient(X, Y - H * .45, 0, X, Y - H * .45, r); q.addColorStop(0, `rgba(255,206,120,${S().slot === 3 ? .5 : .28})`); q.addColorStop(1, 'rgba(255,206,120,0)'); g.fillStyle = q; g.fillRect(X - r, Y - H * .45 - r, r * 2, r * 2); } g.restore();
  }
  return { JOB, EVERY, NEED, OPEN, on, opened, news, legend, chip, job, jobs, cozy, planted, cozies, list, buy, wait, kinds, ready, split, how, morning, rest, check, shop, divide, board, hello, build };
})();
if (typeof module !== 'undefined') module.exports = Plants;
