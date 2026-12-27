// 크게 보고 배우기(공부). 화면을 채운 큰 그림 두셋에서 고른다. 고르면 어디를 보면 되는지 한 줄로 알려 준다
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
    shape: { L: [['snout:long', '주둥이가 길어요', 'a', HEAD], ['snout:stub', '주둥이가 짧아요', 'a2', HEAD], ['brow:dome', '이마가 볼록해요', 'a2 b', HEAD, 0, 'brow'], ['brow:dip', '이마가 오목해요', 'a', HEAD, 0, 'brow'], ['iris:button', '눈이 온통 까매요', 'c', HEAD], ['iris:ring', '눈 둘레가 밝아요', 'd', HEAD], ['iris:speck', '눈에 얼룩이 있어요', 'c d', HEAD], ['iris:albino', '눈이 붉어요', 'e', HEAD], ['scale:pine', '비늘 가장자리가 진해요', 'f', SIDE], ['ear:d', '가슴지느러미가 아주 커요', 'g', SIDE], ['len:short', '몸이 짧고 통통해요', 'h', FULL], ['size:2', '몸이 아주 커요', 'i', FULL, 1], ['size:dwarf', '몸이 아주 작아요', 'j', FULL, 1]] },
    color: { L: [['color:레드', '빨간 몸', 'warm fblue fyel fpale'], ['color:오렌지', '주황 몸', 'warm yel'], ['color:옐로', '노란 몸', 'yel fyel'], ['color:화이트', '하얀 몸', 'pale fpale'], ['color:블랙', '까만 몸', 'dark'], ['color:멜라노', '빛까지 삼킨 새까만 몸', 'dark'], ['color:초콜릿', '갈색 몸', 'dark'], ['color:바이올렛', '보라 몸', 'vio'], ['finc:blue', '몸은 빨강, 지느러미는 파랑', 'fblue'], ['finc:yellow', '몸은 빨강, 지느러미는 노랑', 'fyel'], ['finc:white', '몸은 빨강, 지느러미는 하양', 'fpale'], ['finc:cello', '지느러미가 유리처럼 비쳐요', 'fpale']] },
    shine: { L: [['color:스틸', '회색빛이 도는 파랑', 'st pl'], ['color:로얄블루', '진한 파랑으로 빛나요', 'ro'], ['color:터콰이즈', '초록빛으로 빛나요', 'tu'], ['color:코퍼', '구릿빛으로 빛나요', 'co'], ['color:플래티넘', '하얗게 빛나요', 'pl'], ['color:골드', '금빛으로 빛나요', 'go co']] },
    nature: { pic: 1, hue: 0, L: [['daphnia', '몸이 동글고 톡톡 튀어 다녀요', 'a'], ['strider', '긴 다리로 물 위에 서요', 'b'], ['duckweed', '동글동글한 잎이 물에 떠요', 'c'], ['tadpole', '까만 머리에 꼬리만 달렸어요', 'd'], ['ricefish', '은빛의 작은 물고기예요', 'fish'], ['hornwort', '가는 잎이 층층이 났어요', 'e'], ['shrimp', '수염이 길고 등이 굽었어요', 'f'], ['snail', '동그란 집을 지고 다녀요', 'g'], ['bloodworm', '마디가 있고 꿈틀꿈틀 헤엄쳐요', 'worm'], ['treefrog', '초록 몸으로 잎에 앉아요', 'h'], ['dragonfly', '얇은 날개가 네 장이에요', 'i'], ['firefly', '꽁무니에 불을 켜요', 'j'], ['fry', '갓 태어나 배가 볼록해요', 'fish'], ['snakehead', '얼룩덜룩하고 몸이 길어요', 'fish'], ['worm', '붉고 가느다란 몸이 뭉쳐 있어요', 'worm'], ['crab', '집게발이 둘이에요', 'k']] },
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
    function leave() {
      if (!score) { end(); Home.enter(); return; }   // 하나도 못 맞히면 하루의 칸을 쓰지 않는다
      end(); const s = S(), star = score >= M[1] ? 3 : score >= M[0] ? 2 : 1, best = Play.keep(id, mode, score, star), top1 = Play.best(id, mode).best, first = !s.today['find-' + id], was = Core.studyLevel(id), up = first ? Core.learn(id, 1 + star) : 0, lv = Core.studyLevel(id); s.today['find-' + id] = 1; Core.save(); Home.enter(); if (up) setTimeout(() => Sound.learn(), 500);
      const c = el('canvas', { width: 660, height: 300, style: 'width:100%;display:block' }), g = c.getContext('2d'); g.imageSmoothingEnabled = !px(); View.water('field')(g, 660, 300); const P = odd ? [ODD[0][0], ODD[1][5], ODD[2][0]].map((d, i) => mk('r' + i, { tail: 'half', ...d[0], ...d[1] })) : top.L.slice(0, 5).filter((_, i) => i % 2 === 0).map(a => top.pic ? a[0] : BookArt.sample(a[0])); P.forEach((f, i) => {
        const x = 20 + i * 210; if (id !== 'shape') return g.drawImage(top && top.pic ? critter(f, 200, 150) : View.snap(f, 132, 99, { flare: 1 }), x, 70, 200, 150);
        g.save(); g.beginPath(); g.roundRect(x, 70, 200, 150, px() ? 0 : 20); g.clip(); g.fillStyle = '#dcece9'; g.fillRect(x, 70, 200, 150); g.drawImage(art({ f, zoom: HEAD }, 200, 150), x, 70, 200, 150); g.restore();   // 얼굴만 크게 볼 때는 문제처럼 작은 카드에 넣는다
      });
      Play.result({ name: info.name, pic: c, star, big: `${right}문제 · ${score}점`, best, top: top1 + '점', goal: [score, M, '점', top1], paid: up || first && was < 4, again: () => play(id), done: () => first && Home.spend(1), line: Play.pips(lv, up), more: up ? el('details', { class: 'pmore' }, el('summary', {}, `새로 알게 된 것${!info.keys.length ? '' : up === 4 ? ' · 숨은 유전자가 보여요' : up === 3 ? ' · 새끼 확률이 보여요' : ''}`), info.levels.slice(was, up).map(x => el('p', {}, x))) : null });
    }
  }
  return { play, T, ODD, SPAN, MARK, clash, others };
})();
