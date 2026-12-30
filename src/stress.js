// 숨은 스트레스. 화면을 모르므로 node에서도 돌아간다. 숫자는 플레이어에게 보이지 않고, 베타의 모습(접은 지느러미, 옅은 색, 구석에 숨기)으로만 드러난다
// 병은 health.js가 이 값으로 정한다. 병을 끈 난이도와 우리집 베타(family)에게는 쌓이지 않는다. 게임을 꺼둔 동안에는 그대로다
// 저장: f.st = { n: 0~100, w: { 까닭: 몫 }, d: 마지막으로 쌓인 날 }. 예전 저장에는 없고, 없으면 편안한 것으로 본다
// 근거와 게임에서 정한 것은 test/스트레스자료.md
const Stress = (() => {
  const COST = { trip: 26, show: 22, practice: 5, nest: 30, mate: 24, guest: 22, netted: 8, dirty: 8, cold: 7 };
  const FLARE = { free: 30, rate: .5, max: 25 };                  // 거울 앞에서 하루 30초까지는 운동이고, 그 뒤로 1초에 .5씩, 하루에 많아야 25
  const NIGHT = { base: 12, quiet: 10, clean: 5, hide: 4 };       // 자고 나면 풀리는 양: 기본, 아무 일 없던 날, 맑은 물, 숨을 곳
  const SEEN = 32, STEP = 15;                                     // 이만큼 쌓이면 모습에 드러나고, 15마다 한 단계씩 짙어진다(3단계까지)
  const TEMPER = { shy: 1.2, calm: .8, brave: .95 }, FOND = { brave: { flare: .8, show: .8 }, curious: { trip: .8 }, calm: {}, shy: { show: 1.15 }, glut: {} };
  // 꼬리가 크고 무거울수록 몸을 쓰는 일에 빨리 지친다(게임 규칙). 암컷은 지느러미가 짧아 차이가 작다
  const HEAVY = { plakat: .85, hmpk: .85, round: .95, spade: 1, delta: 1.05, crown: 1.05, comb: 1.05, veil: 1.1, half: 1.15, sun: 1.25, rose: 1.35 }, BODY = /trip|show|mate|flare/;
  const heavy = f => { const t = Genes.traits(f), w = (HEAVY[t.tail] || 1) + (t.dbl === '2' ? .05 : 0); return 1 + (w - 1) * (f.sex === 'f' ? .35 : 1); };
  const S = () => Core.S, on = () => typeof Health === 'undefined' || Health.on(), feels = f => !!f && !f.family && on() && S().fish.includes(f);
  const of = f => f && f.st && on() ? f.st.n : 0;
  // 친할수록 덜 쌓인다: 처음 1.1배에서 친밀도 60이면 .6배
  const bond = f => 1.1 - .5 * Math.min(1, (f.love || 0) / 60);
  const ease1 = (f, k) => bond(f) * (TEMPER[f.temper] || 1) * ((FOND[f.temper] || {})[k] || 1) * (k === 'trip' && typeof Able !== 'undefined' ? [1.25, 1.12, 1, .88, .75][Able.get(f, 'grit') - 1] : 1) * (BODY.test(k) ? heavy(f) : 1);
  function put(f, why, n) { const t = f.st = f.st || { n: 0, w: {}, d: 0 }, a = Math.min(n, 100 - t.n); if (a > 0) { t.n += a; t.w[why] = (t.w[why] || 0) + a; } return t; }
  // why: trip, show, mate, flare, guest, dirty, cold. 플레이어가 시킨 일이면 그날은 쉰 날이 아니다
  function add(f, why, n = COST[why]) { if (!feels(f)) return 0; const a = n * ease1(f, why); put(f, why, a).d = S().day; return a; }
  function calm(f, n) {                                           // 풀어 준다. 까닭의 몫도 같은 비율로 준다
    const t = f && f.st; if (!t) return false; const was = level(f), k = Math.max(0, t.n - n) / t.n; if (!(t.n - n > .5)) delete f.st; else { t.n *= k; for (const x in t.w) t.w[x] *= k; } return was > 0 && !level(f);   // 이번에 기운을 차렸는지
  }
  const EASY = .7, REST = 5, kit = k => typeof Health !== 'undefined' && !!Health.H()[k];   // 용품: 이동 가방, 칸막이는 .7배로 덜 쌓이고 조명 타이머는 밤마다 5 더 풀린다
  const trip = f => add(f, 'trip', (COST.trip + ((f.trips || 1) > 1 ? 8 : 0)) * (kit('carry') ? EASY : 1)), show = (f, practice) => add(f, 'show', practice ? COST.practice : COST.show * (kit('carry') ? EASY : 1));
  const pair = (a, b) => { for (const f of [a, b]) add(f, 'mate', (f.sex === 'm' ? COST.nest : COST.mate) * (kit('divider') ? EASY : 1)); };   // 수컷은 알과 거품집까지 지키느라 더 고되다
  // 지느러미를 활짝 편 시간(초). 화면이 매 순간 부른다
  function flare(f, dt) {
    if (!feels(f)) return; const D = S().today.flare = S().today.flare || {}, a = D[f.id] || 0, b = D[f.id] = a + dt, over = x => Math.min(FLARE.max, Math.max(0, x - FLARE.free) * FLARE.rate); if (over(b) > over(a)) add(f, 'flare', over(b) - over(a));
  }
  const shelter = f => { const t = Core.tankFor && Core.tankFor(f); return !!t && (t.pot ? t.floats.length > 0 : false) || !!t && (t.items || []).some(i => { const d = Core.decorOf(i.id); return d.cat === 'plant' || d.cat === 'home' || d.size >= .45; }); };
  // 무거운 꼬리를 쉬게 하는 것: 올라앉을 넓은 잎이나 잎 침대, 물살이 약한 스펀지 여과기. 꼬리가 무거울수록 더 도움이 된다
  const perch = f => { const t = Core.tankFor && Core.tankFor(f); return !!t && (t.items || []).some(i => Core.decorOf(i.id).use === 'rest'); };
  const soothe = f => { const w = Math.max(0, heavy(f) - 1); return w * ((perch(f) ? 40 : 0) + ((S().help || {}).filter ? 15 : 0)); };
  // 성격마다 좋아하는 칸의 장식(decorate.js LIKES). 하나만 있어도 되고 더 놓아도 같다. 수초 가게의 푹 쉬는 어항과 겹치면 덜 더해서, 장식으로 풀리는 양이 너무 커지지 않게 한다
  const fond = f => { const t = Core.tankFor && Core.tankFor(f), k = typeof Decorate !== 'undefined' && Decorate.LIKES && Decorate.LIKES[f.temper]; return !!t && !!k && (t.items || []).some(i => Core.decorOf(i.id).cat === k); };
  const beloved = f => !fond(f) ? 0 : Math.max(2, 5 - Math.max(0, (typeof Plants !== 'undefined' ? Plants.rest(f) : 0) - 3));
  // 큰 꼬리로 지친 아이에게 쉴 잎이 아직 없는지. 알림에서 한 줄로 귀띔한다
  const droop = f => !!f && heavy(f) >= 1.1 && !perch(f) && BODY.test(f.ill ? f.ill.why : why(f));
  // 아침마다 health.js가 부른다. 간밤에 풀린 뒤, 물과 온도처럼 저절로 겪는 것을 더한다
  function night({ clean, dirty = 0, cold = 0 } = {}) {
    for (const f of S().fish) {
      if (!feels(f)) { delete f.st; continue; }
      if (f.st) calm(f, soothe(f) + beloved(f) + NIGHT.base + (typeof Tea !== 'undefined' ? Tea.rest(f) : 0) + (f.st.d < S().day - 1 ? NIGHT.quiet : 0) + (clean ? NIGHT.clean : 0) + (shelter(f) ? NIGHT.hide : 0) + (typeof Plants !== 'undefined' ? Plants.rest(f) : 0) + (kit('timer') ? REST : 0));
      if (dirty >= 2) put(f, 'dirty', COST.dirty * Math.min(3, dirty) * ease1(f, 'dirty')); if (cold && !(typeof Able !== 'undefined' && Able.get(f, 'grit') > 2)) put(f, 'cold', COST.cold * ease1(f, 'cold'));
    }
  }
  const newcomer = (f, net) => { if (feels(f)) put(f, 'guest', (net ? COST.netted : COST.guest) * ease1(f, 'guest')); };
  // 한 끼. 가장 좋아하는 먹이는 크게, 살아 있는 먹이는 조금 풀어 준다
  const meal = (f, fav, rich) => calm(f, (fav ? 14 : 0) + 4 * rich), leaf = f => calm(f, 20);
  const ease = (f, n = 1) => calm(f, 5 * Math.max(0, Math.min(3, n)));                // 마음이 풀리는 놀이(리듬 헤엄). n은 별 수 1~3. 기운을 차렸으면 true
  const level = f => { const n = of(f); return n < SEEN ? 0 : Math.min(3, 1 + Math.floor((n - SEEN) / STEP)); }, weary = f => level(f) >= 2;
  const why = f => { const w = f && f.st && f.st.w; return w ? Object.keys(w).sort((a, b) => w[b] - w[a])[0] || '' : ''; };
  // 병에 걸리기 쉬운 정도. 살짝 쌓인 것은 거의 티가 안 나고, 지칠수록 빠르게 커진다
  const risk = f => { const n = of(f); return n <= 5 ? 0 : Math.min(2.4, (n - 5) / 40 + Math.max(0, n - SEEN) / 45); };
  // 그림과 움직임에 넘기는 값. 병의 모습(health.js look)과 같은 이름을 쓴다. hush: 숨고 싶은 정도
  const LOOK = [null, { clamp: .4, slow: .25, low: .3, hush: .5 }, { clamp: .65, slow: .45, low: .55, hush: .8 }, { clamp: .9, slow: .6, low: .75, hush: 1 }], look = f => LOOK[level(f)], pale = f => [0, .06, .12, .18][level(f)];
  const clear = f => { delete f.st; };
  return { COST, FLARE, NIGHT, of, add, trip, show, pair, flare, night, newcomer, meal, leaf, ease, calm, clear, level, weary, why, risk, look, pale, shelter, heavy, perch, fond, droop };
})();
if (typeof module !== 'undefined') module.exports = Stress;
