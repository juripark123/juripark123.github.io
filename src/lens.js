// 베타 공부. 갈래마다 놀이가 다르다(맨 아래 GAMES). 큰 그림에서 고르는 놀이(play)는 남겨 두었고 지금은 쓰지 않는다
// 묻는 법: say 다른 점을 읽고 고르기, name 이름만 듣고 고르기, shade 그림자로 고르기, who 크게 보이는 하나의 이름 고르기, odd 혼자 다른 아이, lamp 불빛으로 훑어 이름 고르기
// 헷갈리는 것(cls가 겹치는 것)은 한 문제에 같이 내지 않는다. 오래 못 찾으면 아닌 것이 하나씩 흐려진다
// 두 방식: 시간 안에(SPAN초), 기록 도전(하트 셋, 시간 없음). 최고 기록은 따로(Play.best)
const Lens = (() => {
  const S = () => Core.S, px = () => View.style === 'px', R = Math.random, pick = L => L[R() * L.length | 0], mix = L => [...L].sort(() => R() - .5);
  const SPAN = 40, MARK = { t: [90, 220], r: [120, 320] };
  const TAIL = { l: -20, r: 440, up: 275, dn: 275, same: 1 }, HEAD = { l: 560, r: 800, up: 100, dn: 92, same: 1 }, SIDE = { l: 270, r: 855, up: 262, dn: 250, same: 1 }, FULL = { l: 85, r: 855, up: 283, dn: 295, same: 1 };
  // [도장, 다른 점, 헷갈리는 무리]. 같은 무리는 함께 내지 않는다. 다섯째가 1이면 견줄 짝이 있어야 알 수 있어 하나만 보여 주고 묻지 않는다. 여섯째는 작은 차이라 서로 맞대어서만 낸다
  const T = {
    tail: { zoom: TAIL, hue: 1, L: [['tail:veil1', '길고 끝이 하나로 모여요', 'long'], ['tail:plakat1', '아주 짧고 작아요', 'small'], ['tail:delta1', '부채꼴이지만 반달보다 좁아요', 'fan round'], ['tail:crown1', '살이 길게 삐죽삐죽해요', 'comb'], ['tail:half1', '반달처럼 180도로 펴져요', 'fan round ruf'], ['tail:sun1', '반달로 펴지고 끝이 짧게 갈라져요', 'comb'], ['tail:spade1', '가운데 끝이 뾰족해요', 'long'], ['tail:rose1', '꽃잎처럼 겹겹이 주름져요', 'ruf'], ['tail:comb1', '반달보다 좁고 끝이 얕게 갈라져요', 'comb fan'], ['tail:round1', '끝이 둥글어요', 'fan round small'], ['tail:half2', '꼬리가 둘로 나뉘어요', 'two']] },
    shape: { L: [['snout:long', '주둥이가 길어요', 'a', HEAD], ['snout:stub', '주둥이가 짧아요', 'a2', HEAD], ['brow:dome', '이마가 볼록해요', 'a2 b', HEAD, 0, 'brow'], ['brow:dip', '이마가 오목해요', 'a', HEAD, 0, 'brow'], ['iris:button', '눈이 온통 까매요', 'c', HEAD], ['iris:ring', '눈 둘레가 밝아요', 'd', HEAD], ['iris:speck', '눈에 얼룩이 있어요', 'c d', HEAD], ['iris:albino', '눈이 붉어요', 'e', HEAD], ['scale:pine', '비늘 가장자리가 진해요', 'f', SIDE], ['ear:d', '가슴지느러미가 아주 커요', 'g', SIDE], ['len:short', '몸이 짧고 통통해요', 'h', FULL], ['size:G', '몸이 아주 커요', 'i', FULL, 1], ['size:dwarf', '몸이 아주 작아요', 'j', FULL, 1]] },
    color: { L: [['color:레드', '빨간 몸', 'warm fblue fyel fpale'], ['color:오렌지', '주황 몸', 'warm yel'], ['color:옐로', '노란 몸', 'yel fyel'], ['color:화이트', '하얀 몸', 'pale fpale'], ['color:블랙', '까만 몸', 'dark'], ['color:멜라노', '빛까지 삼킨 새까만 몸', 'dark'], ['color:초콜릿', '갈색 몸', 'dark'], ['color:바이올렛', '보라 몸', 'vio'], ['finc:blue', '몸은 빨강, 지느러미는 파랑', 'fblue'], ['finc:yellow', '몸은 빨강, 지느러미는 노랑', 'fyel'], ['finc:white', '몸은 빨강, 지느러미는 하양', 'fpale'], ['finc:cello', '지느러미가 유리처럼 비쳐요', 'fpale']] },
    shine: { L: [['color:스틸', '회색빛이 도는 파랑', 'st pl'], ['color:로얄블루', '진한 파랑으로 빛나요', 'ro'], ['color:터콰이즈', '초록빛으로 빛나요', 'tu'], ['color:코퍼', '구릿빛으로 빛나요', 'co'], ['color:플래티넘', '하얗게 빛나요', 'pl'], ['color:골드', '금빛으로 빛나요', 'go co']] },
    pattern: { L: [['pat:marble', '여러 색이 조각조각 섞였어요', 'ma'], ['pat:koi', '비단잉어처럼 붉은 얼룩이 있어요', 'ko'], ['pat:star', '몸에 까만 반점이 별처럼 흩어졌어요', 'sta dal ma'], ['pat:dragon', '등에 두꺼운 은빛 비늘', 'dr'], ['pat:samurai', '까만 몸 등에만 은빛', 'dr'], ['pat:tancho', '이마에만 붉은 점 하나', 'ta'], ['pat:grizzle', '색이 가루처럼 흩어졌어요', 'gr'], ['finp:edge', '지느러미 가장자리에 진한 띠', 'ed'], ['finp:fly', '지느러미 끝이 넓게 하얘요', 'fl'], ['finp:patch', '지느러미에 다른 색이 큼직하게 섞였어요', 'ma pa'], ['finp:dalm', '지느러미에 점이 박혔어요', 'dal'], ['finp:flag', '지느러미가 세 빛깔 띠', 'pa'], ['finp:tint', '지느러미 끝에 다른 색이 물들었어요', 'ti fl'], ['finp:ray', '지느러미 살만 색이 달라요', 'ra ti']] } };
  // 혼자 다른 아이: [바탕, 다른 아이, 까닭]. 단계가 오를수록 뒤의 것. 맨 끝도 폰에서 한눈에 갈리는 것만
  const ODD = [
    [[{ pig: 'red' }, { pig: 'clear' }, '몸 색이 달라요'], [{ pig: 'yellow' }, { pig: 'black' }, '몸 색이 달라요'], [{ pig: 'orange' }, { pig: 'violet' }, '몸 색이 달라요'], [{ tail: 'half', pig: 'orange' }, { tail: 'plakat' }, '꼬리가 짧아요'], [{ tail: 'plakat', pig: 'yellow' }, { tail: 'half' }, '꼬리가 길어요']],
    [[{ pig: 'red' }, { finc: 'yellow' }, '지느러미가 노래요'], [{ pig: 'red' }, { finc: 'blue' }, '지느러미가 파래요'], [{ pig: 'clear' }, { pat: 'koi' }, '몸에 붉은 얼룩이 있어요'], [{ pig: 'clear' }, { pat: 'marble' }, '여러 색이 섞였어요'], [{ pig: 'orange' }, { finp: 'fly' }, '지느러미 끝이 하얘요'], [{ tail: 'half', pig: 'orange' }, { tail: 'crown' }, '꼬리가 삐죽삐죽해요'], [{ tail: 'half', pig: 'red' }, { tail: 'veil' }, '꼬리 끝이 모였어요']],
    [[{ tail: 'half', pig: 'clear' }, { dbl: '2' }, '꼬리가 둘로 나뉘었어요'], [{ pig: 'clear' }, { finp: 'dalm' }, '지느러미에 점이 있어요'], [{ pig: 'clear' }, { finp: 'edge' }, '가장자리에 진한 띠가 있어요'], [{ pig: 'black' }, { pat: 'dragon' }, '등이 은빛이에요'], [{ tail: 'plakat', pig: 'clear' }, { ear: 'd' }, '가슴지느러미가 커요'], [{ tail: 'plakat', pig: 'yellow' }, { scale: 'pine' }, '비늘이 진해요'], [{ tail: 'plakat', pig: 'yellow' }, { len: 'short' }, '몸이 짧아요'], [{ tail: 'round', pig: 'red' }, { tail: 'spade' }, '꼬리 끝이 뾰족해요']]];
  const HUES = ['orange', 'red', 'yellow', 'clear', 'violet'];
  const mk = (id, need) => { const f = BookArt.sampleOf({ id: 'lens:' + id, need }); f.pt.v[1] = .2; if (need.ear === 'd') f.ear = .85; return f; };
  const clash = (a, b) => a[2].split(' ').some(c => b[2].split(' ').includes(c));
  // 고른 것과 함께 낼 다른 것들. 크게 보는 자리가 같은 것끼리만
  function others(top, a, n, any) { if (a[5]) return top.L.filter(b => b !== a && b[5] === a[5]); const O = []; for (const b of mix(top.L)) if (b !== a && !b[5] && (any ? !b[4] : b[3] === a[3]) && !clash(a, b) && !O.some(c => clash(b, c))) { O.push(b); if (O.length >= n) break; } return O; }
  const EXTRA = { fry: '베타 치어', snakehead: '가물치', worm: '실지렁이', crab: '민물게' }, nameOf = a => { if (!a[0].includes(':')) return EXTRA[a[0]] || FIELD.critters.find(c => c.id === a[0]).name; const s = Core.ALL_STAMPS.find(s => s.key === a[0]); return s ? a[0] === 'ear:d' ? '덤보' : a[0].startsWith('finc') ? s.name + ' 지느러미' : s.name : a[0]; };

  function play(id) {
    const odd = id === 'mutation', dark = id === 'legend', top = T[dark ? 'tail' : id], mode = Play.mode(), info = STUDY.find(t => t.id === id), M = MARK[mode], was0 = Play.best(id, mode);
    Home.arena(Home.cur(), .3); Sound.ambient('play'); stage.hideMe = 1; Play.scene([0, 1, 3][Play.round('find') % 3]);
    const W = stage.W, H = stage.H; let q = 0, right = 0, run = 0, score = 0, left = SPAN, hearts = 3, over = false, wait = 0, age = 0, hints = 0, Q = null, next = null, last = null, light = null; const seen = [];
    const stop = () => { if (over) return; if (!score) { over = true; end(); Home.enter(); return; } finish(); }, end = () => { stage.on = {}; stage.hideMe = 0; box.remove(); };
    const h = Play.hud(stop, null, was0 ? was0.best : 0, { marks: M, clock: mode === 't' ? SPAN : 0, lives: mode === 'r' ? 3 : 0, gain: { own: 1 } }), fresh = !S().today['find-' + id] && Core.studyLevel(id) < 4;
    h.gain.unit = '점'; h.gain.steps(fresh ? [{ at: 1, n: 2 }, { at: M[0], n: 1 }, { at: M[1], n: 1 }].map(s => ({ ...s, ic: 'dna' })) : [], Play.pity());
    const ask = el('div', { class: 'lask' }), grid = el('div', { class: 'lgrid' }), box = el('div', { class: 'lens' }, ask, grid); $('#ui').append(box);
    // ---------- 문제 만들기 ----------
    function make() {
      const lv = Math.floor(right / 3);
      if (odd) { const t = Math.min(2, Math.floor(right / 4)), D = ODD[R() < .3 && t ? t - 1 : t].filter(d => d !== last), d = pick(D), n = right < 2 ? 3 : right < 7 ? 4 : R() < .5 ? 4 : 6, key = JSON.stringify(d), base = { tail: 'half', ...d[0] }; last = d; const A = mk('a' + key, base), B = mk('b' + key, { ...base, ...d[1] }), at = R() * n | 0, turn = R() < .5 ? 1 : 0; return { kind: 'odd', n, ans: at, say: d[2], ask: '혼자 다른 아이는?', C: Array.from({ length: n }, (_, i) => ({ f: i === at ? B : A, flip: lv > 3 && i % 2 === turn })) }; }
      // 방금 나온 것은 피하고, 틀린 것은 곧 다시 나온다
      const L = top.L.filter(a => !seen.slice(-3).includes(a[0])), a = again.length && q >= again[0].q ? again.shift().a : pick(L); seen.push(a[0]);
      const kinds = dark ? ['lamp'] : lv < 1 ? ['say'] : lv < 2 ? ['say', 'who'] : top.hue || top.pic ? ['name', 'shade', 'who'] : ['name', 'who'], kind = a[5] ? 'say' : pick(a[4] ? kinds.filter(k => k !== 'who') : kinds), n = kind === 'who' || kind === 'lamp' ? 3 : lv < 1 ? 2 : W / H > .9 || H < 560 ? 3 : pick([3, 4]), O = mix([a, ...others(top, a, n - 1, kind === 'who' || kind === 'lamp')]), hue = top.hue && lv > 0 && kind !== 'shade';
      const fish = (b, i) => { if (top.pic) return { critter: b[0] }; const f = BookArt.sample(b[0]); if (!top.hue) return f; const p = hue ? HUES[(q + i) % HUES.length] : 'orange'; return { ...f, id: 'lens:' + b[0] + p, g: { ...f.g, pig: [p, p] } }; };
      return { kind, a, ans: O.indexOf(a), say: a[1], name: nameOf(a), O, ask: kind === 'say' ? a[1] : kind === 'who' || kind === 'lamp' ? dark ? '불빛으로 훑어 보세요' : '이 아이는 누구일까요?' : nameOf(a), C: O.map((b, i) => ({ f: fish(b, i), zoom: b[3] === undefined ? top.zoom : b[3], name: nameOf(b), say: b[1] })) };
    }
    const again = [];
    // ---------- 그리기 ----------
    function critter(id, w, h2) { const d = px() ? 1 : Math.min(2, window.devicePixelRatio || 1), e = el('canvas', { width: Math.round(w * d), height: Math.round(h2 * d) }), g = e.getContext('2d'); g.scale(d, d); g.translate(w / 2, h2 / 2); Scenes.critter(g, id, Math.min(w, h2) * .86, { style: View.style, px: 2 }); return e; }
    function art(c, w, h2, shade) {
      const s = c.f.critter ? critter(c.f.critter, w, h2) : View.snap(c.f, Math.round(w), Math.round(h2), { flare: 1, ...(c.zoom ? { zoom: c.zoom } : {}) }), e = el('canvas', { width: s.width, height: s.height }), g = e.getContext('2d'); g.imageSmoothingEnabled = !px(); if (c.flip) { g.translate(s.width, 0); g.scale(-1, 1); } g.drawImage(s, 0, 0); if (c.zoom === HEAD || c.zoom === SIDE) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; const d = Math.round(s.height * .07); for (const [a, b] of [[0, d], [s.height, s.height - d]]) { const G = g.createLinearGradient(0, a, 0, b); G.addColorStop(0, '#000'); G.addColorStop(1, 'transparent'); g.fillStyle = G; g.fillRect(0, Math.min(a, b), s.width, d); } }   /* 잘린 자리가 칼로 자른 듯 보이지 않게 */ if (shade) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#29434d'; g.fillRect(0, 0, s.width, s.height); } return e;
    }
    function show() {
      Q = make(); q++; age = 0; hints = 0; const big = Q.kind === 'who' || Q.kind === 'lamp', n = Q.C.length, bw = box.clientWidth, bh = box.clientHeight - 58; ask.replaceChildren(...(Q.kind === 'say' ? [el('b', {}, Q.ask), el('span', {}, Q.name)] : [el('b', {}, Q.ask)])); ask.classList.remove('pop'); void ask.offsetWidth; ask.classList.add('pop');
      if (big) {
        const bhh = Math.max(110, bh - 74), pic = el('div', { class: 'lbig' + (Q.kind === 'lamp' ? ' dark' : ''), style: `height:${bhh}px` }, art(Q.C[Q.ans], bw, bhh)); if (Q.kind === 'lamp') { const veil = el('i', { class: 'lveil' }); pic.append(veil); light = [bw / 2, bhh * .4]; const put = e => { if (e) { const b = pic.getBoundingClientRect(), z = b.width / pic.offsetWidth || 1; light = [(e.clientX - b.left) / z, (e.clientY - b.top) / z]; } veil.style.setProperty('--x', light[0] + 'px'); veil.style.setProperty('--y', light[1] + 'px'); }; put(); pic.addEventListener('pointerdown', put); pic.addEventListener('pointermove', put); }
        grid.className = 'lgrid names'; grid.style.gridTemplateColumns = ''; grid.replaceChildren(pic, ...Q.C.map((c, i) => el('button', { class: 'lname', onclick: () => tap(i) }, c.name)));
      } else {
        // 가장 크게 보이는 줄 수를 고른다. 그림은 가로 5 세로 4쯤
        let best = null; for (let r = 1; r <= n; r++) { const c = Math.ceil(n / r), w = (bw - 8 * (c - 1)) / c, h2 = (bh - 8 * (r - 1)) / r, z = Math.min(w / 5, h2 / 4); if (c * r - n < c && (!best || z > best.z)) best = { z, c, w, h2 }; }
        const { c, w, h2 } = best, hh = Math.min(h2, w * .95); grid.className = 'lgrid'; grid.style.gridTemplateColumns = `repeat(${c},1fr)`; grid.replaceChildren(...Q.C.map((x, i) => el('button', { class: 'lcard', 'aria-label': `${i + 1}번째 그림`, style: `height:${hh}px;animation-delay:${i * .05}s`, onclick: () => tap(i) }, art(x, w, hh, Q.kind === 'shade'), el('span', { class: 'lcap' })))); if (n % c) [...grid.children].slice(-(n % c)).forEach(e => e.classList.add('alone'));
      }
    }
    const cells = () => [...grid.querySelectorAll('.lcard,.lname')];
    function tell(i) { const c = cells()[i], x = Q.C[i]; if (!c) return; const cap = c.querySelector('.lcap'); if (cap && x.name) cap.append(el('b', {}, x.name), el('span', {}, x.say)); else if (cap && i === Q.ans) cap.append(el('b', {}, Q.say)); c.classList.add('told'); }
    function tap(i) {
      if (over || wait > 0 || cells()[i].classList.contains('off')) return; $('#ui .psay')?.remove(); const ok = i === Q.ans, c = cells()[i], b = c.getBoundingClientRect(), u = $('#ui').getBoundingClientRect(), z = u.width / $('#ui').offsetWidth || 1, x = stage.cam[0] + ((b.left + b.width / 2 - u.left) / z) * stage.w / $('#ui').offsetWidth, y = stage.cam[1] + ((b.top + b.height / 2 - u.top) / z) * stage.h / $('#ui').offsetHeight;
      box.querySelector('.lbig')?.classList.remove('dark'); if (Q.kind === 'shade') grid.querySelectorAll('.lcard').forEach((e, j) => e.firstChild.replaceWith(art(Q.C[j], e.clientWidth, e.clientHeight)));
      if (ok) { right++; run++; const v = 10 + Math.max(0, Math.round(6 - age * 1.2)) + Math.min(5, run - 1) * 2; score += v; c.classList.add('yes'); Sound.bite(Math.min(9, run)); Sound.buzz(14); Juice.hit(x, y, Math.min(4, 1 + (run >> 1))); Juice.say('+' + v, x, y - 30, { c: '#ffe48a', z: 1.3 }); if (run % 5 === 0) { Juice.cheer(run / 5 - 1); Sound.snap(Math.min(5, run / 5)); } tell(i); wait = right < 4 ? .95 : .7; }
      else { run = 0; c.classList.add('no'); Sound.no(); Sound.buzz(40); Juice.shake(.35); tell(i); cells()[Q.ans].classList.add('yes'); tell(Q.ans); if (Q.a && !again.some(x => x.a === Q.a)) again.push({ a: Q.a, q: q + 3 }); wait = 1.7; if (mode === 'r') { hearts--; h.lives(hearts); } }
      if (Q.kind === 'who' || Q.kind === 'lamp') ask.replaceChildren(el('b', {}, Q.say), el('span', {}, Q.name)); h.set(score, mode === 't' ? left / SPAN : null); h.gain.set(score);
    }
    // 오래 못 찾으면 아닌 것이 하나씩 흐려지고, 마지막에는 맞는 것이 반짝인다
    function hint() { const L = cells(), off = L.map((c, i) => i).filter(i => i !== Q.ans && !L[i].classList.contains('off')); if (off.length > 1) { L[pick(off)].classList.add('off'); Sound.tap(); } else if (off.length) L[Q.ans].classList.add('hint'); hints++; }
    stage.on = { idle: false, tap: () => true, down: () => true, get lens() { return Q && { ...Q, wait, right, score, left, hearts, over, tap }; },
      tick: dt => {
        if (over) return; if (wait > 0) { if ((wait -= dt) <= 0) { if (mode === 'r' && hearts <= 0) return finish(); if (left > 0) show(); } return; }   // 답을 읽는 동안은 시간이 가지 않는다
        age += dt; if (age > (Q.kind === 'odd' ? 4 : 6) + hints * 2.5) hint(); if (mode === 't') { left -= dt; h.set(score, left / SPAN); if (left <= 0) finish(); }
      } };
    show(); h.set(0, mode === 't' ? 1 : null); Play.tip('lens', odd ? '하나만 다르게 생겼어요' : dark ? '어두운 물속을 끌어 비춰요' : '그림을 눌러 골라요');
    function finish() { if (over) return; over = true; const good = was0 && score > was0.best; box.classList.add('bye'); Juice.end(good ? '새 기록!' : '끝!', leave, { time: .9, good }); }
    const leave = () => close(id, { mode, M, score, big: `${right}문제`, end, first: 0 });
  }

  // ---------- 갈래마다 다른 놀이 ----------
  // 끝: 별, 하루의 칸, 유전 지도, 결과 창. first는 쓰지 않는다
  function close(id, { mode, M, score, big, end }) {
    end(); if (!score) { Home.enter(); return; }   // 하나도 못 하면 하루의 칸을 쓰지 않는다
    const info = STUDY.find(t => t.id === id), s = S(), star = score >= M[1] ? 3 : score >= M[0] ? 2 : 1, best = Play.keep(id, mode, score, star), top1 = Play.best(id, mode).best, first = !s.today['find-' + id], was = Core.studyLevel(id), up = first ? Core.learn(id, 1 + star) : 0, lv = Core.studyLevel(id); s.today['find-' + id] = 1; Core.save(); Home.enter(); if (up) setTimeout(() => Sound.learn(), 500);
    const c = el('canvas', { width: 660, height: 300, style: 'width:100%;display:block' }), g = c.getContext('2d'); g.imageSmoothingEnabled = !px(); View.water('field')(g, 660, 300); GAMES[id].show().forEach((im, i) => g.drawImage(im, 15 + i * 213, 66, 208, 156));
    Play.result({ name: GAMES[id].name, pic: c, star, big: `${big} · ${score}점`, best, top: top1 + '점', goal: [score, M, '점', top1], paid: up || first && was < 4, again: () => start(id), done: () => first && Home.spend(1), line: Play.pips(lv, up), more: up ? el('details', { class: 'pmore' }, el('summary', {}, `새로 알게 된 것${!info.keys.length ? '' : up === 4 ? ' · 숨은 유전자가 보여요' : up === 3 ? ' · 새끼 확률이 보여요' : ''}`), info.levels.slice(was, up).map(x => el('p', {}, x))) : null });
  }
  // 헤엄치는 그림. 흐린 그림은 결이 겹쳐 줄이 보이므로 물결 없이 그린다
  const swim = (g, im, x, y, w, face, t, a = 1) => { if (a >= .99) { Play.wave(g, im, x, y, w, face, t, 1); return; } if (a <= 0) return; const h = w * im.height / im.width; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(face < 0 ? -1 : 1, 1); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); };
  const sky = () => stage.h <= 560 ? 146 : 170;   // 위쪽 알림 칸 아래부터가 물고기 자리
  const spr = f => View.snap(f, 176, 132, { flare: 1 }), dye = (key, p) => { const f = BookArt.sample(key); return { ...f, id: 'lens:' + key + p, g: { ...f.g, pig: [p, p] } }; }, TAU = Math.PI * 2;
  const lazyOf = f => { const M = new Map(); return k => { if (!M.has(k)) M.set(k, f(k)); return M.get(k); }; };
  // 한 판의 바탕: 점수, 시간이나 하트, 이어 맞히기, 보상 표시. G는 GAMES의 한 줄
  function session(id) {
    const G = GAMES[id], mode = Play.mode(), all = S().best ||= {}, a0 = all[id] ||= {}; if (!a0.g) all[id] = { g: 1, was: a0 };   // 예전 놀이의 기록은 셈이 달라 was에 남겨 두고 새로 잰다
    const M = G.mark[mode], was0 = Play.best(id, mode); Home.arena(Home.cur(), .3); Sound.ambient('play'); stage.hideMe = 1; stage.bits = []; stage.goal = null;
    const Z = { id, G, mode, score: 0, n: 0, run: 0, luck: 0, hearts: 3, left: G.span, over: false, begun: false, wait: 0, box: el('div', { class: 'lens g-' + id }) };
    const fresh = !S().today['find-' + id] && Core.studyLevel(id) < 4, end = () => { Z.tip && Z.tip(); stage.on = {}; stage.hideMe = 0; stage.goal = null; Z.box.remove(); $('#ui .psay')?.remove(); };
    const h = Play.hud(() => { if (Z.over) return; if (!Z.score) { Z.over = true; end(); Home.enter(); return; } Z.finish(); }, null, was0 ? was0.best : 0, { marks: M, clock: mode === 't' ? G.span : 0, lives: mode === 'r' ? 3 : 0, gain: { own: 1 } });
    h.gain.unit = '점'; h.gain.steps(fresh ? [{ at: 1, n: 2 }, { at: M[0], n: 1 }, { at: M[1], n: 1 }].map(s => ({ ...s, ic: 'dna' })) : [], Play.pity()); $('#ui').append(Z.box);
    const paint = () => { h.set(Z.score, mode === 't' ? Z.left / G.span : null); h.gain.set(Z.score); };
    let bar = null;
    return Object.assign(Z, {
      touch() { Z.begun = true; if (Z.tip) { Z.tip(); Z.tip = null; } $('#ui .psay')?.remove(); },
      // 기록 도전에서 한 장면에 주는 시간. 다 쓰면 하트 하나를 잃고 true
      fuse(u, x, y, say) { if (mode !== 'r') return false; if (!bar) Z.box.append(bar = el('div', { class: 'gfuse' }, el('i'))); bar.firstChild.style.width = Math.max(0, u) * 100 + '%'; bar.classList.toggle('low', u < .3); if (u > 0) return false; Z.bad(x, y, 0, say); return true; },
      at(e) { const b = e.getBoundingClientRect(), u = $('#ui').getBoundingClientRect(), z = u.width / $('#ui').offsetWidth || 1; return [stage.cam[0] + (b.left + b.width / 2 - u.left) / z * stage.w / $('#ui').offsetWidth, stage.cam[1] + (b.top + b.height / 2 - u.top) / z * stage.h / $('#ui').offsetHeight]; },
      add(v, x, y, say) { Z.n++; Z.run++; Z.score += v; Sound.bite(Math.min(9, Z.run)); Sound.buzz(14); Juice.hit(x, y, Math.min(4, 1 + (Z.run >> 1))); Juice.say(say ? `${say} +${v}` : '+' + v, x, y - 26, { c: '#ffe48a', z: 1.2, t: .8 }); if (Z.run % 6 === 0) { Juice.cheer(Z.run / 6 - 1); Sound.snap(Math.min(6, Z.run / 6)); } Sound.heat(Math.min(1, Z.run / 14)); if (mode === 'r' && Z.hearts < 3 && ++Z.luck >= (G.heal || 12)) { Z.luck = 0; h.lives(++Z.hearts); Juice.say('하트 +1', stage.w / 2, 150, { c: '#ffc0ae', z: 1.2, t: 1, at: 'screen' }); Sound.good(); } paint(); },
      bad(x, y, cost = 2, say) { if (Z.dying || Z.over) return; Z.run = Z.luck = 0; Sound.no(); Sound.buzz(45); Sound.heat(0); Juice.shake(.4); if (mode === 'r') { Z.hearts--; h.lives(Z.hearts); if (Z.hearts <= 0) Z.dying = 1.1; } else if (cost) { Z.left -= cost; Juice.say(`-${cost}초`, x, y - 26, { c: '#ffc0ae', z: 1.2 }); } if (say) Juice.say(say, x, y + 24, { c: '#fff', z: .85, t: 1.1 }); paint(); },
      more(v) { v = Math.min(v, 20 - (Z.extra || 0)); if (mode === 't' && v > 0) { Z.extra = (Z.extra || 0) + v; Z.left = Math.min(G.span, Z.left + v); Juice.say(`+${v}초`, stage.w / 2, 150, { c: '#c9f7d4', z: 1.2, t: 1, at: 'screen' }); } },
      clock(dt) { const m = stage.me; if (m) { m.x = (Z.look || 0) + stage.w / 2; m.y = stage.h * .48; m.vx = m.vy = 0; } if (Z.over) return true; if (Z.dying && (Z.dying -= dt) <= 0) { Z.finish(); return true; } if (mode === 't' && Z.begun) { Z.left -= dt; paint(); if (Z.left <= 0) { Z.finish(); return true; } } return !!Z.dying; },
      finish() { if (Z.over) return; Z.over = true; const good = was0 && Z.score > was0.best; Z.box.classList.add('bye'); Juice.end(good ? '새 기록!' : '끝!', () => close(id, { mode, M, score: Z.score, big: G.big(Z), end }), { time: .9, good }); }, end });
  }
  // 위쪽의 알림 칸: 찾을 것의 그림과 이름, 다른 점
  function board(Z, items, say) { const e = el('div', { class: 'lask gask' + (items.length > 1 ? ' many' : '') }, items.map(q => el('span', { class: 'gwant' + (q.got ? ' got' : '') }, q.im ? (c => { c.getContext('2d').drawImage(q.im, 0, 0); return c; })(el('canvas', { width: q.im.width, height: q.im.height })) : null, el('span', { class: 'gtxt' }, el('b', {}, q.name), q.say ? el('small', {}, q.say) : null))), say ? el('small', { class: 'gsay' }, say) : null); const old = Z.box.querySelector('.lask'); old ? old.replaceWith(e) : Z.box.prepend(e); return e; }

  // ---------- 꼬리: 뜰채 휘두르기. 물에서 튀어 오르는 베타 가운데 찾는 꼬리만 담는다. 한 번 휘둘러 여럿을 담으면 점수가 크게 늘고, 아닌 아이가 걸리면 그 휘두름은 끝난다(마구 휘젓기만 해서는 안 되게) ----------
  function scoop(Z) {
    Play.scene([0, 1, 3][Play.round('find') % 3]); const W = stage.W, H = stage.H, k = Math.min(W / 390, H / 620), L = [], trail = [], size = 158 * k; let want, cast, set = -1, waves = 0, gap = 0, hold = 0, swept = 0, hue = 0, pen = null, seen = [];
    const arts = new Map(), art = (a, p) => { const q = a[0] + p; if (!arts.has(q)) arts.set(q, spr(dye(a[0], p))); return arts.get(q); }, all = T.tail.L;
    function next() { set++; waves = 0; want = pick(set < 1 ? all.filter(a => /crown|spade|half2|veil/.test(a[0])) : all.filter(a => !seen.slice(-5).includes(a[0]))); seen.push(want[0]); cast = [want, ...others(T.tail, want, set < 1 ? 1 : 3, 1)]; hold = 1.1; board(Z, [{ im: set < 6 || set % 2 ? art(want, 'orange') : null, name: nameOf(want), say: want[1] }]); if (set) { Sound.good(); Juice.say(nameOf(want) + '!', W / 2, H * .5, { z: 1.6, t: 1, up: 6, c: '#ffe48a' }); Z.more(3); } }
    // 한 떼. 처음에는 찾는 아이만, 뒤로 갈수록 아닌 아이가 섞이고 빨라진다
    function wave() {
      waves++; const lv = set + waves / 4, yes = 1 + (R() < .35 + lv * .06 ? 1 : 0) + (R() < Math.min(.4, lv * .07) ? 1 : 0), no = set < 1 ? (waves > 2 ? 1 : 0) : 1 + (R() < Math.min(.7, .1 + lv * .1) ? 1 : 0), Q = mix([...Array(yes).fill(1), ...Array(no).fill(0)]);
      Q.forEach((y, i) => { const c = y ? want : pick(cast.slice(1)), x = Fit.wide ? W / 2 + ((i + .5) / Q.length - .5) * .8 * Math.min(W, 620 * k) : W * ((i + .5) / Q.length * .8 + .1), air = Math.max(1.4, 2.15 - lv * .05), high = H * (.46 + R() * .17), g0 = 8 * high / air ** 2, vx = (W / 2 - x) * (.12 + R() * .2) + (R() - .5) * 50 * k; L.push({ c, yes: y, im: art(c, set < 1 ? 'orange' : HUES[hue++ % HUES.length]), x, y: H + size * .35, vx, vy: -g0 * air / 2, g0, d: i * (.1 + R() * .12), face: vx >= 0 ? 1 : -1, ph: R() * 9 }); }); gap = Math.max(1.15, 1.9 - lv * .06);
    }
    function hit(q) { if (q.got || q.bad) return; if (q.yes) { q.got = .01; swept++; Z.add(8 + Math.min(4, Z.run >> 2) * 2 + (swept - 1) * 8, q.x, q.y, swept > 1 ? `${swept}마리!` : ''); if (swept > 1) { Juice.stop(40); Sound.snap(swept); } } else { q.bad = 1; q.vy = Math.max(q.vy, 60 * k); Z.bad(q.x, q.y, 2, nameOf(q.c)); } }
    function cut(x, y) { const [a, b] = pen || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / (14 * k))); for (let i = 1; i <= n; i++) { const u = a + (x - a) * i / n, v = b + (y - b) * i / n; for (const q of L) if (q.d <= 0 && !q.got && !q.bad && Math.abs(q.x - u) < size * .36 && Math.abs(q.y - v) < size * .27) { hit(q); if (q.bad) { pen = null; return; } } } pen = [x, y]; trail.push([x, y, 1]); }
    next(); Z.tip = Play.tip('gscoop', '찾는 꼬리만 뜰채로 휙 담아요', 'side');
    stage.on = { idle: false, tap: () => true, down: (x, y) => { if (Z.over) return true; Z.touch(); swept = 0; pen = null; cut(x, y); Sound.dash(); return true; }, drag: (x, y) => { if (!Z.over && pen) cut(x, y); }, drop: () => { pen = null; swept = 0; }, get game() { return { Z, want, L, H, hit: q => { swept = 0; hit(q); }, cut }; },
      tick: dt => {
        if (Z.clock(dt)) return; for (const p of trail) p[2] -= dt * 4; while (trail.length && trail[0][2] <= 0) trail.shift(); if (hold > 0) { hold -= dt; Z.begun ||= hold <= 0; } else if ((gap -= dt) <= 0) { if (waves >= (set < 1 ? 3 : 4) && !L.length) next(); else if (waves < (set < 1 ? 3 : 4)) wave(); }
        for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (q.d > 0) { if ((q.d -= dt) <= 0) { stage.splash(q.x, H - 10, 7, 'rgba(235,250,252,.9)'); Sound.pop(); } continue; } if (q.got) { q.got += dt * 3; const u = q.got; q.x += (W * .5 - q.x) * dt * 6; q.y += (120 * k - q.y) * dt * 6; if (u > 1) L.splice(i, 1); continue; } q.vy += q.g0 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > H + size * .5 && q.vy > 0) { L.splice(i, 1); if (q.yes && !q.bad) { Z.run = 0; if (Z.mode === 'r' && set > 5) Z.bad(q.x, H - 60, 0, '놓쳤어요'); } } }
      },
      draw: g => { g.save(); for (const q of L) { if (q.d > 0) continue; const a = Math.max(-.5, Math.min(.5, q.vy / (700 * k))) * q.face * .8, z = q.got ? 1 - q.got * .8 : 1; g.save(); g.translate(q.x, q.y); g.rotate(a); swim(g, q.im, 0, 0, size * z, q.face, stage.t * 1.6 + q.ph, q.got ? 1 - q.got : q.bad ? .45 : 1); g.restore(); }
        if (trail.length > 1) { g.lineCap = g.lineJoin = 'round'; for (let i = 1; i < trail.length; i++) { const [x, y, t] = trail[i], [a, b] = trail[i - 1]; g.globalAlpha = t * .8; g.lineWidth = 16 * k * t; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); } g.globalAlpha = 1; } if (pen) hoop(g, pen[0], pen[1], 27 * k); g.restore(); } };
  }
  function hoop(g, x, y, r) { g.save(); g.translate(x, y); g.lineWidth = r * .1; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.save(); g.clip(); for (let i = -2; i < 3; i++) { g.moveTo(i * r * .4, -r); g.lineTo(i * r * .4, r); g.moveTo(-r, i * r * .4); g.lineTo(r, i * r * .4); } g.stroke(); g.restore(); g.lineWidth = r * .2; g.strokeStyle = px() ? '#7a5433' : '#a97c4f'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.moveTo(r * .7, r * .7); g.lineTo(r * 1.8, r * 1.8); g.stroke(); g.restore(); }

  // ---------- 몸: 누구였을까. 본 사람의 말이 하나씩 나온다. 일찍 맞힐수록 점수가 크다 ----------
  const PART = { pig: { orange: '몸이 주황이었어요', yellow: '몸이 노랬어요', clear: '몸이 하얬어요', violet: '몸이 보라였어요' }, iris: { n: '눈은 평범했어요', button: '눈이 온통 까맸어요', ring: '눈 둘레가 밝았어요', albino: '눈이 붉었어요' }, snout: { long: '주둥이가 길었어요', stub: '주둥이가 짧았어요' } };
  function detect(Z) {
    Play.scene([0, 1, 3][Play.round('find') % 3]); let set = -1, C = [], ans = 0, clues = [], shown = 0, next = 0, wait = 0, slip = 0; const grid = el('div', { class: 'lgrid gfaces' }), list = el('div', { class: 'lask gclue' }); Z.box.append(list, grid);
    function deal() {
      set++; const low = Z.box.clientHeight < 330, n = set < 1 || low ? 4 : set < 4 ? 6 : stage.h < 560 ? 6 : 9, P = Object.keys(PART.pig), I = Object.keys(PART.iris), N = Object.keys(PART.snout), one = () => ({ pig: pick(set < 2 ? P.slice(0, 3) : P), iris: pick(set < 1 ? I.slice(0, 2) : I), snout: pick(N) }), key = c => Object.values(c).join(), seen = new Set(); C = []; ans = R() * n | 0;
      while (C.length < n) { const c = one(); if (!seen.has(key(c))) { seen.add(key(c)); C.push(c); } }
      // 첫 말로는 절반쯤만 갈리고, 뒤로 갈수록 좁혀진다. 아무도 못 거르는 말은 하지 않는다. 마지막 말까지 들으면 꼭 하나만 남는다
      const w = C[ans]; { const K = Object.keys(w); let rest = C; clues = []; while (rest.length > 1 && K.length) { const cut = k => rest.filter(c => c[k] === w[k]).length, mid = clues.length ? 0 : n / 2, k = K.filter(k => cut(k) < rest.length).sort((a, b) => Math.abs(cut(a) - mid) - Math.abs(cut(b) - mid))[0]; K.splice(K.indexOf(k), 1); clues.push(k); rest = rest.filter(c => c[k] === w[k]); } } slip = 0; shown = 0; next = 0; wait = 0;
      const col = low ? 4 : n === 4 ? 2 : 3, row = n / col, bw = Z.box.clientWidth, bh = Z.box.clientHeight - 112, cw = (bw - 8 * (col - 1)) / col, ch = Math.min((bh - 8 * (row - 1)) / row, cw * 1.02); grid.style.gridTemplateColumns = `repeat(${col},1fr)`;
      grid.replaceChildren(...C.map((c, i) => el('button', { class: 'lcard', 'aria-label': `${i + 1}번째 얼굴`, style: `height:${ch}px;animation-delay:${i * .04}s`, onclick: () => tap(i) }, face(c, cw, ch)))); say();
    }
    function face(c, w, h) { const f = mk(JSON.stringify(c), { tail: 'plakat', pig: c.pig, ...(c.iris === 'n' ? {} : { iris: c.iris }), snout: c.snout }), s = View.snap(f, Math.round(w), Math.round(h), { flare: 1, zoom: { l: 545, r: 812, up: 112, dn: 104, same: 1 } }), e = el('canvas', { width: s.width, height: s.height }); e.getContext('2d').drawImage(s, 0, 0); return e; }
    const worth = () => Math.max(4, 30 - (shown - 1) * 9 - Math.floor(next) * 2 - slip * 10), say = () => { shown = Math.min(clues.length, shown + 1); next = 0; list.replaceChildren(...clues.slice(0, shown).map((k, i) => el('b', { class: i === shown - 1 ? 'pop' : '' }, PART[k][C[ans][k]])), el('i', { class: 'gworth' }, '')); Sound.pop(); };
    function tap(i) {
      if (Z.over || wait > 0 || Z.dying) return; Z.touch(); const e = grid.children[i], [x, y] = Z.at(e); if (e.classList.contains('off')) return;
      if (i === ans) { const v = worth(); e.classList.add('yes'); [...grid.children].forEach((q, j) => j !== i && q.classList.add('off')); Z.add(v + Math.min(5, Z.run) * 2, x, y, shown === 1 && set ? '한마디에!' : ''); if (shown === 1 && set) { Juice.stop(60); Juice.party(); } wait = .85; if (Z.n % 4 === 0) Z.more(4); } else { const out = clues.slice(0, shown).find(k => C[i][k] !== C[ans][k]); e.classList.add('no', 'off'); slip++; Z.bad(x, y, 3, out ? '말과 달라요' : '아까워요!'); }
    }
    deal(); Z.tip = Play.tip('gface', '말을 듣고 그 아이를 찾아요');
    stage.on = { idle: false, tap: () => true, down: () => true, get game() { return { Z, C, ans, clues, shown, wait, tap }; }, tick: dt => { if (Z.clock(dt)) return; if (wait > 0) { if ((wait -= dt) <= 0) deal(); return; } next += dt; const w = list.querySelector('.gworth'); if (w) w.textContent = `지금 맞히면 ${worth()}점`; const each = set < 1 ? 2.6 : 3.4; if (next > each && shown < clues.length) { say(); return; } if (Z.fuse(1 - (shown - 1 + Math.min(1, next / each)) / clues.length, stage.w / 2, stage.h * .5, '늦었어요')) { grid.children[ans].classList.add('yes'); wait = 1.2; } } };
  }

  // ---------- 색: 휙휙 색 가르기. 가운데 베타를 왼쪽과 오른쪽 어항으로 보낸다. 중간에 "지느러미 색으로!"가 나오면 몸이 아니라 지느러미를 본다 ----------
  const BODY = { red: ['레드', '#d8343c'], orange: ['오렌지', '#f08a35'], yellow: ['옐로', '#f2c230'], clear: ['화이트', '#f7f1ea'], violet: ['바이올렛', '#8d63cf'], choco: ['초콜릿', '#8b5a3c'], melano: ['멜라노', '#17171c'] }, FINC = { blue: ['파란 지느러미', '#3f74d8'], yellow: ['노란 지느러미', '#f2c230'], white: ['하얀 지느러미', '#f7f1ea'], red: ['빨간 지느러미', '#d8343c'] }, NEAR = ['red orange', 'orange yellow', 'choco melano', 'choco red'];
  function part(Z) {
    Play.scene([0, 1, 3][Play.round('find') % 3]); const W = stage.W, H = stage.H, k = Math.min(W / 390, H / 620), Q = [], gone = [], arts = new Map(); let pair = [], fin = false, set = -1, left = 0, fuse = 1, x0 = null, pause = 0, last = [];
    const art = c => { const q = c.join(); if (!arts.has(q)) { const f = mk('c' + q, { tail: 'half', pig: c[0], ...(c[1] ? { finc: c[1] } : {}) }); arts.set(q, spr(f)); } return arts.get(q); }, side = c => fin ? pair.indexOf(c[1] || c[0]) : pair.indexOf(c[0]), long = () => Math.max(.95, 3 - Z.n * .03);
    const tanks = [0, 1].map(i => el('button', { class: 'gtank', onclick: () => send(i) })), bar = el('div', { class: 'gtanks' }, tanks); Z.box.append(bar);
    function rule() {
      set++; fin = set > 1 && set % 3 === 2; left = fin ? 10 : 8 + Math.min(4, set); const B = Object.keys(fin ? FINC : BODY); do pair = mix(B).slice(0, 2); while (NEAR.some(n => n.split(' ').every(x => pair.includes(x))) || pair.join() === last.join() || fin && pair.includes('red')); last = pair; Q.length = 0; for (let i = 0; i < 4; i++) feed(); pause = .75; fuse = 1; const D = fin ? FINC : BODY; tanks.forEach((e, i) => { e.replaceChildren(el('i', { style: `background:${D[pair[i]][1]}` }), el('b', {}, D[pair[i]][0])); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); });
      board(Z, [{ name: fin ? '지느러미 색으로 나눠요!' : '몸 색으로 나눠요', say: fin ? '몸 색에 속지 마세요' : '' }]); if (set) { Sound.good(); if (fin) Juice.say('지느러미를 봐요!', W / 2, H * .34, { z: 1.4, c: '#ffe48a', t: 1, up: 6 }); }
    }
    // 지느러미를 볼 차례에는 몸이 다른 쪽 어항의 색이라 헷갈린다(그리는 것은 진짜 있는 색 조합)
    function feed() { const i = R() < .5 ? 0 : 1; Q.push({ c: fin ? [pick(pair.includes('yellow') ? ['red', 'melano', 'yellow'] : ['red', 'melano', 'orange']), pair[i]] : [pair[i], ''], i, a: 0 }); art(Q[Q.length - 1].c); }
    function send(i) {
      if (Z.over || pause > 0 || Z.dying || !Q.length) return; Z.touch(); const q = Q.shift(), ok = q.i === i, x = W * (i ? .78 : .22), y = H - 130 * k; gone.push({ ...q, ok, x: W / 2, y: mid(), to: x, ty: y, t: 0 }); tanks[i].classList.remove('yes', 'no'); void tanks[i].offsetWidth; tanks[i].classList.add(ok ? 'yes' : 'no'); Sound.dash();
      if (ok) { Z.add(3 + Math.min(5, Z.run >> 3), x, y - 40 * k); left--; } else Z.bad(x, y - 40 * k, 2); fuse = 1; feed(); if (left <= 0) rule();
    }
    const mid = () => H * .47; rule(); Z.tip = Play.tip('gpart', '왼쪽이나 오른쪽으로 휙 밀어요', 'side');
    stage.on = { idle: false, tap: () => true, down: x => { x0 = x; return true; }, drag: x => { if (x0 !== null && Math.abs(x - x0) > 28 * k) { send(x > x0 ? 1 : 0); x0 = null; } }, drop: () => { x0 = null; }, get game() { return { Z, Q, send, fin, pause }; },
      tick: dt => { if (Z.clock(dt)) return; for (const q of Q) q.a = Math.min(1, q.a + dt * 6); for (let i = gone.length - 1; i >= 0; i--) if ((gone[i].t += dt * 3.6) > 1) gone.splice(i, 1); if (pause > 0) { pause -= dt; return; } if (Z.begun && (fuse -= dt / long()) <= 0) { const q = Q.shift(); gone.push({ ...q, ok: 0, x: W / 2, y: mid(), to: W / 2, ty: H * 1.1, t: 0 }); Z.bad(W / 2, mid(), 1, '늦었어요'); fuse = 1; feed(); } },
      draw: g => { g.save(); for (let i = Math.min(3, Q.length) - 1; i >= 0; i--) { const q = Q[i], y = mid() - [0, 128, 206][i] * k, z = [230, 122, 86][i] * k; if (y < 150) continue; swim(g, art(q.c), W / 2, y, z, 1, stage.t + i * 2, (i ? .75 : 1) * Math.min(1, .3 + q.a)); } if (Q.length && Z.begun && !pause) { g.lineWidth = 7 * k; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(W * .32, mid() + 92 * k); g.lineTo(W * .68, mid() + 92 * k); g.stroke(); g.strokeStyle = fuse < .35 ? '#ff7d5e' : '#ffe48a'; g.beginPath(); g.moveTo(W * .32, mid() + 92 * k); g.lineTo(W * (.32 + .36 * Math.max(0, fuse)), mid() + 92 * k); g.stroke(); }
        for (const q of gone) { const u = q.t, e = u * u * (3 - 2 * u); swim(g, art(q.c), q.x + (q.to - q.x) * e, q.y + (q.ty - q.y) * e - Math.sin(u * Math.PI) * 40 * k, (230 - 150 * e) * k, q.to < q.x ? -1 : 1, stage.t * 2, q.ok ? 1 : .55); } g.restore(); } };
  }

  // ---------- 광택: 빛 짝 맞추기. 뒤집어 비춰 보고 같은 빛끼리 짝짓는다. 뒤로 갈수록 꼬리가 달라도 빛이 같으면 짝이다 ----------
  function pairs(Z) {
    Play.scene([0, 1, 3][Play.round('find') % 3]); const grid = el('div', { class: 'lgrid gpairs' }); Z.box.append(grid); let set = -1, C = [], open = [], wait = 0, peek = 0, left = 0, miss = 0, room = 3; const L = T.shine.L;
    function deal() {
      set++; const n = [2, 3, 4, 6][Math.min(3, set)], P = mix(L).slice(0, n), tail = ['half', 'crown', 'plakat', 'veil', 'spade', 'rose']; C = mix(P.flatMap((a, i) => [0, 1].map(j => ({ a, tail: set < 2 || !j ? 'half' : tail[1 + (i + set) % 5], seen: 0, done: 0 })))); left = n; open = []; wait = miss = 0; room = Math.max(2, n + 1 - (set >> 1)); Z.fuse(1); peek = 1 + n * .25;
      const N = n * 2, col = N <= 4 ? 2 : stage.w / stage.h > .9 && N > 6 ? 4 : N === 8 && stage.h > 560 ? 2 : 3, row = Math.ceil(N / col), bw = Z.box.clientWidth, bh = Z.box.clientHeight - 58, cw = (bw - 8 * (col - 1)) / col, ch = Math.min((bh - 8 * (row - 1)) / row, cw * .86); grid.style.gridTemplateColumns = `repeat(${col},1fr)`;
      grid.replaceChildren(...C.map((c, i) => { const f0 = BookArt.sample(c.a[0]), f = { ...f0, id: 'sh:' + c.a[0] + c.tail, g: { ...f0.g, tail: [c.tail, c.tail] } }, s = View.snap(f, Math.round(cw), Math.round(ch), { flare: 1 }), e = el('canvas', { width: s.width, height: s.height }); e.getContext('2d').drawImage(s, 0, 0); return el('button', { class: 'lcard gflip up', 'aria-label': `${i + 1}번째 칸`, style: `height:${ch}px`, onclick: () => tap(i) }, e, back(cw, ch), el('span', { class: 'lcap' })); }));
      board(Z, [{ name: set < 2 ? '같은 빛끼리 짝을 찾아요' : '꼬리가 달라도 빛이 같으면 짝이에요' }]);
    }
    function back(w, h) { const e = el('canvas', { class: 'gback', width: Math.round(w * 2), height: Math.round(h * 2) }); return Scenes.late(e, g => { Pics.fit(g, 'cardback', w, h, w * 2, h * 2); }); }
    const up = (i, v) => grid.children[i].classList.toggle('up', v);
    function tap(i) {
      if (Z.over || Z.dying || peek > 0 || wait > 0 || C[i].done || open.includes(i)) return; Z.touch(); up(i, true); Sound.tap(); open.push(i); if (open.length < 2) { return; }
      const [a, b] = open, [x, y] = Z.at(grid.children[b]); if (C[a].a === C[b].a) { for (const j of open) { C[j].done = 1; grid.children[j].classList.add('yes'); } const cap = grid.children[b].querySelector('.lcap'); cap.replaceChildren(el('b', {}, nameOf(C[a].a))); grid.children[b].classList.add('told'); Z.add(10 + Math.min(6, Z.run) * 3, x, y, nameOf(C[a].a)); open = []; if (!--left) { wait = -.9; Z.more([4, 6, 8, 12][Math.min(3, set)]); Juice.party(); } }
      else { wait = .75; Z.run = 0; miss++; Sound.no(); Sound.heat(0); if (Z.fuse(1 - miss / room, x, y, '다시 외워요')) { miss = 0; peek = 1.2; wait = 0; open = []; C.forEach((c, i) => up(i, true)); } }
    }
    deal();
    stage.on = { idle: false, tap: () => true, down: () => true, get game() { return { Z, C, open, tap, busy: peek > 0 || wait }; }, tick: dt => { if (Z.clock(dt)) return; if (peek > 0) { if ((peek -= dt) <= 0) C.forEach((c, i) => up(i, !!c.done)); return; } if (wait > 0 && (wait -= dt) <= 0) { open.forEach(i => up(i, false)); open = []; wait = 0; } else if (wait < 0 && (wait += dt) >= 0) { wait = 0; deal(); } } };
  }

  // ---------- 무늬: 숨은 베타 찾기. 옆으로 긴 물속을 끌어 돌아다니며 쪽지의 아이들을 찾는다. 아닌 아이를 누르면 놀라서 이름을 알려 주고 2초를 잃는다(벌이 없으니 보이는 대로 다 누르는 것이 가장 점수가 높았다) ----------
  function wanted(Z) {
    const wide = 2.5, no = Play.round('find'); stage.world(wide, 1, Play.wet(Play.water([0, 1, 3][no % 3]))); const W = stage.W, H = stage.H, w = stage.w, k = Math.min(w / 390, H / 620), size = 132 * k, L = [], weeds = []; let set = -1, want = [], cam = (W - w) / 2, vel = 0, grab = null, idle = 0, pause = 0; stage.cam = [cam, 0]; const arts = new Map(), art = a => { if (!arts.has(a)) arts.set(a, spr(BookArt.sample(a[0]))); return arts.get(a); };
    function deal() {
      set++; const n = Math.min(3, 1 + set), first = pick(T.pattern.L), all = mix(T.pattern.L); want = [first]; for (const a of all) if (want.length < n && !want.some(b => clash(a, b))) want.push(a); const rest = all.filter(a => !want.some(b => b === a || clash(a, b))).slice(0, 5), cols = Math.floor(W / (118 * k)), rows = Math.max(2, Math.floor((H - sky() - 20 * k) / (112 * k))), N = Math.min(cols * rows, 10 + set * 3), S0 = mix(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, N); L.length = weeds.length = 0;
      S0.forEach((s, i) => { const c = i < n ? want[i] : pick(rest); L.push({ c, yes: i < n, x: ((s % cols) + .5 + (R() - .5) * .3) * W / cols, y: sky() + ((s / cols | 0) + .5 + (R() - .5) * .3) * (H - sky() - 20 * k) / rows, face: R() < .5 ? 1 : -1, ph: R() * 9, z: .92 + R() * .2, jump: 0, got: 0, name: 0 }); }); const P = mix(['vallis', 'redleaf', 'anubias', 'vallis', 'fern']); for (let i = 0; i < 9; i++) weeds.push([(i + .15 + R() * .7) * W / 9, H + 8 * k, (150 + R() * 130) * k, R() * 9, P[i % P.length]]); L.forEach(q => art(q.c)); idle = 0; note();
    }
    const note = () => board(Z, want.map(a => ({ im: art(a), name: nameOf(a), say: want.length < 2 ? a[1] : '', got: !L.some(q => q.c === a && !q.got) })));
    function tap(q) { Z.touch(); if (q.yes) { q.got = .01; Z.add(12 + Math.max(0, Math.round(10 - idle)) + Math.min(5, Z.run) * 2, q.x, q.y, nameOf(q.c)); idle = 0; note(); if (!L.some(a => a.yes && !a.got)) { pause = .9; Z.more(6 + set); Juice.party(); } } else { q.jump = 1; q.name = 1.5; stage.splash(q.x, q.y, 6, 'rgba(235,250,252,.9)'); Z.bad(q.x, q.y, 2); } }
    deal(); Z.tip = Play.tip('gwant', '옆으로 끌며 쪽지의 아이를 찾아 눌러요', 'side');
    stage.on = { idle: false, tap: () => true, get game() { return { Z, L, tap, pause, look: x => cam = Math.max(0, Math.min(W - w, x - w / 2)) }; }, down: (x, y) => { grab = { x: x - cam, y, cam, move: 0, t: stage.t }; vel = 0; return true; }, drag: x => { if (!grab) return; const d = x - stage.cam[0] - grab.x; grab.move = Math.max(grab.move, Math.abs(d)); const c = Math.max(0, Math.min(W - w, grab.cam - d * 1.15)); vel = vel * .6 + (c - cam) * 24; cam = c; Z.touch(); },
      drop: () => { const a = grab; grab = null; if (!a || a.move > 12 || Z.over || pause || Z.dying) return; vel = 0; const x = a.x + cam, q = L.filter(q => !q.got && Math.abs(q.x - x) < size * .46 && Math.abs(q.y - a.y) < size * .36).sort((p, q) => Math.hypot(p.x - x, p.y - a.y) - Math.hypot(q.x - x, q.y - a.y))[0]; if (q) tap(q); },
      tick: dt => { if (!grab) { cam = Math.max(0, Math.min(W - w, cam + vel * dt)); vel *= Math.exp(-dt * 4); } stage.cam = [Z.look = cam, 0]; if (Z.clock(dt)) return; for (const q of L) { if (q.got && q.got < 1) q.got = Math.min(1, q.got + dt * 2.4); q.jump = Math.max(0, q.jump - dt * 2); q.name = Math.max(0, q.name - dt); } if (pause) { if ((pause -= dt) <= 0) { pause = 0; deal(); } } else if (Z.begun) { idle += dt; const m = Math.max(8, 26 - set * 1.5); if (Z.fuse(1 - idle / m, cam + w / 2, H * .45, '숨어 버렸어요')) idle = 0; } },
      draw: g => { g.save(); const t = stage.t; for (const q of L) { if (q.got >= 1) continue; const x = q.x + Math.sin(t * .5 + q.ph) * 9 * k + (q.jump ? q.face * Math.sin(q.jump * Math.PI) * 34 * k : 0), y = q.y + Math.sin(t * .9 + q.ph) * 5 * k; if (x < cam - size || x > cam + w + size) continue; swim(g, art(q.c), x, y, size * q.z * (1 + q.got * .5), q.face, t * (1 + q.jump * 2) + q.ph, 1 - q.got); if (q.name) { g.globalAlpha = Math.min(1, q.name * 3); g.font = `700 ${15 * k}px ${Juice.face()}`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(28,58,68,.85)'; g.strokeText(nameOf(q.c), x, y - size * .4); g.fillStyle = '#fff'; g.fillText(nameOf(q.c), x, y - size * .4); g.globalAlpha = 1; } }
        for (const [x, y, z, p, id] of weeds) if (x > cam - z && x < cam + w + z) { g.save(); g.translate(x, y); g.rotate(Math.sin(t * .8 + p) * .035); Scenes.decor(g, id, z, { style: View.style }); g.restore(); }
        // 오래 못 찾으면 어느 쪽에 있는지 화살표로, 화면 안이면 동그라미로 알려 준다
        if (idle > 9 && !pause && Z.mode === 't') { const q = L.find(q => q.yes && !q.got); if (q) { const on = q.x > cam + 30 * k && q.x < cam + w - 30 * k, a = .55 + .4 * Math.sin(t * 6); g.globalAlpha = a; g.strokeStyle = g.fillStyle = '#ffe48a'; if (on) { if (idle > 14) { g.lineWidth = 5 * k; g.beginPath(); g.arc(q.x, q.y, size * .52, 0, TAU); g.stroke(); } } else { const s = q.x < cam ? -1 : 1, x = s < 0 ? cam + 26 * k : cam + w - 26 * k, y = H * .5; g.beginPath(); g.moveTo(x + s * 16 * k, y); g.lineTo(x - s * 10 * k, y - 20 * k); g.lineTo(x - s * 10 * k, y + 20 * k); g.fill(); } g.globalAlpha = 1; } }
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(cam + w * .3, H - 12 * k, w * .4, 4 * k); g.fillStyle = '#ffe48a'; g.fillRect(cam + w * .3 + w * .4 * cam / W, H - 12 * k, w * .4 / wide, 4 * k); g.restore(); } };
  }

  // ---------- 변이: 떼 속의 하나. 한 몸처럼 도는 형제들 사이에서 혼자 다르게 태어난 아이를 톡 ----------
  function shoal(Z) {
    Play.scene([0, 1, 3][Play.round('find') % 3]); const W = stage.W, H = stage.H, k = Math.min(W / 390, H / 620), L = []; let set = -1, d, A, B, age = 0, pause = 0, last, form = 0, fear = 0; const box = { t: sky() + 44 * k, b: H - 50 * k };
    function deal() { set++; const t = set < 3 ? 0 : set < 7 ? 1 : 2; do d = pick(ODD[R() < .3 && t ? t - 1 : t]); while (d === last); last = d; const key = JSON.stringify(d), base = { tail: 'half', ...d[0] }; A = spr(mk('a' + key, base)); B = spr(mk('b' + key, { ...base, ...d[1] })); const n = Math.min(12, 5 + set), at = R() * n | 0; form = set % 3; L.length = 0; for (let i = 0; i < n; i++) L.push({ odd: i === at, u: i / n * TAU, r: .55 + (i * .618 % 1) * .45, x: W / 2 + (R() - .5) * W, y: H * .5, face: 1, ph: R() * 9, got: 0, no: 0 }); age = 0; pause = 0; board(Z, [{ name: '혼자 다르게 태어난 아이는?' }]); }
    const size = () => (128 - Math.min(26, set * 2.4)) * k;
    function place(q, t) { const v = (.34 + Math.min(.42, set * .03)), a = t * v * (set % 2 ? -1 : 1) + q.u, cx = W / 2, cy = (box.t + box.b) / 2, rx = Fit.wide ? Math.min(W * .36, 300 * k) : W * .36, ry = (box.b - box.t) * .4; if (form === 0) return [cx + Math.cos(a) * rx * q.r, cy + Math.sin(a) * ry * (.35 + q.r * .65)]; if (form === 1) return [cx + Math.sin(a) * rx, cy + Math.sin(a * 2 + q.r * 3) * ry * .85 * q.r + (q.r - .78) * ry]; const x = ((t * v * .55 + q.u / TAU) % 1) * (W + 180 * k) - 90 * k; return [x, cy + (q.r - .775) / .225 * ry * .9 + Math.sin(t * 1.3 + q.u) * 16 * k]; }
    function tap(q) { Z.touch(); if (q.odd) { q.got = .01; Z.add(10 + Math.max(0, Math.round(10 - age * 2)) + Math.min(6, Z.run) * 2, q.x, q.y); board(Z, [{ im: B, name: d[2] }]); pause = .95; if (set % 3 === 2) Z.more(4); } else { q.no = .5; fear = 1; Z.bad(q.x, q.y, 2); } }
    deal(); Z.tip = Play.tip('gshoal', '혼자 다른 아이를 톡 눌러요', 'tap');
    stage.on = { idle: false, tap: () => true, get game() { return { Z, L, tap, pause }; }, down: (x, y) => { if (Z.over || pause || Z.dying) return true; const z = size(), q = L.filter(q => Math.abs(q.x - x) < z * .5 && Math.abs(q.y - y) < z * .4).sort((a, b) => (b.odd - a.odd) * (z * .3) + Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (q) tap(q); return true; },
      tick: dt => { if (Z.clock(dt)) return; fear = Math.max(0, fear - dt * 1.4); for (const q of L) { q.no = Math.max(0, q.no - dt); if (q.got) { q.got = Math.min(1, q.got + dt * 1.5); continue; } const [x, y] = place(q, stage.t), jump = Math.abs(x - q.x) > W * .8; const e = jump ? 1 : 1 - Math.exp(-dt * (pause ? 1.5 : 5)), dx = (x - q.x) * e; if (!jump && Math.abs(dx) > .12) q.face = Math.sign(dx); q.x += dx + (fear ? (q.x - W / 2) * dt * fear * 1.6 : 0); q.y += (y - q.y) * e; } if (pause) { if ((pause -= dt) <= 0) deal(); } else if (Z.begun || Z.mode === 't') { age += dt; const m = Math.max(2.4, 10 - set * .4); if (Z.fuse(1 - age / m, W / 2, H * .45, '떼가 지나갔어요')) { const q = L.find(q => q.odd); q.got = .01; board(Z, [{ im: B, name: d[2] }]); pause = 1.4; } } },
      draw: g => { g.save(); const z = size(); for (const q of [...L].sort((a, b) => a.odd - b.odd)) { if (pause && q.odd) { g.fillStyle = 'rgba(14,40,52,.55)'; g.fillRect(0, 0, W, H); } if (age > 5 && q.odd && !q.got && Z.mode === 't') { const r = z * .6, e = g.createRadialGradient(q.x, q.y, 4, q.x, q.y, r); e.addColorStop(0, `rgba(255,232,150,${.35 + .3 * Math.sin(stage.t * 6)})`); e.addColorStop(1, 'rgba(255,232,150,0)'); g.fillStyle = e; g.fillRect(q.x - r, q.y - r, r * 2, r * 2); } swim(g, q.odd ? B : A, q.x + (q.no ? Math.sin(q.no * 60) * 5 : 0), q.y, z * (1 + (q.got ? Math.sin(q.got * Math.PI) * .5 : 0)), q.face, stage.t * 1.3 + q.ph); } g.restore(); } };
  }

  // ---------- 물가의 생태: 야생 베타 크다 작다. 진짜 크기대로 나란히 선 야생 종을 먼저 보고, 하나씩 떠올려 견준다. 무리의 끝에는 알을 어디서 지키는지 묻는다 ----------
  // 먼저 보여 주지 않으면 이름도 모르는 종의 크기를 찍어야 했다. 이제는 답이 모두 앞에서 본 그림에 있다. 무리는 4, 5, 6, 8마리로 는다
  // 길이는 genes.js의 CM, 알은 MOUTHY(자료: compare/야생일곱, 야생나머지의 결정.md). 자료가 없는 미니마하캄은 뺐고, 차이가 작은 둘은 함께 묻지 않는다
  function size(Z) {
    const CM = Genes.CM, ids = Object.keys(CM).filter(x => x !== 'mm' && Genes.KIN.some(q => q[0] === x)), fish = lazyOf(id => BookArt.sample('wild:' + id)), ratio = (a, b) => Math.max(CM[a] / CM[b], CM[b] / CM[a]);
    Play.scene([0, 1, 3][Play.round('find') % 3]); const A = el('div', { class: 'gwild gone' }), B = el('div', { class: 'gwild gone' }), line = el('div', { class: 'gline' }), foot = el('div', { class: 'gtwo' }); Z.box.append(line, A, B, foot); let set = -1, D = [], at = 0, a = '', b = '', wait = 0, look = 0, egg = false, slow = 0, old = [];
    const place = id => { const h = Land.home && Land.home(id); return h ? `${h}에서 만나요` : ''; };
    // 그림의 빈 자리를 잘라 내, 그림의 폭이 곧 주둥이부터 꼬리 끝까지의 길이가 되게 한다
    const crop = lazyOf(id => { const s = View.snap(fish(id), 300, 200, { flare: .6 }), c = el('canvas', { width: s.width, height: s.height }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(s, 0, 0); const D = q.getImageData(0, 0, c.width, c.height).data; let l = c.width, r = 0, t = c.height, b = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (D[(y * c.width + x) * 4 + 3] > 40) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } return [c, l, t, Math.max(1, r - l + 1), Math.max(1, b - t + 1)]; });
    function pic(id, css = '') { const [c, l, t, w, h] = crop(id), e = el('canvas', { width: w, height: h, style: css }); e.getContext('2d').drawImage(c, l, t, w, h, 0, 0, w, h); return e; }
    const fill = (e, id, txt) => e.replaceChildren(pic(id), el('div', {}, el('b', {}, Genes.kinName(id)), el('span', { class: 'gcm' }, txt), el('small', {}, place(id)))), cm = n => `약 ${n}cm`;
    // 이웃한 둘의 크기가 far배 넘게 차이 나도록 잇는다. 앞 무리에 나온 종은 되도록 뺀다
    function chain(n, far) { let best = []; for (let i = 0; i < 60 && best.length < n; i++) { const pool = i < 30 ? ids.filter(x => !old.includes(x)) : ids, L = [pick(pool)]; while (L.length < n) { const O = pool.filter(x => !L.includes(x) && ratio(x, L[L.length - 1]) >= far); if (!O.length) break; L.push(pick(O)); } if (L.length > best.length) best = L; } return best; }
    function deal() {
      set++; const low = stage.h <= 480; D = chain(low ? Math.min(5, 4 + set) : [4, 5, 6, 8][Math.min(3, set)], Math.max(1.22, 1.6 - set * .1)); old = D; at = 0; wait = 0; look = D.length * 1.4; A.classList.add('gone'); B.classList.add('gone'); line.classList.remove('gone'); Z.box.classList.remove('told'); foot.className = 'gtwo'; foot.replaceChildren(el('button', { class: 'wide', onclick: () => { Z.touch(); ready(); } }, '다 봤어요')); board(Z, [{ name: '누가 크고 누가 작을까요?', say: '잘 봐 두세요. 곧 물어봐요' }]);
      const n = D.length, col = low ? n : 2, row = Math.ceil(n / col), w = (line.clientWidth - 8 * (col - 1)) / col - 14, h = (line.clientHeight - 8 * (row - 1)) / row - 48, u = Math.min(...D.map(id => { const c = crop(id); return Math.min(w / CM[id], h / (CM[id] * c[4] / c[3])); }));   /* 모두 같은 자로 그린다 */
      line.style.gridTemplateColumns = `repeat(${col},minmax(0,1fr))`; line.replaceChildren(...mix(D).map((id, i) => { const m = Genes.mouthy(fish(id)); return el('div', { style: `animation-delay:${i * .06}s` }, pic(id, `width:${CM[id] * u}px`), el('b', {}, Genes.kinName(id)), el('small', { class: m ? 'mouth' : '' }, (low ? '' : '알은 ') + (m ? '입속에' : '거품집에'))); }));
    }
    function ready() { if (look <= 0 || Z.over) return; look = 0; Sound.tap(); line.classList.add('gone'); B.classList.remove('gone'); ask(); }
    function ask() {
      at++; if (at > D.length) { Z.more(3); Juice.party(); deal(); return; }
      wait = slow = 0; Z.fuse(1); egg = at === D.length; A.classList.toggle('gone', egg); B.classList.toggle('one', egg); Z.box.classList.remove('told'); foot.className = 'gtwo';
      if (egg) { b = pick(D); fill(B, b, '알은 어디에?'); board(Z, [{ name: '아빠는 알을 어디서 지킬까요?' }]); foot.replaceChildren(el('button', { onclick: () => pickOne(0) }, '거품집'), el('button', { onclick: () => pickOne(1) }, '아빠 입속')); return; }
      a = D[at - 1]; b = D[at]; fill(A, a, at > 1 ? cm(CM[a]) : ''); fill(B, b, '?'); board(Z, [{ name: `${Genes.kinName(b)}, ${stage.h <= 480 ? '왼쪽' : '위'}보다 클까요?` }]); foot.replaceChildren(el('button', { onclick: () => pickOne(1) }, '더 커요'), el('button', { onclick: () => pickOne(0) }, '더 작아요'));
    }
    const right = () => egg ? +Genes.mouthy(fish(b)) : +(CM[b] > CM[a]);
    function pickOne(v) {
      if (Z.over || look > 0 || wait > 0 || Z.dying) return; Z.touch(); const truth = right(), ok = v === truth, [x, y] = Z.at(B); if (v >= 0) foot.children[egg ? v : 1 - v].classList.add(ok ? 'yes' : 'no'); show(truth);
      if (ok) Z.add(10 + Math.min(10, Z.run) * 2, x, y - 30, Z.run ? `${Z.run + 1}번 이어서` : ''); else if (v >= 0) Z.bad(x, y, 5); wait = ok ? 1.15 : 2;
    }
    function show(truth) { const t = B.querySelector('.gcm'); Z.box.classList.add('told'); if (egg) t.textContent = truth ? '아빠가 입에 물고 지켜요' : '물 위 거품집에서 지켜요'; else { const m = Math.max(CM[a], CM[b]); A.querySelector('canvas').style.transform = `scale(${CM[a] / m})`; B.querySelector('canvas').style.transform = `scale(${CM[b] / m})`; A.querySelector('.gcm').textContent = cm(CM[a]); t.textContent = cm(CM[b]); } }
    deal();
    stage.on = { idle: false, tap: () => true, down: () => true, get game() { return { Z, wait, look, D, pickOne, ready, truth: right() }; }, tick: dt => { if (Z.over) return; if (look > 0) { if ((look -= dt) <= 0) { look = 1; ready(); } return; } if (wait > 0 && !Z.dying) { if ((wait -= dt) <= 0) ask(); return; } if (Z.clock(dt)) return; const [x, y] = Z.at(B); slow += dt; if (Z.fuse(1 - slow / Math.max(4, 9 - set * .8), x, y, '늦었어요')) pickOne(-1); } };
  }

  // ---------- 마을의 옛이야기: 등불로 찾기. 깜깜한 물속을 비춰 이름난 꼬리 셋을 찾는다. 찾은 자리마다 등불이 켜져 물속이 밝아진다 ----------
  function lamp(Z) {
    Play.scene(3); const W = stage.W, H = stage.H, k = Math.min(W / 390, H / 620), size = 138 * k, L = [], lit = []; let set = -1, want = [], at = [W / 2, H * .55], on = null, hold = 0, pause = 0, idle = 0; const dark = el('canvas', {}), arts = new Map(), art = (a, p) => { const q = a[0] + p; if (!arts.has(q)) arts.set(q, spr(dye(a[0], p))); return arts.get(q); };
    function deal() { set++; const n = Math.min(3, 1 + set), all = T.tail.L; want = [pick(all)]; for (const a of mix(all)) if (want.length < n && !want.some(b => clash(a, b))) want.push(a); const rest = mix(all).filter(a => !want.some(b => a === b || clash(a, b))).slice(0, 4), N = Math.min(9, 5 + set), cols = 2, rows = Math.ceil(N / cols), P = mix(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, N); L.length = lit.length = 0; P.forEach((s, i) => L.push({ c: i < n ? want[i] : pick(rest.length ? rest : want), yes: i < n, im: null, p: pick(HUES), hx: ((s % cols) + .5 + (R() - .5) * .22) * W / cols, hy: sky() + ((s >> 1) + .5 + (R() - .5) * .3) * (H - sky() - 24 * k) / rows, x: W / 2, y: H / 2, face: R() < .5 ? 1 : -1, ph: R() * 9, got: 0, no: 0 })); for (const q of L) { q.im = art(q.c, q.p); q.x = q.hx; q.y = q.hy; } idle = 0; note(); }
    const note = () => board(Z, want.map(a => ({ im: art(a, 'orange'), name: nameOf(a), say: want.length < 2 ? a[1] : '', got: L.some(q => q.c === a && q.got) })));
    function found(q) { q.got = 1; lit.push(q); Z.add(14 + Math.max(0, Math.round(8 - idle)) + Math.min(5, Z.run) * 2, q.x, q.y, nameOf(q.c)); idle = 0; Sound.lantern && Sound.lantern(); note(); if (!L.some(a => a.yes && !a.got)) { pause = 1.1; Z.more(5 + set); Juice.party(); } }
    deal(); Z.tip = Play.tip('glamp', '손가락으로 비추고, 찾으면 잠깐 머물러요', 'drag');
    stage.on = { idle: false, tap: () => true, get game() { return { Z, L, pause, go: (x, y) => { at = [x, y]; Z.touch(); } }; }, down: (x, y) => { at = [x, y - 24 * k]; Z.touch(); return true; }, drag: (x, y) => { at = [x, y - 24 * k]; },
      tick: dt => { if (Z.clock(dt)) return; if (pause) { if ((pause -= dt) <= 0) { pause = 0; deal(); } return; } if (Z.begun) { idle += dt; if (Z.fuse(1 - idle / Math.max(5, 20 - set * 1.2), at[0], at[1], '등불이 가물거려요')) idle = 0; } let near = null; for (const q of L) { q.no = Math.max(0, q.no - dt); if (!q.got) { q.x += (q.hx + Math.sin(stage.t * .5 + q.ph) * 16 * k - q.x) * dt * 2; q.y += (q.hy + Math.sin(stage.t * .7 + q.ph) * 8 * k - q.y) * dt * 2; } const d = Math.hypot(q.x - at[0], q.y - at[1]); if (!q.got && d < size * .3 && (!near || d < near[1])) near = [q, d]; }
        if (Z.begun && near) { if (on !== near[0]) { on = near[0]; hold = 0; } if (!on.no) hold += dt; if (hold > .7) { hold = 0; if (on.yes) found(on); else { on.no = 2.2; Z.bad(on.x, on.y, 2, nameOf(on.c)); } } } else { on = null; hold = 0; } },
      draw: g => { g.save(); for (const q of L) swim(g, q.im, q.x, q.y, size, q.face, stage.t + q.ph);
        const s = .25, w = Math.ceil(W * s), h = Math.ceil(H * s); if (dark.width !== w || dark.height !== h) { dark.width = w; dark.height = h; } const c = dark.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.fillStyle = `rgba(6,14,38,${pause ? .35 : .965})`; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; const hole = (x, y, r, a) => { const q = c.createRadialGradient(x * s, y * s, r * s * .35, x * s, y * s, r * s); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect((x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s); }; for (const q of lit) hole(q.x, q.y, 116 * k, .92); hole(at[0], at[1], 104 * k, 1); g.imageSmoothingEnabled = true; g.drawImage(dark, 0, 0, W, H);
        for (const q of lit) { const r = 46 * k, e = g.createRadialGradient(q.x, q.y, 2, q.x, q.y, r * 2); e.addColorStop(0, 'rgba(255,214,120,.4)'); e.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = e; g.fillRect(q.x - r * 2, q.y - r * 2, r * 4, r * 4); }
        if (hold > .06) { g.lineWidth = 6 * k; g.lineCap = 'round'; g.strokeStyle = '#ffe48a'; g.beginPath(); g.arc(at[0], at[1], 58 * k, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, hold / .7)); g.stroke(); } if (idle > 11 && !pause && Z.mode === 't') { const q = L.find(q => q.yes && !q.got); if (q) { g.globalAlpha = .3 + .3 * Math.sin(stage.t * 5); g.fillStyle = '#ffe48a'; g.beginPath(); g.arc(q.x, q.y, 9 * k, 0, TAU); g.fill(); } } g.restore(); } };
  }
  const three = L => () => L.map(x => spr(typeof x === 'string' ? BookArt.sample(x) : mk('g' + JSON.stringify(x), x)));
  // 갈래마다: 놀이 이름, 판 만들기, 한 판의 초, 별 둘과 셋의 점수, 결과의 말, 결과 그림
  const GAMES = {
    tail: { name: '뜰채 휘두르기', heal: 6, run: scoop, span: 45, mark: { t: [250, 400], r: [100, 200] }, big: Z => `${Z.n}마리`, show: () => ['crown1', 'half1', 'spade1'].map(x => spr(dye('tail:' + x, 'orange'))) },
    shape: { name: '누구였을까', heal: 5, run: detect, span: 60, mark: { t: [180, 320], r: [200, 500] }, big: Z => `${Z.n}명`, show: three([{ pig: 'yellow', snout: 'long', tail: 'plakat' }, { pig: 'orange', iris: 'button', tail: 'plakat' }, { pig: 'clear', iris: 'albino', tail: 'plakat' }]) },
    color: { name: '휙휙 색 가르기', run: part, span: 45, mark: { t: [90, 220], r: [90, 280] }, big: Z => `${Z.n}마리`, show: three(['color:레드', 'color:옐로', 'finc:blue']) },
    shine: { name: '빛 짝 맞추기', run: pairs, span: 60, mark: { t: [350, 700], r: [400, 1200] }, big: Z => `짝 ${Z.n}쌍`, show: three(['color:스틸', 'color:터콰이즈', 'color:골드']) },
    pattern: { name: '숨은 베타 찾기', heal: 8, run: wanted, span: 60, mark: { t: [180, 480], r: [100, 350] }, big: Z => `${Z.n}마리`, show: three(['pat:koi', 'pat:marble', 'finp:dalm']) },
    mutation: { name: '떼 속의 하나', heal: 8, run: shoal, span: 45, mark: { t: [220, 430], r: [250, 480] }, big: Z => `${Z.n}마리`, show: three([{ tail: 'half', pig: 'red' }, { tail: 'crown', pig: 'orange' }, { tail: 'half', pig: 'red' }]) },
    nature: { name: '야생 베타 크다 작다', heal: 3, run: size, span: 35, mark: { t: [180, 400], r: [150, 450] }, big: Z => `${Z.n}문제`, show: () => ['im', 'ma', 'ru'].map(x => View.snap(BookArt.sample('wild:' + x), 176, 132, { flare: .7 })) },
    legend: { name: '등불로 찾기', heal: 8, run: lamp, span: 60, mark: { t: [300, 700], r: [200, 1000] }, big: Z => `${Z.n}마리`, show: () => ['veil1', 'crown1', 'rose1'].map(x => spr(dye('tail:' + x, 'yellow'))) } };
  const start = id => GAMES[id].run(session(id));
  return { play: start, pickGame: play, GAMES, T, ODD, SPAN, MARK, clash, others };
})();
