// 새 베타를 데려온 날. 봉지째 어항 물에 띄우고, 어항 물을 세 번 섞어 준 다음 봉지를 풀면 베타가 헤엄쳐 나온다. 그동안 불빛은 은은하게 둔다
// 실제로도 봉지를 띄워 온도를 맞추고 물을 조금씩 섞은 뒤 옮기고, 불은 한두 시간 꺼 둔다(Practical Fishkeeping). 게임에서는 5초이고 안 해도 벌칙이 없다
// 낮은 화면에서는 묶은 자리가 위쪽 글에 가리지 않게 오른쪽에 띄운다
// 부르는 쪽이 베타를 먼저 집에 들이고 저장한 뒤에 부른다. 그래서 보다가 꺼도 베타가 남는다. 집에서 태어난 새끼에게는 쓰지 않는다
// 저장: S.tips.bag 지금까지 본 횟수. 세 번째부터는 물을 한 번만 섞어 짧게 지나간다
const Arrive = (() => {
  const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), mix = (a, b, k) => a + (b - a) * k, R = Math.random;
  const WATER = [222, 178, 96], TANK = [150, 214, 222];           // 봉지 물의 빛깔이 섞을 때마다 어항 물빛에 가까워진다
  // f: 이미 집에 들어온 베타. done: 장면이 끝나거나 넘긴 뒤. stay가 아니고 어항 화면에서 시작하지 않았으면 방으로 돌아간다
  function play(f, done = () => {}, stay) {
    const s = Core.S, home = Core.tankFor(f); if (!home || home.cup || home.girls || !s.fish.includes(f) || sheets.length || document.hidden) return done();
    const from = window.place, n = s.tips.bag || 0, quick = n > 1 || stage.calm, ALL = quick ? 1 : 3, EACH = quick ? .75 : 1.05, DROP = quick ? .4 : .8, OUT = quick ? .95 : 1.7; s.tips.bag = n + 1; s.cur = s.fish.indexOf(f); Core.save();
    World.stageFull(); Home.enter(); const W = stage.w, H = stage.h, k = Math.min(W / 390, H / 620), px = View.style === 'px', top = H * .14, m = stage.me, hw = 104 * k, hh = 116 * k, SMALL = .56 * Math.max(.8, k * 390 / W), X = H < 620 ? W * .7 : W / 2, drops = [], rings = [], swirl = [];
    let t = 0, got = 0, next = DROP + EACH * .75, out = -1, over = false, jolt = 0, dusk = 0, tone = 0, freed = false;
    const label = () => el('span', { class: 'row', style: 'flex-wrap:nowrap;gap:8px' }, '물 맞추기', Easy.pips(got, ALL, 'water'));
    const end = () => { if (over) return; over = true; clearTimeout(watch); m.near = Math.max(m.near, .6); Home.done(); if (!stay && from !== 'tank') World.room(); done(); }, watch = setTimeout(end, (DROP + EACH * ALL + OUT) * 1000 + 6000);   // 화면을 못 그리는 동안에도 다음으로 넘어간다
    Home.scene(label(), end); stage.on = { idle: false, down: () => { pour(1); return true; }, tap: () => true, tick, draw }; stage.wander = false; stage.rest = null; stage.home = null; stage.goal = null; stage.other = null; m.x = X; m.y = top + hh; m.vx = m.vy = 0; m.face = 1; m.near = SMALL; Sound.plop();
    // 어항 물을 봉지에 한 번 섞는다
    function pour(hand) {
      if (over || out >= 0 || t < DROP * .7 || got >= ALL) return; got++; next = t + EACH; jolt = 1; Sound.pour(); if (hand) Sound.buzz(12); Home.say(label());
      for (let i = 0; i < 9; i++) drops.push({ x: X + (R() - .5) * 26 * k, y: top - 34 * k - i * 9 * k, v: 120 * k, r: (2.4 + R() * 3) * k }); for (let i = 0; i < 3; i++) swirl.push({ a: R() * TAU, r: (.3 + i * .22), p: 0 });
      if (got >= ALL) next = t + EACH * .8;
    }
    function tick(dt) {
      if (over) return; t += dt; dusk += ((out >= 0 ? .34 : .2) - dusk) * (1 - Math.exp(-dt * 2.5)); tone += (got / ALL - tone) * (1 - Math.exp(-dt * 3)); jolt = Math.max(0, jolt - dt * 1.7);
      if (out < 0 && t >= next) { if (got < ALL) pour(); else { out = 0; Sound.pop(); for (let i = 0; i < 14; i++) stage.splash(X + (R() - .5) * hw, top + 6 * k, 1); } }
      const at = place(); m.vx = m.vy = 0;
      if (out < 0) { m.near = SMALL; m.x = at.x + Math.sin(t * 1.15) * 13 * k; m.y = at.y + 14 * k + Math.sin(t * 1.9) * 5 * k; m.face = Math.sin(t * .8 + .7) < -.25 ? -1 : 1; }
      else {                                                       // 봉지가 풀리고 헤엄쳐 나온다
        out += dt; const u = out / OUT; if (!freed) { freed = true; m.face = X > W * .6 || X < m.x ? -1 : 1; Sound.splash(); }
        const q = ease(u * 1.1); m.x = mix(X, W / 2, q) + Math.sin(q * Math.PI) * W * .12 * m.face; m.y = mix(top + hh + 14 * k, H * .5, q); m.near = mix(SMALL, 1, ease((u - .12) * 1.4)); if (u >= 1) { Sound.good(); Easy.hearts(3); end(); }
      }
      for (const d of drops) { d.v += 520 * k * dt; d.y += d.v * dt; if (d.y > top + 6 * k) { d.gone = 1; if (rings.length < 6) rings.push({ x: d.x, p: 0 }); } }
      for (const r of rings) r.p += dt * 1.7; for (const w of swirl) { w.p += dt * .8; w.a += dt * 3.4; }
      const alive = L => { for (let i = L.length; i--;) if (L[i].gone || L[i].p > 1) L.splice(i, 1); }; alive(drops); alive(rings); alive(swirl);
    }
    // 봉지의 가운데. 떨어지며 출렁이고, 풀린 뒤에는 위로 걷힌다
    function place() { const a = clamp(t / DROP, 0, 1), fall = (1 - ease(a)) * -190 * k + Math.sin(a * Math.PI) * 14 * k, lift = out < 0 ? 0 : ease(out / OUT * 1.7) * 170 * k; return { x: X + Math.sin(t * 1.3) * 3 * k, y: top + hh - 10 * k + Math.sin(t * 2.1) * 3.5 * k + fall - lift, turn: Math.sin(t * 1.3) * .025 + Math.sin(t * 17) * .035 * jolt }; }
    function draw(g) {
      const u = out < 0 ? 0 : out / OUT, a = 1 - ease((u - .25) * 1.9), p = place(), ink = '#22303f'; g.save(); g.fillStyle = `rgba(14,26,46,${dusk * (1 - ease((u - .7) / .3) * .5)})`; g.fillRect(-4, top, W + 8, H); if (a <= 0) return g.restore();
      const open = ease(u * 2.4), neck = mix(9, 46, open) * k, q = 1 + jolt * .03, w = hw * q, h = hh / q; g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.turn); g.lineJoin = g.lineCap = 'round';
      const body = () => { g.beginPath(); g.moveTo(-neck, -h * 1.02); g.bezierCurveTo(-w * .5, -h * .92, -w * .98, -h * .72, -w, -h * .2); g.bezierCurveTo(-w * 1.05, h * .3, -w * 1.02, h * .74, -w * .9, h * .93); g.quadraticCurveTo(-w * .84, h * 1.02, -w * .68, h * .97); g.quadraticCurveTo(0, h * 1.1, w * .68, h * .97); g.quadraticCurveTo(w * .84, h * 1.02, w * .9, h * .93); g.bezierCurveTo(w * 1.02, h * .74, w * 1.05, h * .3, w, -h * .2); g.bezierCurveTo(w * .98, -h * .72, w * .5, -h * .92, neck, -h * 1.02); g.closePath(); };
      const c = WATER.map((v, i) => Math.round(mix(v, TANK[i], tone))), lv = -h * .74;   // 봉지 안의 물높이
      g.save(); body(); g.clip(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(-w * 1.1, -h * 1.1, w * 2.2, h * 2.3); g.beginPath(); g.moveTo(-w * 1.1, lv); for (let i = 0; i <= 10; i++) g.lineTo(w * (-1.1 + i * .22), lv + Math.sin(i * 1.1 + t * 4) * (1.4 + jolt * 5) * k); g.lineTo(w * 1.1, h * 1.2); g.lineTo(-w * 1.1, h * 1.2); g.closePath(); g.fillStyle = `rgba(${c.join()},${mix(.34, .12, tone)})`; g.fill(); g.lineWidth = (px ? 3 : 1.8) * Math.max(.8, k); g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(w * (-1.1 + i * .22), lv + Math.sin(i * 1.1 + t * 4) * (1.4 + jolt * 5) * k); g.stroke();
      for (const s of swirl) { g.globalAlpha = a * (1 - s.p) * .75; g.strokeStyle = '#e9fbff'; g.lineWidth = (px ? 4 : 3) * k; g.beginPath(); g.ellipse(0, h * .1, w * s.r * (1 + s.p * .5), h * s.r * .7 * (1 + s.p * .5), 0, s.a, s.a + 1.5); g.stroke(); } g.globalAlpha = a; g.restore();
      // 비닐의 테두리와 빛. 폰에서도 보이게 바깥은 짙게, 안은 하얗게 두 번 긋는다
      body(); g.lineWidth = px ? 7 : 4.6 * k; g.strokeStyle = px ? ink : 'rgba(44,86,98,.42)'; g.stroke(); body(); g.lineWidth = px ? 3 : 2 * k; g.strokeStyle = px ? '#e8fbfd' : 'rgba(255,255,255,.92)'; g.stroke();
      const shine = (x0, y0, x1, y1, x2, y2, z, o) => { g.beginPath(); g.moveTo(w * x0, h * y0); g.quadraticCurveTo(w * x1, h * y1, w * x2, h * y2); g.lineWidth = z * k; g.strokeStyle = `rgba(255,255,255,${o})`; g.stroke(); }; shine(-.8, -.36, -.9, .1, -.8, .5, 7, .5); shine(-.62, -.5, -.68, -.4, -.7, -.3, 5, .45); shine(.78, .2, .82, .45, .74, .72, 4, .34); shine(-.2, -.95, -.3, -.8, -.52, -.68, 2.4, .5); shine(.18, -.95, .28, -.82, .5, -.66, 2.4, .4);
      // 묶은 자리와 위로 펼쳐진 비닐 자락. 풀리면 고무줄이 사라지고 입구가 벌어진다
      const y = -h * 1.02, up = 32 * k, wide = mix(26, 50, open) * k; g.beginPath(); g.moveTo(-neck, y); g.quadraticCurveTo(-neck * 1.1, y - up * .4, -wide, y - up); for (let i = 1; i <= 6; i++) g.lineTo(-wide + wide * 2 * i / 6, y - up + (i % 2 ? 6 : 0) * k); g.quadraticCurveTo(neck * 1.1, y - up * .4, neck, y); g.closePath(); g.fillStyle = 'rgba(240,252,255,.4)'; g.fill(); g.lineWidth = px ? 6 : 3.6 * k; g.strokeStyle = px ? ink : 'rgba(44,86,98,.42)'; g.stroke(); g.lineWidth = px ? 2.6 : 1.6 * k; g.strokeStyle = 'rgba(255,255,255,.95)'; g.stroke();
      if (open < .2) { g.lineWidth = px ? 9 : 7 * k; g.strokeStyle = px ? ink : '#8f3b2c'; g.beginPath(); g.moveTo(-neck * 1.15, y); g.lineTo(neck * 1.15, y); g.stroke(); g.lineWidth = px ? 5 : 4 * k; g.strokeStyle = '#d9694f'; g.stroke(); }
      g.restore(); g.save();
      for (const d of drops) { if (px) { g.fillStyle = '#c9f0f6'; g.fillRect(d.x - d.r, d.y - d.r, d.r * 2, d.r * 2.4); } else { g.beginPath(); g.ellipse(d.x, d.y, d.r * .8, d.r * 1.3, 0, 0, TAU); g.fillStyle = 'rgba(190,236,244,.95)'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(48,112,126,.6)'; g.stroke(); } }
      for (const r of rings) { g.strokeStyle = `rgba(255,255,255,${.8 * (1 - r.p)})`; g.lineWidth = px ? 2.6 : 1.8; g.beginPath(); g.ellipse(r.x, top + 6 * k, (8 + r.p * 60) * k, (2 + r.p * 4) * k, 0, 0, TAU); g.stroke(); } g.restore();
    }
  }
  return { play };
})();
