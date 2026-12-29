// 고향 어항: 야생 베타가 살던 곳처럼 어항을 꾸미면, 다음 날부터 고향에서 하던 모습을 보여 준다
// 사는 곳은 넷(논과 늪, 야자 물가, 검은 물, 숲 그늘 개울)이고 저마다 어울리는 것이 셋이다. 하나를 갖출 때마다 볼 수 있는 모습이 하나, 넷째는 짝과 함께 살 때 볼 수 있다
// 안 해도 잃는 것이 없고 다시 돌볼 것도 없다. 못 본 모습은 볼 때까지 몇 번이고 다시 보여 준다. 근거: compare/고향어항/결정.md
// 저장: S.native = { got: { 종: { 모습: 날 } }, last: { 종: 마지막으로 본 날 }, gift: { 사는 곳: 날 }, all: { 종: 날 }, told, seen }, 베타의 nat = [아침에 갖춰져 있던 모습]
const Native = (() => {
  const S = () => Core.S, KEYS = ['peep', 'hunt', 'glow', 'pair'], COIN = 20, WHOLE = 100, AGAIN = 16;
  const cat = i => Core.decorOf(i.id), items = T => (T && T.items) || [], count = (T, ok) => items(T).filter(i => ok(cat(i), i.id)).length;
  const float = d => d.base === 'top', weed = d => d.cat === 'plant' && !d.base, wood = d => d.cat === 'wood' && !d.base, SHADE = ['fern', 'moss', 'mossy', 'mosslog', 'bonsai', 'anubias', 'buce', 'crypt'];
  const TALL = d => d.base === 'top' && d.cat === 'plant' || d.use === 'weave' && d.cat === 'plant', DEN = d => ['in', 'cave'].includes(d.use);
  // 어울리는 것: [이름, 그림(장식 id나 almond), 갖췄는가, 귀띔, 어떤 장식 곁에서 하는가]
  const TOP = ['물 위에 뜬 풀', 'duckweed', T => count(T, d => float(d) && d.cat === 'plant') > 0, '개구리밥처럼 물 위에 뜨는 풀을 띄워요'], LEAF = (name, hint) => [name, 'almond', T => !!(T && T.tea), hint], TEA = '어항의 돌보기에서 아몬드잎을 한 번 우려요';
  const TYPE = {
    paddy: { name: '논과 늪', like: '물풀이 빽빽한 얕은 물', art: 'lotus', gift: '연꽃 늪', need: { peep: ['물풀 셋', 'vallis', T => count(T, weed) > 2, '물풀을 세 포기 심어요', weed], hunt: TOP, glow: ['짙은 바닥', 'soil', T => ['soil', 'black'].includes(T && T.floor), '바닥을 수초 흙이나 검은 자갈로 깔아요'] },
      say: { peep: '논과 늪에는 물풀이 빽빽해요. 그 사이에 몸을 숨기고 밖을 살펴요.', glow: '짙은 바닥 위에서는 몸빛이 또렷해 보여요.' } },
    nipa: { name: '야자 물가', like: '바닷물이 조금 섞인 야자 늪', art: 'nipa', gift: '야자 물가', need: { peep: ['숨을 구멍', 'pot', T => count(T, DEN) > 0, '항아리처럼 들어가 숨을 수 있는 것을 놓아요', DEN], hunt: ['키 큰 풀이나 뜬 풀', 'vallis', T => count(T, TALL) > 0, '긴 수초를 심거나 물 위에 풀을 띄워요'], glow: LEAF('가라앉은 잎', TEA) },
      say: { peep: '바닷물이 조금 섞인 야자 늪에 살아요. 구멍을 보면 쏙 들어가요.', glow: '마른 잎이 가라앉아 물이 찻빛이에요.' } },
    peat: { name: '검은 물', like: '잎이 우러나 홍차처럼 짙은 물', art: 'peat', gift: '검은 물 숲', need: { peep: ['나무와 뿌리', 'drift', T => count(T, wood) > 0, '유목 같은 나무를 하나 놓아요', wood], hunt: TOP, glow: LEAF('홍차빛 물', TEA) },
      say: { peep: '물에 잠긴 나무와 뿌리, 쌓인 잎 사이에 숨어 살아요.', glow: '홍차처럼 짙은 물에서 몸빛이 가장 살아나요.' } },
    stream: { name: '숲 그늘 개울', like: '나무가 해를 가린 얕은 개울', art: 'falls', gift: '숲 그늘 폭포', need: { peep: ['물에 잠긴 나무', 'drift', T => count(T, wood) > 0, '유목 같은 나무를 하나 놓아요', wood], hunt: ['그늘에서 크는 풀', 'fern', T => count(T, (d, id) => SHADE.includes(id)) > 0, '고사리 수초, 이끼, 넓은잎 수초 가운데 하나를 심어요'], glow: LEAF('가라앉은 잎', TEA) },
      say: { peep: '나무가 해를 가린 얕은 개울에 살아요. 뿌리 사이가 숨는 곳이에요.', glow: '가라앉은 잎이 우러난 물에서 몸빛이 깊어 보여요.' } },
  };
  const KINDS = { paddy: ['sp', 'im', 'si', 'sm'], nipa: ['mh'], stream: ['ma', 'an', 'un', 'pa', 'mm', 'ch', 'al', 'di', 'md', 'fo', 'st'] };   // 나머지는 모두 검은 물에 산다
  const LOOK = { peep: '숨바꼭질', hunt: '벌레 사냥', glow: '제 빛깔', pair: '' }, HUNT = '야생 베타는 물에 떨어지는 작은 벌레를 먹고 살아요.';
  const typeId = k => Object.keys(KINDS).find(t => KINDS[t].includes(k)) || 'peat', typeOf = k => TYPE[typeId(k)], kin = f => f && !f.family && !f.myth && Genes.species(f) || '', mouth = k => Genes.mouthy({ kin: { [k]: 16 } });
  const lookName = (k, m) => m === 'pair' ? mouth(k) ? '아빠와 춤' : '거품집 짓기' : LOOK[m], say = (k, m) => m === 'hunt' ? HUNT : m === 'pair' ? mouth(k) ? '이 종은 거품집을 짓지 않아요. 아빠가 알을 입에 물고 지켜요.' : '수컷이 물 위에 거품집을 짓고, 알과 새끼를 돌봐요.' : typeOf(k).say[m];
  // 본 순간의 창에 적는 말: 누가 무엇을 했는지, 왜 볼 수 있었는지
  const did = (k, m) => m === 'pair' ? mouth(k) ? '짝과 춤을 췄어요' : '거품집을 지었어요' : { peep: '숨바꼭질을 했어요', hunt: '벌레를 사냥했어요', glow: '제 빛깔을 뽐냈어요' }[m], why = m => m === 'pair' ? '짝과 함께 살아서 볼 수 있었어요' : '고향처럼 꾸며 줘서 볼 수 있었어요';
  const N = () => { const n = S().native = S().native || {}; for (const k of ['got', 'last', 'gift', 'all']) n[k] = n[k] || {}; return n; }, look = () => S().native || {};
  const got = k => (look().got || {})[k] || {}, seen = k => KEYS.filter(m => got(k)[m]).length, gave = t => !!(look().gift || {})[t];

  // ---------- 규칙 ----------
  const has = (f, m) => { const k = kin(f), T = k && Core.tankFor(f); return !!T && !T.cup && (m === 'pair' ? !!Core.withMate(f) : !!typeOf(k).need[m][2](T)); };
  const needs = f => ['peep', 'hunt', 'glow'].filter(m => has(f, m)).length;
  // 아침: 어제까지 갖춘 것을 적는다. 셋을 다 갖춘 어항에서는 조금 더 친해진다
  function morning() { for (const f of S().fish) { if (!kin(f)) continue; const L = KEYS.filter(m => has(f, m)); if (L.length) f.nat = L; else delete f.nat; if (needs(f) === 3) Core.love(f, 1); } }
  // 지금 볼 수 있는 모습. 종마다 하루에 새 모습 하나
  const ready = f => { const k = kin(f); return !k || !f.nat || (look().last || {})[k] === S().day ? [] : KEYS.filter(m => f.nat.includes(m) && !got(k)[m] && has(f, m)); };
  // 보았다. 코인과 친밀도, 다 모으면 덤. 받은 것을 돌려준다
  function take(f, m) {
    const k = kin(f), t = typeId(k), n = N(); if (!k || got(k)[m]) return null; (n.got[k] = n.got[k] || {})[m] = n.last[k] = S().day; const out = { k, m, love: Core.love(f, 2), coin: COIN, gift: '', all: 0 };
    if (['peep', 'hunt', 'glow'].every(x => n.got[k][x]) && !n.gift[t]) { n.gift[t] = S().day; out.gift = t; } if (seen(k) === 4 && !n.all[k]) { n.all[k] = S().day; out.all = 1; out.coin += WHOLE; } S().coin += out.coin; Core.save(); return out;
  }

  // ---------- 어항에서 ----------
  const TIRED = f => typeof Health !== 'undefined' && Health.sick(f), here = st => window.place === 'tank' && st === window.stage && st.stageOf >= 3 && !Home.mode && !Decorate.editing && !sheets.length && S().slot !== 3;
  // 이 자리에서 할 수 있는 모습. 거품집은 수컷을 볼 때만 짓는다
  function now(st) { const m = st.me, f = st.f; if (m.natOf === f && st.t - m.natT < .5 && st.t >= m.natT) return m.nat; m.natOf = f; m.natT = st.t; const L = TIRED(f) ? [] : ready(f).filter(x => x !== 'pair' || mouth(kin(f)) || f.sex === 'm'); return m.nat = L[0] || ''; }
  const due = st => { const m = st.me, a = m && m.act; if (a && a.k === 'native') return here(st) || st.t - m.natOn < 9; return !!m && here(st) && !st.calm && !st.goal && !!now(st) && !(m.natAt > st.t && m.natWho === st.f); };
  // 짝까지 갖춘 어항을 암컷 쪽에서 열면 거품집을 짓는 수컷을 본다
  const host = f => { const x = f && f.sex === 'f' && Core.withMate(f); return x && !TIRED(f) && ready(f)[0] === 'pair' && !mouth(kin(f)) ? x : null; };
  function begin(K, st, m, a) {
    a.m = now(st) || 'glow'; m.natOn = st.t; a.go = a.n = a.at = a.hit = 0; a.deep = a.in = a.loose = a.behind = 0; a.clip = null; a.who = st.f; const b = st.limits(), near = typeOf(kin(st.f) || 'sp').need[a.m]; if (a.m === 'pair' && !mouth(kin(st.f))) K.ACTS.nest.begin(st, m, a);
    if (a.m === 'peep') { const L = Decorate.spots(st.items, st).filter(d => near[4](cat(d.it), d.id)).sort((x, y) => y.size - x.size).slice(0, 3), d = a.toy = L[Math.random() * L.length | 0]; if (d) { a.how = d.use === 'in' && d.inn ? 'in' : 'cave'; K.TOYS[a.how].begin(st, m, a, d); } }
    if (a.m === 'hunt') { a.s = m.x < st.W / 2 ? 1 : -1; a.fx = K.clamp(m.x + a.s * st.w * .3, b.l + st.w * .1, b.r - st.w * .1); a.ph = Math.random() * 9; }
    if (a.m === 'glow') { a.x = st.W / 2; a.y = b.t + (b.b - b.t) * .45; }
    if (st.other && st.other.couple) Couple.set(a.m === 'pair' && mouth(kin(st.f)) ? 'ring' : 'side');
  }
  const PLAY = {
    peep(K, st, m, a, dt) { a.behind = a.in = 0; return !a.toy || !st.items.includes(a.toy.it) || a.t > 30 || K.TOYS[a.how].step(st, m, a, a.toy, dt); },
    // 물에 떨어진 벌레: 아래에서 가만히 노려보다가 확 솟아 덥석
    hunt(K, st, m, a) {
      const { C } = K, b = st.limits(), k = (st.u || st.w) / 390, y = K.surface(st), x = a.fx + Math.sin(a.t * .9 + a.ph) * 12 * k; a.fly = a.hit ? null : { kind: 'fly', x, y: y - 26 * k * (1 - K.ease(a.t / .7)), ph: a.ph }; if (a.t > .7 && !a.drop) { a.drop = 1; K.ring(st, x); }
      if (a.hit) { const e = a.t - a.hit; C.x = m.x; C.y = Math.min(b.b, m.y + 40 * k); C.pull = .4; a.gape = .45 * Math.max(0, Math.sin(e * 18)) * (e < 1 ? 1 : 0); a.fan = .5 * K.bump(e, .8, 2.6); a.glance = .8 * K.bump(e, 1.2, 3); return e > 3.4; }
      K.aimMouth(st, x, a.go ? y : y + 92 * k, a.go ? -.7 : -.42, a.s); C.x = K.clamp(C.x, b.l, b.r); C.pull = a.go ? 1 : .55; C.stop = 3; a.lean = a.go ? -.6 : -.34 * K.ease(a.t / 1.5); a.pace = a.go ? 2.2 : .7;
      if (!a.go) { if (a.t > 2.2 && K.reach(m) < 26 * k || a.t > 7) { a.go = a.t; Sound.dash(); } return; }
      m.vy -= 900 * k * .034 * (a.t - a.go < .2 ? 1 : .3); a.gape = 1; const p = K.lips(st, m); if (p[1] < y + 26 * k || a.t - a.go > .7) { a.hit = a.t; m.vy *= .2; st.splash(x, y, 9); K.ring(st, x); Sound.bite(1); }
    },
    // 가만히 떠서 지느러미를 펴면 몸빛이 짙어진다
    glow(K, st, m, a) { const { C } = K; C.x = a.x; C.y = a.y; C.pull = .5; C.stop = 6; if (!a.go) { if (K.reach(m) < 18 * K.k || a.t > 6) { a.go = a.t; a.f = m.face; const c = st.fishC; c.classList.remove('natglow'); void c.offsetWidth; c.classList.add('natglow'); clearTimeout(c.nat); c.nat = setTimeout(() => c.classList.remove('natglow'), 6200); } return; } const e = a.t - a.go; C.y += Math.sin(e * 1.1) * 4; C.face = e < 3.2 ? a.f : -a.f; C.pull = .3; a.pace = .6; a.fan = .95 * K.ease(e / .8) * (1 - K.ease((e - 5.2) / .8)); a.glance = .8 * K.bump(e, .8, 2.8); return e > 6; },
    pair(K, st, m, a, dt) {
      if (!mouth(kin(st.f))) { if (st.other && st.other.k !== 'side') Couple.set('side'); return K.ACTS.nest.step(st, m, a, dt); }
      const { C } = K, b = st.limits(); if (st.other && st.other.k !== 'ring' && a.t < 7) Couple.set('ring'); C.x = st.W / 2; C.y = (b.t + b.b) / 2; C.pull = .35; C.stop = 8; C.face = m.face; a.pace = .8; a.fan = .4 * K.bump(a.t, 1, 7.5); return a.t > 8;
    },
  };
  function step(K, st, m, a, dt) {
    if (a.who !== st.f) return true; K.k = (st.u || st.w) / 390; const end = PLAY[a.m](K, st, m, a, dt), q = m.natDo = m.natDo || {}; q.m = a.m; q.f = st.f; q.t = st.t; if (end) { m.natAt = st.t + AGAIN; m.natWho = st.f; } return end;
  }
  // 지금 보여 주는 모습. 끝난 뒤 2초까지는 눌러도 늦지 않다. 움직임을 줄인 화면에서는 가만히 있어도 볼 수 있다
  const showing = f => { const q = stage.me && stage.me.natDo, x = q && q.f === f && stage.t - q.t < 2 ? q.m : stage.calm && here(stage) && stage.f === f ? now(stage) : ''; return x && ready(f).includes(x) ? x : ''; };
  function caught(f) { const m = kin(f) && showing(f); if (!m) return false; hush = 1; let c = null; try { c = near(Book.frame()); } catch (e) {} hush = 0; stage.me.natDo = null; stage.fishC.classList.remove('natglow'); const r = take(f, m); if (!r) return false; card(f, r, c); return true; }
  // 사진은 베타가 있는 곳만 크게 자른다
  const near = c => { const w = c.width, h = Math.min(c.height, Math.round(w * .86)), y = Math.max(0, Math.min(c.height - h, (stage.me.y - stage.cam[1]) / stage.h * c.height - h / 2)), o = el('canvas', { width: w, height: h }); o.getContext('2d').drawImage(c, 0, y, w, h, 0, 0, w, h); return o; };
  let hush = 0;
  // 반짝이는 말풍선과 물에 떨어진 벌레. 다른 그리기가 있으면 이어서 그린다
  function glow(f, also) {
    $('#app').classList.remove('natshow'); if (!kin(f)) return also; let on = 0;
    return (g, dt) => { also && also(g, dt); const a = stage.me && stage.me.act, k = (stage.u || stage.w) / 390; if (a && a.k === 'native' && a.fly) drawFood(g, a.fly, stage.t, k * 1.25, View.style === 'px'); on += ((!sheets.length && showing(f) ? 1 : 0) - on) * Math.min(1, dt * 6); $('#app').classList.toggle('natshow', on > .03); if (on > .03 && !hush) Long.star(g, f, on); };
  }

  // ---------- 그림 ----------
  const TILE = { peep: k => typeOf(k).need.peep[1], pair: () => 'breed' }, art = (id, n) => { if (id === 'soil') return Decorate.grit('soil', n); if (id !== 'almond' && id !== 'fly1') return Easy.decor(id, n); return Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g => { g.translate(n, n); Pics.draw(g, id, n * 1.7); }); };
  const lookArt = (k, m, n = 40) => m === 'hunt' ? art('fly1', n) : m === 'glow' ? pict('shine') : m === 'pair' ? pict('breed') : art(TILE.peep(k), n), needArt = (k, m, n = 44) => m === 'pair' ? pict('breed') : art(typeOf(k).need[m][1], n);
  // 위에 적힌 곳 이름과 같은 곳의 그림. 초록 논이면 논, 부들 늪이면 늪
  const SPOT = { field: 'rice', forest: 'forest', reed: 'reed', marsh: 'marsh' };
  const placeArt = (k, w = 640, h = 230) => { const c = el('canvas', { width: w, height: h, class: 'natplace', 'aria-hidden': 'true' }); return Scenes.late(c, g => { g.clearRect(0, 0, w, h); const id = SPOT[Land.homeId(k)] || typeId(k); if (!Decorate.pic(id)) Scenes.miss++; Decorate.poster(g, id, 0, 0, w, h); }); };
  const place = k => Land.home(k) || typeOf(k).name, dots = k => el('span', { class: 'natdots', role: 'img', 'aria-label': `고향 모습 ${seen(k)}/4` }, KEYS.map(m => el('i', { class: got(k)[m] ? 'on' : '' })));

  // ---------- 화면 ----------
  // 본 모습 한 장
  function card(f, r, c) {
    const k = r.k, name = lookName(k, r.m), fl = el('div', { class: 'flash', 'aria-hidden': 'true' }); $('#toasts').before(fl); setTimeout(() => fl.remove(), 500); Sound.photo(); Sound.buzz(20); let kept = 0;
    if (c) { c.className = 'natshot'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${nameOfFish(f)}의 ${name}`); }
    const keep = btn('사진 넣기', () => { if (kept || !c) return; if (Book.keep(c, nameOfFish(f))) { kept = 1; keep.disabled = true; keep.textContent = '넣었어요'; } }, 'sub', 'camera'), p = sheet('새로운 모습을 봤어요!', [c, el('div', { class: 'natwhat' }, el('b', {}, `${josa(nameOfFish(f), '이', '가')} ${did(k, r.m)}`), el('span', {}, why(r.m))), el('p', { class: 'center' }, say(k, r.m)), el('div', { class: 'row natgain' }, el('span', { class: 'chip coin' }, el('i', {}), `+${r.coin}`), r.love ? el('span', { class: 'chip' }, icon('heart'), `+${r.love}`) : null, el('span', { class: 'chip' }, '고향 모습', dots(k), `${seen(k)}/4`)),
      r.all ? el('p', { class: 'note center' }, `야생 ${Genes.kinName(k)}의 고향 모습을 다 봤어요`) : null, r.gift ? el('div', { class: 'note row natgift' }, placeArt(k, 220, 150), el('span', { class: 'grow' }, el('b', {}, `배경지 "${TYPE[r.gift].gift}"`), el('small', { class: 'muted' }, '어항을 꾸밀 때 고를 수 있어요'))) : null], { ic: 'star', foot: [c ? keep : null, btn('좋아요', () => p.close())].filter(Boolean), onclose: () => { if (window.place === 'tank') Home.ui(); } }); Easy.hearts(3); return p;
  }
  // 종마다 한 장: 고향, 어울리는 것 셋과 짝, 보여 줄 모습. f가 있으면 그 아이의 어항을 본다
  function open(k, f, inside) {
    const t = typeOf(k), n = N(); n.seen = 1; Core.save(); const mine = f || S().fish.find(x => kin(x) === k), can = mine ? ready(mine) : [], done = (look().last || {})[k] === S().day;
    const row = m => {
      const g = got(k)[m], ok = mine && has(mine, m), r = can.includes(m), need = m === 'pair' ? ['짝과 함께 살기', '', null, mine && Core.mateOf(mine) ? '베타 정보에서 짝과 함께 살게 해 주세요' : `같은 ${Genes.kinName(k)} 암수가 교배하면 짝이 돼요`] : t.need[m];
      return el('button', { type: 'button', class: 'note row natrow' + (ok || g ? ' ok' : ''), 'aria-label': `${need[0]}. ${g ? `${lookName(k, m)} 봤어요` : ok ? '갖췄어요' : '아직이에요'}`, onclick: () => { Sound.tap(); if (g) return sheet(lookName(k, m), [el('div', { class: 'natbig' }, lookArt(k, m, 96)), el('p', { class: 'center' }, say(k, m))], { tap: 1 }); toast(!mine ? `모험에서 ${josa(Genes.kinName(k), '을', '를')} 데려오면 꾸며 줄 수 있어요` : ok ? r && !done ? '어항에서 반짝일 때 톡 눌러요' : done ? '오늘은 하나 봤어요. 내일 또 봐요' : '내일 아침부터 볼 수 있어요' : `귀띔 : ${need[3]}`, 3000); } },
        el('span', { class: 'natneed' }, needArt(k, m), ok ? el('b', { class: 'badge' }, icon('check')) : null), el('span', { class: 'grow' }, el('b', {}, need[0]), el('small', { class: 'muted' }, g ? lookName(k, m) : ok ? r && !done ? '오늘 볼 수 있어요' : '내일부터 볼 수 있어요' : '눌러서 귀띔 보기')), el('span', { class: 'natlook' + (g ? '' : ' no') }, g ? lookArt(k, m) : el('b', {}, '?')));
    };
    const go = !mine ? null : inside ? btn('계속 꾸미기', () => p.close(), 'wide') : can.length && !done ? btn('어항 보기', () => { p.close(); Tanks.visit(mine); }, 'wide') : btn('꾸미러 가기', () => { p.close(); Tanks.visit(mine); if (window.place === 'tank' && Home.cur() === mine) Decorate.open(mine); }, 'wide');
    const p = sheet(`${Genes.kinName(k)}의 고향`, [el('div', { class: 'natwhere' }, placeArt(k), el('span', {}, el('b', {}, place(k)), el('small', {}, t.like))), el('p', { class: 'center' }, '고향처럼 꾸미면 다음 날 새 모습을 보여 줘요'), KEYS.map(row)], { ic: 'home', foot: go ? [go] : null }); return p;
  }
  // 베타 정보의 한 줄
  const chip = f => { const k = kin(f); return k && S().fish.includes(f) ? el('button', { type: 'button', class: 'note row natchip', onclick: () => { Sound.tap(); open(k, f); } }, needArt(k, 'peep', 30), el('b', { class: 'grow' }, '고향처럼 꾸미기'), dots(k), icon('right')) : null; };
  // 꾸미는 동안 별 옆에 늘 보이는 한 줄
  const bar = f => { const k = kin(f), n = needs(f); return el('button', { type: 'button', class: 'natbar', 'aria-label': `고향처럼 꾸미기 ${n}/3. 눌러서 보기`, onclick: () => { Sound.tap(); open(k, f, 1); } }, el('b', {}, '고향'), ['peep', 'hunt', 'glow'].map(m => el('span', { class: has(f, m) ? '' : 'no' }, needArt(k, m, 24))), icon('right')); };
  // 꾸미는 동안 하나를 새로 갖췄을 때
  let was = null; const mark = f => { was = kin(f) ? { f, L: KEYS.filter(m => has(f, m)) } : null; };
  function check(f) { if (!kin(f)) return; const o = was && was.f === f ? was.L : null; mark(f); const x = o && was.L.find(m => !o.includes(m) && !got(kin(f))[m]); if (x && !(f.nat || []).includes(x)) toast(`${typeOf(kin(f)).need[x][0]}. 내일 새 모습을 볼 수 있어요`, 2800); }
  // 오늘 줄: 볼 모습이 있는 아이. 야생 베타를 처음 데려왔을 때는 사흘 동안 한 번 알려 준다
  function todo() {
    const s = S(), f = s.slot < 3 && s.fish.find(f => ready(f).length && !TIRED(f)), pic = f => { const c = View.picture(f, 40, 30); c.style.cssText = 'width:40px;height:30px'; return c; }; if (f) return { pic: pic(f), name: `${nameOfFish(f)}의 고향 모습 보기`, fn: () => Tanks.visit(host(f) || f), why: 'star' };
    const w = s.act >= 2 && !look().seen && s.fish.find(f => kin(f)); if (!w) return null; const n = N(); n.told = n.told || s.day; return s.day - n.told < 3 ? { pic: pic(w), name: `${nameOfFish(w)}의 고향 알아보기`, fn: () => open(kin(w), w), why: 'home' } : null;
  }
  // 도감 사진 탭의 "고향" 갈래
  const known = () => Genes.KIN.map(x => x[0]).filter(k => S().stamps['wild:' + k] || seen(k) || S().fish.some(f => kin(f) === k));
  function pages() {
    const L = known(), all = L.reduce((n, k) => n + seen(k), 0);
    return [el('p', { class: 'muted' }, `고향 모습 ${all}/${L.length * 4}`), ...Object.keys(TYPE).map(t => { const K = L.filter(k => typeId(k) === t); return K.length ? [el('h3', {}, TYPE[t].name), el('div', { class: 'tiles c3' }, K.map(k => Easy.tile(View.picture(BookArt.sample('wild:' + k), 96, 68), Genes.kinName(k), () => open(k), { full: `${Genes.kinName(k)}. 고향 모습 ${seen(k)}/4` })).map((b, i) => { b.append(dots(K[i])); return b; }))] : null; }), Genes.KIN.length > L.length ? el('p', { class: 'muted center' }, `모험에서 만날 야생 베타가 ${Genes.KIN.length - L.length}종 더 있어요`) : null];
  }
  return { TYPE, KEYS, typeId, kin, has, needs, morning, ready, take, seen, gave, due, host, begin, step, caught, glow, showing, open, chip, bar, mark, check, todo, pages, count: () => known().length };
})();
