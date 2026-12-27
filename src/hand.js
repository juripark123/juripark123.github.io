// 어항에서 손을 따라오는 마음. 낯설면 망설이고 떨어져 보다가 돌아가고, 친해질수록 가까이 오래 따라온다
// 집 어항을 볼 때만 쓴다(home.js의 stage.on.hand). 먹이 주기, 재주, 놀이, 모험, 쇼의 조종은 그대로다
const Hand = (() => {
  const EASY = { brave: .16, curious: .12, glut: .1, calm: 0, shy: -.12 };   // 성격마다 손을 겁내지 않는 정도
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const trust = f => clamp(.06 + (f.love || 0) / 50 + (EASY[f.temper] || 0) * (1 - clamp((f.love || 0) / 50, 0, 1)), 0, 1);   // 친밀도 47쯤이면 누구나 손끝까지 온다
  const on = st => !!(st.on.hand && !st.on.trick && st.me && !st.hungry && !st.foods.length && !st.flaring && !Decorate.editing);
  // 손이 닿아 있을 때 이번 순간에 갈 곳. { goal, soft }를 주고, goal이 없으면 제 할 일을 한다
  function lead(st, dt) {
    const m = st.me, b = trust(st.f); if (b >= .95) { m.hand = null; return null; }
    const [x, y] = st.toWorld(st.goal), h = m.hand && st.t - m.hand.seen < .4 ? m.hand : (m.hand = { t: 0, off: Math.max(0, m.hand ? m.hand.off - (st.t - m.hand.seen) : 0), x, y, v: 0 });   // 손을 뗐다 바로 대도 돌아간 마음은 남는다
    h.v += (Math.hypot(x - h.x, y - h.y) / Math.max(dt, .004) - h.v) * Math.min(1, dt * 12); h.x = x; h.y = y; h.seen = st.t;
    const o = st.mouth(), dx = x - o[0], dy = y - o[1], L = Math.hypot(dx, dy) || 1, side = x - m.x, dir = Math.abs(side) > 34 * (st.u || st.w) / 390 ? Math.sign(side) : m.face, k = (st.u || st.w) / 390;   // 거리는 입 끝에서 잰다
    if (h.off > 0) { h.off -= dt; h.t = 0; return { goal: null }; }
    if (b < .5 && h.t > .15 && L < 105 * k && h.v > 420 * k) {   // 가까이에서 손을 휙 움직이면 놀라 물러난다
      m.vx -= dir * (170 - 200 * b) * k; m.vy -= Math.sign(dy) * 30 * k; h.off = 1.4 - b; h.v = 0; return { goal: null }; }
    h.t += dt; const wait = (1 - b) * 1.1, stay = b < .7 ? wait + 1.8 + b * 11 : 1e9;
    if (h.t > stay) { h.off = 3.2 - 2.4 * b; m.face = -dir; m.vx -= dir * 70 * k; return { goal: null }; }   // 볼 만큼 봤으면 돌아선다
    if (h.t < wait) return { goal: [m.x + dir * Idle.snout(st) - st.cam[0], m.y - st.cam[1]], soft: st.soft * .4 };   // 돌아보기만 하고 망설인다
    const gap = (1 - b) * st.w * .34, far = L - gap, go = far > 0 ? far : far < -24 * k ? far + 24 * k : 0;   // 너무 가까우면 바라본 채 물러난다
    return { goal: [o[0] + dx / L * go - st.cam[0], o[1] + dy / L * go - st.cam[1]], soft: st.soft * (.5 + .5 * b) };
  }
  // 빈 물을 톡 쳤을 때: 낯선 아이는 조금만 다가온다
  const tap = (st, x, y) => { const b = on(st) ? trust(st.f) : 1, o = st.mouth(), q = .2 + .8 * b; return b >= .95 ? [x, y, 1] : [o[0] + (x - o[0]) * q, o[1] + (y - o[1]) * q, .4 + .6 * b]; };
  return { trust, on, lead, tap };
})();
