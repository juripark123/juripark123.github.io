// 구애 춤. 암컷이 헤엄치며 흘리는 하트를 따라가 줍는다. 칸이 찰 때마다 둘이 지느러미를 활짝 편다. 건너뛰어도 교배는 똑같이 할 수 있다
// 춤사위는 실제 베타의 구애 행동에서 가져왔다: 나란히 헤엄치기, 둥글게 돌기, 옆으로 서서 지느러미 펴기, 거품집으로 이끌기(Animals 2021, 11, 786의 행동 목록). 성격마다 나눠 준 것과 점수는 게임의 표현이다
// S.dance: 가장 많이 받은 하트(예전 그대로). S.duet = { lv: 단, n: 춘 횟수, got: { 암컷 성격: 배운 마무리 자세 1~2 }, full: 다 배운 날 }. 없어도 열린다
const Dance = (() => {
  const TAU = Math.PI * 2, STEPS = 6, TOP = 12, EACH = 40, ALL = 400; let spot = null;
  const S = () => Core.S, D = () => S().duet || { lv: 0, n: 0, got: {} }, lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = Math.max(0, Math.min(1, k)), k * k * (3 - 2 * k));
  // 춤사위. u가 0에서 1로 가는 동안의 자리(가운데가 0, 끝이 1). s는 왼쪽이나 오른쪽부터
  const WAY = {
    side: (u, s) => [s * lerp(-.95, .95, soft(u)), .55 * Math.sin(u * TAU)],                                  // 나란히
    zig: (u, s) => { const q = u * 4, i = Math.min(3, q | 0), k = soft((q - i) * 1.25); return [s * lerp(-.9 + i * .45, -.45 + i * .45, k), lerp(i % 2 ? -.5 : .5, i % 2 ? .5 : -.5, k)]; },   // 지그재그
    ring: (u, s) => [s * .72 * Math.cos(u * TAU + Math.PI), .68 * Math.sin(u * TAU)],                 // 둥글게
    hide: (u, s) => { const P = [[-.8, .7], [.7, .5], [-.5, -.6], [.8, -.8]], q = u * 3, i = Math.min(2, q | 0), k = soft((q - i) * 2.2); return [s * lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; },   // 훌쩍 갔다가 기다리기
    nest: (u, s) => [s * .75 * Math.sin(u * Math.PI * 1.5), lerp(.9, -1, soft(u))],                              // 거품집 쪽으로 이끌기
  };
  const LONG = { side: 3.4, zig: 5, ring: 4.7, hide: 4.2, nest: 3.6 };                                         // 춤사위 하나의 초
  // 암컷의 성격마다 춤의 차례, 빠르기, 마무리 자세 둘이 다르다
  const MOOD = {
    calm: { go: ['side', 'side', 'ring', 'nest', 'side', 'ring'], fast: .86, end: ['skirt', 'dress'] },
    curious: { go: ['zig', 'side', 'zig', 'ring', 'nest', 'zig'], fast: 1, end: ['back', 'spin'] },
    shy: { go: ['hide', 'side', 'hide', 'nest', 'hide', 'ring'], fast: .95, end: ['moon', 'bow'] },
    brave: { go: ['ring', 'zig', 'ring', 'nest', 'side', 'ring'], fast: 1.14, end: ['comet', 'front'] },
    glut: { go: ['side', 'hide', 'ring', 'side', 'nest', 'zig'], fast: .92, end: ['full', 'lift'] } };
  const mood = f => MOOD[f.temper] || MOOD.calm, count = () => Object.values(D().got).reduce((a, b) => a + b, 0), total = Object.keys(MOOD).length * 2, isNew = f => (D().got[f.temper] || 0) < 2;
  // 하트가 셋, 다섯이면 고를 새끼가 하나씩 는다. 여섯이면 그 가운데 하나가 고른 부모를 닮는다. 멜라노 암컷은 새끼가 둘뿐이라 수는 늘지 않는다
  const more = (ok, few) => few ? 0 : ok >= 5 ? 2 : ok >= 3 ? 1 : 0, prize = few => few ? { 6: ['card', '닮은 새끼'] } : { 3: ['fry', '새끼 +1'], 5: ['fry', '+1'], 6: ['card', '닮은 새끼'] };
  // 하트 여섯 칸과 그 밑에 달린 상. 추기 전, 추는 동안, 끝난 뒤에 같은 것을 보인다. set(찬 칸, 다음 칸이 찬 만큼 0~1)
  function ladder(few) {
    const P = prize(few), L = Array.from({ length: STEPS }, (_, j) => { const w = P[j + 1], top = el('span', { class: 'full' }, icon('heart')); return { top, e: el('div', { class: 'dstep' + (w ? ' gift' : '') }, el('span', { class: 'dheart' }, icon('heart'), top), w ? el('small', {}, pict(w[0]), w[1]) : null) }; }), box = el('div', { class: 'dladder', role: 'img' }, L.map(x => x.e)); let was = -1;
    const set = (ok, part = 0) => { L.forEach((x, j) => { x.top.style.clipPath = `inset(${(1 - (j < ok ? 1 : j === ok ? Math.min(1, part) * .86 : 0)) * 100}% 0 0)`; x.e.classList.toggle('on', j < ok); if (was >= 0 && j < ok && j >= was) { x.e.classList.remove('pop'); void x.e.offsetWidth; x.e.classList.add('pop'); } }); was = ok; box.setAttribute('aria-label', `하트 ${ok} / ${STEPS}. ${few ? '' : '셋이면 고를 새끼 하나, 다섯이면 하나 더, '}여섯이면 닮은 새끼`); }; set(0); return { el: box, set };
  }

  // 암컷이 헤엄치며 하트를 흘리고, 수컷은 끌려다니며 줍는다. 주운 만큼 위의 칸이 찬다. 손은 떼도 되고 다시 대도 된다
  // 첫 줄은 미리 놓여 있고 손을 댈 때까지 기다린다. 그림 손이 그 길을 따라가 보여 준다
  const DOTS = 9, BIG = 2, FILL = 8, LIFE = 1.9, OPEN = .5;                                                  // 한 춤사위의 하트, 마지막 큰 하트의 몫, 한 칸을 채우는 수, 하트가 떠 있는 초, 피는 데 걸리는 초(바로 뒤에 붙지 않고 조금 떨어져 따라가게)
  function play(a, b, done) {
    Home.arena(a, .4); const W = stage.W, H = stage.H, k = (stage.u || stage.w) / 390, px = View.style === 'px', cx = W / 2, cy = H * .57, rx = Math.min(W * .33, 230 * k), ry = Math.min(H * .23, 190 * k), M = mood(b), few = Genes.frail(a) || Genes.frail(b), lv = Math.min(TOP, D().lv || 0), R = 25 * k, life = LIFE * (1 - lv * .05);
    let i = -1, ok = 0, sum = 0, got = 0, over = false, love = [], dots = [], pose = 0, t = 0, long = 0, wait = false, fan = 0, turn = 1, chain = 0, rest = 0, born = 0, path = [], full = null, side = 1;
    stage.me.x = W * .24; stage.me.y = cy; stage.other = { f: b, x: W * .72, y: cy, vx: 0, vy: 0, face: -1, near: 1, flare: 0, full: .2, ph: 4, tagUp: 1 }; stage.brisk = 1;
    const up = ladder(few), say = el('div', { class: 'psay dancesay' }, '하트를 따라 끌어요'), hand = el('img', { class: 'dancehand', src: `art/ui/${View.style}-hand.webp`, alt: '', draggable: 'false', 'aria-hidden': 'true' });
    const clean = () => { stage.on = {}; stage.other = null; stage.me.tagUp = 0; stage.goal = null; stage.flaring = 0; stage.brisk = 0; spot = null; say.remove(); hand.remove(); }, quit = async () => { if (over) return; over = true; clean(); done(await ask('춤을 그만둘까요?', '춤 없이도 교배할 수 있어요.', '춤 없이 교배하기', '교배 안 하기') ? 0 : -1); };
    $('#ui').replaceChildren(el('div', { class: 'phud dancehud' }, up.el, el('button', { class: 'round', 'aria-label': '그만하기', onclick: quit }, icon('x'))), say, hand);
    const at = u => { const p = WAY[M.go[i]](u, turn); return [cx + p[0] * rx, cy + p[1] * ry]; };
    // 길을 같은 간격으로 나눠 하트 자리를 정한다. [길에서의 때, x, y]
    const lay = () => { const P = [], N = 90; let L = 0, o = at(0); for (let j = 0; j <= N; j++) { const q = at(j / N); L += Math.hypot(q[0] - o[0], q[1] - o[1]); P.push([j / N, L, q]); o = q; } return Array.from({ length: DOTS }, (_, j) => { const z = P.find(x => x[1] >= L * (j + .6) / (DOTS - .4) - .01) || P[N]; return [z[0], ...z[2]]; }); };
    const drop = (j, a = life) => dots.push({ x: path[j][1], y: path[j][2], n: j === DOTS - 1 ? BIG : 1, a, s: 0, i });
    const next = () => { i++; if (i >= STEPS) return bow(); turn = i ? -turn : 1; const v = M.fast * (1 + lv * .07) * (1 + i * .04); t = 0; born = 0; got = 0; long = LONG[M.go[i]] * 1.12 / v; path = lay(); if (i === 1 && (D().n || 0) < 2) { say.textContent = '앞서가는 암컷을 따라 하트를 주워요'; say.classList.remove('off'); } if (!i) { wait = true; for (; born < DOTS; born++) drop(born, 1e9); } };
    const bow = () => { pose = 1.7; dots = []; spot = null; ok >= 4 ? Sound.good() : Sound.pop(); };
    const puff = (n, x = (stage.me.x + stage.other.x) / 2, y = Math.min(stage.me.y, stage.other.y) - 30 * k) => { for (let j = 0; j < n; j++) love.push({ x: x + (Math.random() - .5) * 70 * k, y, v: 24 + Math.random() * 30, a: 1, s: .55 + Math.random() * .5, p: Math.random() * 6 }); };
    const take = d => {
      d.got = 1; sum += d.n; got += d.n; chain++; love.push({ x: d.x, y: d.y, v: 60, a: .8, s: .5 * d.n, p: 0 }); Sound.glow(Math.min(9, chain - 1)); Sound.buzz(8); const was = ok; ok = Math.min(STEPS, sum / FILL | 0); up.set(ok, sum % FILL / FILL);
      if (ok > was) { fan = .7; puff(5); Sound.love(); Sound.buzz(20); } if (ok >= STEPS) { full = .8; dots = []; } };
    stage.on = { idle: false, tap: () => true,
      tick: dt => {
        if (over) return; const o = stage.other, m = stage.me; if (!o) return; const down = !!stage.goal; { const top = o.y - m.y; if (Math.abs(top) > 14 * k) side = top < 0 ? 1 : 0; o.tagUp = fan > 0 || pose ? 2 : side; m.tagUp = 1 - side; }   /* 위에 있는 아이는 이름표도 위로. 둘이 엇갈려도 이름이 바뀌어 보이지 않게 */
        const to = (x, y, v0) => { const dx = x - o.x, dy = y - o.y, L = Math.hypot(dx, dy) || 1, v = Math.min(v0 * k, L * 7); o.vx += (dx / L * v - o.vx) * Math.min(1, dt * 10); o.vy += (dy / L * v - o.vy) * Math.min(1, dt * 10); o.x += o.vx * dt; o.y += o.vy * dt; if (Math.abs(o.vx) > 34 * k) o.face = Math.sign(o.vx); };
        fan = Math.max(0, fan - dt); stage.flaring = fan > 0 || pose ? 1 : 0; o.flare += ((fan > 0 || pose ? .9 : 0) - o.flare) * Math.min(1, dt * 8);
        if (pose) { pose -= dt; to(cx + 74 * k, cy, 260); o.face = -1; stage.goal = null; if (Math.abs(m.x - cx + 74 * k) > 8) { const e = 1 - Math.exp(-dt * 4); m.x += (cx - 74 * k - m.x) * e; m.y += (cy - m.y) * e; } m.face = 1; if (Math.random() < dt * (2 + ok * 2)) puff(1); if (pose <= 0) { over = true; clean(); finish(a, b, ok, few, done); } return; }
        if (full !== null) { full -= dt; to(o.x, o.y, 0); if (full <= 0) bow(); return; }
        if (i < 0) next();
        const p = stage.mouth(), q0 = p[0] - m.x, q1 = p[1] - m.y;
        for (const d of dots) { if (d.got) continue; d.s = Math.min(1, d.s + dt / OPEN); if (!wait) d.a -= dt; const c = Math.max(0, Math.min(1, ((d.x - m.x) * q0 + (d.y - m.y) * q1) / (q0 * q0 + q1 * q1 || 1))); if ((!wait || down) && d.s >= 1 && Math.hypot(m.x + q0 * c - d.x, m.y + q1 * c - d.y) < R) { take(d); if (full !== null) return; } else if (d.a <= 0) { d.got = 1; chain = 0; } }   // 입만이 아니라 앞몸에 닿아도 줍는다
        dots = dots.filter(d => !d.got); { const d = dots.find(d => d.s >= 1); spot = d ? [d.x, d.y] : null; }
        if (wait) {                                                // 첫 줄: 암컷은 길 끝에서 기다리고, 그림 손이 길을 보여 준다
          const e = path[DOTS - 1]; to(Math.min(W - 70 * k, e[1] + 30 * k), e[2] - 100 * k, 300); if (Math.abs(o.vx) < 34 * k) o.face = -1;
          if (down) { wait = false; hand.remove(); t = long; for (const d of dots) d.a = life + 2; } return;
        }
        if (rest > 0) { rest -= dt; to(o.x, o.y, 0); if (rest <= 0) next(); return; }
        t += dt; const u = Math.min(1, t / long); if (i) { const g = at(u); to(g[0], g[1], 760); while (born < DOTS && path[born][0] <= u) drop(born++); if (Math.abs(o.vx) < 20 * k && u > .1) o.face = m.x < o.x ? -1 : 1; }
        if (u >= 1 && born >= DOTS && !dots.length) { if (got >= DOTS - 1 + BIG) { fan = .7; puff(8); Sound.good(); } say.classList.add('off'); rest = .35; }
      },
      draw: (g, dt) => {
        for (const d of dots) { const z = (.3 + .7 * d.s * d.s) * (d.n > 1 ? 1.5 : .86) * (1 + .06 * Math.sin(stage.t * 5 + d.x)); g.save(); g.globalAlpha = Math.min(1, d.a * 1.4) * (d.s < 1 ? .55 : 1); g.fillStyle = px ? 'rgba(255,255,255,.55)' : 'rgba(255,250,235,.5)'; g.beginPath(); g.arc(d.x, d.y, 17 * k * z, 0, TAU); g.fill(); heart(g, d.x, d.y, z); g.restore(); }
        if (wait && path.length) { const q = stage.t * .42 % 1, c = Math.min(1, q * 1.25) * (DOTS - 1), j = Math.min(DOTS - 2, c | 0), f = c - j, x = path[j][1] + (path[j + 1][1] - path[j][1]) * f, y = path[j][2] + (path[j + 1][2] - path[j][2]) * f; hand.style.transform = `translate(${x - stage.cam[0]}px,${y - stage.cam[1]}px)`; hand.style.opacity = q < .06 ? q / .06 : q > .9 ? (1 - q) / .1 : 1; }
        for (const h of love) { h.y -= h.v * dt; h.x += Math.sin(stage.t * 3 + h.p) * 12 * dt; h.a -= dt * .8; if (h.a <= 0) continue; g.save(); g.globalAlpha = Math.min(1, h.a * 1.5); heart(g, h.x, h.y, h.s); g.restore(); } love = love.filter(h => h.a > 0);
      } };
    const heart = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s * k, s * k); Pics.draw(g, 'heart2', 27); g.restore(); };
    Dance.peek = () => ({ i, ok, sum, wait, dots, lv, pose, chain, her: [stage.other && stage.other.x, stage.other && stage.other.y] });
  }

  // 둘이 함께 잡은 마무리 자세. 수컷은 오른쪽을, 암컷은 왼쪽을 본다
  function duo(a, b, id, w = 330, h = 170) {
    const d = Math.min(2, window.devicePixelRatio || 1), c = el('canvas', { class: 'pic', width: w * d, height: h * d, role: 'img', 'aria-label': `${nameOfFish(a)}, ${nameOfFish(b)}의 ${Strike.POSE[id].name}` }), g = c.getContext('2d'); g.scale(d, d); Strike.cloth(a)(g, w, h); g.imageSmoothingEnabled = View.style !== 'px';
    const q = w * .54; g.drawImage(View.posed(a, q, h - 8, id, 1, { dir: 1 }), 2, 4, q, h - 8); g.drawImage(View.posed(b, q * .9, h - 34, id, 1, { dir: -1 }), w - q * .9 - 2, 22, q * .9, h - 34); return c;
  }
  // 춤이 끝난 뒤. 배운 자세와 받을 것을 보이고, 하트 여섯이면 닮을 부모를 고른다
  function finish(a, b, ok, few, done) {
    const s = S(), d = s.duet = { lv: 0, n: 0, got: {}, ...s.duet }, had = d.got[b.temper] || 0, M = mood(b), fresh = ok >= 4 && !had || ok >= 6 && had === 1; let coin = 0;
    d.n++; if (ok >= 5) d.lv = Math.min(TOP, d.lv + 1); else if (ok < 3) d.lv = Math.max(0, d.lv - 1); if (fresh) { d.got[b.temper] = had + 1; coin = EACH; if (count() >= total && !d.full) { d.full = s.day; coin += ALL; } s.coin += coin; } Core.save();
    const id = M.end[Math.max(0, (fresh ? had + 1 : ok >= 6 ? had : Math.min(1, had)) - 1)], like = ok >= STEPS; let who = '', p = null; const end = ladder(few); end.set(ok);
    const pick = (x, t) => el('button', { type: 'button', class: 'tile dancepick', 'aria-label': `${t} ${nameOfFish(x)} 닮은 새끼`, onclick: () => { who = x === a ? 'a' : 'b'; Sound.love(); p.close(); } }, el('span', { class: 'face' }, el('div', { class: 'tank' }, View.picture(x, 160, 110))), el('b', {}, `${t} 닮게`));
    const got = [coin ? el('span', { class: 'pgot1' }, '새 자세', pict('coin'), el('b', {}, `+${coin}`)) : null].filter(Boolean);
    p = sheet(ok >= 4 ? `${Strike.POSE[id].name}` : '구애 춤', [ok >= 4 ? el('div', { class: 'tank pop danceduo' }, duo(a, b, id)) : null, end.el, like ? el('div', { class: 'kids' }, el('b', {}, '새끼 하나는 누구를 닮을까요?'), el('div', { class: 'tiles c2' }, pick(a, '아빠'), pick(b, '엄마'))) : null, ok < STEPS ? (n => el('p', { class: 'row dancenext' }, `하트 ${n - ok}개 더 모으면`, pict(prize(few)[n][0]), el('b', {}, prize(few)[n][1].replace(/^\+/, '새끼 +'))))(+Object.keys(prize(few)).find(n => n > ok)) : null, got.length ? el('div', { class: 'row danceget' }, got) : null,
      el('p', { class: 'row danceset' }, pict('star'), '마무리 자세', el('b', {}, `${count()}/${total}`), ok < 4 && isNew(b) ? [el('span', { class: 'muted' }, '하트 넷이면'), pict('coin'), el('b', {}, `+${EACH}`)] : null, ok >= 5 && d.lv ? el('span', { class: 'muted' }, '다음은 조금 더 빨라요') : null)],
      { foot: like ? null : [btn('알 받으러 가기', () => p.close(), 'wide')], onclose: () => done(ok, who || (Math.random() < .5 ? 'a' : 'b')) }); fresh ? Sound.big() : Sound.win(ok >= 6 ? 3 : ok >= 3 ? 2 : 1);
  }
  // 눈에 잘 띄는 자리일수록 무겁게 친다
  const SEE = { pig: 5, pat: 4, tail: 5, finc: 3, finp: 2, scale: 2, met: 2, bl: 2, dbl: 3, ear: 2 }, like = (k, f) => { const x = Genes.traits(k), y = Genes.traits(f); return Object.keys(y).reduce((n, q) => n + (x[q] === y[q] ? SEE[q] || 1 : 0), 0); };
  // 막 태어난 떼에 춤의 보람을 더한다. 유전 규칙은 그대로다. 닮은 새끼도 같은 규칙으로 여럿을 뽑아 그 가운데 가장 닮은 하나다
  function bless(n, a, b, ok, who) {
    const few = Genes.frail(a) || Genes.frail(b), m = more(ok, few), add = m ? Core.litter(a, b, m) : []; let best = null;
    if (ok >= STEPS) { const f = who === 'b' ? b : a; best = Core.litter(a, b, few ? 8 : 24).map(k => [like(k, f), k]).sort((x, y) => y[0] - x[0])[0][1]; if (few) { const i = n.kids.findIndex(k => !k.novel); if (i < 0) best = null; else n.kids.splice(i, 1); } else add.pop(); if (best) { n.kids.unshift(best); n.duet = { id: best.id, who: f === a ? '아빠' : '엄마' }; } }
    n.kids.push(...add); return m;
  }
  const mark = (n, k) => n.duet && n.duet.id === k.id ? el('small', { class: 'duetkid' }, icon('heart'), `${n.duet.who} 닮음`) : null;
  const gain = ok => ok >= 6 ? 12 : ok >= 4 ? 8 : ok >= 2 ? 3 : 0;   // 하트 둘부터 치어 떼가 커진다(예전 그대로)
  // 교배 창의 단추. 무엇을 받는지와, 이 암컷에게서 배울 자세가 남았는지
  const chip = (a, b, fn) => { const few = Genes.frail(a) || Genes.frail(b); return el('button', { type: 'button', class: 'bchip dancechip', 'aria-label': `구애 춤 추고 교배하기. ${few ? '' : '고를 새끼 둘까지 더, '}닮은 새끼 고르기${isNew(b) ? '. 새 마무리 자세를 배워요' : ''}`, onclick: fn }, pict('breed'), el('b', {}, '구애 춤'), few ? null : el('span', {}, pict('fry'), '새끼 +2'), el('span', {}, icon('heart'), '닮은 새끼'), isNew(b) ? el('i', { class: 'tier t4' }, '새 자세') : null); };
  return { play, duo, gain, bless, mark, chip, count, STEPS, MOOD, WAY, at: () => spot };
})();
