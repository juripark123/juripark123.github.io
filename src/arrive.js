// 새 베타를 데려온 날. 봉지째 어항 물에 띄우고, 어항 물을 세 번 섞어 준 다음 봉지를 풀면 베타가 헤엄쳐 나온다. 그동안 불빛은 은은하게 둔다
// 실제로도 봉지를 띄워 온도를 맞추고 물을 조금씩 섞은 뒤 옮기고, 불은 한두 시간 꺼 둔다(Practical Fishkeeping). 게임에서는 5초이고 안 해도 벌칙이 없다
// 묶은 자리가 위쪽 글에 가리지 않게 오른쪽에 띄운다. 봉지는 Flow 그림(art/flow/{wc,px}-fishbag.webp), 안의 물과 물방울만 코드로 움직인다
// 부르는 쪽이 베타를 먼저 집에 들이고 저장한 뒤에 부른다. 그래서 보다가 꺼도 베타가 남는다. 집에서 태어난 새끼에게는 쓰지 않는다
// 저장: S.tips.bag 지금까지 본 횟수. 세 번째부터는 물을 한 번만 섞어 짧게 지나간다
const Arrive = (() => {
  const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), mix = (a, b, k) => a + (b - a) * k, R = Math.random;
  const WATER = [222, 178, 96], TANK = [150, 214, 222];           // 봉지 물의 빛깔이 섞을 때마다 어항 물빛에 가까워진다
  // 그림 속 봉지의 몸통: [왼쪽, 오른쪽, 묶은 자리], 이어서 높이마다 [왼쪽, 오른쪽, 높이]. 그림의 폭과 높이를 1로 본 값. 합치기/코드그림바꾸기/bag.py가 만든다
  const EDGE = {"bagtied":[[.047,.962,.2029],[[.394,.629,.209],[.291,.72,.238],[.217,.792,.267],[.17,.843,.296],[.139,.872,.325],[.116,.893,.354],[.098,.908,.383],[.085,.919,.41],[.076,.926,.439],[.069,.933,.468],[.063,.935,.497],[.056,.937,.526],[.054,.942,.555],[.049,.944,.584],[.047,.946,.613],[.047,.949,.642],[.047,.949,.671],[.047,.949,.7],[.049,.949,.729],[.051,.946,.758],[.056,.942,.787],[.059,.939,.814],[.063,.935,.843],[.075,.923,.872],[.098,.9,.901],[.137,.86,.93],[.206,.792,.959],[.361,.637,.987]]],"bagopen":[[.0253,.9663,.1845],[[.316,.678,.19],[.232,.766,.22],[.175,.821,.249],[.135,.863,.28],[.107,.888,.309],[.086,.907,.338],[.069,.922,.367],[.057,.931,.397],[.051,.939,.426],[.042,.947,.457],[.036,.954,.486],[.032,.958,.515],[.029,.96,.545],[.027,.96,.574],[.025,.962,.605],[.025,.964,.634],[.027,.962,.663],[.032,.96,.693],[.036,.958,.722],[.042,.952,.753],[.048,.945,.782],[.055,.939,.811],[.059,.935,.84],[.07,.923,.87],[.093,.901,.899],[.133,.86,.93],[.202,.792,.959],[.358,.636,.987]]]};
  // f: 이미 집에 들어온 베타. done: 장면이 끝나거나 넘긴 뒤. stay가 아니고 어항 화면에서 시작하지 않았으면 방으로 돌아간다
  function play(f, done = () => {}, stay) {
    const s = Core.S, home = Core.tankFor(f); if (!home || home.cup || home.girls || !s.fish.includes(f) || sheets.length || document.hidden) return done();
    const from = window.place, n = s.tips.bag || 0, quick = n > 1 || stage.calm, ALL = quick ? 1 : 3, EACH = quick ? .75 : 1.05, DROP = quick ? .4 : .8, OUT = quick ? .95 : 1.7; s.tips.bag = n + 1; s.cur = s.fish.indexOf(f); Core.save();
    World.stageFull(); Home.enter(); const W = stage.w, H = stage.h, k = Math.min(W / 390, H / 620), px = View.style === 'px', top = H * .14, m = stage.me, hw = 104 * k, hh = 124 * k, SMALL = .52 * Math.max(.72, k * 390 / W), X = W * .7, drops = [], rings = [], swirl = [];
    Pics.art('bagtied'); let t = 0, held = 0, lean = 1, got = 0, next = DROP + EACH * .75, out = -1, over = false, jolt = 0, dusk = 0, tone = 0, freed = false;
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
      if (over) return; if (!t && Pics.art('bagtied') === 0 && held < 2) held += dt; else t += dt; dusk += ((out >= 0 ? .34 : .2) - dusk) * (1 - Math.exp(-dt * 2.5)); tone += (got / ALL - tone) * (1 - Math.exp(-dt * 3)); jolt = Math.max(0, jolt - dt * 1.7);
      if (out < 0 && t >= next) { if (got < ALL) pour(); else { out = 0; Sound.pop(); for (let i = 0; i < 14; i++) stage.splash(X + (R() - .5) * hw, top + 6 * k, 1); } }
      const at = place(); m.vx = m.vy = 0;
      if (out < 0) { m.near = SMALL; m.face = Math.sin(t * .8 + .7) < -.25 ? -1 : 1; lean += (m.face - lean) * (1 - Math.exp(-dt * 5)); m.x = at.x + lean * 5 * k + Math.sin(t * 1.15) * 7 * k; m.y = t ? at.y + 14 * k + Math.sin(t * 1.9) * 5 * k : -400; }   // 꼬리 쪽이 길어서 머리 쪽으로 조금 비켜 놓는다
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
      const u = out < 0 ? 0 : out / OUT, a = 1 - ease((u - .3) * 1.9), p = place(), open = ease(u * 2.6), q = 1 + jolt * .03, id = open < .5 ? 'bagtied' : 'bagopen', [[l0, r0, kn], side] = EDGE[id];
      const w = hw * 2 * q / (r0 - l0), h = hh * 2 / q / (1 - kn), x0 = -w * (l0 + r0) / 2, y0 = -h * (kn + 1) / 2, turned = f => { g.save(); g.translate(p.x, p.y); g.rotate(p.turn); f(); g.restore(); };
      const body = () => { side.forEach(([l, , y], i) => g[i ? 'lineTo' : 'moveTo'](x0 + l * w, y0 + y * h)); for (let i = side.length; i--;) g.lineTo(x0 + side[i][1] * w, y0 + side[i][2] * h); g.closePath(); };
      // 은은한 불빛. 봉지 안은 덜 어둡게 해서 베타가 잘 보인다
      g.save(); g.fillStyle = `rgba(14,26,46,${dusk * (1 - ease((u - .7) / .3) * .5)})`; g.beginPath(); g.rect(-4, top, W + 8, H); if (out < 0 && t) turned(body); g.fill('evenodd'); g.restore(); if (a <= 0 || !t) return;
      g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.turn);
      // 물: 섞을 때마다 어항 물빛에 가까워진다. 가장자리가 짙고 가운데는 맑다. 풀리면 아래로 빠져나간다
      const c = WATER.map((v, i) => Math.round(mix(v, TANK[i], tone))).join(), lv = y0 + h * mix(.34, 1.02, ease(u * 1.7)), rip = i => lv + Math.sin(i * 1.1 + t * 4) * (1.4 + jolt * 5) * k, X0 = -hw * 1.1, step = hw * .22;
      g.save(); g.beginPath(); body(); g.clip(); g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(X0 + i * step, rip(i)); g.lineTo(-X0, hh * 1.3); g.lineTo(X0, hh * 1.3); g.closePath();
      const sh = g.createRadialGradient(0, hh * .15, hw * .3, 0, hh * .15, hw * 1.35); sh.addColorStop(0, `rgba(${c},${mix(.2, .06, tone)})`); sh.addColorStop(1, `rgba(${c},${mix(.72, .5, tone)})`); g.fillStyle = sh; g.fill();
      g.lineWidth = (px ? 3 : 2) * Math.max(.8, k); g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(X0 + i * step, rip(i)); g.stroke();
      for (const s of swirl) for (let i = 0; i < 9; i++) { const b = s.a + i * .23, z = (1.2 + i * .28) * k * (1 - s.p * .5), x = Math.cos(b) * hw * s.r * (1 + s.p * .5), y = hh * .15 + Math.sin(b) * hh * s.r * .7 * (1 + s.p * .5); g.globalAlpha = a * (1 - s.p) * .8; g.fillStyle = '#f2fdff'; if (px) g.fillRect(x - z, y - z, z * 2, z * 2); else { g.beginPath(); g.arc(x, y, z, 0, TAU); g.fill(); } }   // 물이 섞이며 도는 잔 방울
      g.restore();
      // 비닐. 그림을 끝내 못 받았을 때만 테두리 선으로 그린다
      const film = Pics.art(id); if (film) { g.imageSmoothingEnabled = !px; g.imageSmoothingQuality = 'high'; g.drawImage(film.im, film.x, film.y, film.w, film.h, x0, y0, w, h); } else if (film === null) { g.beginPath(); body(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); }
      g.restore(); g.save();
      for (const d of drops) { if (px) { g.fillStyle = '#c9f0f6'; g.fillRect(d.x - d.r, d.y - d.r, d.r * 2, d.r * 2.4); } else { g.beginPath(); g.ellipse(d.x, d.y, d.r * .8, d.r * 1.3, 0, 0, TAU); g.fillStyle = 'rgba(190,236,244,.95)'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(48,112,126,.6)'; g.stroke(); } }
      for (const r of rings) { g.strokeStyle = `rgba(255,255,255,${.8 * (1 - r.p)})`; g.lineWidth = px ? 2.6 : 1.8; g.beginPath(); g.ellipse(r.x, top + 6 * k, (8 + r.p * 60) * k, (2 + r.p * 4) * k, 0, 0, TAU); g.stroke(); } g.restore();
    }
  }
  return { play };
})();
