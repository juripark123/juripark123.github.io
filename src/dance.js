// 구애 춤. 암컷이 이끄는 대로 곁에서 헤엄치고, 암컷이 멈춰 나를 보면 손을 떼어 지느러미를 활짝 편다. 건너뛰어도 교배는 똑같이 할 수 있다
// 춤사위는 실제 베타의 구애 행동에서 가져왔다: 나란히 헤엄치기, 둥글게 돌기, 옆으로 서서 지느러미 펴기, 거품집으로 이끌기(Animals 2021, 11, 786의 행동 목록). 성격마다 나눠 준 것과 점수는 게임의 표현이다
// S.dance: 가장 많이 받은 하트(예전 그대로). S.duet = { lv: 단, n: 춘 횟수, got: { 암컷 성격: 배운 마무리 자세 1~2 }, full: 다 배운 날 }. 없어도 열린다
const Dance = (() => {
  const TAU = Math.PI * 2, STEPS = 6, TOP = 12, NEED = .55, EACH = 40, ALL = 400; let spot = null, now = null;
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
  // 암컷의 성격마다 춤의 차례, 빠르기, 나를 보는 시간, 마무리 자세 둘이 다르다
  const MOOD = {
    calm: { go: ['side', 'side', 'ring', 'nest', 'side', 'ring'], fast: .86, look: 1.15, end: ['skirt', 'dress'] },
    curious: { go: ['zig', 'side', 'zig', 'ring', 'nest', 'zig'], fast: 1, look: 1, end: ['back', 'spin'] },
    shy: { go: ['hide', 'side', 'hide', 'nest', 'hide', 'ring'], fast: .95, look: .82, end: ['moon', 'bow'] },
    brave: { go: ['ring', 'zig', 'ring', 'nest', 'side', 'ring'], fast: 1.14, look: 1, end: ['comet', 'front'] },
    glut: { go: ['side', 'hide', 'ring', 'side', 'nest', 'zig'], fast: .92, look: 1, end: ['full', 'lift'] } };
  const mood = f => MOOD[f.temper] || MOOD.calm, count = () => Object.values(D().got).reduce((a, b) => a + b, 0), total = Object.keys(MOOD).length * 2, isNew = f => (D().got[f.temper] || 0) < 2;
  const hearts = ok => el('span', { class: 'dancehearts', role: 'img', 'aria-label': `하트 ${ok} / ${STEPS}` }, Array.from({ length: STEPS }, (_, j) => { const h = icon('heart'); if (j < ok) h.classList.add('on'); return h; }));
  // 하트가 셋, 다섯이면 고를 새끼가 하나씩 는다. 여섯이면 그 가운데 하나가 고른 부모를 닮는다. 멜라노 암컷은 새끼가 둘뿐이라 수는 늘지 않는다
  const more = (ok, few) => few ? 0 : ok >= 5 ? 2 : ok >= 3 ? 1 : 0, prize = few => [...(few ? [] : [{ at: 3, ic: 'fry', n: 1 }, { at: 5, ic: 'fry', n: 1 }]), { at: 6, L: [['card', 1, 'like']] }].map(s => ({ ...s, left: '' }));

  function play(a, b, done) {
    Home.arena(a, .4); const W = stage.W, H = stage.H, k = (stage.u || stage.w) / 390, px = View.style === 'px', cx = W / 2, cy = H * .56, rx = Math.min(W * .3, 210 * k), ry = Math.min(H * .19, 150 * k), M = mood(b), few = Genes.frail(a) || Genes.frail(b), lv = Math.min(TOP, D().lv || 0), R = 54 * k;
    let i = -1, ok = 0, over = false, love = [], pose = 0, t = 0, long = 0, near = 0, look = 0, wait = 0, won = 0, fan = 0, turn = 1, held = 0, streak = 0, rest = .7, goal = null, hit = 0, mark = -1;
    stage.me.x = W * .3; stage.other = { f: b, x: W * .72, y: cy, vx: 0, vy: 0, face: -1, near: 1, flare: 0, full: .2, ph: 4, tagUp: 1 }; stage.brisk = 1;
    const clean = () => { stage.on = {}; stage.other = null; stage.goal = null; stage.flaring = 0; stage.brisk = 0; spot = now = null; }, quit = () => { if (over) return; over = true; clean(); done(0); };
    const left = el('div', { class: 'pleft' }), mid = el('div', { class: 'dancetop' }); $('#ui').replaceChildren(el('div', { class: 'phud' }, left, mid, el('button', { class: 'round', 'aria-label': '그만하기', onclick: quit }, icon('x')))); const gain = Reward.show({ host: left }).steps(prize(few));
    const say = () => mid.replaceChildren(el('b', {}, `${lv + 1}단`), hearts(ok)); say(); Play.tip('duet', '빛을 따라 끌고, 멈추면 손을 떼요', 'drag');
    const at = u => { const p = WAY[M.go[i]](u, turn); return [cx + p[0] * rx, cy + p[1] * ry]; };
    const next = () => { i++; if (i >= STEPS) { goal = null; spot = now = null; pose = 1.7; ok >= 4 ? Sound.good() : Sound.pop(); return; } turn = i % 2 ? -turn : Math.random() < .5 ? -1 : 1; const v = M.fast * (1 + lv * .05) * (1 + i * .04); t = 0; long = LONG[M.go[i]] / v; near = 0; won = 0; look = 0; hit = 0; mark = -1; wait = Math.max(.5, M.look * (1.12 - lv * .055)); goal = at(0); };
    const puff = n => { for (let j = 0; j < n; j++) love.push({ x: (stage.me.x + stage.other.x) / 2 + (Math.random() - .5) * 70 * k, y: Math.min(stage.me.y, stage.other.y) - 30 * k, v: 24 + Math.random() * 30, a: 1, s: .7 + Math.random() * .6, p: Math.random() * 6 }); };
    const end = win => { hit = win ? 1 : -1; look = 0; rest = win ? .62 : .4; if (win) { ok++; streak++; fan = .62; puff(4); Sound.love(); Sound.glow(Math.min(9, streak + 3)); Sound.buzz(18); say(); gain.set(ok, ''); } else { streak = 0; Sound.tap(); } goal = null; spot = now = null; };
    stage.on = { idle: false, tap: () => true,
      tick: dt => {
        if (over) return; const o = stage.other, m = stage.me; if (!o) return; const down = !!stage.goal; o.tagUp = look > 0 && won || fan > 0 || pose ? 2 : 1;   /* 이름표는 위로. 하트가 뜨는 동안은 자리를 비켜 준다 */
        const to = (x, y, v0) => { const dx = x - o.x, dy = y - o.y, L = Math.hypot(dx, dy) || 1, v = Math.min(v0 * k, L * 7); o.vx += (dx / L * v - o.vx) * Math.min(1, dt * 10); o.vy += (dy / L * v - o.vy) * Math.min(1, dt * 10); o.x += o.vx * dt; o.y += o.vy * dt; };
        fan = Math.max(0, fan - dt); stage.flaring = fan > 0 || pose ? 1 : 0; o.flare += ((look > 0 || fan > 0 || pose ? .9 : 0) - o.flare) * Math.min(1, dt * 8);
        if (pose) { pose -= dt; to(cx + 74 * k, cy, 260); o.face = -1; if (!stage.goal && Math.abs(m.x - cx + 74 * k) > 8) { const e = 1 - Math.exp(-dt * 4); m.x += (cx - 74 * k - m.x) * e; m.y += (cy - m.y) * e; } m.face = 1; if (Math.random() < dt * (2 + ok * 2)) puff(1); if (pose <= 0) { over = true; clean(); finish(a, b, ok, few, done); } return; }
        if (rest > 0) { rest -= dt; to(o.x, o.y, 0); if (rest <= 0) next(); return; }
        if (!goal) return;
        const p = stage.mouth(), q0 = p[0] - m.x, q1 = p[1] - m.y, c = Math.max(0, Math.min(1, ((goal[0] - m.x) * q0 + (goal[1] - m.y) * q1) / (q0 * q0 + q1 * q1 || 1))), d = Math.hypot(m.x + q0 * c - goal[0], m.y + q1 * c - goal[1]);   // 몸을 돌리는 동안에도 곁이면 곁이다
        if (look > 0) {                                             // 암컷이 나를 본다: 손을 떼면 활짝 편다
          look -= dt; to(goal[0] + (goal[0] > cx ? -1 : 1) * 40 * k, goal[1] - 74 * k, 240); o.face = m.x < o.x ? -1 : 1; if (!down && held) { return end(won); } if (look <= 0) end(0); return;
        }
        if (held === 1 && !down) { held = 2; near = Math.max(0, near - .22); if (near < 1) won = 0; } if (down) held = 1; else if (d > R * 2) held = 0;   /* 아직 안 멈췄는데 손을 떼면 마음이 조금 식는다 */ t += dt; const u = Math.min(1, t / long), g0 = goal; goal = spot = at(u); const dir = goal[0] - g0[0];
        to(goal[0] - o.face * 34 * k, goal[1] - 74 * k, 640);   /* 나란히: 한 뼘 위에서 이끈다 */ if (Math.abs(o.vx) > 30 * k) o.face = Math.sign(o.vx); else if (Math.abs(dir) < .2) o.face = m.x < o.x ? -1 : 1;
        if (d < R) near += dt / (long * NEED); const q = Math.min(4, near * 4 | 0); if (q > mark) { if (mark >= 0) Sound.tick(q * .22); mark = q; } if (near >= 1 && !won) { won = 1; Sound.pop(); }
        now = { u, near, won, look: 0 };
        if (u >= 1) { look = wait; now = { u, near, won, look: 1 }; if (won) Sound.heart(); }
      },
      draw: (g, dt) => {
        if (goal) {                                               // 따라갈 빛과, 채워지는 둘레. 다 채우면 금빛으로 찬다
          const x = goal[0], y = goal[1], r = 29 * k, q = Math.min(1, near); g.save(); if (look > 0) g.globalAlpha = .5; const l = g.createRadialGradient(x, y, 2, x, y, r * 1.5); l.addColorStop(0, won ? 'rgba(255,226,130,.85)' : 'rgba(255,246,214,.6)'); l.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = l; g.beginPath(); g.arc(x, y, r * 1.5, 0, TAU); g.fill();
          g.lineWidth = 6; g.strokeStyle = px ? '#22303f' : 'rgba(90,60,30,.4)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.lineWidth = 4; g.strokeStyle = won ? '#ffcf3f' : '#ffe9a8'; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * q); g.stroke(); g.restore();
          if (look > 0 && won) {                                    // 지금! 하트 둘레가 줄어드는 동안 손을 뗀다
            const o = stage.other, f = look / wait, hx = o.x, hy = o.y - 58 * k; g.save(); g.lineWidth = 5; g.strokeStyle = px ? '#22303f' : 'rgba(120,40,60,.5)'; g.beginPath(); g.arc(hx, hy, (22 + 26 * f) * k, 0, TAU); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.restore(); heart(g, hx, hy, 1.7 + .16 * Math.sin(stage.t * 16));
          }
        }
        for (const h of love) { h.y -= h.v * dt; h.x += Math.sin(stage.t * 3 + h.p) * 12 * dt; h.a -= dt * .6; if (h.a <= 0) continue; g.save(); g.globalAlpha = Math.min(1, h.a * 1.5); heart(g, h.x, h.y, h.s); g.restore(); } love = love.filter(h => h.a > 0);
      } };
    const heart = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s * k, s * k); Pics.draw(g, 'heart2', 27); g.restore(); };
    Dance.peek = () => ({ i, ok, look, wait, won, near, goal, held, lv, pose });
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
    const id = M.end[Math.max(0, (fresh ? had + 1 : ok >= 6 ? had : Math.min(1, had)) - 1)], n = more(ok, few), like = ok >= STEPS; let who = '', p = null;
    const pick = (x, t) => el('button', { type: 'button', class: 'tile dancepick', 'aria-label': `${t} ${nameOfFish(x)} 닮은 새끼`, onclick: () => { who = x === a ? 'a' : 'b'; Sound.love(); p.close(); } }, el('span', { class: 'face' }, el('div', { class: 'tank' }, View.picture(x, 160, 110))), el('b', {}, `${t} 닮게`));
    const got = [n ? el('span', { class: 'pgot1' }, pict('fry'), el('b', {}, `고를 새끼 +${n}`)) : null, coin ? el('span', { class: 'pgot1' }, pict('coin'), el('b', {}, `+${coin}`)) : null].filter(Boolean);
    p = sheet(ok >= 4 ? `${Strike.POSE[id].name}` : '구애 춤', [ok >= 4 ? el('div', { class: 'tank pop danceduo' }, duo(a, b, id)) : null, el('p', { class: 'row danceend' }, hearts(ok)), like ? el('div', { class: 'kids' }, el('b', {}, '새끼 하나는 누구를 닮을까요?'), el('div', { class: 'tiles c2' }, pick(a, '아빠'), pick(b, '엄마'))) : null, got.length ? el('div', { class: 'row danceget' }, got) : null,
      like ? null : el('p', { class: 'muted center' }, ok < 3 && !few ? '하트 셋부터 새끼를 더 고를 수 있어요' : '하트를 다 채우면 닮은 새끼를 골라요'),
      el('p', { class: 'row danceset' }, pict('star'), '마무리 자세', el('b', {}, `${count()}/${total}`), ok >= 5 && d.lv ? el('span', { class: 'muted' }, `다음은 ${Math.min(TOP, d.lv) + 1}단`) : null)],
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
  const chip = (a, b, fn) => { const few = Genes.frail(a) || Genes.frail(b); return el('button', { type: 'button', class: 'bchip dancechip', 'aria-label': `구애 춤 추고 교배하기. ${few ? '' : '고를 새끼 둘까지 더, '}닮은 새끼 고르기. ${D().lv + 1}단${isNew(b) ? '. 새 마무리 자세를 배워요' : ''}`, onclick: fn }, pict('breed'), el('b', {}, '구애 춤'), few ? null : el('span', {}, pict('fry'), '+2'), el('span', {}, icon('heart'), '닮은 새끼'), isNew(b) ? el('i', { class: 'tier t4' }, '새 자세') : null); };
  return { play, duo, gain, bless, mark, chip, count, STEPS, MOOD, WAY, at: () => spot };
})();
