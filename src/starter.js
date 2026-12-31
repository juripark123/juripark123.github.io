// 첫 베타 뽑기: 주사위를 굴려 처음 만날 두 마리를 다시 뽑는다. roll까지는 화면을 모르므로 node에서도 돌아간다
const Starter = (() => {
  // 별이 나올 확률. 별은 흔한 것보다 한 단계 귀한 형질이고, 두 마리 가운데 한 마리에게 한 가지만 보인다
  const ODDS = .02;                                               // 50번에 한 번쯤
  const has = ([, g]) => Object.keys(g).every(k => Genes.LOCI[k] && g[k].every(id => Genes.LOCI[k].a.some(x => x[0] === id)));   // 없는 유전자는 건너뛴다
  // [이름, 유전자]. 숏바디, 자이언트, 귀한 꼬리와 색, 얼굴 모양은 처음에는 나오지 않는다. 키우면서 만난다
  const RARE = [['버터플라이', { finp: ['fly', 'solid'] }], ['코이', { pat: ['koi', 'koi'] }], ['코퍼', { met: ['m', 'm'], si: ['S', 's'] }], ['덤보', { ear: ['d', 'd'] }], ['더블테일', { dbl: ['2', '2'] }], ['풀마스크', { face: ['mask', 'n'] }], ['우윳빛', { tone: ['milk', 'n'] }], ['반투명', { body: ['glass', 'glass'] }]].filter(has);
  // 처음에 나오는 흔한 유전자. 이 목록 밖의 유전자는 숨어 있지도 않는다(하프문만 빼고). 무늬는 모두 단색이고, 크라운도 처음에는 없다
  const PLAIN = { pig: { red: .08, black: .15, orange: .18, yellow: .25, clear: .34 }, bl: { B: .5, b: .5 }, si: { S: .5, s: .5 }, pat: { solid: 1 },
    finc: { match: .7, blue: .08, red: .07, yellow: .07, white: .08 }, finp: { solid: .4, edge: .3, ray: .2, tint: .1 }, tail: { veil: .34, plakat: .33, delta: .33 } };
  for (const k in PLAIN) for (const id in PLAIN[k]) if (!has(['', { [k]: [id] }])) delete PLAIN[k][id];
  const MIX = ['pig', 'si'];                                      // 다른 것을 숨길 수 있는 자리. 나머지는 보이는 그대로 물려준다
  const pick = (o, R) => { let r = R(); for (const k in o) if ((r -= o[k]) < 0) return k; return Object.keys(o)[0]; };

  function one(sex, R, extra) {
    const f = Genes.random(R, sex); f.g = {}; f.bulk = Math.max(.3, f.bulk);
    for (const k of Genes.KEYS) { const x = PLAIN[k] ? pick(PLAIN[k], R) : Genes.plain(k); f.g[k] = [x, MIX.includes(k) ? pick(PLAIN[k], R) : x]; }
    for (const k in extra) f.g[k] = [...extra[k]];
    return f;
  }
  // 새끼 한 마리에게 그 모습이 보일 확률
  function chance(a, b, k, ok) { const top = Genes.LOCI[k].a[0][0]; let n = 0; for (const x of a.g[k]) for (const y of b.g[k]) for (const [g, h, p] of Genes.births(k, x, y)) if (ok(Genes.COD[k] ? [g, h].filter(z => z === top).length : Genes.over(k, g, h))) n += .25 * p; return n; }
  // 화면 빛깔(shown)까지 재면 한 마리마다 그림을 그려 느리다. 여기서는 유전자만 보고, 될 수도 있으면 된다고 친다
  let deck; const cards = f => typeof BREEDS === 'undefined' ? 0 : (deck = deck || BREEDS.map(c => c.shown ? { ...c, shown: null } : c)).filter(c => Genes.fits(f, c)).length;
  // 새끼를 미리 낳아 보아 카드가 되는 아이가 드문(여섯에 하나 아래) 쌍인가. 첫날부터 카드가 쏟아지지 않게 한다
  const TRY = 24, quiet = (a, b, R) => { for (let i = 0, n = 0; i < TRY; i++) if (cards(Genes.breed(a, b, R)) && ++n > 4) return false; return true; };
  // 꼬리는 서로 다른 둘이고, 첫 새끼도 그 두 꼬리로 갈린다. 하프문은 베일이 델타와 만났을 때만 숨긴다. 플라캇과 만나면 첫날부터 보이기 때문이다
  function tails(a, b) {
    const T = [a, b].map(f => f.g.tail[0]); if (T[0] === T[1]) return false; const short = T.includes('plakat');
    for (const f of [a, b]) f.g.tail[1] = f.g.tail[0] === 'plakat' ? 'plakat' : short ? 'plakat' : f.g.tail[0] === 'veil' ? 'half' : f.g.tail[0]; return true;
  }
  // 두 마리를 뽑는다. 희귀한지를 먼저 정하고 나머지를 조건에 맞을 때까지 다시 뽑으므로, 조건이 희귀 확률을 바꾸지 않는다
  function roll(R = Math.random) {
    const hit = R() < ODDS ? RARE[Math.floor(R() * RARE.length)] : null, who = R() < .5 ? 0 : 1;
    for (let i = 0; i < 20000; i++) {
      const pair = ['m', 'f'].map((s, n) => one(s, R, hit && n === who ? hit[1] : null));
      if (!tails(...pair) || Core.colorName(pair[0]) === Core.colorName(pair[1])) continue;
      if (pair.some((f, n) => { const star = hit && n === who, t = Genes.tier(f); return star ? t > 3 || (t < 1 && i < 400) || cards(f) > 1 : t > 1 || cards(f); }) || !hit && !quiet(...pair, R)) continue;   // 카드를 가지고 오는 아이는 별뿐이다
      const tempers = Object.keys(Core.TEMPERS).sort(() => R() - .5); pair.forEach((f, n) => Core.dress(f, { temper: tempers[n] }));
      return { pair, rare: hit ? { who, name: hit[0] } : null, tries: i + 1 };
    }
    throw new Error('첫 베타를 뽑지 못했어요');
  }

  // 할머니가 보내 주는 베타. 흔한 형질 안에서 무작위이고, 우리 집에 없는 꼬리와 색으로 고른다. 베일과 델타는 하프문을 하나 숨긴다(플라캇은 숨길 수 없다)
  function gift(sex, mine, R = Math.random) {
    const own = new Set(mine.map(f => Genes.traits(f).tail)), colors = new Set(mine.map(f => Core.colorName(f))), free = Object.keys(PLAIN.tail).some(k => !own.has(k)); let f;
    for (let i = 0; i < 400; i++) { f = one(sex, R); if (f.g.tail[0] !== 'plakat') f.g.tail[1] = 'half'; if ((!free || !own.has(f.g.tail[0])) && (i > 200 || !colors.has(Core.colorName(f))) && Genes.tier(f) < 2) break; }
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
  return { ODDS, RARE, PLAIN, roll, gift, chance, open };
})();
if (typeof module !== 'undefined') module.exports = Starter;
