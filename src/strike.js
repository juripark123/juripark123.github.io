// 사진에 찍히는 특별한 자세. 실제 베타 사진에서 자주 보이는 모습이다. 꼬리마다 어울리는 자세가 다르다. 쇼의 사진 심사, 상 받는 화면, 기념사진(showview.js)이 쓴다
// 그림을 돌리거나 누르지 않는다. 헤엄칠 때와 같은 척추와 지느러미살(sway.js, paint.js)을 자세대로 휘어 그린다
const Strike = (() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = k => k * k * (3 - 2 * k);
  // 척추의 자리마다 정한 값을 잇는다. [그림의 가로, 값]을 머리에서 꼬리 차례로 준다
  const line = (...K) => x => { let i = 0; while (i < K.length && x < K[i][0]) i++; if (!i) return K[0][1]; if (i === K.length) return K[i - 1][1]; const [a, p] = K[i - 1], [b, q] = K[i]; return p + (q - p) * (a - x) / (a - b); };
  const soft = (...K) => { const f = line(...K); return x => (f(x - 36) + f(x - 18) + f(x) + f(x + 18) + f(x + 36)) / 5; };   // 꺾인 자리를 둥글린다
  // bend는 한 점(x)에서 1픽셀에 .0036라디안보다 빨리 휘지 않게 한다. 더 급하면 오목한 쪽의 등지느러미나 뒷지느러미 살이 서로 엇갈려 뾰족하게 모인다
  // 꼬리 부채의 앞쪽 살은 몸 옆(x 180~330)까지 온다. 그 사이에서 크게 휘면 부채 끝이 가시처럼 모이므로, 몸에서 먼저 휘고 그 사이는 거의 곧게 둔다
  // 몸이 휜 뒤에 꼬리가 거꾸로 휘지 않는다. 거꾸로 휘면 부채 가장자리가 곧게 잘리거나 움푹 들어가 접힌 종이처럼 보인다
  const none = Array(12).fill(0);
  // tilt 온몸의 기울기(머리를 드는 쪽이 -), bend 척추가 위아래로 휜 각(꼬리가 처지는 쪽이 -), side 몸의 자리마다 나를 보는 각
  // ray, lay 지느러미살 열둘이 그림 면 안과 앞뒤로 휜 정도(차례는 sway.js의 RAY), len 꼬리 길이에 곱하는 값, gill 아가미
  const POSE = {
    skirt: { name: '치마 펼치기', tilt: -.44, bend: soft([500, 0], [330, -.6], [180, -.85], [-40, -1.3]), side: soft([700, .45], [480, .3], [200, -.2], [-40, .1]), len: 1.15, gill: 0, ray: [0, 0, 0, 0, 0, -14, -22, -30, 8, 14, 20, 10], lay: [18, 6, 0, 6, 18, 0, 20, 0, 0, 20, 0, 0] },
    bow: { name: '물구나무', tilt: 1.1, bend: soft([500, 0], [330, -.4], [200, -.42], [-40, -.2]), side: soft([700, .35], [480, .1], [250, -.3], [-40, -.3]), len: 1.25, gill: 0, ray: [0, 0, 0, 0, 0, 10, 16, 22, 0, 0, 0, 20], lay: [18, 6, 0, 6, 18, 0, 20, 0, 0, -20, 0, 0] },
    comet: { name: '별똥별', tilt: -1, bend: soft([500, 0], [340, .35], [180, .42], [-40, .3]), side: soft([700, -.3], [480, 0], [200, .4], [-40, .1]), len: 1.18, gill: 0, ray: [0, 0, 0, 0, 0, 18, 24, 30, 18, 24, 30, 30], lay: [18, 6, 0, 6, 18, 0, -20, 0, 0, 20, 0, 0] },
    moon: { name: '초승달', tilt: .65, bend: soft([500, 0], [330, .6], [180, .65], [-40, 1]), side: soft([700, .4], [480, .1], [200, -.35], [-40, .1]), len: 1.1, gill: 0, ray: [0, 0, 0, 0, 0, 10, 16, 22, -10, -14, -20, 20], lay: [18, 6, 0, 6, 18, 0, -20, 0, 0, 20, 0, 0] },
    back: { name: '돌아보기', tilt: -.25, bend: soft([500, 0], [200, -.55], [-40, -.9]), side: soft([700, 1], [560, .75], [400, -.2], [250, -.65], [-40, -.35]), len: 1.1, gill: .5, ray: [.05, 0, 0, 0, -.05, 0, 0, 0, 0, 0, 0, 10], lay: [30, -20, 25, -30, 30, 0, 20, 0, 0, 20, 0, 0] },
    // 몸을 감아 꼬리를 등 뒤로 보낸다. side가 반 바퀴 가까이 돌아 꼬리 부채가 몸 뒤에 통째로 펼쳐진다
    spin: { name: '공작새', tilt: .4, bend: soft([500, 0], [330, .4], [180, .6], [-40, .6]), side: soft([700, .7], [540, 1.1], [430, 2.4], [330, 2.9], [-40, 3]), len: 1.15, gill: 0, ray: [.08, .04, 0, -.04, -.08, 0, 0, 0, 0, 0, 0, 0], lay: [30, -25, 25, -25, 30, 0, 0, 0, 0, 0, 0, 0] },
    // 고개를 들고 몸을 휘어 꼬리를 아래로 늘어뜨린다. 등과 꼬리의 지느러미가 드레스 자락이 된다
    dress: { name: '드레스', tilt: -.88, bend: soft([500, 0], [330, -.55], [200, -.8], [-40, -.85]), side: soft([700, .6], [540, .3], [300, -.2], [-40, -.25]), len: 1.25, gill: 0, ray: [0, 0, 0, 0, 0, -26, -40, -54, -26, -40, -54, 10], lay: [18, 6, 0, 6, 18, 0, 20, 0, 0, 20, 0, 0] },
    // 머리는 아래로, 꼬리는 옆으로. 몸이 둥글게 말려 꼬리 부채가 보름달처럼 펼쳐진다
    full: { name: '보름달', tilt: .85, bend: soft([500, 0], [330, -.55], [180, -.7], [-40, -.95]), side: soft([700, 1], [540, .6], [300, -.2], [-40, 0]), len: 1.2, gill: 0, ray: [0, 0, 0, 0, 0, -10, -16, -22, -10, -16, -22, 10], lay: [18, 6, 0, 6, 18, 0, 20, 0, 0, 20, 0, 0] },
    lift: { name: '꼬리 올리기', tilt: .4, bend: soft([500, 0], [330, .5], [180, .55], [-40, .7]), side: soft([700, .9], [540, .75], [300, .5], [-40, .2]), len: 1.2, gill: 0, ray: [0, 0, 0, 0, 0, -10, -16, -22, -10, -16, -22, 10], lay: [18, 6, 0, 6, 18, 0, 20, 0, 0, 20, 0, 0] },
    // 고개를 돌려 앞을 보고 아가미까지 편다. 꼬리는 옆으로 활짝
    front: { name: '정면 부채', tilt: 0, bend: soft([500, 0], [250, -.3], [-40, -.4]), side: soft([700, 1.5], [540, 1.35], [370, .8], [230, .2], [-40, 0]), len: 1.15, gill: .9, ray: [.06, .03, 0, -.03, -.06, -10, -16, -22, -10, -16, -22, 10], lay: [40, -20, 25, -30, 30, 0, 20, 0, 0, 20, 0, 0] },
    // 짧은 꼬리는 몸매가 다 보이는 옆모습이 가장 곱다. 조금만 휜다
    profile: { name: '반듯한 옆모습', tilt: -.05, bend: soft([500, 0], [-40, .12]), side: soft([700, .12], [480, 0], [-40, -.12]), len: 1.05, gill: .9, ray: none, lay: none },
    rise: { name: '고개 들기', tilt: -.38, bend: soft([500, 0], [330, .22], [-40, .45]), side: soft([700, .2], [480, 0], [-40, -.25]), len: 1.05, gill: 0, ray: none, lay: none },
    dive: { name: '살짝 숙이기', tilt: .24, bend: soft([500, 0], [330, .25], [-40, .6]), side: soft([700, .3], [480, .05], [-40, -.3]), len: 1.05, gill: .5, ray: none, lay: none },
  }, IDS = Object.keys(POSE);
  // 꼬리마다 잡는 자세 [먼저 나오는 것, 그다음]. 큰 꼬리는 크게 휘고 감는다. 플라캇은 옆모습만. 암컷과 라운드는 꼬리가 짧은 편이라 그 사이
  const BIG = [['spin', 'dress', 'skirt', 'full', 'front'], ['comet', 'moon', 'bow', 'lift']], SET = { plakat: [['profile'], ['rise', 'dive']], hmpk: [['profile'], ['rise', 'dive']], veil: [['spin', 'skirt', 'full'], ['comet', 'moon', 'back', 'bow']], round: [['profile', 'skirt'], ['rise', 'back', 'moon', 'full', 'lift']] };
  const setOf = f => { const t = Genes.traits(f).tail; return f.sex === 'f' && t !== 'plakat' && t !== 'hmpk' ? SET.round : SET[t] || BIG; };
  const still = { body: 1.9, amp: .5, v: 0, pull: 0, lift: 0, ray: new Float32Array(12), lay: new Float32Array(12), bend: () => 0, side: () => 0 };
  // 헤엄치던 모습 base에 자세 id를 k(0~1)만큼 얹는다. head는 몸이 보는 쪽(오른쪽 1, 왼쪽 -1. 도는 동안은 그 사이)
  function flow(base, id, k, head = 1) {
    const p = POSE[id], b = base || still, ray = new Float32Array(12), lay = new Float32Array(12), s = head < 0 ? -1 : 1, calm = 1 - .55 * k; for (let i = 0; i < 12; i++) { ray[i] = b.ray[i] * calm + p.ray[i] * k; lay[i] = clamp(b.lay[i] * calm + p.lay[i] * k * s, -125, 125); }
    const hush = v => v && v.map(x => x * calm); return { ...b, tip: hush(b.tip), trail: hush(b.trail), ray, lay, bend: x => b.bend(x) * calm + p.bend(x) * k, side: x => b.side(x) * calm + p.side(x) * k * head };
  }
  // 화면에서 움직이는 베타 q에 자세를 얹는다 (stage.js). q.strike = { id, k }
  const live = (q, base, head, pitch) => { const z = q.strike; if (!z || z.k < .002) return null; const p = POSE[z.id]; return { flow: flow(base, z.id, z.k, head), tilt: (pitch * (1 - z.k) + p.tilt * z.k) * head + (q.roll || 0) * (1 - z.k), gill: Math.min(q.flare, p.gill * z.k), len: 1 + (p.len - 1) * z.k }; };
  const ready = v => ease(clamp((v - .12) / .8, 0, 1));                 // 지느러미가 펴진 만큼 자세도 잡힌다
  // 이 아이가 보여 줄 자세의 차례. 겹치지 않게 섞고, 첫 두 장에는 그 꼬리의 가장 멋진 자세가 온다
  const mix = a => { const L = [...a]; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  function deck(f) { const [top, more] = setOf(f), a = mix(top); return [...a.slice(0, 2), ...mix([...a.slice(2), ...more])].slice(0, 6); }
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
  return { POSE, IDS, flow, live, ready, deck, setOf, cloth, photo, picture };
})();
