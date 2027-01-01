// 베타 한 마리를 유전자대로 그린다. lib/paint.js(옆모습을 입체에 입히는 그리기)를 게임에 맞게 감싼 것
const View = (() => {
  const WATER = ['tank'], LATER = ['field', 'canal'];  // art/flow/에 있는 물속 그림 이름: tank, field, canal
  let style = 'wc'; const wilds = {}, arts = {}, snaps = new Map(), looks = new WeakMap();
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('그림을 불러오지 못했어요: ' + src)); i.src = src; });
  // 야생 종의 그림 모음. 키우는 야생 종의 것은 다 받을 때까지 기다리고, 나머지는 틈이 날 때 한 장씩 받는다
  const wildArt = (s, n) => wilds[s + n] ??= load(n[0] === 'm' ? `art/myth-${s}-${n.slice(1)}.webp` : `art/wild-${s}${'-' + n}.webp`).then(i => { ((PaintedBetta.wild ??= {})[s] ??= [])[n] = i; }, () => { delete wilds[s + n]; });
  let asked = ''; const wildRest = async s => { for (const n of new Set(Object.keys(SUIT).map(k => suitSheet(k)))) if (asked === s) await wildArt(s, n); };
  async function use(s) {
    asked = s; await Promise.all([...new Set((Core.S && Core.S.fish || []).map(suitName).filter(Boolean).map(k => suitSheet(k)))].map(n => wildArt(s, n))); setTimeout(() => wildRest(s), 1500);
    if (!arts[s]) { const water = {}, bg = new Image(), quill = load('art/flow/quill.webp').then(i => { PaintedBetta.quill = i; }, () => {}), more = () => { bg.src ||= `img/bg-${s}.webp`; }, [fish, face] = await Promise.all([...['fish', 'face'].map(n => load(`img/${n}-${s}.webp`)), ...WATER.map(n => load(`art/flow/${s}-water-${n}.webp`).then(i => water[n] = i, () => {}))]); await quill; if (!water.tank) { more(); await bg.decode().catch(() => {}); } arts[s] = { fish, face, bg, water }; setTimeout(async () => { more(); for (const n of LATER) await load(`art/flow/${s}-water-${n}.webp`).then(i => { water[n] = i; if (style === s && window.stage) stage.backdrop(); }, () => {}); }, 2500); }
    style = s; snaps.clear(); try { if (studio) studio.ready(); } catch (e) {}   // 다른 그림을 기다리는 동안 베타 그릴 준비를 마친다
  }
  const gray = (c, k) => { const l = c[0] * .3 + c[1] * .6 + c[2] * .1; return c.map((x, i) => x + (l * .7 + [.27, .26, .24][i] - x) * k); };
  // 색과 무늬. 새 변이, 흐려진 색, 어린 모습을 더한다
  function lookOf(f, stage = 3) {
    const nov = Core.shown(f, 'nov'), dull = stage < 3 ? 0 : Math.max(Core.dull(f), typeof Stress === 'undefined' ? 0 : Stress.pale(f)), sig = [f.g ? Object.values(f.g).join() : '', nov, dull.toFixed(2), stage, Feed.level(f), f.turn || 0, f.kin ? Object.entries(f.kin).join() : '', stage > 2 ? suitOf(f) : '', f.myth || '', stage > 2 ? Long.stamp(f) : ''].join('|');
    const old = looks.get(f); if (old && old.sig === sig) return old.lk;
    const lk = look(f);
    if (nov) { const n = Core.S.novel[nov]; if (n && n.pat) { lk.pt = { seed: f.pt.seed, v: n.v, col: n.col }; lk.pat = PATS.indexOf(n.pat); } }
    if (nov) lk.coat = coat(lk.pt, mix3(lk.pig, lk.irid, lk.shine * .9), PATS[lk.pat], { pig: Genes.traits(f).pig, irid: lk.irid });
    if (stage < 3) { lk.pat = 0; lk.fine = 0; lk.finp = 0; lk.finq = 0; lk.face = 0; lk.pine = 0; lk.metal = 0; lk.shine *= .25; lk.finShine *= .25; const pale = rgb('#e9dcc8'); lk.pig = mix3(lk.pig, pale, .3); lk.finc = mix3(lk.finc, pale, .35); }
    if (stage > 2 && !f.myth) FeedUI.tint(f, lk);                 // 환상의 베타는 먹이로도 모습이 바뀌지 않는다
    if (dull) { for (const k of ['pig', 'irid', 'finc', ...(lk.hiA ? ['hiA', 'hiB'] : [])]) lk[k] = gray(lk[k], dull * 2.4); lk.coat = lk.coat.map((x, i) => i % 4 === 3 ? x : x + (.62 - x) * dull * 1.6); }
    if (stage > 2 && (lk.suit = suitOf(f))) { lk.ember = f.myth === 'glow'; lk.myth = 0; lk.gillc ||= gillColor(lk); lk.dye = dyeOf(f); lk.pat = lk.finShine = lk.finp = lk.finq = 0; lk.finc = f.sex === 'f' && !ownSuit(lk.suit) ? gray(rgb(SUIT[lk.suit].paw), .5) : rgb(SUIT[lk.suit].paw); if (dull) lk.dye = [lk.dye[0], lk.dye[1] * (1 - Math.min(.7, dull * 1.6)), lk.dye[2] * (1 + dull * .3)]; }
    if (stage > 2) lk.thin = (lk.thin || 0) - Long.stout(f) * (1 - .5 * (lk.short || 0));   // 오래 함께 살면 몸이 굵어진다 (long.js)
    looks.set(f, { sig, lk }); return lk;
  }
  // 모양: 꼬리 길이, 펼침, 지느러미, 몸 크기
  const bigOf = (f, stage = 3) => stage < 3 ? Genes.giant(f) ? 1 + (Genes.giantSize(f) - 1) * .4 : 1 : Genes.bulkSize(f) * Long.size(f);   // 자이언트는 어릴 때 조금만 크다
  // 암컷의 꼬리와 지느러미가 수컷의 몇 배인지. 플라캇은 수컷도 짧아 차이가 작다. 어릴 때는 암수가 거의 같다
  const PK = ['plakat', 'hmpk'], girlish = (f, stage = 3) => f.sex === 'f' ? stage < 2 ? 0 : stage < 3 ? .35 : 1 : 0;
  // 야생 종의 크기. 진짜 길이(Genes.CM)는 네 배 넘게 차이 나지만, 작은 종도 폰에서 보이게 차이를 줄여 그린다(3.3cm는 .72배, 15cm는 1.17배. 어항 폭을 넘지 않는 크기). 진짜 비율은 도감의 크기 견주기에서 본다
  const kinSize = f => Object.entries(f.kin).reduce((n, [k, v]) => n + (.92 * (Genes.CM[k] / 7) ** .32 - 1) * v / 16, 1) * (Genes.species(f) === 'pa' && Genes.formOf(f) === 2 ? .85 : 1);
  function shape(f, stage = 3) {
    const n = Core.S && Core.S.novel[Core.shown(f, 'nov')], girl = girlish(f, stage), pk = PK.includes(Genes.traits(f).tail), o = { len: 1, reach: stage < 3 ? .88 + f.fin * .24 : 1 + (reachOf(Genes.traits(f).tail, f.fin) - 1) * (1 - .5 * girl), spread: 1, vent: 1, ramp: Genes.traits(f).tail === 'hmpk' ? 55 : 110, fins: .92 + f.fin * (.02 + .5 * (GROW[Genes.traits(f).tail] || .24)), size: .96 + f.fin * .08 }, suit = stage > 2 && suitOf(f); if (suit) Object.assign(o, { reach: 1, len: (.95 + f.fin * .1) * SUIT[suit].grow, fins: .95 + f.fin * .1 });
    if (n) { o.len *= n.len; o.spread *= n.spread; o.fins *= n.fins; }
    if (stage > 2 && !f.myth) FeedUI.shape(f, o);
    if (suit) { if (girl) { o.size *= .97; if (!ownSuit(suit)) { o.len *= .84; o.fins *= .72; } } } else if (pk) o.vent = 1 + .3 * (1 - girl);                        // 플라캇 수컷은 배지느러미가 길다
    if (girl && !suit) { const to = (k, x) => o[k] *= 1 + (x - 1) * girl; const two = Genes.traits(f).dbl === '2', T = tailOf(Genes.traits(f).tail, two); to('len', two ? pk ? .96 : .76 : pk ? .8 : .54); to('spread', two ? Math.min(1, .94 / T[1]) : pk ? .9 : Math.min(1, .68 / T[1])); o.ramp = Math.min(o.ramp, 110 - 55 * girl); to('fins', pk ? .82 : .6); to('size', .89 + .08 * wildness(f)); }   // 야생 베타는 암수의 몸이 비슷하다
    if (f.kin) o.size *= 1 - .06 * wildness(f); if (f.kin) o.size *= kinSize(f); if (!suit && Genes.farOf(f)) { o.len *= .84; o.fins *= .8; o.vent = 1; if (Genes.SPEAR.includes(Genes.farOf(f))) { o.len *= .62; o.spread *= .62; o.fins *= .82; } }
    const ail = stage < 3 || typeof Health === 'undefined' ? null : Health.look(f); if (ail && ail.needle) { o.spread *= 1 - .62 * ail.needle; o.len *= 1 + .06 * ail.needle; }
    if (stage < 3) { o.len *= .6; o.fins *= .55; o.spread *= .8; }
    o.size *= bigOf(f, stage); return o;
  }
  const extent = (f, stage) => { const s = shape(f, stage), Q = (stage ?? 3) > 2 && SUIT[suitOf(f)]; if (Q) return { l: 322 - (322 - Q.box[0]) * s.len - 6, r: 744, up: 275 - Math.min(Q.box[1] + (1 - s.fins) * (Q.dors[1] - Q.box[1]), 275 - 70) + 8, dn: Q.box[3] - 275 + 10 }; const t = Genes.traits(f), two = t.dbl === '2', T = tailOf(t.tail, two), short = shortOf(f), tall = T[5] > .5 && T[3] > .1 || T[0] < .6 ? 0 : 206 * s.reach * (two && !(T[5] > 0) ? Math.min(1, T[0] * s.len) : Math.min(1, s.len + .1)) * (.35 + .65 * Math.min(1.1, T[1] * s.spread)); return { l: 500 - tailLen(short) - 215 * T[0] * s.len * s.reach, r: 507 + snoutLen(short, { long: 1, stub: -1 }[t.snout] || 0), up: Math.max(70 + 165 * T[2] * s.fins, tall), dn: Math.max(70 + 165 * T[2] * s.fins + T[3] * 90 * s.len, tall, stage < 3 ? 0 : 205 * s.vent / 1.3) }; };

  class Fish {                                                    // 화면 하나에 베타 한 마리
    constructor(canvas) { this.c = canvas; this.style = null; }
    ready() { if (!this.guard) { this.guard = 1; this.c.addEventListener('webglcontextlost', e => e.preventDefault()); this.c.addEventListener('webglcontextrestored', () => { this.style = null; }); }   // 화면을 껐다 켜면 그래픽 연결이 끊길 수 있다. 이어지면 새로 만든다
      if (this.style !== style) { const a = arts[style], old = this.r && this.r.turn; this.r = new PaintedBetta(this.c, style, a.fish, a.face, this === studio ? null : baker); if (old) this.r.turn = old; this.style = style; } return this.r; }
    // x, y는 몸 가운데, scale은 화면 1픽셀 기준. d는 화면 배율
    draw(f, o) {
      const r = this.ready(), s = shape(f, o.stage), fl = o.flare || 0, girl = f.sex === 'f', young = o.stage < 3;
      const g0 = young ? 0 : o.gill == null ? fl : o.gill, dt = Math.min(.05, Math.max(0, (o.now || 0) - (this.at || 0))); if (g0 > (this.g0 || 0) + 1e-4) this.up = 1; else if (g0 < (this.g0 || 0) - 1e-4) this.up = 0; this.g0 = g0; this.at = o.now || 0;
      const want = this.up ? step01(0, .35, g0) : step01(.45, .95, g0); this.gill = o.still ? step01(0, .35, g0) : (this.gill || 0) + (want - (this.gill || 0)) * (1 - Math.exp(-dt * (this.up ? 16 : 10)));   // 아가미는 가장 먼저 열리고 가장 먼저 닫힌다
      r.draw(lookOf(f, o.stage), { x: o.x * o.d, y: o.y * o.d, scale: o.scale * s.size * o.d, near: o.near || 1, tilt: o.tilt || 0, flow: o.flow || null, water: o.water == null ? null : o.water * o.d, gape: o.gape || 0, ill: typeof Health !== 'undefined' ? Health.look(f) : null, now: o.now, time: o.time, flare: fl, gill: this.gill < .01 ? 0 : this.gill, beard: girl ? .25 : 1, girl: girlish(f, o.stage), soft: (1 - .85 * wildness(f)) * (1 - .25 * (1 - wildness(f))), eggs: girl && !young && !(f.rest > (Core.S ? Core.S.day : 0)) ? 13 + 4 * wildness(f) : 0, vent: s.vent, ramp: s.ramp, len: s.len * (o.len || 1), reach: s.reach, spread: s.spread * (o.spread || 1), fins: s.fins * (o.fins || 1) });
    }
    clear() { const g = this.r && this.r.gl; if (g) { g.bindFramebuffer(g.FRAMEBUFFER, null); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); } }
    size(w, h, d) { w = Math.max(2, Math.round(w * d)); h = Math.max(2, Math.round(h * d)); if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; } }
  }
  // 함께 있는 다른 베타(짝, 손님). 작은 그림을 그리는 숨은 화면에서 그려 옮겨 온다. 그래픽 연결을 하나 덜 쓰고, 처음 만날 때 셰이더를 또 준비하느라 멈추지 않는다
  class Guest extends Fish {
    constructor(canvas) { super(canvas); this.r = { turn: { from: 0, to: 0, t0: -9 }, curl: 0, steer: PaintedBetta.prototype.steer, yaw: PaintedBetta.prototype.yaw }; }
    ready() { return this.lend || this.r; }                       // 도는 자세는 저마다 따로 가진다
    draw(f, o) {
      const s = atelier(), R = s.ready(), { turn, curl, glance } = R, me = this.r, { width: w, height: h } = this.c; s.size(w, h, 1); R.turn = me.turn; R.curl = me.curl; R.glance = me.glance; R.wing = me.wing || null; this.lend = R;
      try { super.draw(f, o); } finally { this.lend = null; R.wing = null; R.turn = turn; R.curl = curl; R.glance = glance; }
      // 몸이 닿을 수 있는 자리만 지우고 옮긴다. 온 화면을 옮기면 느린 폰에서 무겁다
      const e = extent(f, o.stage), n = Math.hypot(Math.max(500 - e.l, e.r - 500) * (o.len || 1), Math.max(e.up, e.dn)) * o.scale * o.d * Math.max(1, shape(f, o.stage).size) * (o.near || 1) * 1.3 + 8, x = Math.max(0, Math.floor(o.x * o.d - n)), y = Math.max(0, Math.floor(o.y * o.d - n)), W = Math.min(w, Math.ceil(o.x * o.d + n)) - x, H = Math.min(h, Math.ceil(o.y * o.d + n)) - y, g = this.c.getContext('2d');
      if (this.was) g.clearRect(...this.was); this.was = W > 0 && H > 0 ? [x, y, W, H] : null; if (this.was) g.drawImage(s.c, x, y, W, H, x, y, W, H); rest();
    }
    clear() { this.c.getContext('2d').clearRect(0, 0, this.c.width, this.c.height); }
  }
  const density = () => Math.min(2, window.devicePixelRatio || 1);

  // 작은 그림을 그리는 숨은 화면. 폰이 그래픽 연결을 끊으면 그 화면은 빈칸만 내놓으니, 끊긴 것을 알면 버리고 새로 만든다
  let studio = null, round = 0; const gone = () => !!(studio && studio.r && studio.r.gl.isContextLost());
  const atelier = () => { if (gone()) { studio = null; round++; snaps.clear(); boxes.clear(); setTimeout(mend, 60); } return studio = studio || new Fish(document.createElement('canvas')); };
  // 끊긴 동안 빈칸이 된 그림을 다시 그린다. 화면에 있는 것만. 아직 못 이었으면 조금 뒤에 다시 해 본다
  let tries = 0; function mend() {
    let ok = true; try { atelier().ready(); ok = !gone(); } catch (e) { studio = null; ok = false; } if (!ok) { if (tries++ < 20) setTimeout(mend, 500); return; } tries = 0;
    for (const c of document.querySelectorAll('canvas.pic')) if (c.redo && empty(c)) try { c.redo(); } catch (e) {} if (typeof BookArt !== 'undefined') BookArt.mend(empty); if (window.stage && stage.backdrop && stage.me) try { stage.backdrop(); } catch (e) {}
  }
  const tiny = document.createElement('canvas'); tiny.width = tiny.height = 16; const empty = c => { const g = tiny.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 16, 16); g.drawImage(c, 0, 0, 16, 16); return !g.getImageData(0, 0, 16, 16).data.some((v, i) => i % 4 === 3 && v > 8); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && gone()) mend(); });   // 다른 앱에 다녀온 사이 끊겼을 때
  const baker = () => atelier().ready();   // 색은 늘 여기서 굽는다
  // 켜자마자, 그림을 받는 동안 베타 그릴 준비를 먼저 시작한다. 저장에 적힌 그림체를 따른다
  const first = document.createElement('canvas'); let ready = null;
  try { studio = new Fish(document.createElement('canvas')); PaintedBetta.early(studio.c, ['skin', 'bake', 'body', 'part']); PaintedBetta.early(first, ['skin', 'body', 'part']); ready = first; } catch (e) { studio = null; }
  const myCanvas = () => { const c = ready || document.createElement('canvas'); ready = null; return c; };   // 내 베타를 그릴 화면
  // 기억해 둔 그림의 점 수를 모두 더해 most를 넘으면 오래 안 쓴 것부터 버린다. 700만 점이면 28MB
  function trim(M, most) { let n = 0; for (const c of M.values()) n += c.width * c.height; for (const [k, c] of M) { if (n <= most || M.size < 2) break; n -= c.width * c.height; M.delete(k); } }
  // 작은 그림을 그리던 숨은 화면은 한동안 안 쓰면 줄여 그래픽 메모리를 돌려준다. 다음 그림을 그릴 때 제 크기로 돌아온다
  let idle = 0, used = 0; function rest() { used = performance.now(); if (!idle) idle = setTimeout(function nap() { const left = 4000 - (performance.now() - used); if (left > 50) { idle = setTimeout(nap, left); return; } idle = 0; if (studio && studio.r && !gone()) { studio.size(32, 32, 1); studio.r.slim(); } }, 4000); }
  // 한꺼번에 많은 그림을 그릴 때: 한 번에 24ms까지는 바로 그리고, 남은 것은 다음 장부터 화면에 보이는 것 먼저 12ms씩 나눠 그린다. 빠른 폰에서는 거의 모두 바로 그려진다
  let owed = [], turn = 0, spent = 0, lull = 0;
  function soon(c, draw) {
    if (!lull) { spent = 0; lull = 1; setTimeout(() => { lull = 0; }); } if (spent < 24 && !owed.length) { const t = performance.now(); draw(); spent += performance.now() - t; return c; }
    owed.push([c, draw]); if (!turn) turn = requestAnimationFrame(more); return c;
  }
  function more() {
    turn = 0; const t = performance.now(), near = c => { const r = c.getBoundingClientRect(); return r.bottom > -60 && r.top < innerHeight + 60 && r.right > 0 && r.left < innerWidth; };
    do { const on = owed.filter(q => q[0].isConnected); if (!on.length) { if (!sheets.length) owed = []; break; } const q = on.find(q => near(q[0])) || on[0]; owed.splice(owed.indexOf(q), 1); try { q[1](); } catch (e) { console.warn(e); } } while (performance.now() - t < 12);
    if (owed.length) turn = requestAnimationFrame(more);
  }
  // 도감, 카드, 목록에 쓰는 작은 그림
  function snap(f, w, h, { stage = 3, front = false, flare = .7, gill = flare < 1 ? 0 : 1, room = flare >= 1, zoom = null, part = null, pose = null, pad = null } = {}) {   // pose: 도는 중 [어디서, 어디로, 꼬리를 남길 쪽, 지난 초]. pad: 오른쪽에 단추가 설 너비
      // 목록 그림은 꼬리 종류가 보이게 조금 펴고, flare 1은 활짝 편 모습. room: 활짝 펼 자리를 남긴다

    const key = [Health.sig(f), style, suitOf(f), Long.stamp(f), f.id, Object.values(f.g).join(), f.pt.seed, f.turn || 0, Core.dull(f).toFixed(1), Feed.level(f), Feed.power(f), w, h, stage, front, flare, gill, room, pose, pad].join('|');
    if (!zoom && !part && snaps.has(key)) { const c = snaps.get(key); snaps.delete(key); snaps.set(key, c); return c; }
    const e = zoom ? { ...zoom } : extent(f, stage); if (room && !zoom) { e.up = e.up * 1.12 + 12; e.dn = e.dn * 1.08 + 8; } const wide = w; w -= pad || 0; const big = bigOf(f, stage), scale = zoom ? Math.min(w / (e.r - e.l), h / (e.up + e.dn)) / (zoom.same ? 1 : big) : Math.min(w * .95 / (e.r - e.l), h * .95 / (e.up + e.dn)) * (['ma', 'an', 'pa', 'be', 'un', 'wa', 'so'].includes(Genes.farOf(f)) ? .76 : Genes.dwarf(f) ? .68 : Genes.giant(f) ? 1 : .9) / big, d = density(scale) * 1;
    atelier().size(wide, h, d);
    const r = studio.ready(); r.turn = pose ? { from: pose[0], to: pose[1], t0: 100 - pose[3], k: 1.4 } : front ? { from: 0, to: Math.PI / 2, t0: -9 } : { from: 0, to: 0, t0: -9 }; r.curl = pose ? pose[2] : front ? -1 : 0;
    const cx = pose ? 500 + ((e.l + e.r) / 2 - 500) * Math.cos(r.yaw(760, 100)) : front ? 500 : (e.l + e.r) / 2, cy = 275 + (e.dn - e.up) / 2;
    studio.draw(f, { stage, flare, gill, still: 1, d, scale, x: w / 2 + (500 - cx) * scale * big, y: h / 2 + (275 - cy) * scale * big, now: 100, time: 1.9, ...part });
    const c = document.createElement('canvas'); c.width = studio.c.width; c.height = studio.c.height; c.getContext('2d').drawImage(studio.c, 0, 0);
    if (gone()) { c.lost = 1; setTimeout(mend, 60); return c; }          // 그리는 사이에 끊겼다. 빈칸을 기억해 두지 않는다
    rest(); if (zoom || part || pose && pose[3] < 9) return c; snaps.set(key, c); trim(snaps, 7e6); return c;
  }
  // 특별한 자세로 찍은 그림 (strike.js). 자세마다 닿는 넓이가 달라, 한 번 작게 그려 재고 그 크기에 맞춰 다시 그린다
  const boxes = new Map();
  function pose(f, id, v, w, h, scale, x, y, dir) {
    const p = Strike.POSE[id], k = Strike.ready(v), d = density(scale); atelier().size(w, h, d);
    const r = studio.ready(), to = dir < 0 ? Math.PI : 0; r.turn = { from: to, to, t0: -9 }; r.curl = 0; studio.draw(f, { stage: 3, flare: v, gill: p.gill * k, still: 1, d, scale, x, y, now: 100, time: 1.9, tilt: p.tilt * k * dir, len: 1 + (p.len - 1) * k, flow: Strike.flow(null, id, k, dir) }); return studio.c;
  }
  // 자세가 차지하는 자리 [왼쪽, 위, 오른쪽, 아래]. 몸 가운데가 0, 화면 배율 1일 때의 픽셀, 오른쪽을 볼 때
  function poseBox(f, id, v = 1) {
    const key = [style, f.id, Long.stamp(f), Health.sig(f), Object.values(f.g).join(), Feed.level(f), id, v.toFixed(2)].join('|'); if (boxes.has(key)) return boxes.get(key);
    const n = 240, s = n / 1500, c = pose(f, id, v, n, n, s, n / 2, n / 2, 1), t = document.createElement('canvas'); t.width = t.height = n; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, n, n);
    const D = g.getImageData(0, 0, n, n).data; let l = n, u = n, r = 0, b = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (D[(y * n + x) * 4 + 3] > 40) { if (x < l) l = x; if (x > r) r = x; if (y < u) u = y; if (y > b) b = y; }
    const B = r ? [l, u, r + 1, b + 1].map(q => (q - n / 2) / s) : [-300, -200, 240, 200]; if (boxes.size > 60) boxes.clear(); boxes.set(key, B); return B;
  }
  function posed(f, w, h, id, v = 1, { dir = 1, room = .92 } = {}) {
    const [l, u, r, b] = poseBox(f, id, v), s = Math.min(w * room / (r - l), h * room / (b - u)), a = pose(f, id, v, w, h, s, w / 2 - (l + r) / 2 * s * dir, h / 2 - (u + b) / 2 * s, dir), c = document.createElement('canvas'); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); return c;
  }
  function picture(f, w, h, o) {                                  // 화면에 넣을 수 있는 새 캔버스. later: 많이 늘어놓는 그림이라 나눠 그려도 된다
    const c = document.createElement('canvas'), fill = () => { const s = snap(f, w, h, o); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); }; if (o && o.later) { c.width = c.height = 1; soon(c, fill); } else fill();
    c.className = 'pic'; c.style.width = '100%'; c.style.aspectRatio = w + '/' + h; c.setAttribute('role', 'img'); c.setAttribute('aria-label', (f.name || Core.breedName(f)) + (f.sex === 'm' ? ' 수컷' : f.sex ? ' 암컷' : '')); if (!/^(ill|kid:|card:|odd:|find:)/.test(f.id)) c.who = f; c.span = w; c.redo = () => { const s = snap(f, w, h, o), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); c.width = s.width; c.height = s.height; g.drawImage(s, 0, 0); }; return c;
  }
  // 왼쪽, 앞, 오른쪽을 볼 수 있는 큰 그림. 왼쪽 몸과 오른쪽 몸은 무늬가 서로 다르다. 누른 뒤 도는 동안만 그리고 평소에는 멈춘 그림이라 창이 무거워지지 않는다
  // col: 단추를 오른쪽에 세운다(낮은 그림). 아니면 그림 아래에 자리를 더해(craft.css) 눕힌다. 그림 크기는 그대로라 그리는 시간이 늘지 않는다. set(f)은 보던 쪽 그대로 다른 아이로 바꾼다
  function sides(f, w, h, { col = false } = {}) {
    const WAYS = [['왼쪽', Math.PI], ['앞', Math.PI / 2], ['오른쪽', 0]], o = col ? { pad: 58 } : {}, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const c = picture(f, w, h, o); let at = 0, want = 0, curl = 0, run = 0;
    const show = () => { const s = snap(f, w, h, o), g = c.getContext('2d'); if (c.width !== s.width || c.height !== s.height) { c.width = s.width; c.height = s.height; } else g.clearRect(0, 0, c.width, c.height); g.drawImage(s, 0, 0); }; c.redo = show;
    const rest = () => { o.pose = at ? [at, at, curl, 9] : null; show(); };
    const go = () => {
      if (run || want === at) return; const from = at, to = want, front = Math.PI / 2; if (to === front) curl = from === 0 ? -1 : 1; let t0 = 0; run = 1; at = to; if (still) { run = 0; return rest(); }
      requestAnimationFrame(function step(ms) { if (!c.isConnected) { run = 0; return rest(); } t0 = t0 || ms; const age = (ms - t0) / 1000; if (age * 1.4 > 1.43) { run = 0; rest(); return go(); } o.pose = [from, to, curl, age]; show(); requestAnimationFrame(step); });
    };
    const ways = el('div', { class: 'cways', role: 'group', 'aria-label': '보는 쪽' }, WAYS.map(([t, a]) => el('button', { type: 'button', class: 'cchip', 'aria-pressed': String(!a), onclick: e => { Sound.tap(); want = a; for (const b of ways.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); go(); } }, t)));
    const box = el('div', { class: 'tank sidesbox' + (col ? ' col' : '') }, c, ways); box.set = x => { if (x === f) return; f = x; if (c.who) c.who = x; if (!run) show(); }; return box;
  }
  // 물속 배경. Flow 그림이 있으면 쓰고, 없으면 가진 그림을 이어 붙인다
  const strip = (im, m) => (g, W, H) => { const iw = im.naturalWidth - 2 * m, ih = im.naturalHeight - 2 * m, tw = H * iw / ih, n = Math.max(1, Math.round(W / tw)), w = W / n; g.imageSmoothingEnabled = true; for (let i = 0; i < n; i++) { g.save(); g.translate(i * w, 0); if (i % 2) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(im, m, m, iw, ih, 0, 0, w + .6, H); g.restore(); } };
  const cover = im => (g, W, H) => { const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = W / k, h = H / k; g.imageSmoothingEnabled = true; g.drawImage(im, (im.naturalWidth - w) / 2, (im.naturalHeight - h) / 2, w, h, 0, 0, W, H); };
  function water(name) {
    const a = arts[style], f = a.water[name]; if (f) return cover(f); if (a.water.tank) return (g, W, H) => cover(a.water[name] || a.water.tank)(g, W, H);   /* 늦게 오는 물속 그림 대신 어항 물을 보여 준다 */ if (name !== 'canal') return strip(a.bg, 14);
    return (g, W, H) => { Scenes.paint(document.createElement('canvas').getContext('2d'), 'canal', 39, 84, { phase: 1, season: Core.season(), vitality: 3, lanterns: 0, style }); const h = H / Scenes.SPOTS.canal.water[3], w = h * 390 / 844, c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); Scenes.paint(c.getContext('2d'), 'canal', c.width, c.height, { phase: 1, season: Core.season(), vitality: 3, lanterns: 0, style }); const [sx, sy, sw, sh] = Scenes.SPOTS.canal.water, x = c.width * sx, cw = c.width * sw, n = Math.ceil(W / cw), q = W / n; g.imageSmoothingEnabled = true; for (let i = 0; i < n; i++) { g.save(); g.translate(i * q, 0); if (i % 2) { g.translate(q, 0); g.scale(-1, 1); } g.drawImage(c, x, c.height * sy, cw, c.height * sh, 0, 0, q + .6, H); g.restore(); } };
  }
  const dress = f => { const k = suitName(f); return k ? wildArt(style, suitSheet(k)) : Promise.resolve(); };   // 곧 만날 아이의 옷 그림을 먼저 받아 둔다
  return { use, dress, water, myCanvas, get round() { return round; }, get style() { return style; }, get art() { return arts[style]; }, Fish, Guest, density, snap, posed, poseBox, picture, sides, soon, trim, extent, shape, lookOf, bigOf };
})();

