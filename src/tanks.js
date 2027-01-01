// 어항 방: 한 어항에 한 마리. 탁자와 축양장에 놓인 어항을 보고, 사고, 옮겨 다닌다
// 규칙과 저장은 core.js의 "어항" 부분에 있다. S.tanks = { t1: { n, rack(0 탁자, 1부터 축양장), slot, fish, items, floor, water } }
const Tanks = (() => {
  const S = () => Core.S, wood = n => `background-image:url(img/tanks/${View.style}-${n}.webp)`, ill = f => typeof Health !== 'undefined' && Health.sick && Health.sick(f);
  const pal = f => f && Core.withMate(f), single = () => Core.tankList().filter(t => t.fish).map(t => S().fish.find(f => f.id === t.fish)).filter(Boolean), among = f => !!f && !!(Core.tankFor(f) || {}).girls, out = f => !!f && !!(Core.tankFor(f) || {}).cup;
  const homes = () => { const G = Girls.list(), c = Home.cur(); return [...single().map(f => c && pal(f) === c ? c : f), ...(G.length ? [G.includes(c) ? c : G[0]] : [])]; };   // 어항이 놓인 차례대로
  const whereIs = t => t.pot ? '옹기 어항' : Annex.where(t) ? Annex.where(t) : t.girls ? '큰 어항' : t.rack ? `축양장 ${t.rack}` : '탁자';

  // 작은 어항 그림: 물과 뒤 장식, 베타, 앞 장식을 겹친다. 베타만 살랑살랑 움직인다
  // 어항 방의 첫 화면에 보일 베타를 같은 크기로 미리 그린다(book.js). 정보 보기로 두었으면 그 칸의 크기로
  const first = n => { const cw = Math.round((Math.min(480, $('#app').clientWidth || 390) - 64) / 3), h = Math.round(cw * 1.16); return Core.tankList().slice(0, n).map(t => () => { const f = !t.pot && t.fish && Core.byId(t.fish); if (!f) return; if (S().set.facts) return void View.snap(f, 96, 71); const pair = t.mate && Core.byId(t.mate), k = pair ? Math.min(.7, h * .95 / cw) : Math.min(f.sex === 'f' ? .84 : .98, h * .92 / cw), a = Math.round(cw * k), b = Math.round(cw * k * .76); View.snap(f, a, b, { flare: .1 }); if (pair) View.snap(pair, a, b, { flare: .1 }); }); };
  function tile(t, w, h, still) {
    if (t.pot) return Pot.tile(t, w, h);
    const d = Math.min(2, window.devicePixelRatio || 1), f = t.f || t.fish && Core.byId(t.fish), box = el('div', { class: 'tk', style: `aspect-ratio:${w}/${h}` });
    const lay = (cls, fn) => { const c = el('canvas', { class: cls, width: Math.round(w * d), height: Math.round(h * d) }), g = c.getContext('2d'); g.scale(d, d); g.imageSmoothingEnabled = true; try { fn(g); } catch (e) {} box.append(c); return c; };
    const mini = typeof Decorate !== 'undefined' && Decorate.mini, dress = 1;
    lay('', g => { if (mini && dress) mini(g, t, w, h, t.fore ? '' : 'back'); else View.water('tank')(g, w, h); if (Core.S.slot === 3) { g.fillStyle = 'rgba(18,28,74,.3)'; g.fillRect(0, 0, w, h); } });
    const duo = f && (t.with || !t.f && t.mate && Core.byId(t.mate)); if (duo) [f, duo].forEach((x, i) => { const k = Math.min(.7, h * .95 / w), a = w * k, b = a * .76, s = View.snap(x, Math.round(a), Math.round(b), { flare: .1 }), c = el('canvas', { class: 'swim' + (still ? ' still' : ''), width: s.width, height: s.height, style: `width:${k * 100}%;left:${i ? (1 - k) * 86 : (1 - k) * 14}%;top:${(i ? 54 : 25) - b / h * 50}%;animation-duration:${5 + (t.n + i) * 1.7 % 3}s;animation-delay:-${(t.n + i * 2) * 1.3 % 5}s` }); c.getContext('2d').drawImage(s, 0, 0); box.append(c); });
    else if (f) { const k = Math.min(f.sex === 'f' ? .84 : .98, h * .92 / w), a = w * k, b = a * .76, c = el('canvas', { class: 'swim' + (still ? ' still' : ''), width: 1, height: 1, style: `width:${k * 100}%;aspect-ratio:${Math.round(a)}/${Math.round(b)};left:${(1 - k) * 50}%;top:${Math.max(6, 46 - b / h * 50)}%;animation-duration:${5 + t.n * 1.7 % 3}s;animation-delay:-${t.n * 1.3 % 5}s` }); box.append(c); View.soon(c, () => { const s = View.snap(f, Math.round(a), Math.round(b), { flare: .1 }); c.style.aspectRatio = ''; c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); }); }
    if (t.fore) return box;   // 작은 그림에서 큰 장식이 베타를 다 가리지 않게
    if (f && mini && t.items.length) lay('', g => mini(g, t, w, h, 'front')); else if (t.wide && mini) lay('fore', g => mini(g, t, w, h, 'front'));
    return box;
  }

  // 화면에 가까워진 어항부터 그린다
  function lazy(root, draw = tile) {
    const todo = new Map(), eye = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting && todo.has(x.target)) { const make = todo.get(x.target); todo.delete(x.target); eye.unobserve(x.target); x.target.replaceWith(make()); } }, { root, rootMargin: '240px 0px' });
    return (t, w, h) => { const box = el('div', { class: 'tk', style: `aspect-ratio:${w}/${h}` }); todo.set(box, () => draw(t, w, h)); eye.observe(box); return box; };
  }

  // 그 베타가 사는 어항 앞으로 간다. 암컷 어항이면 그 아이를 골라 둔다. 빼 둔 아이는 갈 어항이 없어서 넣을 곳을 고르게 한다
  function visit(f) {
    if (Pot.holds(f)) return Pot.open();
    while (sheets.length) { const x = sheets[sheets.length - 1]; if (x.lock) break; x.close(); }
    if (out(f)) return open(true, f); S().cur = S().fish.indexOf(f); Home.enter(); if (Girls.together(f)) { Girls.choose(f); Home.ui(); }
  }

  // ---------- 어항 방 ----------
  // 자리 차례로 볼 때는 탁자, 큰 어항, 치어장, 축양장이 방처럼 놓이고, 거르거나 줄을 세우면 한 칸씩 늘어놓는다
  // 정리하기: 베타를 누르고 갈 곳을 누른다. 잠시 빼 둘 수도 있다(core.js의 "잠시 빼두기")
  const NO = { pair: '짝과 함께 사는 아이예요. 따로 살게 한 다음 옮길 수 있어요', few: '암컷은 네 마리부터 함께 살아요', solo: '수컷이 혼자 넓게 살고 있어요', girls: '암컷들이 함께 살고 있어요', full: '큰 어항이 꽉 찼어요' };
  let last = null;                                                // 정보 목록에서 어항으로 간 아이. 같은 날 돌아오면 고른 것과 보던 자리가 그대로다
  let order = '';                                                 // 어항 방에서 고른 순서는 게임을 끌 때까지 기억한다
  function open(hold, held) {                                     // hold: 정리하기로 바로 연다. held: 옮길 아이까지 골라 둔다
    const p = sheet('어항 방', [], { full: true }), W = Math.min(480, $('#app').clientWidth || 390), cw = Math.round((W - 64) / 3), ch = Math.round(cw * 1.16); let info = !!S().set.facts, tidying = hold === true, from = held || null, born = 0, aqua = false, sift = null, mark = '', keep = last && last.day === S().day ? last.keep : {}; const shy = lazy(p.box), shot = lazy(p.box, f => View.picture(f, 96, 71));
    p.box.style.background = Scenes.veil(`art/flow/${View.style}-tankroom.webp`, 'tankroom', 'center top') + ' #efe2c6';
    const choose = f => { from = from === f ? null : f; Sound.tap(); draw(); };
    function put(t) { const r = Core.move(from, t); from = null; if (r && r !== 'same') { Sound.no(); toast(NO[r] || Girls.WHY[r], 3200); } else if (!r) { Sound.plop(); born = t.n; } draw(); }
    function tap(t) {
      const f = t.fish && Core.byId(t.fish);
      if (tidying) return from ? put(t) : f ? choose(f) : toast('먼저 옮길 베타를 눌러요');
      Sound.tap(); f ? visit(f) : empty(t);
    }
    function empty(t) {
      const L = S().fish.filter(f => !among(f)), q = sheet('빈 어항', [el('p', {}, '새 식구를 기다리는 어항이에요.'), t.items.length ? el('p', { class: 'muted' }, `장식 ${t.items.length}개가 놓여 있어요. 다음에 오는 아이가 그대로 써요.`) : null, el('div', { class: 'two' }, btn('베타 옮겨 오기', () => { q.close(); World.pickFish('누구를 옮길까요', L, f => { Core.move(f, t); Sound.plop(); born = t.n; draw(); }); }, 'sub'), t.items.length ? btn('장식 거두기', () => { t.items.length = 0; Core.save(); Sound.pop(); q.close(); draw(); }, 'sub') : null)]);
    }
    const plate = (f, all) => all && pal(f) ? el('span', { class: 'plate coupleplate' }, Couple.both(f).some(ill) ? el('i', { class: 'sick', role: 'img', 'aria-label': '아파요' }) : null, Couple.plates(f)) : el('span', { class: 'plate' }, ill(f) ? el('i', { class: 'sick', role: 'img', 'aria-label': '아파요' }) : null, sexMark(f), snug(el('span', { class: 'cutname' }, nameOfFish(f))));
    const cell = t => { const f = t.fish && Core.byId(t.fish); return el('button', { class: 'cell' + (f && from === f ? ' on' : '') + (from && from !== f ? ' target' : '') + (born === t.n ? ' pop' : ''), type: 'button', 'aria-label': f ? `${Couple.names(f)}의 어항` : '빈 어항', onclick: () => tap(t) }, shy(t, cw, ch), Annex.where(t) ? el('span', { class: 'spot' }, Annex.where(t)) : null, f ? plate(f, 1) : el('span', { class: 'plate' }, '빈 어항')); };
    // 수족관, 큰 어항, 통에 있는 아이도 한 칸으로 보여 준다
    const away = f => Aqua.all().includes(f), where = f => away(f) ? '수족관' : among(f) ? '큰 어항' : out(f) ? '빼 둠' : whereIs(Core.tankFor(f));
    const one = (f, i, tag) => el('button', { class: 'cell', type: 'button', 'aria-label': `${nameOfFish(f)}. ${where(f)}`, onclick: () => { if (out(f)) { tidying = true; from = null; return choose(f); } Sound.tap(); away(f) ? Aqua.meet(f, draw) : visit(f); } }, shy(away(f) || among(f) || out(f) ? { n: i, f, items: [] } : pal(f) ? { ...Core.tankFor(f), f } : Core.tankFor(f), cw, ch), tag ? el('span', { class: 'spot' }, where(f)) : null, plate(f));
    // 정보 보기: 한 줄에 한 마리. 누르면 베타 정보가 열린다. 숨은 값(스트레스 같은 것)은 여기 적지 않는다
    const state = f => ill(f) ? ['health', '아파요'] : !away(f) && !Core.ready(f) ? ['breed', '교배함'] : Able.resting(f) ? ['moon', '모험 쉼'] : null;
    // 베타 정보를 닫으면 바뀐 이름이나 떠난 아이가 바로 보이게 다시 그린다. L: 이전과 다음으로 넘겨 볼 아이들. 마지막에 본 아이의 줄로 돌아온다
    function look(f, L = []) { Home.detail(f, null, null, { list: L.filter(x => !away(x)), end: g => setTimeout(() => { if (!sheets.includes(p)) return; draw(); if (g !== f) show(g); }) }); }
    const show = f => { const e = [...p.box.querySelectorAll('.fact')].find(e => e.fish === f); if (e) e.scrollIntoView({ block: 'center' }); };
    const GO = f => away(f) ? '수족관 보기' : out(f) ? '어항에 넣기' : among(f) ? '큰 어항 보기' : Pot.holds(f) ? '옹기 어항 보기' : '어항 보기';   // 탁자인지 축양장인지는 적지 않는다(사용자 12-29)
    // 품종은 형질 아이콘으로. 아이콘이 없는 형질과, 그림으로 말할 수 없는 이름(야생 종, 지어 준 품종)은 글로 남긴다. 줄을 누르면 아이콘마다 이름이 나온다
    const looks = f => { const e = TraitPic.fish(f), own = e.querySelector('p'); return el('div', { class: 'factpics', role: 'img', 'aria-label': Core.breedName(f) }, own && (f.name || !Genes.species(f)) ? el('small', {}, own.textContent) : null, [...e.querySelectorAll('.ticon')], [...e.querySelectorAll('.twords span')].map(w => el('small', {}, w.textContent))); };
    // 여러 마리 고르기: 줄을 꾹 누르면 시작한다. many: 고른 아이들(없으면 고르는 중이 아니다). 거르는 줄을 바꿔도 고른 아이는 남는다
    let many = null, manybar = null; const canPick = f => S().fish.includes(f);
    const mark1 = e => { const on = !!many && many.has(e.fish); e.classList.toggle('picked', on); e.querySelectorAll('button').forEach(b => many ? b.setAttribute('aria-pressed', String(on)) : b.removeAttribute('aria-pressed')); };
    const marks = () => { p.box.classList.toggle('picking', !!many); p.box.querySelectorAll('.fact').forEach(mark1); foot(); };
    const flipOne = f => { if (!canPick(f)) return toast('수족관에 있는 아이는 함께 고를 수 없어요'); many.has(f) ? many.delete(f) : many.add(f); Sound.tap(); if (!many.size) many = null; marks(); };
    function holdable(e) {
      let t = 0, at = null, ate = false; const stop = () => { clearTimeout(t); t = 0; }, begin = () => { stop(); if (many) return; ate = true; if (!canPick(e.fish)) return toast('수족관에 있는 아이는 함께 고를 수 없어요'); many = new Set([e.fish]); S().tips.many = 1; Core.save(); Sound.pop(); Sound.buzz(20); const h = p.box.querySelector('.manytip'); if (h) h.style.visibility = 'hidden'; marks(); };
      e.addEventListener('pointerdown', x => { ate = false; if (x.button) return; at = [x.clientX, x.clientY]; stop(); t = setTimeout(begin, 450); });
      e.addEventListener('pointermove', x => { if (t && Math.hypot(x.clientX - at[0], x.clientY - at[1]) > 10) stop(); });
      for (const k of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(k, stop);
      e.addEventListener('contextmenu', x => { x.preventDefault(); if (!ate && !many) begin(); });                                    // 폰의 길게 누르기 메뉴를 막고, PC에서는 오른쪽 단추로도 고른다
      e.addEventListener('click', x => { if (ate) { ate = false; x.preventDefault(); x.stopPropagation(); } else if (many) { x.preventDefault(); x.stopPropagation(); flipOne(e.fish); } }, true);
      mark1(e); return e;
    }
    // 고르는 동안 아래에 붙는 줄. 단추 넷은 늘 같은 자리에 있고, 지금 못 하는 것은 흐리게 두고 까닭을 말한다
    function foot() {
      if (!many) { if (manybar) { manybar.remove(); manybar = null; } return; }
      const L = [...many], go = sendable(L), pair = L.length === 2 && L[0].sex !== L[1].sex && L.find(f => f.sex === 'm'), rows = [...p.box.querySelectorAll('.fact')].map(e => e.fish).filter(canPick), all = rows.length && rows.every(f => many.has(f));
      const b = el('footer', { class: 'manybar' }, el('div', { class: 'row' }, el('b', { class: 'grow', 'aria-live': 'polite' }, `${L.length}마리 골랐어요`), btn(all ? '모두 빼기' : '모두 고르기', () => { rows.forEach(f => all ? many.delete(f) : many.add(f)); if (!many.size) many = null; marks(); }, 'sub'), btn('그만', () => { many = null; marks(); }, 'sub')),
        el('div', { class: 'manydo' }, btn([pict('adopt'), '분양'], () => sendMany(L), 'sub' + (go.length ? '' : ' dim')), btn([pict('frame'), '액자'], () => hangMany(L), 'sub'), btn([pict('jar'), '빼 두기'], () => cupMany(L), 'sub'), btn([pict('breed'), '짝 보기'], () => pair ? wed(pair, L.find(f => f !== pair)) : toast('수컷 하나와 암컷 하나를 골라 주세요'), 'sub' + (pair ? '' : ' dim'))));
      if (manybar) manybar.replaceWith(b); else p.el.append(b); manybar = b;
    }
    const sendable = L => L.filter(f => !f.family && !f.myth && !pal(f)), done = () => { many = null; draw(); foot(); };
    function sendMany(L) {
      const go = sendable(L), stay = L.filter(f => !go.includes(f)), most = S().fish.length - 2, names = L => L.slice(0, 3).map(nameOfFish).join(', ') + (L.length > 3 ? ` 외 ${L.length - 3}마리` : '');
      if (!go.length) return toast(L.some(pal) ? '짝과 함께 사는 아이는 정보에서 한 마리씩 분양해요' : '가족은 분양할 수 없어요'); if (go.length > most) return toast(most > 0 ? `두 마리는 곁에 남겨요. ${most}마리까지 분양할 수 있어요` : '마지막 두 마리는 곁에 두어요');
      let sent = false; const coin = Core.priceAll(go), full = go.reduce((a, f) => a + Core.price(f), 0), born = performance.now(), warm = go.filter(f => (f.love || 0) >= 30), rare = go.filter(f => Genes.tier(f) > 2);
      const q = sheet(`${go.length}마리를 분양할까요?`, [el('div', { class: 'grid sendgrid' }, go.map(f => el('div', { class: 'fishcard kinone' }, el('div', { class: 'tank' }, View.picture(f, 96, 72, { later: 1 })), el('span', { class: 'kinname' }, sexMark(f), f.name || Genes.nameOf('tail', Genes.traits(f).tail)), tier(f)))),
        TraitPic.lastNote(go), rare.length ? el('p', { class: 'note' }, `귀한 아이가 있어요 : ${names(rare)}`) : null, warm.length ? el('p', { class: 'note' }, `친한 아이가 있어요 : ${names(warm)}`) : null, stay.length ? el('p', { class: 'muted' }, `${names(stay)} : 집에 남아요. ${stay.some(pal) ? '짝과 함께 사는 아이는 정보에서 한 마리씩 분양해요' : '가족은 분양하지 않아요'}`) : null, coin < full ? el('p', { class: 'muted' }, '귀한 아이를 한꺼번에 분양하면 값이 조금씩 내려가요') : null, el('p', { class: 'muted' }, '사진과 가계도는 남지만, 다시 데려올 수는 없어요.')],
        { foot: [btn('그만두기', () => q.close(), 'sub'), btn(`분양 · +${coin.toLocaleString()}코인`, () => { if (sent || performance.now() - born < 600) return; sent = true; let c = 0, n = 0; for (const f of go) { const x = Core.adopt(f); if (x) { c += x; n++; } } q.close(); Sound.coin(); toast(`${n}마리가 좋은 집으로 갔어요. +${c.toLocaleString()}코인`, 3000); done(); }, 'dealbtn')] });
    }
    function hangMany(L) { const h = S().hall, new1 = L.filter(f => !h.some(x => x && x.id === f.id)); if (!new1.length) return toast('이미 모두 액자에 걸려 있어요'); let n = 0; for (const f of new1) { const was = S().hall.length; Book.hall(f); if (S().hall.length === was) break; n++; } if (n) $('#toasts').replaceChildren(); if (n === new1.length) { toast(`${n}마리를 액자에 걸었어요`); done(); } else if (n) { toast(`${n}마리만 걸었어요. 액자가 꽉 찼어요`, 3200); done(); } }
    function cupMany(L) {
      const go = L.filter((f, i) => !out(f) && !L.slice(0, i).includes(pal(f))), room = Core.CUPS - Core.cups().length; if (!go.length) return toast('이미 빼 두었어요'); if (go.length > room) return toast(room ? `지금은 ${room}마리까지 빼 둘 수 있어요` : '빼 둘 자리가 꽉 찼어요');
      go.forEach(f => Core.takeOut(f)); Sound.plop(); many = null; info = false; tidying = true; from = null; draw(); foot(); p.box.scrollTo({ top: 0 });
    }
    function wed(m, f) { if (S().opened || Core.stage() === 3 || !Core.penFree()) return toast('치어장이 비면 짝을 맞춰 볼 수 있어요'); p.close(); Home.breedOpen({ m, f }); }
    const facts = (f, i, L) => { const v = Able.of(f), st = state(f), wild = wildWord(f), by = sift && sift.sorted(), e = el('div', { class: 'fact' },
      el('button', { class: 'factgo', type: 'button', 'aria-label': `${nameOfFish(f)}. ${GO(f)}`, onclick: () => { Sound.tap(); if (!out(f)) { last = { f, day: S().day, keep }; return away(f) ? Aqua.visit(f) : visit(f); } info = false; tidying = true; from = f; draw(); p.box.scrollTo({ top: 0 }); } }, el('div', { class: 'tank' }, shot(f, 96, 71)), el('span', { class: 'factto' }, GO(f))),
      el('button', { class: 'factlook', type: 'button', 'aria-label': `${nameOfFish(f)} 자세히 보기`, onclick: () => { Sound.tap(); away(f) ? Aqua.meet(f, draw) : look(f, L); } },
      el('div', { class: 'factline' }, el('b', { class: 'nm' + (f.name ? '' : ' long') }, sexMark(f), f.name || Genes.species(f) || f.myth ? el('span', {}, nameOfFish(f)) : el('span', { class: 'noname' }, '이름 없음')), f.family ? el('span', { class: 'tier' }, '우리 가족') : tier(f), wild ? el('span', { class: 'tier factwild' + (wild === '야생' ? '' : ' mix') }, wild) : null),
      el('div', { class: 'factline' }, Easy.love(f), el('span', { class: 'power' }, Able.LIST.map(([k, n]) => el('span', { class: by === `${n} 좋은 순` ? 'by' : '' }, n, el('b', {}, v[k]))))),
      el('div', { class: 'kind' }, st ? el('span', { class: 'state' }, pict(st[0]), st[1]) : null, el('b', {}, Core.TEMPERS[f.temper] || '')), f.myth ? f.name ? el('div', { class: 'kind' }, Core.breedName(f)) : null : looks(f))); e.fish = f; return holdable(e); };
    const seat = f => { const t = Core.tankFor(f); return away(f) ? 9e5 : out(f) ? -1 : among(f) ? 5e5 : t.pot ? 4e5 : t.rack * 100 + t.slot; };   // 자리 순: 빼 둔 아이, 탁자, 축양장, 큰 어항, 수족관
    function sifted() {
      const every = [...S().fish, ...Aqua.all()].sort((a, b) => seat(a) - seat(b)), L = sift ? sift.view(every) : every, all = sift && sift.sorted() && !sift.on() && single().length > 1;
      return [info && L.length > 1 && !S().tips.many ? el('p', { class: 'center muted manytip' }, '줄을 꾹 누르면 여러 마리를 고를 수 있어요') : null, info && L.length && !(sift && sift.on()) ? null : el('p', { class: 'center' }, L.length ? `${L.length}마리` : '이런 아이는 없어요'), info ? el('div', { class: 'facts' }, L.map(facts)) : el('div', { class: 'cells wrap' }, L.map((f, i) => one(f, i, true))), all ? btn('이 순서로 어항에 앉히기', async () => { if (!await ask('이 순서로 앉힐까요?', '탁자부터 차례로 옮겨요. 장식은 어항에 그대로 남아요.', '앉히기')) return; const K = single(); Core.arrange(L.filter(f => K.includes(f))); Sound.plop(); order = ''; keep = {}; sift = null; mark = ''; draw(); p.box.scrollTo({ top: 0 }); }, 'sub wide') : null];
    }
    // 잠시 빼 둔 아이들. 정리하는 동안에는 위에 붙어 따라다닌다
    function tray() {
      const L = Core.cups().map(t => Core.byId(t.fish)), n = Core.freeTanks().length; if (!tidying && !L.length) return null; const cup = f => el('button', { class: 'cell cupcell' + (from === f ? ' on' : ''), type: 'button', 'aria-label': `잠시 빼 둔 ${nameOfFish(f)}`, onclick: () => { tidying = true; choose(f); } }, tile({ n: 0, f, with: pal(f), items: [] }, 84, pal(f) ? 98 : 62), plate(f, 1));
      return el('div', { class: 'note outbox' + (tidying ? ' stick' : '') }, el('div', { class: 'row' }, el('b', { class: 'grow' }, from ? '어디로 갈까요?' : tidying && !L.length ? '옮길 베타를 눌러요' : `잠시 빼 둔 아이 ${L.reduce((n, f) => n + (pal(f) ? 2 : 1), 0)}마리`), L.length && L.length <= n && !from ? btn('모두 넣기', () => { Core.putBack(); Sound.plop(); draw(); }, 'sub') : L.length && !from ? el('small', { class: 'muted' }, L.length > n ? `빈 어항 ${n}개` : '') : null),
        el('div', { class: 'cuprow' }, tidying && L.length < Core.CUPS && !(from && out(from)) ? el('button', { class: 'cell spare cupcell' + (from ? ' target' : ''), type: 'button', 'aria-label': '잠시 빼두기', onclick: () => { if (!from) return toast('먼저 빼 둘 베타를 눌러요'); Core.takeOut(from); from = null; Sound.plop(); draw(); } }, el('div', { class: 'tk', style: 'aspect-ratio:84/62' }, el('span', {}, el('b', {}, '빼두기')))) : null, L.map(cup)), from && out(from) && n ? btn([pict('tank'), `빈 어항에 넣기`], () => { const t = Core.freeTanks()[0], f = from; put(t); p.box.querySelector('.cell.pop') && p.box.querySelector('.cell.pop').scrollIntoView({ block: 'center' }); toast(`${josa(nameOfFish(f), '이', '가')} 어항에 들어갔어요`); }, 'wide dealbtn') : null, from ? deal(from) : null);
    }
    // 고른 아이에게 바로 할 수 있는 일. 값은 단추에 적고, 짝과 함께 사는 아이는 정보에서 한 마리씩 보낸다
    const deal = f => el('div', { class: 'two' }, btn([pict('note'), '정보'], () => look(f), 'sub dealbtn'), f.family || f.myth || pal(f) ? null : btn(`분양 · +${Core.price(f).toLocaleString()}코인`, () => sell(f), 'sub dealbtn'));
    async function sell(f) {
      if (S().fish.length <= 2) return toast('마지막 두 마리는 곁에 두어요'); if (!await Home.offer(f)) return;
      const c = Core.adopt(f); if (!c) return toast('마지막 두 마리는 곁에 두어요'); from = null; Sound.coin(); toast(`${josa(nameOfFish(f), '이', '가')} 좋은 집으로 갔어요. +${c}코인`); draw();
    }
    function hall() {
      const L = Aqua.all(); if (!L.length) return null;
      return [el('button', { class: 'choice girlcard', type: 'button', 'aria-expanded': String(aqua), onclick: () => { Sound.tap(); aqua = !aqua; draw(); } }, pict('tank'), el('span', { class: 'grow' }, el('b', {}, '물빛 수족관'), el('small', {}, `${L.length}마리`)), aqua ? icon('x') : el('span', { class: 'girlpics' }, L.slice(0, 3).map(x => el('span', { class: 'tank' }, View.picture(x, 60, 45))))), aqua ? el('div', { class: 'cells wrap' }, L.map((f, i) => one(f, i))) : null];
    }
    const spare = (rack, cost) => el('button', { class: 'cell spare', type: 'button', onclick: () => buy(rack) }, el('div', { class: 'tk', style: `aspect-ratio:${cw}/${ch}` }, el('span', {}, el('b', {}, '어항 놓기'), el('span', { class: 'cost' }, cost))));
    function buy(rack) { const t = Core.buyTank(rack); if (!t) return toast(lackCoin(Core.tankCost(rack))); Sound.coin(); born = t.n; const c = Core.cups(), f = c.length === 1 && Core.byId(c[0].fish); if (f && !Core.putBack()) toast(`${josa(nameOfFish(f), '이', '가')} 새 어항에 들어갔어요`); else toast('새 어항에 물을 채웠어요'); draw(); }
    function rows(rack) {
      const max = rack ? Core.RACK : Core.DESK, L = Core.tankList().filter(t => t.rack === rack), cost = tidying ? 0 : Core.tankCost(rack), out = []; let sold = false;
      for (let r = 0; r * 3 < max; r++) { if (!rack && r && L.length < r * 3) break; const row = []; for (let c = 0; c < 3; c++) { const t = L.find(t => t.slot === r * 3 + c); row.push(t ? cell(t) : !sold && cost ? (sold = true, spare(rack, cost)) : el('div', { class: 'cell', style: rack ? `aspect-ratio:${cw}/${ch}` : '' })); } out.push(row); }
      return out;
    }
    const desk = (...x) => el('div', { class: 'desk' }, x, el('div', { class: 'top3', style: wood('desk') })), wide = W - 64 + 16;
    function big() {                                              // 큰 어항. 아직 없으면 놓을 자리를 보여 준다
      const t = Core.girlTank(), h = Math.round(wide * .5); if (!t) return tidying || S().day < 4 ? null : desk(el('div', { class: 'cells one' }, el('button', { class: 'cell spare', type: 'button', onclick: () => { Sound.tap(); Girls.open(draw); } }, el('div', { class: 'tk', style: `aspect-ratio:${wide}/${Math.round(wide * .26)}` }, el('span', {}, el('b', {}, '큰 어항 놓기'), el('span', { class: 'cost' }, Core.GIRLS.cost))))));
      const f = Core.bigSolo(), c = Girls.tile(wide, h, () => { if (tidying && from) return put(t); if (tidying && f) return choose(f); Sound.tap(); Girls.open(draw); }); if (from) c.classList.add(from === f ? 'on' : 'target'); return desk(el('div', { class: 'cells one' }, c));
    }
    const pot = () => { const c = Pot.card(wide, draw, tidying, from, put, choose); return c && desk(el('div', { class: 'cells one' }, c)); };   // 옹기 어항. 아직 없으면 놓을 자리
    function draw() {
      if (many) { for (const f of many) if (!canPick(f)) many.delete(f); if (!info || tidying || !many.size) many = null; setTimeout(() => sheets.includes(p) && marks()); }
      if (from && !S().fish.includes(from)) from = null;               // 정보를 보다가 떠나보냈을 때
      const s = S(), n = Core.freeTanks().length, racks = s.racks || 0, price = tidying ? 0 : Core.rackCost(), every = [...s.fish, ...Aqua.all()], now = every.map(f => f.id).join(); if (mark !== now) { mark = now; if (!sift || !sift.on()) sift = every.length > Sift.MANY ? Sift.make(every, () => { order = sift.sorted(); draw(); if (info) p.box.scrollTop = 0; }, { first: '자리 순', sort: order, keep, sorts: [['아픈 아이 먼저', f => ill(f) ? 1 : 0]], more: Able.LIST.map(([k, n]) => [`${n} 좋은 순`, f => Able.of(f)[k]]) }) : null; }
      const only = !tidying && (info || sift && (sift.on() || sift.sorted())), R = only ? [] : rows(0).map(r => desk(el('div', { class: 'cells' }, r))), pens = only || tidying ? null : Nursery.shelf(wide, () => p.close());
      p.fill(el('div', { class: 'row' }, el('p', { class: 'grow fchip', 'aria-label': `어항 ${s.cap}개, 빈 어항 ${n}개` }, pict('tank'), el('b', {}, `${s.cap - n}/${s.cap}`)), tidying ? null : el('button', { type: 'button', class: 'btn sub factbtn', 'aria-pressed': String(info), 'aria-label': '정보 보기', onclick: () => { Sound.tap(); info = !info; s.set.facts = info ? 1 : 0; Core.save(); draw(); p.box.scrollTo({ top: 0 }); } }, pict('note'), '정보'), s.fish.length > 1 ? btn(tidying ? '다 했어요' : '정리하기', () => { tidying = !tidying; from = null; draw(); }, tidying ? '' : 'sub') : null),
        tidying || !sift ? null : info ? el('div', { class: 'factbar' }, sift.el) : sift.el, info && !tidying ? null : tray(), ...(only ? sifted() : [R[0], Core.girlTank() ? big() : null, Core.potTank() ? pot() : null, pens ? desk(pens) : null, R.slice(1),
        Array.from({ length: racks }, (_, i) => el('div', { class: 'rack' }, el('h3', {}, `축양장 ${racks > 1 ? i + 1 : ''}`), el('div', { class: 'frame' }, el('i', { class: 'post', style: wood('post') }), el('i', { class: 'post r', style: wood('post') }), rows(i + 1).map(r => [el('div', { class: 'cells' }, r), el('div', { class: 'board', style: wood('shelf') })])))),
        tidying ? null : WildPond.door(draw), tidying ? null : MythGarden.door(draw), tidying ? null : hall(), Core.girlTank() ? null : big(), Core.potTank() ? null : pot(),
        price ? el('div', { class: 'note' }, el('div', { class: 'row', style: 'flex-wrap:nowrap' }, pict('rack'), el('b', { class: 'grow' }, '축양장', el('small', { class: 'muted', style: 'display:block;font-weight:400' }, '어항 2개 포함')), btn(`들이기 · ${price.toLocaleString()}코인`, () => { if (!Core.buyRack()) return toast(lackCoin(price)); Sound.coin(); toast('축양장이 생겼어요. 어항 둘이 함께 왔어요', 3400); draw(); const r = [...p.box.querySelectorAll('.rack')].pop(); r && r.scrollIntoView({ block: 'center' }); }, 'sub'))) : null]));
      born = 0; if (window.place === 'tank' || window.place === 'room' || window.place === 'shop') Home.ui();
    }
    draw(); if (info && !tidying && last && last.day === S().day) show(last.f); last = null; if (hold === 'buy') setTimeout(() => { const L = Core.nextTank() && Core.nextTank().rack ? [...p.box.querySelectorAll('.note')].slice(-1) : p.box.querySelectorAll('.cell.spare'); if (L[0]) L[0].scrollIntoView({ block: 'center' }); }, 60); return p;   // '어항' 알림으로 오면 놓을 자리부터 보인다
  }

  // 자기 전에: 빼 둔 아이를 모두 어항에 넣는다. 정리가 끝나면 true, 그만두면 false를 준다
  // 빈 어항이 모자라도 막히지 않게 어항 사기, 큰 어항, 수족관, 분양을 그 자리에서 할 수 있다
  function tidy() {
    if (!Core.cups().length) return Promise.resolve(true);
    return new Promise(ok => {
      let done = false; const p = sheet('자기 전에 정리해요', [], { onclose: () => ok(done) }), end = () => { done = true; p.close(); };
      function draw() {
        const s = S(), L = Core.cups().map(t => Core.byId(t.fish)), n = Core.freeTanks().length, less = L.length - n, buy = Core.nextTank(), key = Aqua.has() && Aqua.lack().map(x => [x.key, Aqua.fits(x.need)]).find(x => x[1].length), big = Core.girlTank(), men = big && !big.girls.length ? s.fish.filter(f => f.sex === 'm' && !pal(f)) : [], T = []; if (!L.length) return end();
        const solved = () => { if (Core.freeTanks().length < Core.cups().length || Core.putBack()) return draw(); Sound.plop(); end(); }, again = r => { if (r === false) return; Sound.plop(); solved(); };   // 자리가 나면 한 번 더 묻지 않고 넣고 잔다
        if (less > 0) {
          if (buy) T.push(Easy.tile(buy.rack ? 'rack' : 'tank', buy.rack ? '축양장 사기' : '어항 사기', () => { if (!Core.buyNext()) return toast(`코인이 ${(buy.cost - s.coin).toLocaleString()} 모자라요`); Sound.coin(); solved(); }, { full: `${buy.rack ? '축양장' : '어항'} 사기 ${buy.cost}코인`, badge: buy.cost.toLocaleString() })); if (buy && s.coin < buy.cost) T[0].classList.add('poor');
          if (men.length) T.push(Easy.tile('star', '큰 어항으로', () => World.pickFish('누가 넓게 살까요', men, f => again(!Core.move(f, big)))));
          if (key) T.push(Easy.tile('show', '수족관에 전시', () => World.pickFish('누구를 전시할까요', key[1], f => again(Aqua.put(key[0], f)))));
          T.push(Easy.tile('gift', '분양하기', () => makeRoom(null, solved)));
          T.push(Easy.tile('net', '직접 옮기기', () => { p.close(); open(true); }, { full: '어항 방에서 직접 옮기기' }));
        }
        p.fill(el('div', { class: 'cells wrap' }, L.map(f => el('div', { class: 'cell cupcell' }, tile({ n: 0, f, with: pal(f), items: [] }, 100, pal(f) ? 112 : 74), pal(f) ? el('span', { class: 'plate coupleplate' }, Couple.plates(f)) : el('span', { class: 'plate' }, sexMark(f), nameOfFish(f))))), el('p', { class: 'center' }, less > 0 ? `어항이 ${less}개 모자라요. 어떻게 할까요?` : '빼 둔 아이를 어항에 넣고 자요'),
          less > 0 ? el('div', { class: 'tiles ' + (T.length > 2 && T.length !== 4 ? 'c3' : 'c2') }, T) : el('div', { class: 'two' }, btn('직접 옮기기', () => { p.close(); open(true); }, 'sub'), btn('모두 넣고 자기', () => { if (Core.putBack()) return draw(); Sound.plop(); end(); })));
      }
      draw();
    });
  }
  const PRICE = { sorts: [['비싼 순', f => Core.price(f)]] }, SALE = { ...PRICE, deal: () => ({}) };   // SALE: 고르면 상세 정보를 먼저 보여 주고 거기서 보낸다

  // 자리 만들기: 누구를 보내야 어항이 비는지 보고 고른다. 혼자 사는 아이는 보내면 바로 비고, 함께 사는 아이들은 어항째 묶어 보여 준다
  // f: 들어올 아이(없으면 자기 전 정리), done: 자리가 났을 때, not: 지금 보낼 수 없는 아이
  function makeRoom(f, done, not) {
    const s = S(), at = id => s.fish.find(x => x.id === id), can = x => !x.family && !x.myth && x !== not, enough = () => f ? Core.freeTanks().length || Core.bigFit(f) : Core.freeTanks().length >= Core.cups().length, join = f && f.sex === 'f' && !f.family && !f.myth && !Core.girlNo(f), p = sheet('누구를 분양할까요', [], { full: true });
    // 다 보내야 비는가(all), 한 마리면 되는가(one), 보내도 소용없는가(no)
    const group = t => { const L = Core.folk(t).map(at).filter(Boolean); return { t, L, name: t.girls ? Core.bigSolo() ? '큰 어항' : '암컷 어항' : '함께 사는 짝', how: !t.girls ? 'all' : !f ? 'no' : f.sex === 'm' ? 'all' : join && !Core.bigSolo() && L.length >= Core.GIRLS.min ? 'one' : 'no' }; };
    const SAY = { all: g => g.L.every(can) ? `${g.L.length === 2 ? '둘 다' : `${g.L.length}마리 모두`} 분양해야 비어요` : '분양할 수 없는 아이가 있어요', one: () => '한 마리만 분양하면 돼요', no: () => '분양해도 자리가 안 나요' };
    const sold = q => { q && q.close(); if (enough()) { p.close(); done(); } else draw(); };
    const send = async (x, q) => { if (!can(x)) return toast('이 아이는 분양할 수 없어요'); if (s.fish.length <= 2) return toast('마지막 두 마리는 곁에 두어요'); if (!await Home.offer(x) || !Core.adopt(x)) return; Sound.coin(); sold(q); };
    function look(g) {                                             // 묶음을 누르면 한 마리씩 보거나 한꺼번에 보낸다
      const all = g.how === 'all' && g.L.every(can), sum = Core.priceAll(g.L), q = sheet(`${g.name} ${g.L.length}마리`, [el('p', { class: 'note center' }, SAY[g.how](g)), el('div', { class: 'two' + (g.L.length > 2 ? ' many' : '') }, g.L.map(x => fishCard(x, { sub: `${Core.price(x)}코인`, onclick: () => send(x, q) })))], { full: g.L.length > 2, foot: [btn('돌아가기', () => q.close(), 'sub'), all ? btn(`모두 분양 · +${sum.toLocaleString()}코인`, async () => {
        if (s.fish.length - g.L.length < 2) return toast('마지막 두 마리는 곁에 두어요'); if (!await ask(`${g.L.length}마리를 모두 분양할까요?`, [TraitPic.lastNote(g.L), `${g.L.map(nameOfFish).join(', ')}. 모두 좋은 집으로 가요.`], '모두 분양하기')) return; for (const x of g.L) Core.adopt(x); Sound.coin(); sold(q); }) : null] });
    }
    const card = g => el('button', { type: 'button', class: `roomgroup rg-${g.how}${g.L.length < 3 ? ' rg-pair' : ''}`, onclick: () => { Sound.tap(); look(g); } }, el('div', { class: 'tank' }, g.L.map(x => el('span', { class: 'rg-pic' }, View.picture(x, 94, 71)))), el('b', {}, `${g.name} ${g.L.length}마리`), el('small', {}, g.L.map(nameOfFish).join(', ')), el('span', { class: 'rg-say' }, SAY[g.how](g)));
    function draw() {
      const big = Core.girlTank(), solo = Core.bigSolo(), cups = f ? [] : Core.cups(), homes = [...cups, ...Core.tankList()].filter(t => t.fish), pairs = homes.filter(t => t.mate).map(group), one = homes.filter(t => !t.mate).map(t => at(t.fish)); if (solo && f && f.sex === 'm') one.push(solo);
      const G = [...(big && big.girls.length && !(solo && f && f.sex === 'm') ? [group(big)] : []), ...pairs], L = one.filter(x => x && can(x)), less = cups.length - Core.freeTanks().length;
      p.fill(el('div', { class: 'note roomfor' }, f && f.g ? el('div', { class: 'tank' }, View.picture(f, 96, 71)) : pict('tank'), el('b', {}, !f ? `어항이 ${less}개 모자라요` : join && big && !solo && big.girls.length >= Core.GIRLS.min ? '빈 어항이나 암컷 어항 한 자리가 필요해요' : f && f.name ? `${josa(f.name, '이', '가')} 살 어항이 하나 필요해요` : '새 식구가 살 어항이 하나 필요해요')),
        G.length ? el('h3', {}, '함께 사는 어항') : null, G.length ? el('div', { class: 'roomrow' }, G.map(card)) : null,
        el('h3', {}, '혼자 사는 아이', el('small', {}, L.length ? '분양하면 바로 자리가 나요' : '분양할 수 있는 아이가 없어요')), L.length ? Sift.grid(L, x => fishCard(x, { lamp: Core.helps(x, 'mate'), sub: `${Core.price(x)}코인`, onclick: () => send(x) }), PRICE) : null);
    }
    draw();
  }

  // 새 식구를 어항에 들인다. 빈 어항이 없으면 그 자리에서 살 수 있고, 들였을 때만 then을 부른다
  function keep(f, then, more) {
    const r = Core.keep(f); if (typeof r !== 'string') { then && then(r); return true; }
    const s = S(), n = Core.nextTank(), gift = n && !s.kept && s.coin < n.cost, poor = !gift && (!n || s.coin < n.cost); let ok = null;
    const send = () => makeRoom(f, () => ok2(Core.freeTanks().length ? Core.keep(f) : Core.keepBig(f)));
    // 사지 않고도 지낼 자리: 수족관의 빈자리와 암컷 어항
    const spots = () => {
      const key = Aqua.has() && Aqua.lack().map(x => [x, [...(Aqua.fit(f, x.need) && !ill(f) ? [f] : []), ...(s.fish.length > 2 ? Aqua.fits(x.need).filter(x => !pal(x)) : [])]]).filter(x => x[1].length).sort((a, b) => b[1].includes(f) - a[1].includes(f))[0], G = Core.girlTank(), man = Core.bigSolo(), males = G && !G.girls.length ? s.fish.filter(x => x.sex === 'm' && !pal(x)) : [], ok = x => x.sex === 'f' && !x.family && !Core.girlNo(x) && !among(x), L = s.fish.filter(ok), girls = !man && L.length + (ok(f) ? 1 : 0) >= (G ? Math.max(1, Core.GIRLS.min - G.girls.length) : Core.GIRLS.min) && L.length && (G ? G.girls.length < Core.GIRLS.max : s.coin >= Core.GIRLS.cost && L.length >= Core.GIRLS.min), T = [];
      if (key) T.push(Easy.tile('tank', '수족관에 전시', () => World.pickFish('누구를 전시할까요', key[1], x => { if (x === f) { ok2(Aqua.welcome(key[0].key, f)); return; } if (!Aqua.put(key[0].key, x)) return; Sound.plop(); ok2(Core.keep(f)); }, x => x === f ? '새 식구' : nameOfFish(x)), { full: '수족관 빈자리에 전시하고 어항 비우기' }));
      if (Core.bigFit(f)) T.push(Easy.tile('family', f.sex === 'f' ? '암컷 어항에 넣기' : '큰 어항에 넣기', () => { Sound.plop(); ok2(Core.keepBig(f)); }, { full: '큰 어항의 빈자리에 바로 넣기' }));
      if (girls && !Core.bigFit(f) && (!G || G.girls.length + L.length >= Core.GIRLS.min)) T.push(Easy.tile('family', '암컷 옮기기', () => { Girls.open(); toast('암컷을 옮기면 어항이 비어요', 3000); const t = setInterval(() => { if (!sheets.includes(q)) return clearInterval(t); if (sheets[sheets.length - 1] === q && Core.freeTanks().length) { clearInterval(t); Sound.plop(); ok2(Core.keep(f)); } }, 300); }, { full: '암컷 여럿이 함께 사는 어항으로 옮기고 어항 비우기' }));
      if (males.length && !Core.bigFit(f)) T.push(Easy.tile('star', '큰 어항으로', () => World.pickFish('누가 넓게 살까요', males, x => { if (Core.move(x, G)) return; Sound.plop(); ok2(Core.keep(f)); }), { full: '수컷 한 마리를 큰 어항으로 옮기고 어항 비우기' }));
      if (s.kept > 1 && Core.cups().length < Core.CUPS) T.push(Easy.tile('moon', '잠시 빼두기', () => { ok2(Core.keep(f, 1)); toast('자기 전에 어항에 넣어 주세요', 3000); }, { full: '어항 없이 잠시 빼두기. 자기 전에 정리해요' }));
      return T.length ? el('div', { class: `tiles ${T.length === 3 ? 'c3' : 'c2'} mid` }, T) : null;
    }, ok2 = r => { if (!r || typeof r === 'string') return toast(r || '자리가 없어요'); ok = r; q.close(); };
    const q = sheet('어항이 하나 더 필요해요', [el('p', { class: 'row' }, pict('tank'), el('b', {}, `${s.cap - Core.freeTanks().length}/${s.cap}`), '한 어항에 한 마리씩 살아요'), gift ? el('p', { class: 'muted' }, '할머니가 쓰던 어항을 보내 주셨어요') : n && n.rack ? el('p', { class: 'row' }, pict('rack'), '축양장에 어항 둘이 딸려 와요') : null, spots(), poor && n ? el('div', { class: 'row', role: 'img', 'aria-label': `${n.cost}코인 가운데 ${s.coin}코인` }, pict('coin'), el('div', { class: 'grow' }, meter(s.coin, n.cost)), el('b', {}, `${s.coin.toLocaleString()} / ${n.cost.toLocaleString()}`)) : null, poor && n && more && s.coin + more >= n.cost ? el('p', { class: 'note center' }, '다른 새끼를 먼저 분양하면 어항을 살 수 있어요') : null],
      { foot: [btn('나중에', () => q.close(), 'sub'), poor ? btn('우리 베타 분양하기', send, more && s.coin + more >= n.cost ? 'sub' : '') : btn(gift ? '고맙게 받기' : `${n.rack ? '축양장' : '어항'} 사기 · ${n.cost.toLocaleString()}코인`, () => { if (Core.freeTanks().length) {} else if (gift) Core.addTank(); else if (!Core.buyNext()) return toast(lackCoin(n.cost)); const r = Core.keep(f); if (typeof r === 'string') return toast(r); Sound.coin(); ok = r; q.close(); })], onclose: () => { if (ok && then) then(ok); } });
    return false;
  }

  // 아직 누구인지 모르는 새 식구(할머니가 맡기는 아이)의 자리: 그 자리에서 사거나 비운다. 자리가 나면 then을 부른다
  function roomFor(then) {
    const s = S(), n = Core.nextTank(), rich = n && s.coin >= n.cost; let ok = 0;
    const room = () => makeRoom({ sex: 'm', myth: 1 }, () => { ok = 1; q.close(); });
    const q = sheet('새 식구가 살 어항이 필요해요', [el('p', { class: 'row' }, pict('tank'), el('b', {}, `${s.cap - Core.freeTanks().length}/${s.cap}`), '한 어항에 한 마리씩 살아요'), rich && n.rack ? el('p', { class: 'row' }, pict('rack'), '축양장에 어항 둘이 딸려 와요') : null],
      { foot: [btn('자리 만들기', room, rich ? 'sub' : 'wide'), rich ? btn(`${n.rack ? '축양장' : '어항'} 사기 · ${n.cost.toLocaleString()}코인`, () => { if (!Core.buyNext()) return toast(lackCoin(n.cost)); Sound.coin(); ok = 1; q.close(); }) : null], onclose: () => { if (ok) { World.ui(); then(); } } });
  }

  // ---------- 어항 사이 옮겨 다니기 ----------
  let busy = 0;
  function go(d) {                                                // 옆 어항으로 미끄러져 간다. 사이에 어항 벽이 지나간다
    const L = homes(), i = L.indexOf(Home.cur()), f = L[(i + d + L.length) % L.length]; if (!f || L.length < 2 || busy > performance.now()) return; Sound.tap();
    const box = $('#stage'), w = stage.w, h = stage.h, gap = 30, turn = () => { S().cur = S().fish.indexOf(f); Home.show(); const m = stage.me; m.x = stage.W * (.38 + Math.random() * .24); m.y = stage.H * (.36 + Math.random() * .16); m.vx = m.vy = 0; m.face = d; Couple.beside(); stage.goal = null; stage.bits = []; };
    if (stage.calm || !box.animate) return turn();
    const c = el('canvas', { width: Math.round(w), height: Math.round(h), style: 'position:absolute;inset:0;width:100%;height:100%' }), g = c.getContext('2d'); stage.show(0);
    for (const k of box.querySelectorAll(':scope > canvas')) if (k.width > 1 && k.style.display !== 'none' && k.style.opacity !== '0') { if (k.style.width && k !== stage.bg) continue; if (k === stage.bg) g.drawImage(k, -stage.cam[0], -stage.cam[1], stage.W, stage.H); else g.drawImage(k, 0, 0, w, h); }
    const old = el('div', { class: 'leaving', style: `top:${box.offsetTop}px;left:${box.offsetLeft}px;right:auto;bottom:auto;width:${w}px;height:${h}px` }, c), wall = el('div', { class: 'between', style: `width:${gap}px;${stage.y0 ? `top:${Decorate.TANK.rim * 100}%;` : ''}${d > 0 ? 'left:100%' : `left:-${gap}px`}` }, el('i', { style: wood('post') })); old.append(wall); box.parentNode.insertBefore(old, box); turn(); stage.show(0);
    const o = { duration: 430, easing: 'cubic-bezier(.35,.05,.2,1)' }; busy = performance.now() + 380; box.animate([{ transform: `translateX(${d * (w + gap)}px)` }, { transform: 'none' }], o); old.animate([{ transform: 'none' }, { transform: `translateX(${-d * (w + gap)}px)` }], { ...o, fill: 'forwards' }).onfinish = () => old.remove(); setTimeout(() => old.remove(), 3000);
  }
  // 집: 탁자 밑 선반에 다른 어항이 보인다. r은 탁자 다리 사이의 자리
  function shelf(r) {
    const me = Home.cur(), L = homes(), i = L.indexOf(me), rest = i < 0 ? L : [...L.slice(i + 1), ...L.slice(0, i)], none = Core.freeTanks(), all = [...rest.filter(f => !among(f) && !out(f) && !Annex.holds(f)).map(Core.tankFor), ...none.filter(t => !Annex.where(t))], fit = Math.max(2, Math.floor((r.w + 5) / 47)), show = all.slice(0, fit - 1), left = all.length - show.length + Core.cups().length, full = Math.round(r.h), y = Math.max(r.top, Math.min(r.y, r.end - full)), h = Math.min(full, Math.round(r.end - y)), w = Math.min(Math.round(full * .92), Math.floor((r.w + 5) / fit) - 5);
    if (h < 44) return null;                                      // 낮은 화면에서는 단추에 가리지 않게 올리거나 낮추고, 그럴 자리도 없으면 위쪽 어항 단추에 맡긴다
    return el('div', { class: 'under', style: `left:${r.x}px;top:${y}px;width:${r.w}px;height:${h}px` }, show.map(t => { const f = t.fish && Core.byId(t.fish); return el('button', { type: 'button', style: `width:${w}px`, 'aria-label': f ? `${Couple.names(f)}의 어항 앞으로` : '빈 어항 보기', onclick: () => { Sound.tap(); if (!f) return open(); S().cur = S().fish.indexOf(f); World.room(); } }, tile(t, w, h - 4), f ? pal(f) ? el('span', { class: 'who coupleshelf' }, Couple.plates(f)) : nameTag(f) : null); }), el('button', { type: 'button', class: 'more', style: `width:${w}px${left ? '' : ';font-size:24px'}`, 'aria-label': '어항 방 보기', onclick: () => { Sound.tap(); open(); } }, left ? `+${left}` : '+'), el('i', { class: 'board', style: wood('shelf') }));
  }
  // 위쪽 단추: 어항 방과 같은 뜻의 수(쓰는 어항 / 모든 어항)
  const chip = () => { return el('button', { class: 'chip tankchip', type: 'button', 'aria-label': `어항 방 보기. 어항 ${S().cap}개, 빈 어항 ${Core.freeTanks().length}개`, onclick: () => { Sound.tap(); open(); } }, pict('tank'), innerWidth < 350 || S().coin > 9999 ? null : `${S().cap - Core.freeTanks().length}/${S().cap}`, Core.cups().length ? el('i', { class: 'dot', role: 'img', 'aria-label': '빼 둔 아이가 있어요' }) : null); };
  return { first, open, visit, tidy, makeRoom, roomFor, PRICE, SALE, keep, go, shelf, chip, tile, homes, whereIs };
})();
