// 형질을 직접 골라 베타 만들기. 형질 목록은 Genes.LOCI에서 읽으므로 유전자가 늘면 저절로 따라온다
// 저장은 모른다. 게임에서는 open({ one: { from, save } })로 한 마리를 만들고, save(o)가 참을 돌려주면 닫힌다(imagine.js)
// 시험 페이지에서는 open({ keep })의 keep이 { list(), add(o), set(id, 바꿀 것), drop(id) }를 준다 (모두 약속을 돌려준다)
const Craft = (() => {
  const clone = x => JSON.parse(JSON.stringify(x)), two = v => [v, v], L = Genes.LOCI;
  // 갈래: [이름, 아이콘, 유전자 자리들]. 어디에도 없는 새 자리는 맨 끝의 "더"에 저절로 나온다
  const TABS = [['꼬리', 'tail', 'half', ['tail', 'dbl']], ['몸 색', 'pig', 'red', ['pig', 'si', 'bl', 'tone']], ['무늬', 'pat', 'koi', ['pat']], ['지느러미', 'finp', 'fly', ['finc', 'finp', 'ear']], ['비늘', 'met', 'm', ['met', 'scale', 'body']], ['얼굴', 'eyes', 'big', ['iris', 'eyes', 'face', 'snout', 'brow']], ['몸집', 'size', 'G', ['size', 'len']]];
  { const known = TABS.flatMap(t => t[3]), rest = Genes.KEYS.filter(k => !known.includes(k)); if (rest.length) TABS.push(['더', '', '', rest]); }
  const DULL = .6, FACE = ['iris', 'eyes', 'face', 'snout', 'brow'], ZOOM = { l: 545, r: 775, up: 92, dn: 80 };
  // 유전자는 같고 아이마다 다른 값(무늬 값, 귀 길이, 몸집)으로 갈리는 모습. [이름, 바꾸기, 지금 이 모습인가]
  const at = (i, lo, hi) => [f => { if (f.pt.v[i] < lo || f.pt.v[i] >= hi) f.pt.v[i] = (lo + hi) / 2; }, f => f.pt.v[i] >= lo && f.pt.v[i] < hi];
  const KIND = {
    'tail:half': [['하프문', ...at(1, 0, .75)], ['오버하프문', ...at(1, .75, 1.01)]], 'tail:rose': [['로즈테일', ...at(1, 0, .5)], ['페더테일', ...at(1, .5, 1.01)]],
    'tail:crown': [['크라운테일', ...at(1, 0, .55)], ['더블 레이 크라운', ...at(1, .55, .85)], ['킹 크라운', ...at(1, .85, 1.01)]], 'pat:star': [['갤럭시', ...at(8, 0, .72)], ['네뷸라', ...at(8, .721, 1.01)]],
    'ear:d': [['빅이어', f => { if (!Genes.bigEar(f)) f.ear = .25; }, f => Genes.bigEar(f)], ['덤보', f => { if (Genes.bigEar(f)) f.ear = .75; }, f => !Genes.bigEar(f)]],
    'size:n': [['드워프', f => { f.bulk = .05; }, f => Genes.bulkOf(f) < .125], ['보통', f => { if (f.bulk < .125) f.bulk = .5; }, f => Genes.bulkOf(f) >= .125]],
  };
  const DOSE = {                                                    // 둘이 섞이면 가운데 모습이 되는 자리
    si: ['광택 넓이', f => [['없음', ['s', 's']], ['절반', ['S', 's']], ['온몸', ['S', 'S']]]], bl: ['광택색', () => [['스틸', ['b', 'b']], ['로얄블루', ['B', 'b']], ['터콰이즈', ['B', 'B']]]],
    met: ['금속 빛', f => [['보통', ['n', 'n']], ['메탈릭', ['n', 'm']], [Genes.metalOf(Genes.traits(f).pig), ['m', 'm']]]],
  };
  // 고를 수 있는 모습들: [이름, 베타를 바꾸는 함수, 지금 이 모습인가]
  function choices(k, f) {
    if (DOSE[k]) return DOSE[k][1](f).map(([n, g]) => [n, x => { x.g[k] = [...g]; }, x => [...x.g[k]].sort().join() === [...g].sort().join()]);
    const own = x => Genes.twin(k, ...x.g[k]) || Genes.over(k, ...x.g[k]);
    return L[k].a.flatMap(([v, n]) => (KIND[k + ':' + v] || [[n, () => {}, () => true]]).map(([m, set, is]) => [m, x => { x.g[k] = two(v); set(x); }, x => own(x) === v && is(x), v])).concat(k === 'finp' ? Genes.DUO.map(d => [d.map(v => Genes.nameOf(k, v)).join(' + '), x => { x.g[k] = [...d]; }, x => own(x) === d.join('+')]) : []);
  }
  const label = k => DOSE[k] ? DOSE[k][0] : k === 'len' ? '몸 길이' : L[k].label;
  function start() {
    const f = Genes.random(Math.random, 'm'); for (const k of Genes.KEYS) f.g[k] = two(Genes.plain(k));
    Object.assign(f.g, { pig: two('red'), si: two('s'), bl: ['B', 'b'], pat: two('koi'), tail: two('half'), size: two('n') }); f.pt = Genes.pattern(20261230); f.pt.v[1] = .4; f.fin = .5; f.tint = .4; f.bulk = .5; f.ear = .5; f.seed = 37; return f;
  }
  // 무작위: 형질을 고르게 뽑되, 눈에 띄는 무늬는 몸과 지느러미 가운데 한 곳에만 넣어 어수선하지 않게 한다
  function chance(sex) {
    const f = Genes.random(Math.random, sex), any = a => a[Math.random() * a.length | 0], ids = k => L[k].a.map(x => x[0]), often = p => Math.random() < p;
    for (const k of ['pig', 'tail', 'pat']) f.g[k] = two(any(ids(k).filter(v => v !== 'native'))); if (often(.4)) f.g.pat = two('solid');
    const plain = Genes.traits(f).pat === 'solid'; f.g.finp = two(plain && often(.6) ? any(ids('finp')) : 'solid'); f.g.finc = two(often(.5) ? 'match' : any(ids('finc'))); if (!plain) { f.g.scale = two('n'); f.g.si = often(.7) ? two('s') : ['S', 's']; }
    for (const k of ['size', 'len', 'snout', 'brow', 'tone', 'body', 'dbl', 'ear', 'face']) f.g[k] = two(often(.85) ? k === 'dbl' ? '1' : Genes.plain(k) : any(ids(k))); f.bulk = Math.max(.2, f.bulk); return f;
  }
  // 무늬 색: 자리 i의 색 번호를 하나씩 바꿔 보고, 정말 다르게 그려지는 것만 남긴다
  function hues(f, i) {
    const seen = new Map(); for (let c = -1; c < 15; c++) { const x = { ...f, pt: { ...f.pt, col: f.pt.col.map((o, j) => j === i ? c : o) } }, q = look(x).coat, key = q.map(n => n.toFixed(3)).join(); if (!seen.has(key)) seen.set(key, [c, q.slice(i * 4, i * 4 + 3)]); }
    const now = look(f).coat.map(n => n.toFixed(3)).join(); return [...seen].map(([key, [c, rgb]]) => [c, `rgb(${rgb.map(x => Math.round(x * 255)).join()})`, key === now]);
  }
  const code = f => ({ g: f.g, pt: f.pt, sex: f.sex, seed: f.seed, fin: f.fin, tint: f.tint, ear: f.ear, bulk: f.bulk }), sig = f => JSON.stringify(code(f));

  // 담아 둔 것을 다시 베타로. 담은 뒤에 생긴 유전자 자리나 없어진 값은 평범한 모습으로 채운다
  function wake(o, id) { const f = clone(o); f.id = id; for (const k of Genes.KEYS) { const has = v => L[k].a.some(x => x[0] === v), g = f.g[k]; f.g[k] = [0, 1].map(i => g && has(g[i]) ? g[i] : Genes.plain(k)); } return f; }

  // 살아 움직이는 큰 그림. 위에 다른 창이 있으면 쉰다
  function live(box, top) {
    const bg = el('canvas', { class: 'crbg', 'aria-hidden': 'true' }), c = el('canvas'), fish = new View.Guest(c); c.className = 'cfish'; box.prepend(bg, c); let f = null, on = true, t0 = 0, fl = .25, s = 0, cx = 0, cy = 0, w = 0, h = 0, wet = '', shy = matchMedia('(prefers-reduced-motion:reduce)').matches; const me = { flare: false, face: 1, set: x => { f = x; }, stop: () => { on = false; } };
    const tick = ms => {
      if (!on) return; requestAnimationFrame(tick); if (!box.isConnected || document.hidden || !f || !top()) return; const t = ms / 1000, dt = Math.min(.05, t - t0 || .016); t0 = t;
      w = box.clientWidth; h = box.clientHeight; if (!w || !h) return; const key = w + 'x' + h + View.style; if (wet !== key) { wet = key; s = 0; const d = Math.min(2, devicePixelRatio || 1); bg.width = w * d; bg.height = h * d; View.water('tank')(bg.getContext('2d'), w * d, h * d); }
      const low = innerHeight > 620 ? 42 : 0, e = View.extent(f, 3), big = View.bigOf(f, 3), up = e.up * 1.12 + 12, dn = e.dn * 1.08 + 8, S = Math.min(w * .93 / (e.r - e.l), (h - low) * .95 / (up + dn)) * (Genes.dwarf(f) ? .68 : Genes.giant(f) ? 1 : .9) / big, X = 500 + ((e.l + e.r) / 2 - 500) * me.face, Y = 275 + (dn - up) / 2, k = s ? 1 - Math.exp(-dt * 7) : 1;
      s += (S - s) * k; cx = cx ? cx + (X - cx) * k : X; cy = cy ? cy + (Y - cy) * k : Y; fl += ((me.flare ? 1 : .16) - fl) * (1 - Math.exp(-dt * 5));
      const d = View.density(S); fish.size(w, h, d); const r = fish.ready(); r.steer(me.face, t); const tt = shy ? 1.9 : t;
      fish.draw(f, { stage: 3, d, scale: s, x: w / 2 + (500 - cx) * s * big + Math.sin(tt * .5) * 3, y: (h - low) / 2 + (275 - cy) * s * big + Math.sin(tt * .9) * 3, now: t, time: tt, flare: fl, gill: me.flare ? fl : 0 });
    };
    requestAnimationFrame(tick); return me;
  }

  // 보는 쪽(왼쪽, 앞, 오른쪽)과 활짝 펴기 단추가 붙은 큰 그림. 왼쪽 몸과 오른쪽 몸은 무늬가 서로 다르다. more: 왼쪽 아래에 더 놓을 단추
  function show(top, more) {
    const box = el('div', { class: 'cstagebox', role: 'img', 'aria-label': '베타' }), chip = (t, on, fn, k = '') => el('button', { type: 'button', class: 'cchip ' + k, 'aria-pressed': String(on), onclick: e => { Sound.tap(); fn(e.currentTarget); } }, t), me = live(box, top);
    const ways = el('div', { class: 'cways', role: 'group', 'aria-label': '보는 쪽' }, [[-1, '왼쪽'], [0, '앞'], [1, '오른쪽']].map(([v, t]) => chip(t, v === me.face, b => { me.face = v; for (const o of ways.children) o.setAttribute('aria-pressed', String(o === b)); })));
    box.append(el('div', { class: 'cchips' }, more, el('span', {}), chip('활짝 펴기', false, b => { me.flare = !me.flare; b.setAttribute('aria-pressed', String(me.flare)); }, 'cwide'), ways)); me.box = box; return me;
  }

  function open({ keep, done, lock, one } = {}) {
    let f = one && one.from ? clone(one.from) : start(), tab = 0, run = 0, queue = [], count = 0; const past = [], held = new Set();
    const title = el('div', { class: 'crname', 'aria-live': 'polite' }), bar = el('div', { class: 'ctabs', role: 'tablist' }), list = el('div', { class: 'clist' });
    const undo = el('button', { type: 'button', class: 'cchip', onclick: () => { if (!past.length) return; Sound.tap(); f = JSON.parse(past.pop()); draw(); } }, '되돌리기'), shelfBtn = one ? null : btn('담은 베타', () => shelf(), 'sub'), dice = btn('무작위', () => { mark(); f = chance(f.sex); draw(); }, 'sub'), take = btn('담기', () => { if (!one) return hold(); saved = one.save({ name: Genes.name(f), fish: clone(code(f)) }); if (saved) p.close(); }); let saved = false;
    const me = show(() => sheets.at(-1) === p, undo), p = sheet('베타 만들기', [el('div', { class: 'crtop' }, me.box, title, bar), list], { full: true, lock, foot: [shelfBtn, dice, take], onclose: () => { me.stop(); if (done) done(saved ? null : clone(f)); } }); p.el.classList.add('craft');
    const mark = () => { const s = JSON.stringify(f); if (past.at(-1) !== s) past.push(s); if (past.length > 60) past.shift(); };
    const change = fn => { mark(); f = clone(f); fn(f); draw(); };

    function cell([n, set, is, v], k, G) {
      const x = clone(f); set(x); x.id = 'craft'; const c = el('canvas', { width: 4, height: 3, class: 'pic' }); queue.push([c, x, FACE.includes(k), G, is(f)]); G.left++;
      return el('button', { type: 'button', class: 'trait', 'aria-pressed': String(is(f)), 'aria-label': n, onclick: () => { if (is(f)) return; Sound.tap(); change(set); if (v && Genes.traits(f)[k] !== v) toast(`알비노 눈이면 ${josa(n, '은', '는')} 겉에 안 보여요`); } }, el('span', { class: 'tank' }, c), el('span', { class: 'nm' }, n));
    }
    const box = (t, ...x) => el('div', {}, el('h3', {}, t), x), group = k => { const G = { left: 0, marks: [], note: el('p', { class: 'muted cdull', hidden: true }, '지금 고른 모습에서는 차이가 거의 안 보여요') }; return box(label(k), el('div', { class: 'traits grid4 inv3' }, choices(k, f).map(o => cell(o, k, G))), G.note); };
    // 다른 형질에 가려 골라도 그림이 거의 같은 갈래에는 그렇다고 적는다. 작은 그림끼리 견준다
    const tiny = document.createElement('canvas'), tg = tiny.getContext('2d', { willReadFrequently: true }); tiny.width = 40; tiny.height = 30;
    function weigh(G, q, on) { tg.clearRect(0, 0, 40, 30); tg.drawImage(q, 0, 0, 40, 30); const d = tg.getImageData(0, 0, 40, 30).data; if (on) G.base = d; G.marks.push(d); if (--G.left || !G.base) return; const far = m => { let n = 0; for (let i = 0; i < m.length; i++) n += Math.abs(m[i] - G.base[i]); return n / m.length; }; G.most = Math.max(...G.marks.map(far)); G.note.hidden = G.most > DULL; }
    // 막대. 끄는 동안은 큰 그림만 바뀌고, 손을 떼면 아래 작은 그림도 바뀐다
    const slide = (n, a, b, get, set, lo = 0, hi = 1) => { let was = null; const go = e => { if (was == null) { was = 1; mark(); f = clone(f); me.set(f); } set(f, lo + (hi - lo) * e.target.value / 100); }; return el('label', { class: 'cslide' }, el('b', {}, n), el('small', {}, a), el('input', { type: 'range', min: 0, max: 100, step: 1, value: Math.round((get(f) - lo) / (hi - lo) * 100), 'aria-label': n, oninput: go, onchange: () => { was = null; draw(); } }), el('small', {}, b)); };
    const val = i => [x => x.pt.v[i], (x, v) => { x.pt.v[i] = v; }], prop = k => [x => x[k], (x, v) => { x[k] = v; }];
    function extra(k) {
      const t = Genes.traits(f), out = [];
      if (k === 'dbl') out.push(slide('지느러미 길이', '짧게', '길게', ...prop('fin')));
      if (k === 'pig' && t.si < 2 && t.pat !== 'tancho') out.push(slide('색 진하기', '옅게', '진하게', ...prop('tint')));
      if (k === 'len') { const [lo, hi] = Genes.giant(f) ? [0, 1] : Genes.dwarf(f) ? [0, .12] : [.13, 1]; if (!Genes.dwarf(f)) out.push(slide('크기', '작게', '크게', ...prop('bulk'), lo, hi)); out.push(box('성별', el('div', { class: 'row' }, [['m', '수컷'], ['f', '암컷']].map(([v, n]) => el('button', { type: 'button', class: 'fchip', 'aria-pressed': String(f.sex === v), onclick: () => { Sound.tap(); if (f.sex !== v) change(x => { x.sex = v; }); } }, n))))); }
      if (k === 'pat' && t.pat !== 'solid') {
        const sw = ['무늬 바탕', '첫째 무늬 색', '둘째 무늬 색'].map((n, i) => [n, i, hues(f, i)]).filter(x => x[2].length > 1);
        for (const [n, i, H] of sw) out.push(box(n, el('div', { class: 'chues' }, H.map(([c, css, on], j) => el('button', { type: 'button', style: `--c:${css}`, 'aria-pressed': String(on), 'aria-label': `${n} ${j + 1}`, onclick: () => { Sound.tap(); if (!on) change(x => { x.pt.col[i] = c; }); } })))));
        if (['marble', 'koi'].includes(t.pat)) out.push(slide('무늬 넓이', '좁게', '넓게', ...val(3)), slide('둘째 무늬', '적게', '많게', ...val(5)), slide('얼룩 크기', '잘게', '크게', ...val(0)));
        out.push(btn('무늬 자리 바꾸기', () => change(x => { const q = Genes.pattern(Math.random() * Genes.SEEDS | 0); x.seed = Math.random() * 100; x.pt = { ...q, col: x.pt.col, v: q.v.map((v, i) => [0, 1, 3, 5, 8].includes(i) ? x.pt.v[i] : v) }; }), 'sub wide'));
      }
      return out;
    }
    function head() { const card = Genes.near(f).card, n = Genes.name(f); title.replaceChildren(el('b', { class: n.length > 20 ? 'long' : '' }, n), el('span', {}, tier(f), card ? el('small', {}, card.name + ' 카드') : '')); undo.disabled = !past.length; me.set(f); }
    function draw(top) {
      queue = []; const my = ++run, y = p.box.scrollTop; head();
      bar.replaceChildren(...TABS.map(([n, k, v], i) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(i === tab), onclick: () => { if (i === tab) return; Sound.tap(); tab = i; draw(1); } }, k ? TraitPic.icon(k, v, 'red') : null, el('span', {}, n)))); { const b = bar.children[tab]; bar.scrollLeft = b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2; }
      const t = Genes.traits(f); list.replaceChildren(...TABS[tab][3].filter(k => k !== 'bl' || t.si > 0 || t.finc === 'blue' || t.finc === 'cello').flatMap(k => [group(k), ...extra(k)])); p.box.scrollTop = top ? 0 : y;
      const step = () => { if (my !== run || !p.el.isConnected || !queue.length) return; const b = p.box.getBoundingClientRect(), i = Math.max(0, queue.findIndex(q => { const r = q[0].getBoundingClientRect(); return r.bottom > b.top && r.top < b.bottom; })), [c, x, near, G, on] = queue.splice(i, 1)[0], q = View.snap(x, 160, 120, near ? { flare: .3, part: {}, zoom: ZOOM } : { flare: .8, part: {} }); c.width = q.width; c.height = q.height; c.getContext('2d').drawImage(q, 0, 0); weigh(G, q, on); if (window.CRAFTLOG && !G.left) CRAFTLOG.push([G.note.parentNode.firstChild.textContent, +G.most.toFixed(2)]); requestAnimationFrame(step); }; requestAnimationFrame(step);
    }
    const tally = n => { count = n; shelfBtn.replaceChildren('담은 베타' + (n ? ' ' + n : '')); };
    async function hold() {
      const s = sig(f); if (held.has(s)) return toast('이미 담은 베타예요'); held.add(s); take.disabled = true;
      try { await keep.add({ name: Genes.name(f), fish: { ...clone(code(f)), id: f.id }, film: false }); tally(count + 1); Sound.pop(); toast('담았어요'); } catch (e) { held.delete(s); toast('담지 못했어요. 잠시 뒤 다시 눌러 주세요'); } take.disabled = false;
    }
    async function shelf() {
      const q = sheet('담은 베타', [el('p', { class: 'muted' }, '불러오는 중이에요')], { full: true }); let A; 
      try { A = await keep.list(); } catch (e) { return q.fill(el('p', {}, '담은 베타를 불러오지 못했어요. 닫았다가 다시 열어 주세요.')); }
      const show = () => {
        tally(A.length); held.clear(); A.forEach(o => held.add(sig(o.fish))); if (!A.length) return q.fill(el('p', {}, '아직 담은 베타가 없어요. 마음에 드는 모습을 만들고 "담기"를 눌러 주세요.'));
        const n = A.filter(o => o.film).length;
        q.fill(el('p', {}, n ? `영상에 넣을 베타 ${n}마리를 골랐어요.` : '소개 영상에 넣고 싶은 베타는 "영상에 넣기"를 눌러 주세요.'), el('div', { class: 'grid cshelf' }, A.map(o => { const x = wake(o.fish, 'keep' + o.id); return el('div', { class: 'fishcard' }, el('button', { type: 'button', class: 'tank', 'aria-label': o.name + ' 다시 고치기', onclick: () => { Sound.tap(); mark(); f = wake(o.fish, 'craft' + o.id); q.close(); draw(); } }, View.picture(x, 160, 118, { later: 1 })), el('b', {}, o.name),
          el('button', { type: 'button', class: 'fchip cfilm', 'aria-pressed': String(!!o.film), onclick: async () => { Sound.tap(); try { await keep.set(o.id, { film: !o.film }); o.film = !o.film; show(); } catch (e) { toast('바꾸지 못했어요. 다시 눌러 주세요'); } } }, o.film ? '영상에 넣음' : '영상에 넣기'),
          el('button', { type: 'button', class: 'cdrop', onclick: async () => { Sound.tap(); if (!await ask('이 베타를 뺄까요?', o.name, '빼기')) return; try { await keep.drop(o.id); A = A.filter(y => y !== o); show(); } catch (e) { toast('빼지 못했어요. 다시 눌러 주세요'); } } }, '빼기')); })),
          el('p', { class: 'muted' }, '그림을 누르면 그 모습에서 이어서 고칠 수 있어요.'));
      }; show();
    }
    draw(1); if (keep) keep.list().then(A => { A.forEach(o => held.add(sig(o.fish))); tally(A.length); }, () => {}); return { ...p, redraw: () => draw(), get fish() { return f; } };
  }
  return { open, show, start, chance, choices, wake, TABS };
})();
