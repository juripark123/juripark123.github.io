// 헤엄의 결. 몸이 움직인 만큼 지느러미가 물에 끌리고, 멈추면 앞으로 부풀고, 돌면 꼬리가 늦게 따라온다
// 물고기는 쉬지 않고 같은 박자로 젓지 않는다. 몇 번 힘차게 젓고 몸을 편 채 미끄러진다(burst-and-coast)
const Sway = (() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rand = (a, b) => a + Math.random() * (b - a);
  // 꼬리마다 [끌림: 물에 얼마나 크게 휘나, 되돌아오는 빠르기]. 긴 베일은 크고 느리게, 짧은 플라캇은 작고 빠르게
  const SILK = { veil: [1.25, 5], plakat: [.55, 10], delta: [.95, 6.5], crown: [.9, 7], half: [1.05, 5.8], sun: [1, 6], spade: [.95, 6.5], rose: [1.15, 5.2], hmpk: [.55, 9.5], comb: [1, 6] };
  // 성격마다 [젓는 동안, 미끄러지는 동안]에 곱하는 값. 느긋한 아이는 길게 미끄러지고, 호기심 많은 아이는 종종걸음치듯, 새침한 아이는 짧게 젓고 오래 살핀다
  const GAIT = { calm: [1.25, 1.45], curious: [.8, .7], shy: [.7, 1.3], brave: [1.05, .75], glut: [1, 1] };
  // 용수철 하나. s = [자리, 빠르기], w 되돌아오는 빠르기, z 흔들림이 잦아드는 정도(1보다 작으면 한 번 지나쳤다가 돌아온다)
  const spring = (s, to, w, z, dt) => { s[1] += ((to - s[0]) * w * w - 2 * z * w * s[1]) * dt; s[0] += s[1] * dt; };
  // 쉬엄쉬엄 갈 때 미는 힘에 곱하는 값. 젓는 동안 크고 미끄러지는 동안 작다. 평균은 1쯤이라 가는 시간은 그대로다
  function kick(m, t, far, temper) {
    const K = m.kick || (m.kick = { at: t, on: .5, off: .8 }); let e = t - K.at; if (e < 0 || e > K.on + K.off) { K.at = t; const G = GAIT[temper] || GAIT.glut; K.on = rand(.45, .75) * G[0]; K.off = rand(.55, 1.05) * G[1]; e = 0; }
    const push = e < K.on ? Math.sin(e / K.on * Math.PI) : 0; K.now = push * far; return 1 + (.22 + push * (K.on + K.off) * .78 / (K.on * .6366) - 1) * far;   // far: 0이면 고르게(도착할 때), 1이면 또렷하게
  }
  // 화면의 베타 q가 이번에 움직인 자리로 지느러미의 결을 정한다. k: 화면 크기 배율, yaw: 몸이 보는 각
  function step(q, t, dt, k, yaw, tail, still) {
    const w = q.sway || (q.sway = { x: q.x, y: q.y, yaw, at: t, v: 0, vy: 0, turn: 0, slow: 0, body: q.beat || 0, amp: 1, pull: [0, 0], lift: [0, 0], tip: [0, 0], whip: [0, 0] });
    const gap = t - w.at; w.at = t; if (still || gap <= 0 || gap > .25 || Math.hypot(q.x - w.x, q.y - w.y) > 400 * k) { Object.assign(w, { x: q.x, y: q.y, yaw, v: 0, vy: 0, turn: 0, slow: 0 }); if (still) { w.amp = 1; for (const s of [w.pull, w.lift, w.tip, w.whip]) s[0] = s[1] = 0; w.body = q.beat || 0; } return w; }
    const near = r => 1 - Math.exp(-gap * r), head = Math.cos(yaw), vx = (q.x - w.x) / gap / k, vy = (q.y - w.y) / gap / k;
    w.v += (clamp(vx * Math.sign(head || 1) * Math.min(1, Math.abs(head) * 1.5), -400, 700) - w.v) * near(12); w.vy += (clamp(vy, -400, 400) - w.vy) * near(10); w.turn += (clamp((yaw - w.yaw) / gap, -7, 7) - w.turn) * near(16); w.x = q.x; w.y = q.y; w.yaw = yaw;
    w.slow += (w.v - w.slow) * near(2.6); const [soft, back] = SILK[tail] || SILK.half, gain = w.v - w.slow, fast = clamp(w.v / 300, 0, 1);
    // 앞으로 갈수록 뒤로 쓸리고, 갑자기 느려지면 앞으로 부푼다
    const n = Math.ceil(gap / .017), h = gap / n; for (let i = 0; i < n; i++) {
      spring(w.pull, clamp(fast * .95 + gain / 420, -.75, 1), back, .5, h);
      spring(w.lift, clamp(-w.vy / 240, -1, 1) * soft, back * 1.1, .55, h); spring(w.tip, w.lift[0], back * .8, .42, h);   // 끝은 뿌리보다 한 박자 더 늦다
      spring(w.whip, clamp(-w.turn * .085 * soft, -.5, .5), back * 1.25, .38, h);
    }
    // 몸의 물결: 힘을 줄 때 크고 빠르게, 미끄러질 때는 몸을 편다. 가만히 떠 있을 때는 살랑살랑
    const effort = clamp(Math.max(gain / 90, 0) + (q.kick && t - q.kick.at < q.kick.on ? q.kick.now || 0 : 0) + Math.max(0, fast - .25) * 1.1, 0, 1), rest = 1 - clamp(w.v / 45, 0, 1), pace = q.pace == null ? 1 : q.pace, quick = back / 6;
    w.amp += ((.42 + .33 * rest + .8 * effort) - w.amp) * near(effort > w.amp - .42 ? 7 : 3); w.body += gap * pace * (.95 + effort * (1.1 + .5 * quick) + fast * .5);
    return w;
  }
  // 그리기에 넘길 값. twin: 유리에 비친 모습이면 휘는 쪽이 반대다
  const of = (w, ph, twin) => ({ body: w.body + ph, amp: w.amp, v: Math.max(0, w.v), pull: clamp(w.pull[0], -.8, 1.1), lift: clamp(w.lift[0], -1.3, 1.3), tip: clamp(w.tip[0], -1.5, 1.5), whip: clamp(w.whip[0], -.7, .7) * (twin ? -1 : 1) });
  return { step, of, kick, SILK };
})();
