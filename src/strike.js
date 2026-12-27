// 사진에 찍히는 특별한 자세. 실제 베타 사진에서 자주 보이는 다섯 모습이다. 쇼의 사진 심사, 상 받는 화면, 기념사진(showview.js)이 쓴다
// 그림을 돌리거나 누르지 않는다. 헤엄칠 때와 같은 척추와 지느러미살(sway.js, paint.js)을 자세대로 휘어 그린다
const Strike = (() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = k => k * k * (3 - 2 * k);
  // 척추의 자리마다 정한 값을 잇는다. [그림의 가로, 값]을 머리에서 꼬리 차례로 준다
  const line = (...K) => x => { let i = 0; while (i < K.length && x < K[i][0]) i++; if (!i) return K[0][1]; if (i === K.length) return K[i - 1][1]; const [a, p] = K[i - 1], [b, q] = K[i]; return p + (q - p) * (a - x) / (a - b); };
  const soft = (...K) => { const f = line(...K); return x => (f(x - 36) + f(x - 18) + f(x) + f(x + 18) + f(x + 36)) / 5; };   // 꺾인 자리를 둥글린다
  // bend는 한 점(x)에서 1픽셀에 .0036라디안보다 빨리 휘지 않게 한다. 더 급하면 오목한 쪽의 등지느러미나 뒷지느러미 살이 서로 엇갈려 뾰족하게 모인다
  // tilt 온몸의 기울기(머리를 드는 쪽이 -), bend 척추가 위아래로 휜 각(꼬리가 처지는 쪽이 -), side 몸의 자리마다 나를 보는 각
  // ray, lay 지느러미살 열둘이 그림 면 안과 앞뒤로 휜 정도(차례는 sway.js의 RAY), len 꼬리 길이에 곱하는 값, gill 아가미
  const POSE = {
    skirt: { name: '치마 펼치기', tilt: -.62, bend: soft([500, 0], [330, -.56], [-40, -1.8]), side: soft([700, .35], [480, .05], [200, -.3], [-40, .2]), len: 1.12, gill: 0, ray: [.1, .05, 0, -.05, -.1, -14, -22, -30, 10, 18, 26, 26], lay: [40, -20, 25, -30, 30, 0, 20, 0, 0, 20, 0, 0] },
    bow: { name: '물구나무', tilt: 1.05, bend: soft([500, 0], [340, .46], [120, .3], [-40, .1]), side: soft([700, .35], [480, .1], [250, -.45], [-40, -.1]), len: 1.08, gill: 0, ray: [.1, .05, 0, -.05, -.1, 0, 0, 0, 0, 0, 0, 20], lay: [-30, 20, -25, 30, -30, 0, 20, 0, 0, -20, 0, 0] },
    comet: { name: '별똥별', tilt: -1.1, bend: soft([500, 0], [340, .5], [150, -.1], [-40, -.7]), side: soft([700, -.3], [480, 0], [200, .4], [-40, .1]), len: 1.18, gill: 0, ray: [-.12, -.06, 0, .06, .12, 18, 24, 30, 18, 24, 30, 30], lay: [30, -20, 20, -30, 30, 0, -20, 0, 0, 20, 0, 0] },
    moon: { name: '초승달', tilt: .5, bend: soft([500, 0], [330, .56], [-40, 1.75]), side: soft([700, .4], [480, .1], [200, -.35], [-40, .1]), len: 1.1, gill: 0, ray: [.1, .05, 0, -.05, -.1, 10, 16, 22, -10, -14, -20, 20], lay: [-40, 20, -25, 30, -30, 0, -20, 0, 0, 20, 0, 0] },
    back: { name: '돌아보기', tilt: -.25, bend: soft([500, 0], [200, -.55], [-40, -.9]), side: soft([700, 1], [560, .75], [400, -.2], [250, -.65], [-40, -.35]), len: 1.1, gill: .5, ray: [.05, 0, 0, 0, -.05, 0, 0, 0, 0, 0, 0, 10], lay: [30, -20, 25, -30, 30, 0, 20, 0, 0, 20, 0, 0] },
  }, IDS = Object.keys(POSE);
  const still = { body: 1.9, amp: .5, v: 0, pull: 0, lift: 0, ray: new Float32Array(12), lay: new Float32Array(12), bend: () => 0, side: () => 0 };
  // 헤엄치던 모습 base에 자세 id를 k(0~1)만큼 얹는다. head는 몸이 보는 쪽(오른쪽 1, 왼쪽 -1. 도는 동안은 그 사이)
  function flow(base, id, k, head = 1) {
    const p = POSE[id], b = base || still, ray = new Float32Array(12), lay = new Float32Array(12), s = head < 0 ? -1 : 1, calm = 1 - .55 * k; for (let i = 0; i < 12; i++) { ray[i] = b.ray[i] * calm + p.ray[i] * k; lay[i] = clamp(b.lay[i] * calm + p.lay[i] * k * s, -125, 125); }
    return { ...b, ray, lay, bend: x => b.bend(x) * calm + p.bend(x) * k, side: x => b.side(x) * calm + p.side(x) * k * head };
  }
  // 화면에서 움직이는 베타 q에 자세를 얹는다 (stage.js). q.strike = { id, k }
  const live = (q, base, head, pitch) => { const z = q.strike; if (!z || z.k < .002) return null; const p = POSE[z.id]; return { flow: flow(base, z.id, z.k, head), tilt: (pitch * (1 - z.k) + p.tilt * z.k) * head + (q.roll || 0) * (1 - z.k), gill: Math.min(q.flare, p.gill * z.k), len: 1 + (p.len - 1) * z.k }; };
  const ready = v => ease(clamp((v - .12) / .8, 0, 1));                 // 지느러미가 펴진 만큼 자세도 잡힌다
  // 겹치지 않게 섞은 차례
  const deck = () => { const L = [...IDS]; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  // 사진관 배경: 짙은 천 앞에 은은한 빛. 검은 베타는 짙은 천에 묻혀서 한결 밝은 천을 건다. f의 그리는 함수를 준다
  const NIGHT = ['#46536b', '#343f54', '#232b3b', '#171d29', '#10141d'], DAWN = ['#c3ccd6', '#a3afbd', '#8492a4', '#69788c', '#556377'];
  function dim(f) { const c = View.snap(f, 120, 90), q = document.createElement('canvas'); q.width = 40; q.height = 30; const g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, 40, 30); const d = g.getImageData(0, 0, 40, 30).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 170) { s += Math.max(d[i], d[i + 1], d[i + 2]); n++; } return n > 0 && s / n < 105; }
  function cloth(f) {
    const C = dim(f) ? DAWN : NIGHT; return (g, W, H) => {
      const x = W / 2, y = H * .48, R = Math.hypot(W, H) * .56; g.fillStyle = C[4]; g.fillRect(0, 0, W, H);
      if (View.style === 'px') { for (let i = 3; i >= 0; i--) { g.fillStyle = C[i]; g.beginPath(); g.ellipse(x, y, W * .15 * (i + 1), H * .16 * (i + 1), 0, 0, 7); g.fill(); } return; }
      const l = g.createRadialGradient(x, y, 0, x, y, R); C.forEach((c, i) => l.addColorStop(i / 4, c)); g.fillStyle = l; g.fillRect(0, 0, W, H);
    };
  }
  // 어두운 배경에 자세를 잡은 사진 한 장. v: 지느러미가 펴진 정도
  function photo(f, w, h, id, v = 1, o) { const s = View.posed(f, w, h, id, v, o), c = document.createElement('canvas'), k = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.scale(k, k); cloth(f)(g, w, h); g.imageSmoothingEnabled = View.style !== 'px'; g.drawImage(s, 0, 0, w, h); return c; }
  function picture(f, w, h, id, v) { const c = photo(f, w, h, id, v); c.className = 'pic'; c.style.cssText = `width:100%;aspect-ratio:${w}/${h}`; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${f.name || Core.breedName(f)}, ${POSE[id].name}`); return c; }
  return { POSE, IDS, flow, live, ready, deck, cloth, photo, picture };
})();
