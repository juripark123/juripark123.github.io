// 친구 베타: 내 베타를 엽서(글자 묶음)로 보내고, 받은 엽서를 열면 친구의 베타가 놀러 온다. 서버 없이 대화창으로 주고받는다
// S.pals = { uid 내 번호, who [별명 번호 둘], nick { 베타 id: 보낼 이름 번호 }, marks { 베타 id: 가장 좋았던 쇼 점수 }, list [{ code, day, kid 마지막으로 새끼를 본 날, back 답장 보상을 받았는지 }], met { 보낸 사람 번호: 1 }, beat { 넘은 기록: 1 } }
const Friend = (() => {
  const S = () => Core.S, R = Math.random, KEEP = 40, WAIT = 7, GIFTS = 3, LINK = 'https://claude.ai/artifact/L8m6cC6pUkBmvqCjwyjkBr', MILE = { 1: 'bell', 3: 'lantern', 7: 'crown' };
  const roll = () => [R() * Post.ADJ.length | 0, R() * Post.NOUN.length | 0], D = () => S().pals = S().pals || { uid: 1 + (R() * 0xfffffe | 0), who: roll(), nick: {}, marks: {}, list: [], met: {} };
  const cache = new Map(), keyOf = c => c.uid + '.' + c.fid, mine = () => S().fish.filter(f => !f.family && !f.myth);

  // ---------- 엽서와 베타 사이 ----------
  const nameNo = f => { const n = Core.NAMES.indexOf(f.name), own = D().nick[f.id]; return own != null ? own : n >= 0 ? n : Post.hash(f.id) % Core.NAMES.length; };
  const words = n => { const [A, B] = Core.NOVEL_NAMES, a = A.findIndex(x => n.name.startsWith(x)), b = B.findIndex(x => n.name.endsWith(x)); return [Math.max(0, a), Math.max(0, b)]; };
  function codeOf(f, reply, marks) {
    const d = D(), id = Core.shown(f, 'nov'), n = id && S().novel[id]; return Post.write({ f, uid: d.uid, who: d.who, name: nameNo(f), marks: marks || d.marks[f.id] || null, best: records(), nov: n ? { ...n, word: words(n) } : null, both: n && f.x.nov[0] === f.x.nov[1], reply });
  }
  // 받은 엽서를 이 게임의 베타로 되살린다. 친구만의 변이도 내 기록에 더해야 그릴 수 있다
  function open1(code) {
    if (cache.has(code)) { const c = cache.get(code); c.f.cared = S().day; if (!c.novId || S().novel[c.novId]) return c; } const c = Post.read(code); if (!c || c.newer) return c;
    const x = { wild: c.wild, nov: [0, 0] }; if (c.nov) { const n = c.nov, id = c.novId = 'f' + Post.hash(JSON.stringify(n)).toString(36), [A, B] = Core.NOVEL_NAMES; if (!A[n.word[0]] || !B[n.word[1]]) return { newer: true }; if (!S().novel[id]) { const { word, ...m } = n; S().novel[id] = { ...m, id, day: S().day, name: A[word[0]] + B[word[1]] }; } x.nov = [id, c.both ? id : 0]; }
    if (!Core.NAMES[c.name]) return { newer: true }; Core.dress(c.f, { name: Core.NAMES[c.name], temper: c.temper, gen: c.gen, x, cared: S().day }); cache.set(code, c); return c;
  }
  const pals = () => D().list.map(p => ({ p, c: open1(p.code) })).filter(x => x.c && x.c.f), marksOf = c => c.marks || Post.guess(c.uid, c.fid), from = c => Post.nick(c.who);
  function mark(f, m) { if (!f || f.family) return; const d = D(), a = d.marks[f.id]; if (!a || Post.total(m) <= Post.total(a)) d.marks[f.id] = { color: m.color, swim: m.swim, flare: m.flare, care: m.care }; for (const id of Object.keys(d.marks)) if (!S().fish.some(x => x.id === id)) delete d.marks[id]; Core.save(); }

  // ---------- 놀이 기록판: 엽서에 적혀 온 친구들의 기록과 나란히 ----------
  const GAME = { tower: ['어항 쌓기', '층', () => Tower.play()], foam: ['거품집 짓기', '점', () => Foam.open()], sort: ['방울 나누기', '판', () => Sort.play()], trio: ['셋 모으기', '판', () => Trio.play()], hunt: ['먹이 사냥', '점', () => Play.hunt()], drill: ['쇼 춤 연습', '점', () => Drill.open()] };
  const records = () => Object.fromEntries(Post.GAMES.map(k => [k, GAME[k] ? ((S().play || {})[k] || {}).best || 0 : 0]));
  // 한 사람이 여러 장을 보냈으면 가장 좋은 기록 하나로 센다
  function rivals(k) { const m = new Map(); for (const { c } of pals()) { const v = c.best[k]; if (k === 'hunt' && v > 700) continue; /* 예전 먹이 사냥의 점수는 견줄 수 없다 */ if (v && v > (m.get(c.uid) || { v: 0 }).v) m.set(c.uid, { uid: c.uid, name: from(c), v }); } return [...m.values()].sort((a, b) => b.v - a.v); }
  // 놀이가 끝나 기록이 바뀔 때 부른다. 친구의 기록을 처음 넘으면 10코인. 사람과 놀이마다 한 번뿐이다
  function beat(k, was, now) {
    if (!S().pals || !GAME[k]) return; const d = D(), L = rivals(k).filter(r => r.v >= was && r.v < now && !(d.beat || {})[r.uid + k]); if (!L.length) return; d.beat = d.beat || {}; for (const r of L) d.beat[r.uid + k] = 1; const c = L.length * 10; S().coin += c; Core.save();
    setTimeout(() => { Sound.good(); toast(el('span', { class: 'tell' }, pict('star'), el('b', {}, `${L[0].name}${L.length > 1 ? ` 말고도 ${L.length - 1}명` : ''}의 기록을 넘었어요!`), el('b', { style: 'white-space:nowrap' }, `+${c}코인`)), 4200); }, 1200);
  }
  function board() {
    const me = records(), p = sheet('놀이 기록', [], { full: true }), all = Post.GAMES.filter(k => GAME[k]).map(k => ({ k, L: [...rivals(k), ...(me[k] ? [{ me: 1, name: '나', v: me[k] }] : [])].sort((a, b) => b.v - a.v || (b.me || 0) - (a.me || 0)) })).sort((a, b) => b.L.length - a.L.length);
    p.fill(all.map(({ k, L }) => { const [n, unit, go] = GAME[k], at = L.findIndex(x => x.me), top = L.slice(0, 3); if (at > 2) top.push(L[at]); return el('div', { class: 'note palgame' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, n), btn('놀기', () => { p.close(); go(); }, 'sub')), top.length ? el('ol', {}, top.map(x => el('li', { class: x.me ? 'me' : '' }, el('b', {}, L.indexOf(x) + 1), el('span', { class: 'grow' }, x.name), el('span', {}, `${x.v}${unit}`)))) : el('p', { class: 'muted' }, '아직 기록이 없어요')); }), btn('내 기록을 엽서로 보내기', () => { p.close(); pickSend(); }, 'wide'));
  }

  // ---------- 보내기 ----------
  const text = (f, code, back) => `[물빛 마을 베타] ${Post.nick(D().who)}의 ${josa(Core.NAMES[nameNo(f)], '이', '가')} ${back ? '답장을 가져왔어요' : '놀러 왔어요'}!\n이 글을 통째로 복사해서, 게임의 더보기 > 친구 > 엽서 열기에 붙여 넣어요.\n${LINK}\n\n${code}`;
  function face(f, who) { return el('div', { class: 'postcard' }, el('div', { class: 'tank' }, View.picture(f, 300, 190, { flare: 1 })), el('div', { class: 'postfoot' }, el('span', {}, el('small', {}, '보낸 사람'), el('b', {}, who)), el('i', { class: 'stamp' }, pict('water')))); }
  function send(f, back) {                                         // back: { reply, marks } 함께 쇼에 다녀온 뒤의 답장
    const d = D(), area = el('textarea', { rows: 3, readonly: true, 'aria-label': '엽서 글', onclick: () => area.select() }), p = sheet(back ? '답장 보내기' : '베타 엽서', []);
    const copy = async () => { let ok = false; try { await navigator.clipboard.writeText(area.value); ok = true; } catch (e) { area.focus(); area.select(); try { ok = document.execCommand('copy'); } catch (x) {} } if (ok) { Sound.paper(); toast('복사했어요. 친구 대화창에 붙여 넣어요', 3400); } else { area.scrollIntoView({ block: 'center' }); toast('아래 글을 길게 눌러 복사해 주세요', 3400); } };
    const share = async () => { try { await navigator.share({ text: area.value }); } catch (e) { if (e.name !== 'AbortError') copy(); } };
    const draw = () => { const g = { ...f, name: Core.NAMES[nameNo(f)] }; area.value = text(f, codeOf(f, back && back.reply, back && back.marks), back); p.fill(face(g, Post.nick(d.who)), el('div', { class: 'two' }, btn('별명 바꾸기', () => { d.who = roll(); Core.save(); draw(); }, 'sub'), btn('이름 바꾸기', () => { d.nick[f.id] = (nameNo(f) + 1 + (R() * (Core.NAMES.length - 1) | 0)) % Core.NAMES.length; Core.save(); draw(); }, 'sub')),
      btn('엽서 복사하기', copy, 'wide'), navigator.share ? btn('바로 보내기', share, 'sub wide') : null, area, el('p', { class: 'muted' }, '직접 지은 이름이나 사진은 담기지 않아요.')); }; draw();
  }
  function pickSend() { const L = mine(); if (!L.length) return toast('보낼 수 있는 베타가 아직 없어요'); if (L.length === 1) return send(L[0]); choose('누구를 보낼까요', L, send); }
  const choose = (t, L, fn) => World.pickFish(t, L, fn);

  // ---------- 열기 ----------
  function paste() {
    let done = false;
    const area = el('textarea', { rows: 5, 'aria-label': '받은 엽서', placeholder: '친구가 보낸 글을 여기에 붙여 넣어요', oninput: () => { if (Post.read(area.value)) go(); } }); const p = sheet('엽서 열기', [area], { foot: [btn('열기', () => go())] });
    const go = () => { if (done) return; const r = receive(area.value); if (r.no) return toast(r.no, 3400); done = true; p.close(); arrive(r); }; setTimeout(() => area.focus(), 60);
  }
  function receive(t) {
    const d = D(), c = open1((Post.read(t) || {}).code || t); if (!c) return { no: String(t).trim() ? '엽서를 읽을 수 없어요. 글을 통째로 붙여 넣어 주세요' : '친구가 보낸 글을 붙여 넣어 주세요' }; if (c.newer) return { no: '새 판의 엽서예요. 게임을 새로 연 뒤 다시 열어 주세요' }; if (c.uid === d.uid) return { no: '내가 보낸 엽서예요. 친구에게 보내 주세요' };
    const old = d.list.find(p => { const o = open1(p.code); return o && o.f && keyOf(o) === keyOf(c); }), out = { c, old: !!old, gift: null, mile: '', coin: 0, mineF: null }; let p = old;
    if (p) { p.code = c.code; d.list = [p, ...d.list.filter(x => x !== p)]; } else { p = { code: c.code, day: S().day }; d.list.unshift(p); if (d.list.length > KEEP) d.list.length = KEEP; }
    if (!d.met[c.uid]) { d.met[c.uid] = 1; const m = MILE[Object.keys(d.met).length]; if (m && Core.decorOf(m).mood.length) { out.mile = m; S().decor[m] = (S().decor[m] || 0) + 1; } }
    if (!old && (S().today.pal || 0) < GIFTS) { S().today.pal = (S().today.pal || 0) + 1; out.gift = ITEMS[R() * Math.min(8, ITEMS.length) | 0]; Core.give(out.gift.id, 1); }
    if (c.reply && c.reply.uid === d.uid && c.reply.marks) { out.mineF = [...S().fish, ...Object.values(S().past)].find(f => Post.short(f.id) === c.reply.fid) || null; const k = c.reply.fid.toString(36); p.back = p.back || {}; if (out.mineF && !p.back[k]) { p.back[k] = 1; out.coin = 30; S().coin += 30; } }
    out.p = p; Core.save(); return out;
  }
  function arrive(r) {
    const { c } = r; Sound.big(); const loot = [r.gift ? Easy.loot(World.pic(r.gift.id, 54, 'item'), r.gift.name, '+1') : null, r.mile ? Easy.loot(Easy.decor(r.mile, 54), Core.decorOf(r.mile).name, '+1', 1) : null, r.coin ? Easy.loot('coin', null, '+' + r.coin, 2) : null].filter(Boolean);
    const p = sheet(r.mineF ? '답장이 왔어요' : '친구 베타가 놀러 왔어요', [r.mineF ? duo(c, r.mineF) : face(c.f, from(c)), el('div', { class: 'row', style: 'justify-content:center' }, tier(c.f), el('span', {}, Core.breedName(c.f))), loot.length ? el('div', { class: 'tiles c3 mid' }, loot) : null], { foot: [btn('만나기', () => { p.close(); visit(r.p); })] }); Home.ui();
  }
  // 답장: 친구가 우리 아이와 함께 베타 쇼에 나갔던 결과
  function duo(c, f) {
    const a = c.reply.marks, b = marksOf(c), x = Post.total(a), y = Post.total(b), row = (g, who, m, win) => el('div', { class: 'showrow' + (g === f ? ' me' : '') }, Show.ribbon(win ? 0 : 1, 44), el('div', { class: 'tank' }, View.picture(g, 96, 70, { flare: 1 })), el('span', { class: 'grow' }, el('b', {}, nameOfFish(g)), el('small', {}, who)), stars(m)), L = [[f, '우리집', a, x <= y], [c.f, from(c), b, y <= x]]; if (y < x) L.reverse();
    return [el('p', { class: 'center' }, x === y ? '나란히 금 리본을 받았어요!' : `${josa(from(c), '이', '가')} 우리 아이와 함께 베타 쇼에 나갔어요`), ...L.map(l => row(...l))];
  }
  const starOf = m => m <= 0 ? 3 : m <= 5 ? 2 : m <= 9 ? 1 : 0, stars = m => el('span', { class: 'palstars', role: 'img', 'aria-label': `색 ${starOf(m.color)}, 몸가짐 ${starOf(m.swim)}, 지느러미 ${starOf(m.flare)}` }, ['color', 'swim', 'flare'].map(k => Easy.pips(starOf(m[k]), 3, 'star')));

  // ---------- 만나기 ----------
  function visit(p, f) {
    const c = open1(p.code); if (!c || !c.f) return; const s = S(), L = mine(); f = f || L.find(x => x.id === s.fish[s.cur].id) || L[0]; let flare = 0, t = 0; const q = sheet(from(c), [], { onclose: () => clearTimeout(t) });
    const hello = () => { flare = 1; draw(); Sound.love(); if (f) { const k = 'hi' + p.day + c.fid; if (!s.today[k]) { s.today[k] = 1; Core.love(f, 1); Core.save(); } } clearTimeout(t); t = setTimeout(() => { flare = 0; draw(); }, 2200); };
    const tank = (g, fn) => el(fn ? 'button' : 'div', { class: 'fishcard', type: fn ? 'button' : null, 'aria-label': fn ? '다른 아이로 바꾸기' : null, onclick: fn }, el('div', { class: 'tank' }, View.picture(g, 170, 128, { flare })), el('b', {}, nameOfFish(g)), fn ? el('span', { class: 'row', style: 'justify-content:center' }, icon('swap'), '바꾸기') : el('span', {}, Core.breedName(g)));
    const draw = () => q.fill(el('div', { class: 'two side' }, tank(c.f), f ? tank(f, L.length > 1 ? () => choose('누구와 만날까요', L, x => { f = x; flare = 0; draw(); }) : null) : null),
      Easy.tiles(Easy.tile('talk', '인사', hello, { full: '지느러미를 펴고 인사하기' }), Easy.tile('show', '함께 베타 쇼', () => { q.close(); show(p, f); }), Easy.tile('breed', '새끼', () => brood(p, c, f, q), { full: '친구 베타와 새끼 보기' }), Easy.tile('mail', '답장', () => { q.close(); f ? send(f) : pickSend(); }, { full: '내 베타를 엽서로 보내기' })),
      el('div', { class: 'row', style: 'justify-content:center' }, tier(c.f), c.marks ? stars(c.marks) : null), btn('배웅하기', async () => { if (await ask('배웅할까요?', '친구 수첩에서 지워요. 엽서를 다시 열면 또 만날 수 있어요.', '배웅하기')) { D().list = D().list.filter(x => x !== p); Core.save(); q.close(); toast(`${josa(c.f.name, '이', '가')} 집으로 돌아갔어요`); } }, 'sub wide')); draw();
  }
  // 친구 베타와 새끼 보기. 친구의 베타는 친구 집에 그대로 있고, 알은 우리 치어장에서 자란다
  function brood(p, c, f, q) {
    const s = S(), want = c.f.sex === 'm' ? 'f' : 'm', left = p.kid ? WAIT - (s.day - p.kid) : 0, L = mine().filter(x => x.sex === want && Core.ready(x) && !Genes.apart(x, c.f)), fee = Core.fee();
    const no = !s.broods ? '우리집 첫 새끼를 본 다음에 할 수 있어요' : left > 0 ? `${left}일 뒤에 또 할 수 있어요` : !Core.eggRoom() ? '치어장이 모두 찼어요' : !L.length ? `오늘 짝을 맺을 수 있는 ${want === 'm' ? '수컷' : '암컷'}이 없어요` : s.coin < fee ? '코인이 부족해요' : ''; if (no) return toast(no, 3200);
    const go = m => { const y = sheet('새끼 보기', [el('div', { class: 'two' }, fishCard(c.f), fishCard(m)), el('p', { class: 'center' }, '새끼는 우리집에서 자라요')], { foot: [btn('다음에', () => y.close(), 'sub'), btn(`알 받기 · ${fee}코인`, () => { y.close(); if (!Core.jarMate(m, c.f)) return toast('치어장이 모두 찼어요'); s.coin -= fee; p.kid = s.day; Core.save(); q.close(); Sound.big(); toast(s.jar && s.jar.b === c.f.id ? '알을 병에 담아 두었어요. 치어장이 비면 옮겨져요' : '치어장에 알이 생겼어요', 3400); Home.ui(); })] }); };
    if (f && L.includes(f)) go(f); else if (L.length === 1) go(L[0]); else choose('누구와 짝을 맺을까요', L, go);
  }
  // 친구들의 베타와 나란히 쇼에 나간다. 상금도 하루 칸도 쓰지 않고, 끝나면 결과를 답장으로 보낼 수 있다
  function show(p, f) {
    const d = Contest.div('open'), L = mine().filter(x => Contest.can(x, d)), c = open1(p.code); if (!L.length) return toast('나갈 수 있는 베타가 아직 없어요');
    const go = m => { const more = pals().filter(x => x.p !== p).sort(() => R() - .5).slice(0, 2).map(x => x.c), others = [c, ...more].map(o => ({ who: 'guest1', owner: from(o), f: o.f, marks: { ...marksOf(o) } })); sheets.slice().reverse().forEach(x => x.close());
      Show.start(d, m, true, { others, done: r => send(m, { reply: { uid: c.uid, fid: c.fid, marks: marksOf(c) }, marks: r.list.find(x => x.me).marks }) }); };
    if (f && L.includes(f)) go(f); else choose('누구와 나갈까요', L, go);
  }

  // ---------- 친구 수첩 ----------
  function open() {
    const p = sheet('친구 베타', [], { full: true }), L = pals(), d = D(), to = fn => () => { p.close(); fn(); };
    p.fill(Easy.tiles(Easy.tile('mail', '엽서 보내기', to(pickSend)), Easy.tile('invite', '엽서 열기', to(paste)), L.length ? Easy.tile('star', '놀이 기록', to(board)) : null),
      L.length ? Sift.grid(L.map(x => x.c.f), f => { const { p: x, c } = L.find(x => x.c.f === f); return fishCard(f, { sub: from(c), onclick: to(() => visit(x)) }); }, { first: '놀러 온 순' }) : el('div', { class: 'note' }, el('div', { class: 'invhow' }, el('span', { class: 'invpic' }, pict('tank')), el('i', { class: 'invarrow', 'aria-hidden': 'true' }, '→'), pict('mail'), el('i', { class: 'invarrow', 'aria-hidden': 'true' }, '→'), el('span', { class: 'invpic' }, pict('family'))), el('p', { class: 'center' }, '내 베타를 엽서로 보내면 친구 게임에 놀러 가요. 친구의 엽서를 열면 친구 베타가 와요.')),
      el('p', { class: 'center muted' }, `내 별명 : ${Post.nick(d.who)}`));
  }
  return { open, send, paste, receive, visit, mark, codeOf, open1, pals, text, board, beat, rivals, brood, show, D };
})();
