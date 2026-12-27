// 첫 베타 뽑기: 주사위를 굴려 처음 만날 두 마리를 다시 뽑는다. roll까지는 화면을 모르므로 node에서도 돌아간다
const Starter = (() => {
  // 별이 나올 확률. 별은 흔한 것보다 한 단계 귀한 형질이고, 두 마리 가운데 한 마리에게 한 가지만 보인다
  const ODDS = .04;                                               // 25번에 한 번쯤
  const has = ([, g]) => Object.keys(g).every(k => Genes.LOCI[k] && g[k].every(id => Genes.LOCI[k].a.some(x => x[0] === id)));   // 없는 유전자는 건너뛴다
  // [이름, 유전자]. 숏바디, 자이언트, 귀한 꼬리와 색, 얼굴 모양은 처음에는 나오지 않는다. 키우면서 만난다
  const RARE = [['버터플라이', { finp: ['fly', 'solid'] }], ['코이', { pat: ['koi', 'koi'] }], ['코퍼', { met: ['m', 'm'], si: ['S', 's'] }], ['덤보', { ear: ['d', 'd'] }], ['더블테일', { dbl: ['2', '2'] }], ['풀마스크', { face: ['mask', 'n'] }], ['우윳빛', { tone: ['milk', 'n'] }], ['반투명', { body: ['glass', 'glass'] }]].filter(has);
  // 처음에 나오는 흔한 유전자. 이 목록 밖의 유전자는 숨어 있지도 않는다(하프문만 빼고). 코이는 숨어만 있고, 플라캇은 두 개가 모여야 보인다
  const PLAIN = { pig: { red: .16, black: .15, orange: .2, yellow: .23, clear: .26 }, bl: { B: .5, b: .5 }, si: { S: .4, s: .6 }, pat: { solid: .77, marble: .03, koi: .2 },
    finc: { match: .44, blue: .14, red: .15, yellow: .13, white: .14 }, finp: { ray: .12, tint: .10, solid: .52, edge: .26 }, tail: { veil: .3, plakat: .25, delta: .24, crown: .21 } };
  for (const k in PLAIN) for (const id in PLAIN[k]) if (!has(['', { [k]: [id] }])) delete PLAIN[k][id];
  const pick = (o, R) => { let r = R(); for (const k in o) if ((r -= o[k]) < 0) return k; return Object.keys(o)[0]; };

  function one(sex, R, extra) {
    const f = Genes.random(R, sex); f.g = {}; f.bulk = Math.max(.3, f.bulk);
    for (const k of Genes.KEYS) f.g[k] = PLAIN[k] ? [pick(PLAIN[k], R), pick(PLAIN[k], R)] : [Genes.plain(k), Genes.plain(k)];
    if (f.g.pat.every(x => x === 'koi')) f.g.pat[1] = 'solid';
    const T = f.g.tail; if (T.includes('plakat')) T[1] = T[0]; if (T.includes('crown')) T[0] = T[1] = T[0] === 'crown' ? 'crown' : T[0];   // 첫째가 플라캇이면 순종, 아니면 플라캇을 숨기지 않는다
    for (const k in extra) f.g[k] = [...extra[k]];
    return f;
  }
  // 새끼 한 마리에게 그 모습이 보일 확률
  function chance(a, b, k, ok) { const top = Genes.LOCI[k].a[0][0]; let n = 0; for (const x of a.g[k]) for (const y of b.g[k]) if (ok(Genes.COD[k] ? [x, y].filter(z => z === top).length : Genes.over(k, x, y))) n += .25; return n; }
  // 마블이나 코이, 오렌지 부탁을 이 쌍의 새끼로 이룰 수 있고, 꼬리와 색이 서로 다른가. 할머니가 또 다른 꼬리를 주므로 봄 등불에 쓸 세 가지가 모인다
  function fair(a, b) {
    const A = Genes.traits(a), B = Genes.traits(b);
    return chance(a, b, 'pat', x => x === 'marble' || x === 'koi') >= .25 && chance(a, b, 'pig', x => x === 'orange') * chance(a, b, 'si', x => x < 2) >= .25
      && A.tail !== B.tail && Core.colorName(a) !== Core.colorName(b);
  }
  // 두 마리를 뽑는다. 희귀한지를 먼저 정하고 나머지를 조건에 맞을 때까지 다시 뽑으므로, 조건이 희귀 확률을 바꾸지 않는다
  function roll(R = Math.random) {
    const hit = R() < ODDS ? RARE[Math.floor(R() * RARE.length)] : null, moon = Math.floor(R() * 4), who = R() < .5 ? 0 : 1, cards = typeof BREEDS === 'undefined' ? [] : BREEDS;
    for (let i = 0; i < 20000; i++) {
      const pair = ['m', 'f'].map((s, n) => one(s, R, hit && n === who ? hit[1] : null));
      if (pair.some((f, n) => (moon > 1 || moon === n) && ['plakat', 'crown'].includes(f.g.tail[0]))) continue;   // 플라캇은 하프문을 숨길 수 없다
      pair.forEach((f, n) => { if (moon > 1 || moon === n) f.g.tail[1] = 'half'; });   // 하프문은 한 마리(절반)나 두 마리(절반)가 숨긴다. 첫 새끼에게 보일 수도, 안 보일 수도 있다
      if (!fair(...pair) || pair.some((f, n) => { const t = Genes.tier(f); return hit && n === who ? t > 3 || (t < 1 && i < 400) : t > 1; }) || pair.reduce((n, f) => n + cards.filter(c => Core.matches(f, c.need)).length, 0) > 1) continue;   // 시작하자마자 채워지는 품종 카드는 예전 시작과 같이 많아야 한 장
      const tempers = Object.keys(Core.TEMPERS).sort(() => R() - .5); pair.forEach((f, n) => Core.dress(f, { temper: tempers[n] }));
      return { pair, rare: hit ? { who, name: hit[0] } : null, tries: i + 1 };
    }
    throw new Error('첫 베타를 뽑지 못했어요');
  }

  // 할머니가 보내 주는 베타. 흔한 형질 안에서 무작위이고, 우리 집에 없는 꼬리와 색으로 고른다. 베일과 델타는 하프문을 하나 숨긴다(크라운과 플라캇은 숨길 수 없다)
  function gift(sex, mine, R = Math.random) {
    const own = new Set(mine.map(f => Genes.traits(f).tail)), colors = new Set(mine.map(f => Core.colorName(f))), free = Object.keys(PLAIN.tail).some(k => !own.has(k)); let f;
    for (let i = 0; i < 400; i++) { f = one(sex, R); if (!['crown', 'plakat'].includes(f.g.tail[0])) f.g.tail[1] = 'half'; if ((!free || !own.has(f.g.tail[0])) && (i > 200 || !colors.has(Core.colorName(f))) && Genes.tier(f) < 2) break; }
    return f;
  }

  // ---------- 화면 ----------
  // 부르는 쪽은 앞뒤에 다른 단계를 끼울 수 있다. 고르면 Core.begin으로 두 마리를 넣고 done을 부른다
  const TURN = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] }, ROLL = 720;   // 눈마다 앞으로 오게 하는 각도. 6 자리는 별이다
  const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8] };
  function die() {
    const face = n => el('i', { class: 'f' + n }, n === 6 ? el('u', { class: 'star' }) : Array.from({ length: 9 }, (_, i) => el('u', { class: PIPS[n].includes(i) ? 'on' : '' })));
    const cube = el('span', { class: 'cube' }, [1, 2, 3, 4, 5, 6].map(face)), box = el('span', { class: 'die', 'aria-hidden': 'true' }, cube); let x = 0, y = 0;
    return { box, show(n, spin) { const [a, b] = TURN[n], on = (v, to, k) => v + ((to - v) % 360 + 360) % 360 + 360 * k; x = on(x, a, spin); y = on(y, b, spin); cube.style.transition = spin ? '' : 'none'; cube.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`; box.classList.toggle('hop', !!spin); } };
  }
  function open({ done }) {
    let now = null, old = null, busy = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, dice = [die(), die()], cards = [0, 1].map(() => el('div', { class: 'fishcard pick' })), say = el('p', { class: 'muted', role: 'status' });
    const back = btn('앞의 두 마리 다시 보기', () => { if (busy || !old) return; [now, old] = [old, now]; dice.forEach((d, i) => d.show(now.eyes[i], 0)); show(); }, 'sub wide');
    const cup = el('button', { class: 'cup', type: 'button', 'aria-label': '주사위 굴리기', onclick: () => throwDice() }, dice.map(d => d.box));
    const p = sheet('처음 만날 두 마리', [el('div', { class: 'two' }, cards), el('div', { class: 'throw' }, cup, say), back], { lock: true, foot: [btn('다시 굴리기', () => throwDice(), 'sub'), btn('이 둘과 살기', () => { if (busy) return land(); if (!now) return; p.close(); Core.begin(now.pair); if (tankFish) tankFish.style.visibility = ''; stage.put(Core.S.fish[0]); done(); })] });
    p.el.classList.add('starter'); const tankFish = stage.fishC; if (tankFish) tankFish.style.visibility = 'hidden';   // 뒤쪽 어항의 베타는 고를 때까지 숨긴다
    function show(fresh) {
      now.pair.forEach((f, i) => { const hit = now.rare && now.rare.who === i; cards[i].className = 'fishcard pick' + (hit ? ' rare' : '');
        cards[i].replaceChildren(el('div', { class: 'tank' + (fresh ? ' pop' : '') }, View.picture(f, 160, 112)), el('span', { class: 'muted kind' }, `${f.sex === 'm' ? '♂' : '♀'} ${Core.TEMPERS[f.temper]}`, hit ? el('span', { class: 'ribbon' }, now.rare.name) : null), el('b', {}, Core.breedName(f))); });
      say.textContent = now.rare ? '별이 나왔어요!' : '별이 나오면 귀한 아이';
      back.style.visibility = ''; back.style.display = old ? '' : 'none';   // 볼 것이 없으면 빈 줄을 남기지 않는다
    }
    function land() { if (!busy) return; clearTimeout(busy); busy = 0; dice.forEach((d, i) => d.show(now.eyes[i], 0)); show(true); if (now.rare) { Sound.reveal(3); Sound.buzz([15, 50, 30]); } else Sound.reveal(0); }
    async function throwDice() {
      if (busy) return land();                                    // 구르는 동안 다시 누르면 바로 결과를 본다
      if (now && now.rare && !await ask('귀한 아이가 있어요', `${now.rare.name} 베타를 두고 다시 굴릴까요?`, '다시 굴리기')) return;
      if (now) old = now; now = roll(); now.eyes = now.pair.map((f, i) => now.rare && now.rare.who === i ? 6 : 1 + Math.floor(Math.random() * 5));
      Sound.wake(); Sound.tap(); Sound.buzz(12); back.style.visibility = 'hidden'; if (calm) { busy = 1; return land(); }
      cards.forEach(c => { c.className = 'fishcard pick wait'; }); dice.forEach((d, i) => d.show(now.eyes[i], 2 - i % 2)); busy = setTimeout(land, ROLL);
    }
    throwDice(); return p;
  }
  return { ODDS, RARE, PLAIN, roll, gift, chance, fair, open };
})();
if (typeof module !== 'undefined') module.exports = Starter;