// 위에서 내려다본 베타. 옆모습을 구운 색(무늬, 살, 눈)을 그대로 읽어, 등은 둥근 몸에 입히고 지느러미는 물에 눕는 얇은 천으로 접어 그린다.
// 실제 베타를 위에서 보면 꼬리는 부채가 아니라 여러 겹으로 접힌 띠로 보이고, 등지느러미는 한쪽으로 넘어가고, 뒷지느러미는 반대쪽 옆으로 비어져 나온다
// 쓰는 법: const top = new Above(f); 장면마다 top.swim(dt, 바라보는 각, 빠르기); top.paint(g, x, y, 크기). 각은 화면의 방향(위 = -π/2), x와 y는 몸 가운데. 다 쓰면 top.done()
const Above = (() => {
  const VS = `#version 300 es
in vec2 p, t; in vec3 q; uniform vec2 view, off; uniform float zoom; out vec2 uv; out vec3 k; void main(){ uv=t; k=q; gl_Position=vec4((p*zoom+off)/view*vec2(2.,-2.),0.,1.); }`,
    FS = `#version 300 es
precision highp float; in vec2 uv; in vec3 k; out vec4 o; uniform sampler2D tex; uniform float shade; void main(){ vec4 c=texture(tex,uv); c*=k.y; float g=dot(c.rgb,vec3(.3,.6,.1)); c.rgb=clamp(mix(vec3(g),c.rgb,1.18),0.,c.a); if(shade>0.){ o=vec4(.02,.07,.09,1.)*c.a*shade; return; }
  float l=k.x; vec3 w=l>1.?mix(c.rgb,vec3(c.a),(l-1.)*.55):c.rgb*l; if(k.z>0.) w=mix(w,vec3(c.a),k.z); o=vec4(w,c.a); }`;
  let G = null;                                                    // 그래픽 연결은 하나만 두고 돌려 쓴다
  function make() {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) return null; const pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); } gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); const b = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); [['p', 2, 0], ['t', 2, 8], ['q', 3, 16]].forEach(([n, z, o]) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, 28, o); });
    return { c, gl, u: n => gl.getUniformLocation(pr, n), tex: gl.createTexture(), of: null };
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), S01 = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, sin = Math.sin, cos = Math.cos;
  const AW = 560, AH = 400;                                         // 그림 한 장의 크기. 몸, 꼬리, 등과 뒷지느러미를 위아래로 셋 쌓는다
  class Above {
    constructor(f, stage = 3) {
      this.f = f; this.t = f.pt ? f.pt.seed % 7 : 0; this.trail = []; this.a = null; this.v = 0; this.lean = 1; const lk = View.lookOf(f, stage), s = View.shape(f, stage), big = View.bigOf(f, stage), e0 = View.extent(f, stage), Q = lk.suit && SUIT[lk.suit], P = STYLES[View.style];
      const e = { l: e0.l - 24, r: e0.r + 18, up: Math.max(e0.up, e0.dn) * 1.16 + 14 }; e.dn = e.up; const snap = (part, flare) => View.snap(f, AW, AH, { stage, flare, gill: 0, zoom: e, part }); this.art = [snap({ fins: .01, len: .02 }, .4), snap({ fins: .01 }, .95), snap({ len: .02 }, .8)];
      const k = Math.min(AW / (e.r - e.l), AH / (e.up + e.dn)), m = k * s.size / big, x0 = AW / 2 + (500 - (e.l + e.r) / 2) * k, y0 = AH / 2 + (275 - 275 - (e.dn - e.up) / 2) * k; this.U = (n, X, Y) => [clamp((x0 + (X - 500) * m) / AW, 0, 1), (n + clamp((y0 + (Y - 275) * m) / AH, .004, .996)) / 3];
      const short = lk.short || 0, snout = { long: 1, stub: -1 }[Genes.traits(f).snout] || 0; this.nose = 500 + (Q ? 236 : snoutLen(short, snout)); this.root = 500 - (Q ? 180 : tailLen(short) - 12); this.size = s.size; this.lk = lk;
      const top = P.top || P.solidTop, bot = P.bot || P.solidBot, edge = (X, d) => Q ? (d ? Q.bot : Q.top)[clamp(Math.round((X - 300) / 8), 0, 54)] : at(d ? bot : top, X), was = W => W > 500 ? 500 + (W - 500) * 236 / (this.nose - 500) : 500 - (500 - W) * 180 / (500 - this.root), fat = 1 + .16 * (short - (lk.thin || 0)); this.eye = Q ? Q.eye : P.eye; this.jaw = (Q ? Q.jaw : P.jaw)[3]; this.wide0 = X => (Q ? Q.wide || 46 : 50) * (.10 + .90 * S01(290, 520, X)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (X - 580) / 158) ** 2.6)) * fat;
      this.body = Array.from({ length: 31 }, (_, i) => { const W = this.nose - 1 - (this.nose - 1 - this.root + 6) * (1 - cos(Math.PI * Math.min(1, i / 30) / 2)), X = was(W), a = edge(X, 0), b = edge(X, 1); return [W, this.wide0(X), (a + b) / 2, (b - a) / 2 - 3]; });
      this.now = W => { const X = was(W); return this.wide0(X); }; this.unX = X => X > 500 ? 500 + (X - 500) * (this.nose - 500) / 236 : 500 - (500 - X) * (500 - this.root) / 180;
      // 지느러미 끝까지의 길이는 그림에서 잰다
      this.tail = { R: Math.max(40, this.root - e.l), K: [this.root + 12, Q ? (edge(322, 0) + edge(322, 1)) / 2 : 264] }; this.hem = Q ? [(Q.dors[1] + Q.dors[3]) / 2 + 6, (Q.anal[1] + Q.anal[3]) / 2 - 4] : [208, 340]; this.far = e; this.measure(); this.index();
      this.ear = lk.dumbo ? lk.ear || 1.9 : 1; this.reach = Math.max(this.nose - 500, 500 - this.root + this.tail.R) + 40;
    }
    // 구운 그림에서 꼬리와 등, 뒷지느러미가 실제로 차지하는 자리를 잰다
    measure() {
      const scan = (n, test) => { const c = document.createElement('canvas'); c.width = 140; c.height = 100; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(this.art[n], 0, 0, 140, 100); const D = g.getImageData(0, 0, 140, 100).data, u0 = this.U(0, 0, 275), u1 = this.U(0, 1000, 275), v0 = this.U(0, 500, 225)[1] * 3, v1 = this.U(0, 500, 325)[1] * 3; for (let y = 0; y < 100; y++) for (let x = 0; x < 140; x++) if (D[(y * 140 + x) * 4 + 3] > 90) test(((x + .5) / 140 - u0[0]) / (u1[0] - u0[0]) * 1000, 225 + ((y + .5) / 100 - v0) / (v1 - v0) * 100); };
      const [kx, ky] = this.tail.K, bin = Array(19).fill(0); let R = 30, A = 0; scan(1, (X, Y) => { if (X > this.root - 6) return; const r = Math.hypot(X - kx, Y - ky), a = Math.abs(Math.atan2(Y - ky, kx - X)); R = Math.max(R, r); if (r > 40) bin[Math.min(18, a * 10 | 0)]++; }); const most = Math.max(...bin); bin.forEach((n, i) => { if (n > most * .22) A = i; }); this.tail.R = R + 6; this.tail.A = Math.min(1.6, (A + 1) / 10);
      const roof = {}; scan(0, (X, Y) => { const k = Math.round(X / 8); roof[k] = Math.min(roof[k] ?? 999, Y); }); this.body.forEach(b => { if (b[0] < this.root + 24) return; const k = Math.round(Math.min(b[0], this.nose - 14) / 8), y = Math.max(roof[k] ?? 0, roof[k - 1] ?? 0) + 7 + 11 * S01(this.nose - 60, this.nose - 20, b[0]), t = b[2] - b[3], low = b[2] + b[3]; if (y > t && y < 330) { const l = Math.max(low, y + 14); b[2] = (y + l) / 2; b[3] = (l - y) / 2; } const q = S01(this.nose - 74, this.nose - 22, b[0]), lip = this.jaw + 1; b[2] += (lip - b[2]) * q; b[3] += (10 - b[3]) * q; if (b[0] > this.nose - 20) b[4] = this.nose - 20; });
      const D = [999, 0, 999], N = [999, 0, 0], hit = (B, X, y) => { B[0] = Math.min(B[0], X); B[1] = Math.max(B[1], X); }; scan(2, (X, Y) => { if (Y < this.hem[0] - 4 && X < this.nose - 60) { hit(D, X); D[2] = Math.min(D[2], Y); } if (Y > this.hem[1] + 10 && X < this.unX(505)) { hit(N, X); N[2] = Math.max(N[2], Y); } }); this.dor = D[1] ? D : null; this.ana = N[1] ? N : null;
    }
    // 그물의 짜임은 늘 같다. 아래에 있는 것부터 그린다: 뒷지느러미, 꼬리, 가슴지느러미, 몸, 눈, 등지느러미
    index() { const I = []; let n = 0; this.nets = {}; for (const [k, w, h] of [['anal', 22, 8], ['tail', 44, 13], ['pecL', 6, 7], ['pecR', 6, 7], ['body', 30, 12], ['eyeL', 6, 6], ['eyeR', 6, 6], ['dor', 22, 8]]) { this.nets[k] = [n, w, h]; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const a = n + i * (h + 1) + j, b = a + h + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } n += (w + 1) * (h + 1); } this.V = new Float32Array(n * 7); this.I = new Uint16Array(I); }
    // a: 바라보는 각, v: 빠르기(0~1쯤). 꼬리는 머리가 지나온 길을 늦게 따라온다
    swim(dt, a, v = .5) {
      if (this.a === null) this.a = a; const d = Math.atan2(sin(a - this.a), cos(a - this.a)); this.a += d; this.v += (v - this.v) * Math.min(1, dt * 4); this.beat = (this.beat || 0) + dt * (4.2 + 5.5 * this.v); this.t += dt; this.trail.unshift([this.t, this.a]); while (this.trail.length > 2 && this.trail.at(-1)[0] < this.t - 1.6) this.trail.pop();
      const w = clamp(d / Math.max(dt, .004) * .5, -1, 1); this.turn = (this.turn || 0) + (w - (this.turn || 0)) * Math.min(1, dt * 7); const to = clamp(sin(this.t * .55) * 1.6 - this.turn * 2.2, -1, 1); this.lean += (to - this.lean) * Math.min(1, dt * 2.6);
    }
    // 머리에서 s만큼 뒤가 바라보는 각
    head(s) { const T = this.trail, at = this.t - s * (.00135 - .0005 * Math.min(1, this.v)); if (!T.length) return this.a || 0; let i = 0; while (i < T.length - 1 && T[i][0] > at) i++; const p = T[Math.max(0, i - 1)], q = T[i], k = p[0] === q[0] ? 0 : clamp((p[0] - at) / (p[0] - q[0]), 0, 1); return p[1] + (q[1] - p[1]) * k; }
    build() {
      const V = this.V, st = 12, N = Math.ceil((this.nose - this.root + this.tail.R * 1.15 + 60) / st), X = [0], Y = [0], TH = [], amp = .13 + .10 * Math.min(1, this.v); const wave = s => { const u = s / 420; return amp * (.35 + u * u * 1.35) / (1 + .16 * u * u) * sin(this.beat - s * .0105); };
      for (let i = 0; i <= N; i++) TH.push(this.head(i * st) + wave(i * st)); for (let i = 1; i <= N; i++) { const a = (TH[i] + TH[i - 1]) / 2; X.push(X[i - 1] - cos(a) * st); Y.push(Y[i - 1] - sin(a) * st); }
      const spot = s => { const q = clamp(s / st, 0, N - .001), i = q | 0, k = q - i; return [X[i] + (X[i + 1] - X[i]) * k, Y[i] + (Y[i + 1] - Y[i]) * k, TH[i] + (TH[i + 1] - TH[i]) * k]; }, mid = spot(this.nose - 500), ox = mid[0], oy = mid[1], cache = new Map(), SP = s => { const k = Math.round(s * 2); let p = cache.get(k); if (!p) cache.set(k, p = spot(s)); return p; };
      // s: 코끝에서 뒤로 잰 자리, z: 옆으로 나온 거리(오른쪽이 +), l: 밝기, al: 비침
      const put = (o, s, z, uv, l, al = 1, hi = 0) => { const p = SP(s), sn = sin(p[2]), cs = cos(p[2]); V[o] = p[0] - ox - sn * z; V[o + 1] = p[1] - oy + cs * z; V[o + 2] = uv[0]; V[o + 3] = uv[1]; V[o + 4] = l; V[o + 5] = al; V[o + 6] = hi; };
      const net = (k, fn) => { const [n, w, h] = this.nets[k]; for (let i = 0; i <= w; i++) for (let j = 0; j <= h; j++) fn((n + i * (h + 1) + j) * 7, i / w, j / h, i, j); }, none = k => { const [n, w, h] = this.nets[k]; V.fill(0, n * 7, (n + (w + 1) * (h + 1)) * 7); };
      const b = this.beat, t = this.t, nose = this.nose, L = this.lean, open = 1 - .35 * Math.min(1, this.v);
      { // 꼬리: 살마다 다른 박자로 물결치는 천. 위쪽 살은 한쪽으로, 아래쪽 살은 반대쪽으로 눕고, 살 사이는 주름으로 접힌다
        const { R, A, K } = this.tail, s0 = nose - K[0]; net('tail', (o, u, r, i) => { const a = A * (1 - 2 * u), q = r * R, c = cos(a), hgt = -sin(a) * q, e = r ** 1.35, fold = a * 6.2 + this.lk.seed * 9, ph = fold - b * .55 + r * 2.6, w1 = sin(ph), lie = .62 * open + .16 * sin(t * .8 + r * 1.7) + .12 * L * r; const z = hgt * sin(lie) + R * e * (.085 * w1 + .035 * sin(fold * 2.1 + b * .8 - r * 4)) + R * r * r * .16 * (-this.turn * 1.2 + .5 * sin(b * .5 - r * 2.2 + a * .7)), along = q * (.42 + .58 * Math.max(.0, c)) * (1 - .05 * w1 * e);
          const lt = .97 + .10 * (.5 - u) * -1 + .26 * e * cos(ph) + .07 * (1 - r); put(o, s0 + along, z, this.U(1, K[0] - q * c, K[1] + q * sin(a)), lt, .97 - .1 * e); }); }
      const strip = (k, B, n, base, tip, side, from) => { if (!B) return none(k); const x0 = B[1], len = B[1] - B[0]; net(k, (o, u, r) => { const W = x0 - len * u, rise = Math.abs(tip - base) * r, dir = side, ph = W * .045 + b * .7 + r * 1.2, a = (from + .16 * sin(t * .9 + u * 2) + .10 * sin(ph)) * S01(0, .45, r) ** .5; const z = dir * rise * sin(a) + 9 * r * sin(ph) - this.turn * 26 * r * r; put(o, nose - W + rise * .16 * r, z, this.U(2, W, base + (tip - base) * r), .99 + .20 * r * cos(ph) + .05 * (1 - r), (.97 - .08 * r) * S01(0, .07, u)); }); };
      const lay = .25 + .75 * Math.abs(L), sd = L < 0 ? -1 : 1; strip('anal', this.ana, 2, this.hem[1], this.ana ? this.ana[2] : 0, -sd, .52 + .3 * lay); strip('dor', this.dor, 2, this.hem[0], this.dor ? this.dor[2] : 0, sd, .22 + .55 * lay);
      // 몸: 둥근 등에 옆모습의 위쪽 절반을 입힌다. 가운데(등)가 밝고 옆으로 갈수록 어둡다
      const [ex, ey, er] = this.eye, EX = this.unX(ex);
      net('body', (o, u, v, i) => { const [W, wd, m, h, X = W] = this.body[i], q = v * 2 - 1, up = Math.sqrt(Math.max(0, 1 - q * q)); put(o, nose - W, wd * q, this.U(0, X, Math.min(m - h * (.92 - .95 * Math.abs(q) ** 1.12), Math.abs(X - EX) < er + 9 ? Math.max(m - h * .9, ey - er - 5) : 999)), .72 + .34 * up ** .8, 1, .10 * Math.exp(-(((q + .12) / .22) ** 2)) * S01(0, .2, u) * (.4 + .6 * this.lk.shine)); });
      const ew = this.now(EX), pw = this.now(this.unX(600)), z = this.ear; for (const d of [-1, 1]) {
        net(d < 0 ? 'eyeL' : 'eyeR', (o, u, v) => { const X = (u * 2 - 1), h = v, rr = er * 1.02, wide = Math.sqrt(Math.max(0, 1 - X * X)); put(o, nose - EX - X * rr, d * (ew - 7 + h * wide * 14), this.U(0, EX - X * rr * .93, ey - er * .80 * wide + er * .95 * h * wide), .74 + .3 * (1 - h), wide > .05 ? 1 : 0); });
        const flap = .5 + .5 * sin(b * 1.15 + (d < 0 ? 0 : 1.1)), swing = .35 + .75 * flap; net(d < 0 ? 'pecL' : 'pecR', (o, u, r) => { const a = (u - .5) * 1.25, q = r * 58 * (z > 1 ? 1 + (z - 1) * .7 : 1), dir = 1.15 - swing * .75 + a * .8; put(o, nose - this.unX(600) + q * cos(dir), d * (pw - 9 + q * sin(dir) * .95), this.U(0, this.unX(593) - 8 - r * 40 * z * cos(a), 305 + r * 46 * z * sin(a)), .98 + .16 * cos(u * 20) * r, (.86 - .34 * r) * S01(0, .06, Math.min(u, 1 - u) + (r < .5 ? .1 : 0)) * (1 - S01(.9, 1, r) * .8)); }); }
    }
    // 몸 가운데가 x, y에 오게 그린다. size: 그림 단위 1이 화면에서 몇 픽셀인지(몸 크기 유전은 따로 곱한다). shadow: 바닥 그림자까지의 거리
    paint(g, x, y, size, { shadow = 0 } = {}) {
      if (!this.trail.length) this.swim(.016, -Math.PI / 2); if (!G || G.gl.isContextLost()) { G = make(); if (!G) return false; } const { gl, c } = G, z = size * this.size, D = Math.min(2, window.devicePixelRatio || 1), n = Math.max(8, Math.ceil(this.reach * 2 * z * D)); if (c.width !== n || c.height !== n) c.width = c.height = n;
      if (G.of !== this) { G.of = this; const w = this.art[0].width, h = this.art[0].height, a = document.createElement('canvas'), q = a.getContext('2d'); a.width = w; a.height = h * 3; this.art.forEach((im, i) => q.drawImage(im, 0, i * h)); gl.bindTexture(gl.TEXTURE_2D, G.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, a); const f = gl.LINEAR; gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.I, gl.STATIC_DRAW); }
      this.build(); gl.viewport(0, 0, n, n); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bufferData(gl.ARRAY_BUFFER, this.V, gl.DYNAMIC_DRAW); gl.uniform2f(G.u('view'), n, n); gl.uniform1f(G.u('zoom'), z * D); gl.uniform2f(G.u('off'), 0, 0); gl.uniform1f(G.u('shade'), 0);
      gl.drawElements(gl.TRIANGLES, this.I.length, gl.UNSIGNED_SHORT, 0); const w = n / D; g.save(); g.imageSmoothingEnabled = true; if (shadow) { g.filter = 'none'; if (!this.dim || this.dim.width !== c.width) { this.dim = document.createElement('canvas'); this.dim.width = this.dim.height = n; } const q = this.dim.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#0a2430'; q.fillRect(0, 0, n, n); g.globalAlpha = .3; g.drawImage(this.dim, x - w / 2 + shadow, y - w / 2 + shadow * 1.3, w, w); g.globalAlpha = 1; } g.drawImage(c, x - w / 2, y - w / 2, w, w); g.restore(); return true;
    }
    done() { if (G && G.of === this) G.of = null; this.art = []; }
    noseAt(size) { return (this.nose - 500) * size * this.size; }
  }
  return Above;
})();
