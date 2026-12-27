// 플레어링하는 모습. 성격마다 펴는 빠르기, 차례, 몸짓이 다르다. 거울(home.js), 쇼(showview.js), 혼자 뽐내기(behavior.js)가 같이 쓴다
// 영상에서 본 것: 정면에서는 아가미 막이 얼굴을 동그랗게 두르고 등과 배의 지느러미가 위아래로 선다. 옆으로 돌 때는 머리를 낮추고 꼬리를 크게 휘두른다
// 논문에서 읽은 것: 정면으로 아가미를 여는 것이 먼저이고 옆모습 과시가 뒤따른다. 드센 아이일수록 정면을 좋아한다. 성격 다섯에 나눠 준 것은 게임의 표현이다
const Flaunt = (() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, bump = (t, a, b) => t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * Math.PI);
  const span = (e, a, b, up = .3, down = .3) => ease((e - a) / up) * (1 - ease((e - b) / down));   // a에서 펴서 b부터 접는다
  // fins 지느러미, gill 아가미(.17은 반쯤), front 나를 보기, lean 고개(아래가 +), roll 갸웃, turn 정면에서 머리 돌리기, glance 곁눈질
  // sweep 꼬리 휘두르기, tail 정면에서 꼬리를 몸 뒤로 보낸 정도(0이면 오던 쪽에 남는다), big 다가온 정도, dx dy 자리(390폭 기준), pace 지느러미 박자, gape 입. time 뒤에 rest 동안 접고 쉰다
  const WAY = {
    // 용감: 단숨에 활짝. 내내 정면으로 버티며 앞으로 두 번 밀고, 머리를 털어 아가미를 과시한다
    brave: { time: 6.4, rest: 1, act(e, p) { p.fins = ease(e / .28); p.gill = 1; const push = Math.max(bump(e, 1.2, 1.75), bump(e, 2.1, 2.65)), shake = bump(e, 3.1, 4.7); p.big = 1 + .05 * ease(e / .4) + .05 * push; p.dy = 7 * push; p.lean = .08 * push; p.turn = .34 * Math.sin((e - 3.1) * 11) * shake; p.tail = .85 * ease((e - .6) / .8); p.sweep = .55 * Math.sin(e * 4.4); p.pace = 1.5; } },
    // 느긋함: 부채를 펴듯 천천히. 오래 버티다가 스르르 옆으로 돌아 꼬리를 크게 보여 준다
    calm: { time: 8.6, rest: 1.8, act(e, p) { p.fins = span(e, .1, 8, 1.7, .6); p.gill = span(e, .5, 7, 1.2, .5); p.front = e < 5.4; p.roll = .05 * Math.sin(e * 1.2); p.tail = .5 * ease((e - 1.5) / 1.5) * (1 - ease((e - 4.8) / .6)); p.sweep = .5 * Math.sin(e * 1.7); p.lean = p.front ? 0 : .07; p.pace = .6; } },
    // 호기심: 이쪽저쪽으로 갸웃거리며 아가미를 열었다 닫았다. 거울 속 친구가 따라 하는지 본다
    curious: { time: 6.6, rest: .8, act(e, p) { p.fins = ease(e / .5) * (.82 + .18 * Math.sin(e * 3)); p.gill = Math.max(span(e, .3, 1.7, .2, .2), span(e, 2.4, 3.9, .2, .2), span(e, 4.6, 6.3, .2, .2)); const q = ease((e - .8) / .35) - 2 * ease((e - 2.7) / .4) + 2 * ease((e - 4.9) / .4); p.roll = .19 * q; p.turn = -.26 * q; p.dx = 13 * q; p.tail = .75 * ease((e - 2.7) / .6) * (1 - ease((e - 4.9) / .5)); p.sweep = .4 * Math.sin(e * 3.6); p.pace = 1.25; } },
    // 새침: 반만 열어 떠보고 한 발 물러난다. 짧게 활짝 편 다음에는 옆으로 서서 지느러미만 펴고 곁눈질한다
    shy: { time: 7.6, rest: 2.2, act(e, p) { p.fins = Math.max(.35 * span(e, .3, 1.3), span(e, 1.9, 7.1, .45, .5)); p.gill = Math.max(.17 * span(e, .4, 1.3), span(e, 1.9, 4.5, .3, .25)); p.front = e < 4.7; p.big = 1 - .05 * span(e, 1, 7, .4, .5); p.dy = -6 * span(e, 1, 4.4, .4, .4); p.glance = e > 5.4 ? 1.1 * bump(e, 5.5, 7.1) : 0; p.lean = e > 1 && e < 1.9 ? -.05 : 0; p.sweep = .22 * Math.sin(e * 2.4); p.pace = .8; } },
    // 먹보: 활짝 폈다가 먹이가 생각나 뻐끔거리고, 아차 하고 다시 편다
    glut: { time: 6.8, rest: 1.3, act(e, p) { const beg = span(e, 2.8, 4.1, .2, .2); p.fins = Math.max(span(e, 0, 2.6, .5, .4), span(e, 4.4, 6.5, .35, .4), .4 * beg); p.gill = Math.max(span(e, .1, 2.5, .3, .2), span(e, 4.4, 6.4, .2, .2)); p.gape = .8 * beg * Math.max(0, Math.sin(e * 9.6)); p.lean = -.1 * beg; p.roll = .055 * Math.sin(e * 5.6); p.dy = 5 * Math.sin(e * 5.6); p.tail = .45; p.sweep = .4 * Math.sin(e * 2.8); p.pace = 1.2; } },
  };
  const blank = p => Object.assign(p, { fins: 0, gill: 0, front: true, lean: 0, roll: 0, turn: 0, glance: 0, sweep: 0, tail: 0, big: 1, dx: 0, dy: 0, pace: 1, gape: 0, fan: 0, puff: 0, cover: 1, done: false });
  const way = f => WAY[f.temper] || WAY.calm, still = () => typeof stage !== 'undefined' && stage.calm;
  // e초일 때의 모습을 p에 적는다. 움직임을 줄인 폰에서는 펴기만 한다
  function at(f, e, p = {}) { const W = way(f); blank(p); if (e >= W.time) { p.done = true; return p; } W.act(e, p); if (still()) p.roll = p.turn = p.sweep = p.tail = p.dx = p.dy = p.lean = 0; p.cover = p.fins > .02 ? clamp(p.gill / p.fins, 0, 1) : 0; return p; }
  // 거울 앞의 한 마리. see(거울을 보고 있나)인 동안 과시하고 쉬기를 되풀이한다. 지친 날(stress.js)에는 짧게 하고 오래 쉰다
  function show(f) {
    const p = blank({ e: 0, nap: 0, fl: 0 }), W = way(f); let lost = 0;
    p.tick = (see, m, dt) => {
      const weary = typeof Stress !== 'undefined' && Stress.weary && Stress.weary(f), end = W.time * (weary ? .45 : 1); let e = p.e;
      if (p.nap > 0) { p.nap -= dt; if (p.nap <= 0) p.e = e = 0; } else if (see) { lost = 0; p.e = e += dt; if (e >= end) p.nap = W.rest * (weary ? 2.5 : 1); } else if ((lost += dt) > .35) p.e = e = 0;
      at(f, p.nap > 0 || !see ? 1e9 : e, p); if (p.nap > 0) { p.front = !weary; p.pace = .8; }
      p.fl += (p.fins - p.fl) * (1 - Math.exp(-dt * (p.fins > p.fl ? 9 : 4.5))); m.flare = p.fl; m.near += (p.big - m.near) * (1 - Math.exp(-dt * 9)); return p;
    };
    return p;
  }
  // 손잡이 없는 거울테. 그림의 위쪽 절반을 아래로 뒤집어 잇는다. rx, ry는 유리의 반지름, a는 진하기
  function frame(g, x, y, rx, ry, a = 1) {
    if (a < .01) return; const P = View.style === 'px', A = Pics.art('mirror'), w = rx * 2.84, h = ry * 1.249, half = A ? Math.round(A.h * .345) : 0; g.save(); g.globalAlpha *= a; g.translate(x, y);
    if (A) { g.imageSmoothingEnabled = !P; for (const s of [1, -1]) { g.save(); g.scale(1, s); g.drawImage(A.im, A.x, A.y, A.w, half, -w / 2, -h, w, h + .4); g.restore(); } }
    else if (A === null) for (const [c, q] of [[P ? '#22303f' : 'rgba(74,52,26,.8)', .21], ['#d9a75e', .13]]) { g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.strokeStyle = c; g.lineWidth = q * ry; g.stroke(); }
    g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = ry * .08; g.beginPath(); g.ellipse(0, 0, rx * .74, ry * .78, 0, 3.5, 4.3); g.stroke(); g.restore();
  }
  return { at, show, frame, WAY };
})();
