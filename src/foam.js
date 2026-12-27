// 거품집 짓기. 물방울을 불어 올리고, 같은 크기끼리 닿으면 하나로 커지며 안의 아이도 자란다: 알, 치어, 어린 베타, 어른, 귀한 베타. 횟수는 끝이 없고, 갈수록 아래에서 방울이 밀려오고 자리가 좁아진다. 진짜 수컷 베타도 물 위에 거품을 모아 알을 둘 집을 짓는다
// S.foam = { best: 가장 큰 단계, id, n } id의 수컷이 다음 교배에서 치어 n마리를 더 본다
const Foam = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, Z = .72, R = [20, 27, 35, 45, 57, 71, 88], TINT = ['#ece2c4', '#c4eccf', '#ffe882', '#ffbe78', '#6eded4', '#ff8e84', '#bca0ff'], NAME = ['작은', '작은', '아담한', '포근한', '넉넉한', '커다란', '꿈같은'];
  const px = () => View.style === 'px', rec = () => S().foam = S().foam || { best: 0, id: '', n: 0 }, star = b => b >= 6 ? 3 : b >= 5 ? 2 : 1;
  function draw(g, x, y, r, lv, now) {
    const P = px(), tint = ['236,226,196', '196,236,206', '255,232,130', '255,190,120', '110,222,212', '255,142,132', '188,160,255'][lv]; g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, TAU);
    if (P) { g.fillStyle = `rgba(${tint},.62)`; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2f5f76'; g.stroke(); g.fillStyle = '#fff'; const q = Math.max(3, Math.round(r / 9) * 3); g.fillRect(-r * .5, -r * .56, q, q); g.fillRect(-r * .5 + q, -r * .56 - q * .4, q, q * .7); }
    else { const q = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); q.addColorStop(0, `rgba(255,255,255,${now ? .55 : .42})`); q.addColorStop(.65, `rgba(${tint},.3)`); q.addColorStop(1, `rgba(${tint},.78)`); g.fillStyle = q; g.fill(); g.lineWidth = Math.max(1.6, r * .07); g.strokeStyle = `rgba(${['178,150,96', '86,160,104', '206,160,20', '216,112,24', '20,150,142', '204,60,56', '116,76,206'][lv]},.9)`; g.stroke(); g.lineWidth = Math.max(1.5, r * .09); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(0, 0, r * .72, Math.PI * 1.08, Math.PI * 1.42); g.stroke(); }
    g.restore();
  }
  // 거품끼리 밀어내고 물 위로 떠오르게 한다. 닿은 같은 크기는 합친다
  function settle(L, dt, box, merge) {
    for (const b of L) { b.vy -= 900 * box.k * dt; b.vx *= Math.exp(-2.2 * dt); b.vy *= Math.exp(-2.2 * dt); b.x += b.vx * dt; b.y += b.vy * dt; b.r += (R[b.lv] * box.k - b.r) * Math.min(1, dt * 14); b.age += dt; }
    for (let n = 0; n < 5; n++) {
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, o = a.r + b.r - d; if (o <= -1) continue;
        if (a.lv === b.lv && a.lv === R.length - 1) { L.splice(j, 1); L.splice(i, 1); merge({ ...a, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, lv: R.length }); return; }
        if (a.lv === b.lv) { L.splice(j, 1); a.x = (a.x + b.x) / 2; a.y = (a.y + b.y) / 2; a.vx = a.vy = 0; a.lv++; merge(a); return; }
        if (o <= 0) continue; const m = b.r * b.r / (a.r * a.r + b.r * b.r), ux = dx / d, uy = dy / d; a.x -= ux * o * m; a.y -= uy * o * m; b.x += ux * o * (1 - m); b.y += uy * o * (1 - m); const v = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy; if (v < 0) { a.vx += ux * v * m; a.vy += uy * v * m; b.vx -= ux * v * (1 - m); b.vy -= uy * v * (1 - m); } }
      for (const b of L) { if (b.x < box.l + b.r) { b.x = box.l + b.r; b.vx = Math.max(0, b.vx); } if (b.x > box.r - b.r) { b.x = box.r - b.r; b.vx = Math.min(0, b.vx); } if (b.y < box.t + b.r) { b.y = box.t + b.r; b.vy = Math.max(0, b.vy); } }
    }
  }
  const STAR = [2500, 8000], rank = p => p >= STAR[1] ? 3 : p >= STAR[0] ? 2 : 1;
  // 방울 안의 아이들. 알은 그리고, 나머지는 유전자대로 그린 그림. 
  function family() {
    // 단계마다 색도 꼬리도 다르고, 늘 같다. 예전에는 아무 색이나 나와 두 단계가 닮아 보일 수 있었다
    const kid = (key, tail) => { const s = Core.ALL_STAMPS.find(s => s.key === key) || Core.ALL_STAMPS.find(s => s.key.startsWith('color:')), f = BookArt.sample(s.key); return tail ? { ...f, id: 'foam:' + key + tail, g: { ...f.g, tail: [tail, tail] } } : f; };
    const L = [null, [kid('color:화이트', 'veil'), 1, .3], [kid('color:옐로', 'veil'), 3, .4], [kid('color:오렌지', 'spade'), 3, .5], [kid('color:터콰이즈', 'crown'), 3, .7], [kid('color:레드', 'rose'), 3, .8], [kid('pat:star', 'half'), 3, 1]], out = L.map(x => { let c; return x && (() => c = c || View.snap(x[0], 132, 99, { stage: x[1], flare: x[2], room: true })); });
    [1, 2, 3, 4, 5, 6].forEach(i => setTimeout(() => { try { out[i](); } catch (e) {} }, 150 + i * 170)); return out;   /* 합쳐지는 순간 멈칫하지 않게 미리 그려 둔다 */
  }
  function ball(g, kin, b, x, y, r, t, now) { if (b.wob > .01) { const q = Math.sin(b.wob * 20) * b.wob * .16; g.save(); g.translate(x, y); g.scale(1 + q, 1 - q); ball(g, kin, { ...b, wob: 0 }, 0, 0, r, t, now); g.restore(); return; } if (px()) draw(g, x, y, r, b.lv, now); inside(g, kin, b, x, y, r, t); if (!px()) draw(g, x, y, r, b.lv, now); }   // 픽셀은 방울이 짙어 아이를 위에 그린다
  function inside(g, kin, b, x, y, r, t) {
    if (b.lv < 1) { for (const [a, c] of [[-.3, .12], [.26, .2], [0, -.28]]) { g.save(); g.translate(x + a * r, y + c * r); const art = Pics.draw(g, 'egg', r * .62); g.restore(); if (art) continue; g.beginPath(); g.arc(x + a * r, y + c * r, r * .25, 0, TAU); g.fillStyle = px() ? '#f0d9a0' : 'rgba(250,232,184,.95)'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = px() ? '#a5793c' : 'rgba(180,136,70,.7)'; g.stroke(); g.fillStyle = '#5b4030'; g.beginPath(); g.arc(x + a * r + r * .05, y + c * r, r * .08, 0, TAU); g.fill(); } return; }
    if (b.lv === 1) { g.save(); g.translate(x, y); if (Math.sin(t * .35 + b.r) < 0) g.scale(-1, 1); const ok = Pics.wave(g, 'fry', r * 1.55 * Math.min(1, .4 + b.age * 4), t * 9); g.restore(); if (ok) return; } const n = Math.min(b.lv, 6), z = r * (n < 3 ? 1.5 : 1.78) * (1 + (b.joy || 0) * .25) * Math.min(1, .4 + b.age * 4); Play.wave(g, kin[n](), x + Math.sin(t * .9 + n * 2) * r * .06, y, z, Math.sin(t * .35 + n * 1.7 + (b.age < 9 ? 0 : 1)) > 0 ? 1 : -1, t + n);
  }
  function open() {
    const L = S().fish.filter(f => f.sex === 'm' && !Health.sick(f)); if (!L.length) return toast('거품집은 건강한 수컷이 지어요');
    L.length === 1 ? play(L[0]) : World.pickFish('누가 거품집을 지을까요', L, play);
  }
  function play(f) {
    Home.arena(f, .34); Sound.ambient('play'); const no = Play.round('foam'), old = (S().play || {}).foam; Play.scene(no); const W = stage.W, H = stage.H, k = Math.min(W / 390, H / 640) * Z, box = { l: W * .5 - Math.min(W * .44, 190 * k / Z), r: W * .5 + Math.min(W * .44, 190 * k / Z), t: Math.max(92, H * .13), k }, low0 = box.t + (H - box.t) * .6, deep = low0 + (H - low0) * .54, L = [], roll = () => blown++ < 10 ? [0, 0, 1, 1, 2][Math.random() * 5 | 0] : Math.random() * 5 | 0, kin = family();
    let blown = 0, waves = 0, puff = 0, low = low0, now = roll(), then = roll(), want = null, hold = 0, wait = 0, pts = 0, big = 0, over = false, full = 0, sway = 0, fresh = null, link = 0, warm = 0, line = low0, surge = 0, risk = 0, beat = 0; stage.me.y = deep;
    const quit = () => { if (over) return; if (pts >= 40) return finish(); over = true; stage.on = {}; stage.goal = null; Home.enter(); }, aim = x => { x = Math.max(box.l + 12 * k, Math.min(box.r - 12 * k, x)); want = x; }, hud = Play.hud(quit, null, old && old.best, { marks: STAR, fill: 1, gain: { own: 1 } }), gap = () => Math.max(8, 18 - waves), say = () => { hud.set(pts, puff / gap()); hud.gain.set(pts, '점'); }; hud.gain.steps([40, ...STAR].map((at, i) => ({ at, n: 1, ic: 'fry' })).slice(eggs(f)), Play.pity()); for (let i = 0, n = no ? 2 + no % 4 : 0; i < n; i++) { const lv = i % 2; L.push({ x: box.l + (box.r - box.l) * (i + .3 + Math.random() * .4) / n, y: box.t + R[lv] * k, vx: 0, vy: 0, r: R[lv] * k, lv, age: 1 }); } Play.tip('foam', '쏘아 올려 같은 방울끼리 합쳐요', 'side');
    const blow = () => { wait = .18; L.push({ x: Math.max(box.l + 14, Math.min(box.r - 14, want)), y: stage.mouth()[1] - R[now] * k, vx: 0, vy: -260 * k, r: 4, lv: now, age: 0 }); now = then; then = roll(); puff++; Sound.pop(); Sound.buzz(8); if (puff >= gap()) { puff = 0; swell(); } say(); };
    // 물결: 막대가 다 차면 아래에서 작은 방울이 한 줄 올라오고, 줄이 조금 내려앉을 자리를 빼앗는다
    const swell = () => { waves++; low0 && (line = Math.max(box.t + (H - box.t) * .44, low0 - waves * 7 * k)); const n = Math.min(7, 3 + (waves >> 1)); for (let i = 0; i < n; i++) { const lv = Math.random() < .6 ? 0 : 1; L.push({ x: box.l + (box.r - box.l) * (i + .3 + Math.random() * .4) / n, y: low0 + 26 * k + Math.random() * 20 * k, vx: 0, vy: -420 * k, r: 4, lv, age: 0 }); } Sound.dash(); Sound.buzz(30); surge = 1; };   // 손을 떼는 바로 그때, 손가락 자리에 분다
    stage.on = { idle: false, foam: L, get now() { return now; }, tap: () => true, down: x => { if (over) return true; aim(x); hold = 1; return true; }, drag: x => { if (hold) aim(x); }, drop: () => { if (hold) { hold = 0; if (wait <= 0) blow(); } },
      tick: dt => {
        if (over) return; dt = Math.min(dt, .04); sway += dt; const m = stage.mouth(); stage.goal = [want === null ? W / 2 : want, deep];
        if (wait > 0) wait -= dt; for (const b of L) if (b.wob) b.wob = Math.max(0, b.wob - dt * 1.6); if ((warm -= dt) <= 0) link = 0; low += (line - low) * Math.min(1, dt * 3); surge = Math.max(0, surge - dt * 1.4);
        settle(L, dt, box, a => { stage.splash(a.x, a.y, 4 + a.lv, 'rgba(235,250,252,.9)'); a.wob = 1; /* 합쳐지는 힘에 둘레의 방울이 밀려 출렁인다 */ for (const b of L) { if (b === a) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, near = R[Math.min(a.lv, R.length - 1)] * k * 1.5 + b.r; if (d < near) { const v = (30 + a.lv * 16) * k * (1 - d / near * .6); b.vx += dx / d * v; b.vy += dy / d * v; b.wob = Math.max(b.wob || 0, .5); } } link = Math.min(9, link + 1); warm = .8; Sound.bite(Math.min(9, a.lv + link)); Sound.buzz(10 + a.lv * 5 + link * 4); const top = a.lv >= R.length, got = top ? 300 : 2 ** a.lv * Math.min(5, link); pts += got; const col = TINT[Math.min(a.lv, TINT.length - 1)]; Juice.ring(a.x, a.y, 34 + a.lv * 17, col, 4 + a.lv); if (a.lv > 1 || link > 1) Juice.burst(a.x, a.y, 3 + a.lv * 2 + link, { v: 110 + a.lv * 26 + link * 12, col: [col, '#fff'], up: 0, fall: -60 }); if (top) { Sound.big(); Juice.party(); Juice.shake(1); Juice.stop(160); Juice.cheer(3); } else { a.joy = 1; if (a.lv > 2) { Juice.shake(.2 + a.lv * .09); Juice.stop(20 + a.lv * 12); } if (link === 3 || link === 5 || link === 7) { Juice.cheer((link - 3) / 2); Sound.snap(link); } } Juice.say(!top && link > 1 ? `+${got} ×${Math.min(5, link)}` : '+' + got, a.x, a.y, { z: Math.min(1.9, .75 + link * .16 + a.lv * .05), c: link > 1 ? '#ffe48a' : '#fff', up: -26, t: .7 }); say(); if (a.lv > big && !top) { big = a.lv; if (big >= 3) fresh = { lv: big, t: 1.7 }; if (big >= 4) Sound.good(); } });
        full = L.some(b => b.age > 2.2 && b.y + b.r > low) ? full + dt : 0; if (full > 1.2) return finish();
        // 줄에 가까워지면 가슴이 뛴다
        { const y = L.reduce((m, b) => b.age > 1.6 ? Math.max(m, b.y + b.r) : m, 0), r0 = risk; risk = y > low - 34 * k ? 1 : 0; if (risk) { if ((beat -= dt) <= 0) { beat = .85; Sound.heart(); } if (!r0) Sound.heat(.8); } else if (r0) Sound.heat(0); }
      },
      draw: g => {
        const P = px(), y = box.t - 5; g.save(); g.fillStyle = P ? 'rgba(226,247,250,.55)' : 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(0, y - 9); for (let x = 0; x <= W; x += 12) g.lineTo(x, y + Math.sin(x * .04 + sway * 1.6) * 3); g.lineTo(W, y - 9); g.fill();
        g.setLineDash([9 * k, 9 * k]); if (risk) { const a = .16 + .12 * Math.sin(sway * 7.4), q = g.createLinearGradient(0, low - 90 * k, 0, low); q.addColorStop(0, 'rgba(255,125,94,0)'); q.addColorStop(1, `rgba(255,125,94,${a})`); g.fillStyle = q; g.fillRect(box.l, low - 90 * k, box.r - box.l, 90 * k); } g.lineWidth = P || risk ? 3 : 2; g.strokeStyle = full ? '#ff7d5e' : risk ? '#ffb199' : 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(box.l, low); g.lineTo(box.r, low); g.stroke(); g.setLineDash([]);
        if (surge) { g.fillStyle = `rgba(255,255,255,${surge * .3})`; for (let i = 0; i < 9; i++) g.fillRect(box.l + (box.r - box.l) * (i + .5) / 9, low0 - (1 - surge) * 200 * k, 3 * k, 70 * k); }
        for (const b of L) { const y = b.y + Math.sin(sway * 1.5 + b.x * .05) * 1.2; b.joy = Math.max(0, (b.joy || 0) - .03); ball(g, kin, b, b.x, y, b.r, sway); }
        // 자라는 차례. 아직 못 본 단계는 물음표
        { const z = 9.5 * k / Z, y = H - 17 * k / Z; for (let i = 0; i < R.length; i++) { const x = 16 * k / Z + i * z * 2.3; if (i <= Math.max(big, 2)) ball(g, kin, { lv: i, joy: 0, age: 9, r: 1 }, x, y, z, i === big ? sway : 1); else { g.globalAlpha = .5; draw(g, x, y, z, i); g.globalAlpha = 1; g.textAlign = 'center'; g.font = `700 ${z}px ${Juice.face()}`; g.fillStyle = '#23454d'; g.fillText('?', x, y + z * .36); } } }
        { const m = stage.mouth(); if (!L.some(b => b.age < .25)) { g.globalAlpha = .4; g.lineWidth = 2; g.strokeStyle = '#fff'; g.setLineDash([3, 9]); g.beginPath(); const ax = want === null ? m[0] : want; g.moveTo(ax, m[1] - R[now] * k * 2); { let hy = box.t + R[now] * k, on = null; for (const b of L) { const dx = Math.abs(b.x - ax), rr = b.r + R[now] * k; if (dx < rr) { const q = b.y + Math.sqrt(rr * rr - dx * dx); if (q > hy) { hy = q; on = b; } } } g.lineTo(ax, hy); g.stroke(); const same = on && on.lv === now; g.globalAlpha = same ? .95 : .5; g.lineWidth = same ? 4 : 2; g.strokeStyle = same ? '#ffe48a' : '#fff'; g.beginPath(); g.arc(ax, hy, R[now] * k, 0, TAU); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1; const y = m[1] - R[now] * k - 5 * k; ball(g, kin, { lv: now, joy: 0, age: 9, r: 1 }, ax, y, R[now] * k, sway, 1); } ball(g, kin, { lv: then, joy: 0, age: 9, r: 1 }, box.r - 14 * k, H - 58 * k, R[then] * k, sway); g.font = `${13 * Math.min(1.2, k)}px ${Juice.face()}`; g.textAlign = 'right'; g.lineWidth = 3; g.strokeStyle = 'rgba(30,60,70,.6)'; g.fillStyle = '#fff'; g.strokeText('다음', box.r - 14 * k - R[then] * k - 8, H - 53 * k); g.fillText('다음', box.r - 14 * k - R[then] * k - 8, H - 53 * k); }
        if (fresh && (fresh.t -= .02) > 0) { const z = R[fresh.lv] * k * 1.25 * Math.min(1, (1.7 - fresh.t) * 6), y = H * .42; g.globalAlpha = Math.min(1, fresh.t * 2.5); const q = g.createRadialGradient(W / 2, y, z * .3, W / 2, y, z * 2.1); q.addColorStop(0, 'rgba(255,232,150,.9)'); q.addColorStop(1, 'rgba(255,232,150,0)'); g.fillStyle = q; g.fillRect(W / 2 - z * 2.1, y - z * 2.1, z * 4.2, z * 4.2); inside(g, kin, { lv: fresh.lv, joy: 1, age: 9 }, W / 2, y, z * 1.3, sway); g.globalAlpha = 1; }
        g.restore();
      } };
    say();
    function finish() { if (over) return; over = true; const good = pts > ((old || {}).best || 1e9), lost = full > 1.2; if (lost) for (const b of L) { b.wob = 1; b.joy = 1; } Juice.end(lost ? good ? '새 기록!' : '끝!' : '', leave, { time: lost ? 1.1 : .05, good: good && lost, go: dt => { sway += dt; for (const b of L) b.wob = Math.max(0, (b.wob || 0) - dt); } }); }
    function leave() {
      stage.on = {}; stage.goal = null; const s = S(), d = rec(), had = eggs(f), n = [5, 8, 12][rank(pts, big) - 1], best = big > d.best; d.best = Math.max(d.best, big); if (d.id !== f.id || n > d.n) { d.id = f.id; d.n = n; } Core.love(f, 1); const coin = 0; s.today.foam = 1; const top = Play.note('foam', pts, rank(pts, big)); Core.save();
      const tall = Math.min(low0 - box.t + 20, Math.max(120, ...L.map(b => b.y + b.r - box.t + 34))), c = el('canvas', { width: W * 2, height: tall * 2, style: 'width:100%;display:block' }), g = c.getContext('2d'); g.scale(2, 2); for (const b of L) if (b.y - box.t < tall) { ball(g, kin, b, b.x, b.y - box.t + 6, b.r, 1); } Home.enter();
      Play.result({ name: `${NAME[big]} 거품집`, pic: c, star: rank(pts, big), big: pts + '점', best: top, top: S().play.foam.best + '점', goal: [pts, STAR, '점', S().play.foam.best], coin, paid: eggs(f) > had, line: el('div', { class: 'pgain' }, el('div', { class: 'row' }, el('span', { class: 'pgot1' }, pict('fry'), el('b', {}, `고를 새끼 +${eggs(f)}`))), el('small', {}, `${josa(nameOfFish(f), '이', '가')} 다음에 교배할 때 한 번`), eggs(f) < 3 ? el('small', { class: 'pmore1' }, `별 ${eggs(f) + 1}개면 더 늘어요`) : null), again: () => play(f) });
    }
  }
  // 교배할 때 한 번 쓴다
  function use(m) { const d = S().foam; if (!d || !m || d.id !== m.id || !d.n) return 0; const n = d.n; d.id = ''; d.n = 0; return n; }
  const ready = m => { const d = S().foam; return d && m && d.id === m.id ? d.n : 0; };
  // 지은 거품집만큼 고를 수 있는 새끼도 늘어난다(1~3마리)
  const eggs = m => ({ 5: 1, 8: 2, 12: 3 })[ready(m)] || 0;
  return { open, play, use, ready, eggs, settle, R, draw, star };
})();
