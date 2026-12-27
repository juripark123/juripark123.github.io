// 홍차빛 어항. 아몬드잎을 띄우면 물이 홍차처럼 물들고, 며칠에 걸쳐 저절로 맑아진다. 잎은 하루 떠 있다가 바닥에 가라앉는다
// 저장: 어항 T.tea = { d: 잎을 띄운 날, x: 잎 자리 0~1 }. 다 맑아지면 없는 것으로 본다(다음에 띄울 때 덮어쓴다)
// 꼭 할 일이 아니다. 띄우지 않아도 손해는 없고, 물갈이를 해도 빛깔은 그대로 옅어진다
const Tea = (() => {
  const DAYS = [1, .82, .62, .42, .22], REST = 4;                 // 날마다 남은 진하기. 우러난 동안 밤마다 조금 더 푹 쉰다(게임 규칙)
  const TOP = [248, 208, 146], LOW = [222, 160, 94], GROW = 3.4;  // 물 위쪽과 아래쪽 빛깔(곱하기), 다 퍼지는 데 걸리는 초
  const day = () => Core.S.day, px = () => View.style === 'px', age = T => T && T.tea ? day() - T.tea.d : 99;
  const power = T => { const a = age(T); return a < 0 ? 0 : DAYS[a] || 0; }, of = f => f && Core.tankFor(f), rest = f => power(of(f)) ? REST : 0;
  const deep = f => power(of(f)) > .5;                            // 아직 진해서 새 잎이 필요 없다
  const shade = (C, s) => `rgb(${C.map(v => Math.round(255 - (255 - v) * s))})`;
  const fill = (g, y, h, s) => { const e = g.createLinearGradient(0, y, 0, y + h); e.addColorStop(0, shade(TOP, s)); e.addColorStop(1, shade(LOW, s)); return e; };
  let now = null;                                                 // 지금 퍼지는 중: { T, t, c, blobs }
  // 어항 배경에 물빛을 입힌다(decorate.js tank). 배경은 바뀔 때만 그려서 느려지지 않는다
  function tint(g, T, W, H, top) { const s = now && now.T === T ? 0 : power(T); if (!s) return; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = fill(g, top, H - top, s); g.fillRect(0, top, W, H - top); g.restore(); }
  // 앞 유리에 아주 옅게. 베타도 그 물속에 있는 것처럼 보인다
  function front(g, T, W, H, top) { const s = now && now.T === T ? 0 : power(T); if (!s) return; g.fillStyle = `rgba(190,122,54,${(.11 * s).toFixed(3)})`; g.fillRect(0, top, W, H - top); }
  // 방에서 보이는 어항. 뒤가 비치는 그림이라 옅게 덮는다
  function home(g, T, W, H) { const s = power(T); if (s) { g.fillStyle = `rgba(206,134,58,${(.36 * s).toFixed(3)})`; g.fillRect(W * .02, H * .035, W * .96, H * .945); } }
  function brew(f) {                                              // 잎을 띄운다. 저장이 먼저, 물드는 모습은 나중
    const T = of(f); if (!T) return; stop(); const from = power(T); T.tea = { d: day(), x: +(.18 + Math.random() * .46).toFixed(2) };
    const st = window.stage; if (!st || window.place !== 'tank' || st.items !== T.items || st.calm) { if (st && st.items === T.items) st.backdrop(); return; }
    const P = px(), w = P ? 78 : 96, h = Math.round(w * st.H / st.W), c = el('canvas', { class: 'teawash', width: w, height: h }); st.bg.after(c);
    now = { T, t: 0, c, from, x: T.tea.x, blobs: Array.from({ length: 9 }, (_, i) => ({ x: (i / 8 - .5) * .8, v: .35 + Math.random() * .65, w: .1 + Math.random() * .13, s: Math.random() * 6 })) };
    st.backdrop(); wash();
  }
  function stop() { if (!now) return; now.c.remove(); now = null; if (window.stage) stage.backdrop(); }
  // 잎에서 갈색 물이 실처럼 내려오며 번진다. 작은 그림을 늘려 써서 가볍다
  function wash() {
    const { c, t, x, blobs, from } = now, g = c.getContext('2d'), w = c.width, h = c.height, top = Math.round(Decorate.TANK.top * h), u = Math.min(1, t / GROW), all = Math.max(from, Math.pow(Math.max(0, u - .35) / .65, 1.4)); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.save(); g.beginPath(); g.rect(0, top, w, h - top); g.clip(); g.fillStyle = fill(g, top, h - top, all); g.fillRect(0, top, w, h - top); g.globalCompositeOperation = 'multiply';
    for (const b of blobs) { const e = 1 - Math.pow(1 - u, 1.6), y = top + (h - top) * e * b.v * .95, X = w * (x + b.x * (.25 + e) + Math.sin(t * 1.5 + b.s) * .025), r = w * (b.w * .5 + e * b.w * 1.9), a = Math.min(1, t * 1.6) * (1 - all) * .42, q = g.createRadialGradient(X, y, 0, X, y, r); q.addColorStop(0, shade(LOW, a)); q.addColorStop(.6, shade(TOP, a * .6)); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(X - r, y - r, r * 2, r * 2); }
    g.restore();
  }
  // stage.show가 부른다: 떠 있거나 가라앉은 잎
  function draw(st, g, dt) {
    if (window.place !== 'tank' || !st.glass) { if (now) stop(); return; } const T = st.f && of(st.f), s = T && T.items === st.items ? power(T) : 0; if (now && (now.T !== T || !now.c.isConnected)) stop(); if (!s || st.ebb && !now) return;
    if (now) { now.t += dt; if (now.t >= GROW) stop(); else wash(); }
    const P = px(), k = (st.u || st.w) / 390, z = 62 * k, wy = Decorate.TANK.top * st.H, t = st.calm ? 0 : st.t, a = age(T), X = T.tea.x * st.W; g.save();
    if (!a) {                                                     // 물에 떠서 까딱까딱. 위쪽 이름표에 가리지 않는 높이에 둔다
      const q = now ? Math.min(1, now.t / .38) : 1, y = Math.max(wy + 21 * k, 128) - (1 - q * q) * 120 * k + Math.sin(t * 1.5) * 1.6 * k; if (now && q >= 1 && !now.hit) { now.hit = 1; Sound.splash(); for (let i = 0; i < 6; i++) st.bits.push({ x: X + (Math.random() - .5) * z, y: wy + 8 * k, vx: (Math.random() - .5) * 60, vy: 30 + Math.random() * 40, r: 1.5 + Math.random() * 2.5, life: .8, k: .9 }); }
      if (now && now.hit) { const r = (now.t - .38) / 1.2; if (r < 1) { g.strokeStyle = `rgba(255,255,255,${(.8 * (1 - r)).toFixed(2)})`; g.lineWidth = P ? 2.4 : 1.6; g.beginPath(); g.ellipse(X, wy + 5 * k, z * (.5 + r * 1.1), 5 * k * (.6 + r), 0, 0, 7); g.stroke(); } }
      g.translate(X + Math.sin(t * .4) * 5 * k, y); g.rotate(Math.sin(t * 1.1) * .05 + (1 - q) * .8); g.scale(1, now && q < 1 ? .7 : .42);
    } else { g.translate(X, st.H * .925); g.fillStyle = 'rgba(58,40,24,.22)'; g.beginPath(); g.ellipse(0, 5 * k, z * .46, 5 * k, 0, 0, 7); g.fill(); g.scale(T.tea.x > .5 ? -1 : 1, .46); g.globalAlpha = Math.min(1, .55 + s * .5); }
    g.imageSmoothingEnabled = !P; leaf(g, z); g.restore();
  }
  function leaf(g, z) { try { Scenes.item(g, 'almond', z, { style: View.style }); } catch (e) {} }
  return { brew, tint, front, home, draw, power, rest, deep, stop, DAYS };
})();
