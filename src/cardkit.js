// 내 카드 꾸미기: 틀, 배경, 모습, 스티커, 글을 골라 내 카드를 직접 디자인한다. 재료는 게임 코인으로 사고, 한 번 사면 계속 쓴다. 뽑기는 없다
// 재료 그림: art/ui/{wc,px}-cardframes.webp(3x2), -cardbacks.webp(4x2), -cardstick.webp(9x3). 만드는 법: 합치기/카드꾸미기/원본/자르기.py
// 저장: S.deck = { own: { 산 재료: 1 }, seen: { 본 재료: 1 }, mine: [{ id, g, name, day }], n: 다음 번호, card: { 카드 열쇠: { fr: 틀, bg: 배경, ps: 자세, fl: 반대로, nm: 이름, tx: 한 줄, st: [[스티커, 가로, 세로, 크기, 기울기]] } } }
const Kit = (() => {
  const S = () => Core.S, D = () => { const d = S().deck ||= {}; for (const k of ['own', 'seen', 'card']) d[k] ||= {}; d.mine ||= []; d.n ||= 1; return d; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), MOST = 12, FULL = 24;
  const size = o => Object.keys(o || {}).length, lamps = () => S().lanterns.filter(Boolean).length, since = q => () => S().day > q * 14;   // 한 계절은 14일. 그 계절이 처음 온 날부터 판다
  // price가 없으면 처음부터 가진 것. on은 가게에 들어오는 때, say는 그전에 보이는 말
  const FRAMES = [
    { id: 't1', name: '갈대' }, { id: 't2', name: '연잎' }, { id: 'blossom', at: 0, name: '벚꽃', price: 600, on: () => S().day >= 5, say: '5일째부터' }, { id: 'shell', at: 1, name: '조개', price: 600, on: since(1), say: '여름부터' }, { id: 'maple', at: 2, name: '단풍', price: 600, on: since(2), say: '가을부터' }, { id: 'snow', at: 3, name: '눈꽃', price: 600, on: since(3), say: '겨울부터' },
    { id: 'lace', at: 5, name: '레이스', price: 900, on: () => size(S().cards) >= 6, say: '베타 카드 여섯 장' }, { id: 'lantern', at: 4, name: '등불', price: 1200, on: () => lamps() >= 2, say: '등불 두 개' }];
  const BACKS = [
    { id: '', name: '맑은 물' }, { id: 'sand', at: 3, name: '모래 바닥' }, { id: 'pond', at: 0, name: '연꽃 물속', price: 400, on: () => S().day >= 8, say: '8일째부터' }, { id: 'field', at: 1, name: '새벽 논', price: 400, on: () => S().trips >= 4, say: '모험 네 번' }, { id: 'forest', at: 2, name: '이끼 시냇물', price: 400, on: () => S().trips >= 8, say: '모험 여덟 번' },
    { id: 'fall', at: 6, name: '단풍 연못', price: 500, on: since(2), say: '가을부터' }, { id: 'ice', at: 5, name: '얼음 아래', price: 500, on: since(3), say: '겨울부터' }, { id: 'moon', at: 4, name: '달밤 호수', price: 600, on: () => lamps() >= 1, say: '첫 등불' }, { id: 'stars', at: 7, name: '별빛 물', price: 1000, on: () => size(S().cards) >= 12, say: '베타 카드 열두 장' }];
  const STICK = 'ribbon heart clover star lotus bubble crown weed cherry maple snow pearl starfish sunflower lantern moon rainbow berry medal snail stone twig butterfly note dew gift lace'.split(' ');
  const NAME = { ribbon: '리본', heart: '하트', clover: '네잎클로버', star: '별', lotus: '연꽃', bubble: '물방울', crown: '왕관', weed: '물풀', cherry: '벚꽃', maple: '단풍잎', snow: '눈송이', pearl: '진주조개', starfish: '불가사리', sunflower: '해바라기', lantern: '등불', moon: '초승달', rainbow: '무지개', berry: '딸기', medal: '메달', snail: '달팽이', stone: '조약돌', twig: '빨간 열매', butterfly: '나비', note: '음표', dew: '이슬 맺힌 잎', gift: '선물 상자', lace: '레이스 꽃' };
  const PACKS = [
    { id: 'p0', name: '처음 스티커', has: ['heart', 'star', 'bubble', 'weed'] }, { id: 'pspring', name: '봄 스티커', has: ['cherry', 'clover', 'ribbon', 'butterfly', 'lotus'], price: 300, on: () => S().day >= 5, say: '5일째부터' }, { id: 'psummer', name: '여름 스티커', has: ['pearl', 'starfish', 'sunflower', 'berry', 'rainbow'], price: 300, on: since(1), say: '여름부터' },
    { id: 'pfall', name: '가을 스티커', has: ['maple', 'snail', 'stone', 'dew'], price: 300, on: since(2), say: '가을부터' }, { id: 'pwinter', name: '겨울 스티커', has: ['snow', 'twig', 'gift', 'lantern'], price: 300, on: since(3), say: '겨울부터' },
    { id: 'pnight', name: '밤노래 스티커', has: ['moon', 'note', 'lace'], price: 400, on: () => lamps() >= 1, say: '첫 등불' }, { id: 'pstar', name: '자랑 스티커', has: ['crown', 'medal'], price: 500, on: () => size(S().cards) >= 6, say: '베타 카드 여섯 장' }];
  const KIND = { fr: ['틀', FRAMES], bg: ['배경', BACKS], st: ['스티커', PACKS] }, ALL = [...FRAMES, ...BACKS, ...PACKS].filter(x => x.price);
  const has = x => !x.price || !!D().own[x.id], open = x => has(x) || !!x.on(), isNew = x => !!x.price && !has(x) && open(x) && !D().seen[x.id], news = () => ALL.some(isNew);
  const saw = () => { for (const x of ALL) if (open(x)) D().seen[x.id] = 1; };
  function buy(x) {
    const s = S(); if (has(x) || !open(x)) return false; if (s.coin < x.price) { Sound.no(); toast(`${x.price - s.coin}코인이 더 필요해요`); return false; }
    s.coin -= x.price; D().own[x.id] = 1; if (typeof Boon !== 'undefined') Boon.spend(x.price); Core.save(); Sound.coin(); toast(`${name(x)}, 이제 언제든 쓸 수 있어요`); return true;
  }
  const kindOf = x => FRAMES.includes(x) ? 'fr' : BACKS.includes(x) ? 'bg' : 'st', name = x => PACKS.includes(x) ? x.name : `${x.name} ${KIND[kindOf(x)][0]}`;

  // ---------- 그림 ----------
  const piece = (id, st = '') => { const n = STICK.indexOf(id); return el('i', { class: 'ckst', style: `background-position:${n % 9 * 12.5}% ${(n / 9 | 0) * 50}%;${st}` }); };
  const spot = ([, x, y, s, r]) => `left:${x * 100}%;top:${y * 100}%;width:${s * 100}%;transform:translate(-50%,-50%) rotate(${r}deg);--r:${r}deg`;
  const layer = st => el('span', { class: 'cstick' }, (st || []).map(a => piece(a[0], spot(a))));
  const back = id => { const b = BACKS.find(b => b.id === id); return b && b.id ? el('i', { class: 'cbg', style: `background-position:${b.at % 4 / 3 * 100}% ${(b.at / 4 | 0) * 100}%` }) : null; };
  const look = fr => { const f = FRAMES.find(f => f.id === fr); return f && f.at != null ? 'kit k-' + f.at : fr; };
  function pose(f, d, w, h) {                                      // 고른 자세로 그린 베타. 하나씩 차례로 그린다(bookart.js)
    if (!d.ps && !d.fl) return null; const at = `deck:${f.id}:${d.ps || ''}:${d.fl || 0}:${w}`;
    return BookArt.slot(at, w, h, () => { if (d.ps) return View.posed(f, w, h, d.ps, 1, { dir: d.fl ? -1 : 1 }); const s = View.snap(f, w, h), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); return c; });
  }
  // cards.js가 카드 한 장(x)을 그리기 전에 부른다. 꾸민 것이 있으면 입힌다
  function wear(x, d, f, big) {
    if (!d) return x; const L = d.st || [];
    return { ...x, look: d.fr ? look(d.fr) : x.look, name: d.nm || x.name, text: d.tx != null ? d.tx : x.text, bg: d.bg ? back(d.bg) : null, on: L.length ? layer(L) : null, pic: pose(f, d, ...(big ? [330, 220] : [120, 80])) || x.pic };
  }
  const of = key => ((S().deck || {}).card || {})[key];

  // ---------- 내가 만든 카드 ----------
  const mine = () => (S().deck || {}).mine || [];
  function add(after) {
    if (mine().length >= FULL) return toast(`카드는 ${FULL}장까지 만들 수 있어요`); World.pickFish('누구를 카드로 만들까요', S().fish.filter(f => !f.family), f => { const d = D(), c = { id: d.n++, g: Core.slim(f), name: nameOfFish(f).slice(0, 10), day: S().day }; d.mine.push(c); Core.save(); after(c); });
  }
  const drop = c => { const d = D(); d.mine = d.mine.filter(x => x !== c); delete d.card['m' + c.id]; Core.save(); };

  // ---------- 재료 한 칸 ----------
  const art = (k, x) => k === 'fr' ? el('span', { class: 'ccard mini f-' + look(x.id) }, el('i', { class: 'cframe' })) : k === 'bg' ? el('span', { class: 'kback' }, back(x.id)) : el('span', { class: 'kpack n' + x.has.length }, x.has.map(id => piece(id)));
  const tag = x => has(x) ? null : open(x) ? el('em', {}, `${x.price}코인`) : el('em', { class: 'wait' }, x.say);

  // ---------- 꾸미는 창 ----------
  // key: 카드 열쇠, base: 꾸미기 전의 카드(cards.js의 face가 받는 것), f: 베타, after: 닫을 때
  function edit(key, base, f, after) {
    let d = JSON.parse(JSON.stringify(of(key) || {})), hist = [], tab = 'fr', trial = null, sel = -1, card = null, held = null;
    const start = JSON.stringify(d), store = () => { const c = D().card; for (const k in d) if (d[k] === '' && k !== 'tx' || d[k] == null || k === 'st' && !d.st.length) delete d[k]; if (Object.keys(d).length) c[key] = JSON.parse(JSON.stringify(d)); else delete c[key]; Core.save(); };
    const snap = () => { hist.push(JSON.stringify(d)); if (hist.length > 40) hist.shift(); }, commit = fn => { snap(); fn(); store(); paint(); };
    const p = sheet('카드 꾸미기', [], { full: true, onclose: () => { saw(); store(); if (JSON.stringify(d) !== start) Sound.good(); after && after(); } }); p.el.classList.add('kitroom');
    const bar = el('div', { class: 'kbar' }), room = el('div', { class: 'kstage' }), tabs = el('div', { class: 'ktabs', role: 'group', 'aria-label': '꾸밀 것' }), tray = el('div', { class: 'ktray' }); p.el.querySelector('h2').replaceWith(bar); p.fill(room, tabs, tray);   // 카드가 크게 보이게 제목 자리에 단추를 둔다
    const undo = () => { if (!hist.length) return; d = JSON.parse(hist.pop()); trial = null; sel = -1; store(); paint(); fillTray(); };
    function paint() {
      const v = { ...d }; if (trial && trial.k !== 'st') v[trial.k] = trial.x.id; card = Cards.face(Cards.dress(base, v, f), true); const L = d.st || []; card.querySelector('.cstick') || card.append(layer([])); if (sel >= L.length) sel = -1; if (sel >= 0) card.append(ring());
      card.onpointerdown = down; card.onpointermove = move; card.onpointerup = card.onpointercancel = up; room.replaceChildren(card); if (trial) room.append(offer());
      bar.replaceChildren(el('button', { type: 'button', class: 'chip', disabled: !hist.length, 'aria-label': '되돌리기', onclick: () => { Sound.tap(); undo(); } }, pict('restart'), '되돌리기'), el('button', { type: 'button', class: 'chip', disabled: !Object.keys(d).length, onclick: () => { Sound.tap(); trial = null; sel = -1; commit(() => { d = {}; }); fillTray(); } }, '처음으로'), el('span', { class: 'chip purse', role: 'img', 'aria-label': `${S().coin}코인 있음` }, pict('coin'), el('b', {}, S().coin.toLocaleString())));
      BookArt.watch(p.box);
    }
    // 아직 안 산 재료를 카드에 대어 보는 동안 보이는 띠
    const offer = () => { const { k, x } = trial, short = x.price - S().coin; return el('div', { class: 'koffer' }, el('span', { class: 'grow' }, el('b', {}, name(x)), el('small', {}, short > 0 ? `${short}코인이 더 필요해요` : k === 'st' ? '한 번 사면 계속 붙여요' : '한 번 사면 모든 카드에 써요')), el('button', { type: 'button', class: 'btn', 'aria-disabled': String(short > 0), onclick: () => { if (!buy(x)) return; trial = null; if (k !== 'st') commit(() => { d[k] = x.id; }); else paint(); fillTray(); } }, `${x.price}코인`), el('button', { type: 'button', class: 'kx', 'aria-label': '그만 보기', onclick: () => { Sound.tap(); trial = null; paint(); fillTray(); } }, icon('x'))); };
    function choose(k, x) { Sound.tap(); sel = -1; if (!open(x)) return toast(`${x.say} 가게에 들어와요`); if (!has(x)) { trial = { k, x }; D().seen[x.id] = 1; paint(); return fillTray(); } trial = null; if ((d[k] || (k === 'fr' ? base.look : '')) === x.id) { paint(); return fillTray(); } commit(() => { d[k] = x.id; }); fillTray(); }

    // ---------- 스티커: 끌어서 옮기고, 모서리를 끌어 크기와 기울기를 바꾼다. 두 손가락으로도 된다 ----------
    const P = new Map(), at = e => { const r = card.getBoundingClientRect(); return [(e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height, r]; }, now = () => d.st[sel];
    function ring() { const a = now(); return el('span', { class: 'kring', style: spot(a) }, el('button', { type: 'button', class: 'koff', 'aria-label': `${NAME[a[0]]} 떼기`, onclick: () => { Sound.close(); const i = sel; sel = -1; commit(() => { d.st.splice(i, 1); }); } }, icon('x')), el('i', { class: 'kgrip', 'aria-hidden': 'true' }, icon('swap'))); }
    const follow = () => { const a = now(), e = card.querySelectorAll('.cstick>.ckst')[sel], q = card.querySelector('.kring'); if (e) e.style.cssText = e.style.cssText.replace(/left:.*$/, '') + spot(a); if (q) q.style.cssText = spot(a); };
    const gap = () => { const [a, b] = [...P.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    function down(e) {
      if (e.target.closest('.koff')) return; e.preventDefault(); P.set(e.pointerId, [e.clientX, e.clientY]); try { card.setPointerCapture(e.pointerId); } catch (x) {}
      if (P.size === 2 && sel >= 0) { if (!held) { snap(); } const [g, r] = gap(); held = { k: 'pinch', g, r, s: now()[3], t: now()[4], go: 1 }; return; } if (P.size > 1) return;
      const [x, y, r] = at(e); if (e.target.closest('.kgrip') && sel >= 0) { const a = now(), dx = e.clientX - (r.x + a[1] * r.width), dy = e.clientY - (r.y + a[2] * r.height); snap(); held = { k: 'grip', g: Math.hypot(dx, dy) || 1, r: Math.atan2(dy, dx), s: a[3], t: a[4], go: 1 }; return; }
      const hit = e.target.closest('.kring') ? sel : [...card.querySelectorAll('.cstick>.ckst')].indexOf(e.target.closest('.ckst')); if (hit < 0) { if (sel >= 0) { sel = -1; paint(); } return; }
      if (hit !== sel) { sel = hit; Sound.tap(); if (tab !== 'st') { tab = 'st'; trial = null; fillTabs(); fillTray(); } paint(); try { card.setPointerCapture(e.pointerId); } catch (x) {} } held = { k: 'drag', x: now()[1] - x, y: now()[2] - y, x0: x, y0: y };
    }
    function move(e) {
      if (!P.has(e.pointerId) || !held) return; P.set(e.pointerId, [e.clientX, e.clientY]); const [x, y, r] = at(e), a = now(); if (!a) return;
      if (held.k === 'drag') { if (!held.go) { if (Math.hypot((x - held.x0) * r.width, (y - held.y0) * r.height) < 5) return; snap(); held.go = 1; } a[1] = clamp(x + held.x, 0, 1); a[2] = clamp(y + held.y, 0, 1); }
      else { let g, t; if (held.k === 'pinch') { if (P.size < 2) return; [g, t] = gap(); } else { const dx = e.clientX - (r.x + a[1] * r.width), dy = e.clientY - (r.y + a[2] * r.height); g = Math.hypot(dx, dy); t = Math.atan2(dy, dx); } a[3] = clamp(held.s * g / held.g, .08, .62); let q = held.t + (t - held.r) * 180 / Math.PI; q = ((q + 180) % 360 + 360) % 360 - 180; a[4] = Math.abs(q) < 5 ? 0 : q; }   // 거의 바르면 바르게 선다
      follow();
    }
    function up(e) { P.delete(e.pointerId); if (!held) return; if (held.k === 'pinch' && P.size) return; const go = held.go; held = null; if (go) { const a = now(); if (a) { a[1] = +a[1].toFixed(3); a[2] = +a[2].toFixed(3); a[3] = +a[3].toFixed(3); a[4] = Math.round(a[4]); } store(); Sound.pop(); paint(); } }
    function put(id, x = .5 + (Math.random() - .5) * .5, y = .3 + Math.random() * .3) { if ((d.st || []).length >= MOST) return toast(`스티커는 ${MOST}개까지 붙일 수 있어요`); Sound.pop(); trial = null; commit(() => { (d.st ||= []).push([id, +x.toFixed(3), +y.toFixed(3), .24, 0]); sel = d.st.length - 1; }); }
    // 서랍의 스티커를 위로 끌면 손가락 자리에 붙는다. 톡 누르면 알맞은 자리에 붙는다
    function pull(b, id) {
      let p0 = null, ghost = null, skip = 0; b.onpointerdown = e => { p0 = [e.clientX, e.clientY]; }; b.onpointermove = e => { if (!p0) return; if (!ghost) { const dx = e.clientX - p0[0], dy = e.clientY - p0[1]; if (dy > -10 || Math.abs(dx) > Math.abs(dy) * 1.2) return; try { b.setPointerCapture(e.pointerId); } catch (x) {} ghost = piece(id); ghost.classList.add('kghost'); ghost.style.width = card.clientWidth * .24 + 'px'; p.el.append(ghost); Sound.plop(); } const q = p.el.getBoundingClientRect(); ghost.style.left = e.clientX - q.x + 'px'; ghost.style.top = e.clientY - q.y + 'px'; };
      const end = e => { p0 = null; if (!ghost) return; ghost.remove(); ghost = null; skip = 1; setTimeout(() => skip = 0, 80); const [x, y] = at(e); if (e.type === 'pointerup' && x > -.05 && x < 1.05 && y > -.05 && y < 1.05) put(id, clamp(x, 0, 1), clamp(y, 0, 1)); }; b.onpointerup = b.onpointercancel = end; b.onclick = () => { if (!skip) put(id); };
    }
    p.el.addEventListener('keydown', e => { if (sel < 0 || e.target.matches('input')) return; const a = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.015], ArrowDown: [0, .015] }[e.key], z = { '+': 1.1, '=': 1.1, '-': 1 / 1.1 }[e.key], t = { '[': -10, ']': 10 }[e.key]; if (a || z || t) { e.preventDefault(); commit(() => { const s = now(); if (a) { s[1] = clamp(s[1] + a[0], 0, 1); s[2] = clamp(s[2] + a[1], 0, 1); } if (z) s[3] = clamp(s[3] * z, .08, .62); if (t) s[4] += t; }); } if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); const i = sel; sel = -1; commit(() => { d.st.splice(i, 1); }); } });

    // ---------- 서랍 ----------
    const TABS = [['fr', '틀'], ['bg', '배경'], ['ps', '모습'], ['st', '스티커'], ['tx', '글']];
    const fillTabs = () => tabs.replaceChildren(...TABS.map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === tab), onclick: () => { if (tab === k) return; Sound.page(); tab = k; trial = null; sel = -1; tray.scrollLeft = 0; fillTabs(); fillTray(); paint(); } }, t)));
    const tile = (a, n, on, fn, more = {}) => el('button', { type: 'button', class: 'kitem' + (more.off ? ' off' : ''), 'aria-label': more.full || n, 'aria-pressed': String(!!on), onclick: fn }, a, n ? el('small', {}, n) : null, more.tag, more.fresh ? el('b', { class: 'knew' }, 'NEW') : null);
    const rank = x => has(x) ? 0 : open(x) ? 1 : 2, sorted = L => [...L].sort((a, b) => rank(a) - rank(b));
    function fillTray() {
      const keep = tray.scrollLeft; tray.classList.toggle('words', tab === 'tx'); let L;
      if (tab === 'fr' || tab === 'bg') L = sorted(KIND[tab][1]).map(x => tile(art(tab, x), x.name, trial ? trial.x === x : (d[tab] || (tab === 'fr' ? base.look : '')) === x.id, () => choose(tab, x), { off: !open(x), tag: tag(x), fresh: isNew(x), full: `${name(x)}${has(x) ? '' : open(x) ? `. ${x.price}코인` : `. ${x.say} 들어와요`}` }));
      if (tab === 'fr' && !FRAMES.some(x => x.id === base.look)) L.unshift(tile(el('span', { class: 'ccard mini f-' + base.look }, el('i', { class: 'cframe' })), '처음 틀', !trial && !d.fr, () => { Sound.tap(); trial = null; if (d.fr) commit(() => { delete d.fr; }); else paint(); fillTray(); }));
      if (tab === 'ps') { const pics = (o, n) => tile(pose(f, o, 84, 60) || BookArt.card({ id: 'mine:kit', name: '' }, { ...f, sex: '' }, 84, 60), n, (d.ps || '') === (o.ps || '') && !(o.fl && !o.ps), () => { Sound.tap(); if ((d.ps || '') === (o.ps || '')) return; commit(() => { d.ps = o.ps || ''; }); fillTray(); }); L = [tile(el('span', { class: 'kflip' }, icon('swap')), '반대로', d.fl, () => { Sound.tap(); commit(() => { d.fl = d.fl ? 0 : 1; if (!d.fl) delete d.fl; }); fillTray(); }), pics({ fl: d.fl }, '헤엄'), ...[...new Set(Strike.setOf(f).flat())].map(id => pics({ ps: id, fl: d.fl }, Strike.POSE[id].name))]; }
      if (tab === 'st') L = [...PACKS.filter(has).flatMap(x => x.has).map(id => { const b = tile(piece(id), '', false, null, { full: `${NAME[id]} 붙이기` }); pull(b, id); return b; }), ...sorted(PACKS.filter(x => !has(x))).map(x => tile(art('st', x), x.name.replace(' 스티커', ''), trial && trial.x === x, () => choose('st', x), { off: !open(x), tag: tag(x), fresh: isNew(x), full: `${x.name}${open(x) ? `. ${x.price}코인` : `. ${x.say} 들어와요`}: ${x.has.map(i => NAME[i]).join(', ')}` }))];
      if (tab === 'tx') { const say = (k, n, most, was) => { let first = 1; return el('label', { class: 'field' }, n, el('input', { type: 'text', maxlength: most, value: d[k] != null ? d[k] : was, 'aria-label': n, onfocus: () => { first = 1; }, oninput: e => { if (first) { snap(); first = 0; } const v = e.target.value; if (k === 'nm') d.nm = v.trim(); else d.tx = v.trim(); store(); paint(); } })); }; L = [say('nm', '카드 이름', 10, base.name), say('tx', '한 줄', 40, base.text || '')]; }
      tray.replaceChildren(...L); tray.scrollLeft = keep; BookArt.watch(p.box);
    }
    fillTabs(); fillTray(); paint(); return p;
  }

  // ---------- 잡화점의 카드 재료 ----------
  function shop() {
    const p = sheet('카드 재료', [], { full: true, onclose: () => { saw(); Core.save(); World.ui(); } }), draw = () => p.fill(el('p', { class: 'muted center' }, '도감의 내 카드를 꾸미는 재료예요. 한 번 사면 계속 써요'), Object.entries(KIND).flatMap(([k, [t, L]]) => { const G = L.filter(x => x.price), O = G.filter(open).sort((a, b) => has(a) - has(b)), next = G.find(x => !open(x)); return [el('h3', { class: 'part' }, t), el('div', { class: 'two' }, O.map(x => el('div', { class: 'fishcard good kgood' + (has(x) || S().coin >= x.price ? '' : ' far') }, isNew(x) ? el('b', { class: 'new' }, 'NEW') : null, art(k, x), el('b', {}, x.name), has(x) ? el('span', { class: 'kown' }, icon('check'), '있어요') : btn(`사기 · ${x.price}코인`, () => { if (buy(x)) draw(); }, 'sub')))), next ? el('div', { class: 'stocknext' }, pict('basket'), el('span', {}, el('b', {}, '다음 새 물건 : '), next.say)) : null]; })); draw();
  }
  return { FRAMES, BACKS, PACKS, STICK, MOST, wear, of, edit, shop, news, mine, add, drop, has, open, buy, get ready() { return ALL.some(x => x.price && open(x)); } };
})();
