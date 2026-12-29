// 헤엄의 결. 척추는 이어진 마디이고, 지느러미는 살 하나하나가 따로 물에 끌린다
// 척추: 몸통 마디는 근육이 저어 물결을 만들고, 꼬리 쪽 마디는 앞 마디에 매달려 늦게 따라온다. 오르내릴 때는 위아래로도 휜다
// 지느러미: 살마다 되돌아오는 빠르기가 조금씩 달라 같은 물살에도 저마다 다르게 휜다. 옆의 살과는 막으로 이어져 서로 당긴다
// 물고기는 쉬지 않고 같은 박자로 젓지 않는다. 몇 번 힘차게 젓고 몸을 편 채 미끄러진다(burst-and-coast)
const Sway = (() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rand = (a, b) => a + Math.random() * (b - a);
  // 꼬리마다 [끌림: 물에 얼마나 크게 휘나, 되돌아오는 빠르기]. 긴 베일은 크고 느리게, 짧은 플라캇은 작고 빠르게
  const SILK = { veil: [1.25, 5], plakat: [.55, 10], delta: [.95, 6.5], crown: [.9, 7], half: [1.05, 5.8], sun: [1, 6], spade: [.95, 6.5], rose: [1.15, 5.2], hmpk: [.55, 9.5], comb: [1, 6], round: [.8, 7.5] };
  // 성격마다 [젓는 동안, 미끄러지는 동안]에 곱하는 값. 느긋한 아이는 길게 미끄러지고, 호기심 많은 아이는 종종걸음치듯, 새침한 아이는 짧게 젓고 오래 살핀다
  const GAIT = { calm: [1.25, 1.45], curious: [.8, .7], shy: [.7, 1.3], brave: [1.05, .75], glut: [1, 1] };
  // 척추 마디의 자리(그림의 가로). 앞의 넷은 근육이 있는 몸통, 뒤의 넷은 꼬리지느러미 속이라 힘없이 따라온다
  const JOINT = [500, 440, 380, 320, 250, 170, 80, -40], N = JOINT.length, MUSCLE = [0, .05, .115, .2];
  // 지느러미살 열둘: 꼬리 위에서 아래로 다섯, 등 앞에서 뒤로 셋, 뒷지느러미 앞에서 뒤로 셋, 배지느러미 하나
  // [붙은 자리의 척추 마디, 몸 가운데에서 떨어진 거리, 무게(클수록 느리다)]
  const RAY = [[5, 330, 1.12], [6, 350, 1], [6, 360, .94], [6, 350, 1.03], [5, 330, 1.16], [1, 60, .8], [2, 100, .95], [3, 150, 1.12], [1, 60, .84], [2, 110, 1], [3, 160, 1.15], [0, 40, .72]], FIN = [[0, 5], [5, 8], [8, 11], [11, 12]];
  // 돌 때 끌리는 살 일곱(등 셋, 뒷지느러미 셋, 배지느러미): [붙은 척추 마디, 도는 축에서 뒤로 떨어진 거리]
  const HUNG = [[0, 105], [2, 125], [3, 145], [0, 95], [1, 115], [3, 135], [0, 40]];
  // 살의 세 자리(몸쪽, 끝, 끝자락): [앞 자리를 따라 도는 빠르기, 뒤로 더 누운 거리]. 몸쪽은 척추를, 끝은 몸쪽을, 끝자락은 끝을 따라 돈다
  const CHAIN = [[.6, 5], [1.05, 20], [.95, 35]];
  // 덜 돈 각을 살의 세 자리(1/3, 2/3, 끝)가 기우는 각으로 바꾸는 배수. 뿌리는 몸을 따라 곧게 서고 끝으로 갈수록 크게 기울어 둥글게 말린다
  const CURL = [.5, 1.15, 1.8];
  const list = n => new Float32Array(n);
  // 용수철 하나. s = [자리, 빠르기], w 되돌아오는 빠르기, z 흔들림이 잦아드는 정도(1보다 작으면 한 번 지나쳤다가 돌아온다)
  const spring = (s, to, w, z, dt) => { s[1] += ((to - s[0]) * w * w - 2 * z * w * s[1]) * dt; s[0] += s[1] * dt; };
  const pull = (P, V, i, to, w, z, dt, most) => { V[i] += ((to - P[i]) * w * w - 2 * z * w * V[i]) * dt; P[i] += V[i] * dt; if (P[i] > most) { P[i] = most; V[i] = Math.min(0, V[i]); } else if (P[i] < -most) { P[i] = -most; V[i] = Math.max(0, V[i]); } };
  // 쉬엄쉬엄 갈 때 미는 힘에 곱하는 값. 젓는 동안 크고 미끄러지는 동안 작다. 평균은 1쯤이라 가는 시간은 그대로다
  function kick(m, t, far, temper) {
    const K = m.kick || (m.kick = { at: t, on: .5, off: .8 }); let e = t - K.at; if (e < 0 || e > K.on + K.off) { K.at = t; const G = GAIT[temper] || GAIT.glut; K.on = rand(.45, .75) * G[0]; K.off = rand(.55, 1.05) * G[1]; e = 0; }
    const push = e < K.on ? Math.sin(e / K.on * Math.PI) : 0; K.now = push * far; return 1 + (.22 + push * (K.on + K.off) * .78 / (K.on * .6366) - 1) * far;   // far: 0이면 고르게(도착할 때), 1이면 또렷하게
  }
  const rest = w => { w.pull[0] = w.pull[1] = w.lift[0] = w.lift[1] = 0; for (const k of ['a', 'av', 'b', 'bv', 'ray', 'rv', 'lay', 'lv', 'tip', 'pv', 'trail', 'dv', 'hem', 'hv', 'hang', 'gv']) w[k].fill(0); w.stir = 0; w.facing = null; };
  // 화면의 베타 q가 이번에 움직인 자리로 척추와 지느러미를 정한다. k: 화면 크기 배율, yaw: 몸이 보는 각, pitch: 고개를 숙인 각(아래가 +), yawAt: 몸의 한 자리가 보는 각을 주는 함수(꼬리는 머리보다 늦게 돈다)
  function step(q, t, dt, k, yaw, tail, still, pitch = 0, yawAt = null) {
    const w = q.sway || (q.sway = { x: q.x, y: q.y, yaw, pitch, at: t, v: 0, vy: 0, turn: 0, nod: 0, slow: 0, body: q.beat || 0, amp: 1, pull: [0, 0], lift: [0, 0], a: list(N), av: list(N), b: list(N), bv: list(N), ray: list(12), rv: list(12), lay: list(12), lv: list(12), tip: list(12), pv: list(12), trail: list(12), dv: list(12), hem: list(12), hv: list(12), hang: list(12), gv: list(12), facing: null, spin: list(21), wave: (q.ph || 0) * 2.3, stir: 0, turns: list(N), yaws: null, ph: (q.ph || 0) * 1.7 });
    const gap = t - w.at; w.at = t; if (still || gap <= 0 || gap > .25 || Math.hypot(q.x - w.x, q.y - w.y) > 400 * k) { Object.assign(w, { x: q.x, y: q.y, yaw, pitch, v: 0, vy: 0, turn: 0, nod: 0, slow: 0, yaws: null, facing: null }); w.turns.fill(0); if (still) { w.amp = 1; w.body = q.beat || 0; rest(w); } return w; }
    const near = r => 1 - Math.exp(-gap * r), head = Math.cos(yaw), vx = (q.x - w.x) / gap / k, vy = (q.y - w.y) / gap / k;
    w.v += (clamp(vx * Math.sign(head || 1) * Math.min(1, Math.abs(head) * 1.5), -400, 700) - w.v) * near(12); w.vy += (clamp(vy, -400, 400) - w.vy) * near(10); w.turn += (clamp((yaw - w.yaw) / gap, -7, 7) - w.turn) * near(16); w.nod += (clamp((pitch - w.pitch) / gap, -4, 4) - w.nod) * near(14); w.x = q.x; w.y = q.y; w.yaw = yaw; w.pitch = pitch;
    const Y = w.yaws, T = w.turns; w.yaws = Y || list(N); for (let j = 0; j < N; j++) { const y = yawAt ? yawAt(JOINT[j]) : yaw; T[j] += ((Y ? clamp((y - Y[j]) / gap, -8, 8) : 0) - T[j]) * near(24); w.yaws[j] = y; }
    if (!w.facing) { w.facing = list(21); w.spin.fill(0); for (let o = 0; o < 21; o++) w.facing[o] = w.yaws[HUNG[o / 3 | 0][0]]; }   // 마디마다 도는 빠르기
    w.slow += (w.v - w.slow) * near(2.6); const [soft, back] = SILK[tail] || SILK.half, gain = w.v - w.slow, fast = clamp(w.v / 300, 0, 1), up = clamp(-w.vy / 240, -1, 1);
    // 몸의 물결: 힘을 줄 때 크고 빠르게, 미끄러질 때는 몸을 편다. 가만히 떠 있을 때는 거의 멎는다
    const effort = clamp(Math.max(gain / 90, 0) + (q.kick && t - q.kick.at < q.kick.on ? q.kick.now || 0 : 0) + Math.max(0, fast - .25) * 1.1, 0, 1), idle = 1 - clamp(w.v / 45, 0, 1), pace = q.pace == null ? 1 : q.pace, quick = back / 6;
    w.amp += ((.42 - .24 * idle + .8 * effort) - w.amp) * near(effort > w.amp - .42 ? 7 : 3); const beat = pace * (.95 + effort * (1.1 + .5 * quick) + fast * .5);
    // stir: 몸이 움직여 지느러미 둘레의 물이 일렁이는 정도(0~1). 출발, 멈춤, 돌기, 꼬리 치기에서만 생기고 저절로 잦아든다. 큰 지느러미는 천천히, 짧은 지느러미는 금방 멎는다
    const heavy = clamp((soft - .6) / .4, 0, 1), surge = clamp(gain / 260, -1, 1), moved = clamp(.75 * effort + .7 * Math.abs(surge) + .3 * Math.abs(w.turn) + .35 * Math.abs(w.nod) + .4 * fast + Math.abs(w.vy) / 500, 0, 1);
    w.stir += (moved - w.stir) * near(moved > w.stir ? 5 : .8 * (back / 5.8) ** 2); const flow = pace * (.5 + 3.4 * w.stir), breeze = .2 + .58 * w.stir;
    const { a, av, b, bv, ray, rv, lay, lv, tip, pv, trail, dv, hem, hv, hang, gv } = w, n = Math.ceil(gap / .009), h = gap / n, loose = 9 + back * 1.1;
    for (let s = 0; s < n; s++) {
      w.body += h * beat; w.wave += h * flow; const time = t - gap + h * s + w.ph;
      spring(w.pull, clamp(fast * .95 + gain / 420, -.75, 1), back, .5, h); spring(w.lift, up * soft, back * 1.1, .55, h);
      for (let j = 1; j < N; j++) {
        const m = j < 4;                                         // 좌우(a)와 위아래(b)로 앞 마디에 매달린다
        pull(a, av, j, m ? w.amp * MUSCLE[j] * Math.sin(w.body * 3 + JOINT[j] * .011) - w.turn * .004 * j * soft : a[j - 1] * 1.13 - w.turn * .007 * soft, m ? 24 : loose, m ? .8 : .42, h, .95);
        pull(b, bv, j, m ? -w.nod * .024 * j - w.lift[0] * .034 * j : b[j - 1] * 1.12 - w.nod * .024 * soft - w.lift[0] * .045, m ? 13 : loose * .8, m ? .7 : .45, h, .5);
      }
      for (const [from, to] of FIN) for (let i = from; i < to; i++) {
        const [j, , heavy] = RAY[i], r = back * 1.75 / heavy, l = i > from ? i - 1 : i, g = i < to - 1 ? i + 1 : i, idx = i - from, tailRay = i < 5, z = .34 + .05 * (i % 3);
        // 살마다 따로 이는 잔물결. 박자가 서로 어긋나서 한꺼번에 움직이지 않는다
        const hum = Math.sin(time * (2 + 1.5 * (i * .618 % 1)) - idx * 1.15 + i) * .6 + Math.sin(time * (3.2 + 1.2 * (i * .414 % 1)) + i * 2.4) * .4, still = breeze;
        // 그림 면 안에서 휘는 정도. 꼬리는 라디안(아래가 +), 나머지는 끝이 뒤로 밀리는 픽셀
        const flat = tailRay ? w.lift[0] * .15 + bv[j] * .05 * soft + hum * .085 * soft * still + w.pull[0] * .05 * (2 - idx) * .5 + heavy * ((surge * .17 + w.pull[0] * .04) * (2 - idx) * .5 + w.lift[0] * .12 + av[5] * .05 * Math.cos(idx * 1.9 + .4))   // 출발하면 우산처럼 오므라들고 멈추면 앞으로 부풀며, 꼬리를 치면 살마다 다르게 휜다
          : (w.pull[0] * 15 + heavy * (surge * 16 + av[3] * 5 * Math.cos(idx * 2.1)) + (i < 8 ? 1 : -1) * w.lift[0] * 10 + hum * 10 * still) * (i === 11 ? 1.5 : 1) * Math.min(1.1, soft);
        pull(ray, rv, i, flat + ((ray[l] + ray[g]) / 2 - ray[i]) * .5, r, z, h, tailRay ? .34 : 32);
        // 옆으로 휘는 정도(끝의 픽셀). 척추가 옆으로 밀면 살은 반대로 남는다
        pull(lay, lv, i, clamp((T[j] * (tailRay ? 3 + 5 * (idx - 2) ** 2 : 0) + av[j] * (tailRay ? 9 : 13)) * soft, -105, 105) + hum * 14 * still + ((lay[l] + lay[g]) / 2 - lay[i]) * .45, r * 1.35, z + .1, h, 125);
        // 살은 뿌리, 가운데(ray, lay), 끝(tip, trail), 끝자락(hem, hang)이 차례로 매달려 있다. 몸이 움직인 여파가 뿌리에서 끝으로 늦게 전해지고, 멈추면 한 번 지나쳤다가 물에 눌려 가라앉는다
        pull(tip, pv, i, ray[i], r * .58, .42, h, tailRay ? .42 : 42); pull(hem, hv, i, tip[i], r * .62, .46, h, tailRay ? .5 : 50); pull(trail, dv, i, lay[i], r * .62, .42, h, 140); pull(hang, gv, i, trail[i], r * .66, .46, h, 150);
      }
      // 돌 때는 자리마다 보는 각을 따로 셈한다. 몸이 먼저 돌아도 끝은 물에 남아 있다가, 앞 자리가 끌고 갈 때 비로소 돌기 시작해 마지막에 휙 넘어온다
      for (let o = 0; o < 21; o++) {
        const i = o / 3 | 0, m = o % 3, f = back * 1.75 / RAY[i + 5][2] * CHAIN[m][0], to = m ? w.facing[o - 1] : w.yaws[HUNG[i][0]];
        w.spin[o] += ((to - w.facing[o]) * f * f - 1.1 * f * w.spin[o]) * h; w.facing[o] += w.spin[o] * h;
      }
    }
    return w;
  }
  // 척추의 한 자리 x에서 마디 값을 부드럽게 잇는다. 머리는 몸이 젓는 반대쪽으로 아주 조금 흔들린다
  function at(A, x) {
    if (x >= JOINT[0]) return 0; if (x <= JOINT[N - 1]) return A[N - 1]; let j = 1; while (x < JOINT[j]) j++;
    const f = (JOINT[j - 1] - x) / (JOINT[j - 1] - JOINT[j]), p = A[Math.max(0, j - 2)], u = A[j - 1], v = A[j], n = A[Math.min(N - 1, j + 1)];
    return u + .5 * f * (v - p + f * (2 * p - 5 * u + 4 * v - n + f * (3 * (u - v) + n - p)));
  }
  // 그리기에 넘길 값. twin: 유리에 비친 모습이면 옆으로 휘는 쪽이 반대다
  const of = (w, ph, twin) => {
    const s = twin ? -1 : 1, F = w.out || (w.out = { ray: list(12), curl: list(21), lay: list(12), tip: list(12), trail: list(12), hem: list(12), hang: list(12), whip: 0, press: 0, bend: x => at(w.b, x) + F.press * clamp((340 - x) / 260, 0, 1), side: x => (x > 500 ? -.16 * w.a[2] * Math.min(1, (x - 500) / 160) : at(w.a, x)) * F.sign + F.whip * clamp((560 - x) / 420, 0, 1) }); F.sign = s;
    for (let i = 0; i < 12; i++) { F.lay[i] = w.lay[i] * s; F.tip[i] = w.tip[i] - w.ray[i]; F.trail[i] = (w.trail[i] - w.lay[i]) * s; F.hem[i] = w.hem[i] - w.tip[i]; F.hang[i] = (w.hang[i] - w.trail[i]) * s; } 
    // 몸보다 덜 돈 각만큼 살을 둥글게 말고(curl), 그림 면 안에서는 앞으로(ray, tip, hem) 옮긴다
    F.ray.set(w.ray); F.curl.fill(0); if (w.facing && w.yaws) for (let i = 0; i < 7; i++) {
      let along = 0; for (let m = 0; m < 3; m++) {
        const late = .75 * Math.tanh((w.yaws[HUNG[i][0]] - w.facing[i * 3 + m]) / .75), far = HUNG[i][1] + CHAIN[m][1], y = -20 * Math.tanh(far * (1 - Math.cos(late)) / 20);
        F.curl[i * 3 + m] = late * CURL[m] * (i < 6 ? .86 + .13 * (i % 3) : 1) * s; [F.ray, F.tip, F.hem][m][i + 5] += y - along; along = y;
      }
    }
    F.wave = w.wave; F.lush = .05 + .6 * w.stir; F.stir = w.stir; F.whip = 0; F.press = 0; F.body = w.body + ph; F.amp = w.amp; F.v = Math.max(0, w.v); F.pull = clamp(w.pull[0], -.8, 1.1); F.lift = clamp(w.lift[0], -1.3, 1.3); return F;
  };
  return { step, of, kick, SILK };
})();
