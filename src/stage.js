// 물속 한 장면. 내 베타를 손가락으로 몰고, 먹이를 쫓고, 다른 베타를 만난다. 집 어항과 바깥 물속이 같은 코드를 쓴다
const FEEL = {                                                    // 꼬리마다 다른 헤엄 맛: 힘, 물의 저항, 도는 빠르기, 최고 속도
  veil: [330, 1.05, 2.0, 210], plakat: [620, 1.9, 4.2, 290], delta: [430, 1.35, 2.8, 235], crown: [470, 1.5, 3.2, 245], half: [360, 1.1, 2.2, 215],
  sun: [380, 1.15, 2.4, 220], spade: [450, 1.35, 3.0, 245], rose: [340, 1.1, 2.0, 205], hmpk: [590, 1.8, 4.0, 282], comb: [410, 1.3, 2.7, 230], round: [500, 1.5, 3.3, 252],
};
// 손가락으로 몰 때의 맛: 반응(1초에 몇 번 따라잡나), 최고 속도(390폭 화면에서 1초에 가는 픽셀). 긴 지느러미는 조금 둥글게, 짧은 꼬리는 날래게
const RIDE = {
  veil: [6.5, 500], plakat: [11, 660], delta: [8, 560], crown: [8.5, 580], half: [7, 520], sun: [7, 520], spade: [8.5, 580], rose: [6.5, 500], hmpk: [10.5, 645], comb: [7.5, 545], round: [9, 595],
};
// 폰이 느리면 베타를 조금 작게 그려 늘린다(수채화만). 1초에 48장보다 느리면 한 단계 내리고, 내려도 빨라지지 않으면 그림 탓이 아니니 선명하게 되돌린다
const Pace = {
  STEPS: [1, .75, .58], at: 0, fps: 0, gaps: [], skip: 30, first: 0, calm: 0, tried: 0, stuck: 0, lock: 0,
  get k() { return this.STEPS[this.at]; },
  rest() { this.gaps.length = 0; this.skip = 30; },                // 창을 열거나 장면을 옮긴 바로 뒤는 재지 않는다
  tick(gap) {
    if (gap > 250) return this.rest(); if (this.skip-- > 0) return; this.gaps.push(gap); if (this.gaps.length < 50) return;
    const mid = this.gaps.sort((a, b) => a - b)[25], slow = mid > 21, last = this.STEPS.length - 1; this.gaps = []; this.fps = Math.round(1000 / mid);
    if (this.lock || View.style === 'px') return; if (!slow) this.stuck = 0; if (this.stuck) return;
    if (slow && this.at < last) { if (!this.at) this.first = mid; this.at++; this.calm = 0; this.rest(); }
    else if (slow && mid > this.first * .92) { this.at = 0; this.stuck = 1; this.rest(); }
    else if (!slow && this.at && !this.tried && ++this.calm > 40) { this.tried = 1; this.at--; this.rest(); }    // 잠깐 느렸던 것일 수 있으니 한 번은 다시 올려 본다
  },
};
// 유리 어항의 가장자리. 수면은 paint.js가 지느러미를 눕히고, 옆 유리는 꼬리가 닿은 만큼 척추 뒤쪽을 안으로 휘게 한다
const Brim = {
  top: st => st.glass ? Math.max(Idle.surface(st), st.ebb || 0) : null,
  // 수면에 눌린 꼬리가 활처럼 아래로 숙는 정도
  press(q, top, e, s, dt) { const need = top == null ? 0 : .3 * Math.max(0, Math.min(1, 1.15 - (q.y - top) / (e.up * s))); q.press = (q.press || 0) + (need - (q.press || 0)) * (1 - Math.exp(-dt * 7)); return q.press < .002 ? q.press = 0 : q.press; },
  // 꼬리를 휘두르는 각(flow.whip과 같은 뜻). 돌아서며 꼬리가 남던 쪽으로 휘니 방향이 뒤집히지 않는다
  side(st, q, e, s, x, yaw, dt) {
    if (!st.glass) return q.brim = 0; const h = Math.cos(yaw), u = Math.max(.45, Math.min(1, st.w / 300)), room = (h > 0 ? x - 7 * u : st.W - 7 * u - x) - 60 * s * Math.abs(h), far = (440 - e.l) * s * Math.abs(h), need = far > 1 && room < far ? Math.min(1.15, Math.acos(Math.max(0, room / far)) / .72) * Math.min(1, Math.abs(h) * 1.4) : 0;
    q.brim = (q.brim || 0) + (need * Math.sign(h) - (q.brim || 0)) * (1 - Math.exp(-dt * 7)); return Math.abs(q.brim) < .002 ? q.brim = 0 : q.brim;
  },
};
class Stage {
  constructor(box) {
    this.box = box; const mk = (c, e = document.createElement('canvas')) => { e.className = c; box.append(e); return e; };
    this.bg = mk('bg'); this.decoB = mk('gl'); this.mateC = mk('gl'); this.fishC = mk('gl', View.myCanvas()); this.decoF = mk('gl'); this.fx = mk('fx'); this.pane = mk('gl');   // pane: 어항 앞유리와 물결선
    this.fish = new View.Fish(this.fishC); this.mate = null; this.me = null; this.t = 0; this.last = 0; this.foods = []; this.bits = []; this.cam = [0, 0]; this.zoom = .7; this.on = {}; this.items = [];
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.world(1, 1);
    const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    box.addEventListener('pointerdown', e => { if (e.target.closest('button,.ui')) return; Sound.wake(); const p = at(e); this.down = { p, t: performance.now(), moved: 0, id: e.pointerId }; if (this.on.down && this.on.down(...this.toWorld(p))) { this.held = 1; return; } this.goal = p; });
    box.addEventListener('pointermove', e => { const p = at(e); if (this.held) { this.on.drag && this.on.drag(...this.toWorld(p)); return; } if (this.down && this.down.id === e.pointerId) { this.down.moved = Math.max(this.down.moved, Math.hypot(p[0] - this.down.p[0], p[1] - this.down.p[1])); this.goal = p; } else if (e.pointerType === 'mouse' && this.follow) this.goal = p; });
    const up = e => { if (this.held) { this.held = 0; this.down = null; this.on.drop && this.on.drop(); return; } if (!this.down || e.pointerId !== this.down.id) return; const d = this.down; this.down = null; if (e.type === 'pointerup' && d.moved < 14 && performance.now() - d.t < 350) this.tap(d.p); if (!(e.pointerType === 'mouse' && this.follow)) this.goal = null; };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    new ResizeObserver(() => this.resize()).observe(box);
    this.loop = ms => { requestAnimationFrame(this.loop); this.frame(ms); }; requestAnimationFrame(this.loop);
  }
  // 세상의 크기를 화면의 몇 배로 할지
  // roof: 물 위로 더 그려 두는 높이. head: 그중 카메라가 올라가도 되는 만큼(화면 위쪽 표시에 먹이가 가려지지 않게)
  world(kx, ky, paint, roof = 0) { this.roof = roof; this.head = 0; this.fly = 0; this.brisk = 0; this.kx = kx > 1 ? Wide.span(kx) : kx; this.ky = ky; this.paint = paint || null; this.resize(); }
  resize() {
    if (this.fx) this.box.style.transform = ''; const r = this.box.getBoundingClientRect(); this.w = r.width || 390; this.h = r.height || 700; this.y0 = this.glass === 1 && !Fit.wide ? this.box.offsetTop : 0; this.u = Wide.unit(this.w, this.h); this.W = this.w * this.kx; this.H = this.h * this.ky; this.backdrop();
    if (this.me) { this.me.x = Math.min(this.W * .95, Math.max(this.W * .05, this.me.x)); this.me.y = Math.min(this.H * .92, Math.max(this.H * .1, this.me.y)); }
  }
  backdrop() {                                                    // 배경은 바뀔 때 한 번만 그린다
    if (!View.art) return; const px = View.style === 'px', d = px ? 1 : Math.min(1.5, devicePixelRatio || 1), c = this.bg, big = this.kx > 1 || this.ky > 1; const k = big ? Math.min(d, 1) : d, up = this.roof || 0;
    c.width = Math.round(this.W * k); c.height = Math.round((this.H + up) * k); c.style.width = this.W + 'px'; c.style.height = this.H + up + 'px'; const g = c.getContext('2d'); g.scale(k, k); g.translate(0, up); g.imageSmoothingEnabled = !px;
    const im = View.art.bg, iw = im.naturalWidth, ih = im.naturalHeight, m = 14;                             // 캡처한 그림의 둥근 모서리는 잘라 낸다
    const tank = Decorate.pane(this, !big && !this.paint);          // 집 어항이면 유리 상자 안에 배경지와 바닥을 넣는다
    if (this.paint) this.paint(g, this.W, this.H); else if (tank) Decorate.tank(this, g); else if (View.art.water.tank || big) View.water(big ? 'field' : 'tank')(g, this.W, this.H);
    else { const s = Math.max(this.W / (iw - 2 * m), this.H / (ih - 2 * m)), sw = this.W / s, sh = this.H / s; g.drawImage(im, (iw - sw) / 2, (ih - sh) * .8, sw, sh, 0, 0, this.W, this.H); }
    if (this.shade) { g.fillStyle = this.shade; g.fillRect(0, 0, this.W, this.H); }
    if (up) { const n = Math.round(up * k); g.setTransform(1, 0, 0, -1, 0, n); g.drawImage(c, 0, n, c.width, n, 0, 0, c.width, n); }   // 맨 위 띠를 뒤집어 이어 붙인다
  }
  toWorld(p) { return [p[0] + this.cam[0], p[1] + this.cam[1]]; }
  put(f, stage = 3) {                                             // 화면의 주인공을 바꾼다
    const old = this.me; this.f = f; this.stageOf = stage;
    this.me = { x: old ? old.x : this.W * .5, y: old ? old.y : this.H * .45, vx: 0, vy: 0, face: 1, near: 1, look: -9, flare: 0, full: 0, combo: 0, ph: Math.random() * 9, dash: null, hop: 0 };
  }
  scaleOf() { const e = View.extent(this.f, this.stageOf); return this.u * this.zoom / Math.max(560, Math.min(760, e.r - e.l)); }
  // 몸 가운데가 갈 수 있는 곳. 입이 벽에 닿는 데까지 간다. 먹이도 입이 닿는 곳 안에만 있다
  limits(raw) { const n = Idle.snout(this) * (this.me.act && this.me.act.loose ? Math.min(1, this.me.near) : 1), far = Math.min(this.W * .4, n + 6), m = far + (Math.min(far, Math.max(30, this.W / 2 - n - 6)) - far) * (this.loose || 0); return { l: m, r: this.W - m, t: this.air ? -40 : this.H * (this.ky > 1 ? .06 : this.glass ? .185 : .1), b: this.floor || this.H * (this.ky > 1 ? .95 : .9), ...this.fit(raw), ...(this.ebb ? { t: Math.max(this.H * .185, this.ebb + 46 * (this.u || this.w) / 390) } : null) }; }   // ebb: 물갈이로 내려간 물높이 (rinse.js)
  // raw: 몸이 실제로 막히는 곳. 아니면 쉬엄쉬엄 노닐 때의 자리
  fit(raw) {
    if (this.ky > 1 || this.air || this.floor || !this.f) return null; const p = window.place, e = View.extent(this.f, this.stageOf), s = this.scaleOf(), up = e.up * s, dn = e.dn * s;
    if (p === 'tank') { const a = this.me && this.me.act; if (raw || Decorate.editing || !this.wander || a && /breathe|beg|nest|bubble/.test(a.k)) return null; return { t: Math.max(this.H * .185, Math.min(this.H * .42, (this.y0 ? this.H * .15 : 112) + up * .75)) }; }
    if (!['room', 'show', 'shop'].includes(p)) return null; const t = Math.max(this.H * .1, up * .6), b = Math.min(this.H * .9, this.H - dn * .8); return b > t ? { t, b } : { t: (t + b) / 2, b: (t + b) / 2 };
  }
  mouth() { return Idle.lips(this, this.me); }
  // 화면 톡: 먹이가 가까우면 튀어 나가 문다
  tap(p) {
    const [x, y] = this.toWorld(p); if (this.on.tap && this.on.tap(x, y)) return; if (!this.me) return;
    const mo = this.mouth(); let best = null, bd = 1e9;
    for (const f of this.foods) { const d = Math.hypot(f.x - mo[0], f.y - mo[1]) + Math.hypot(f.x - x, f.y - y) * .6; if (d < bd) { bd = d; best = f; } }
    if (best && bd < this.w * .75) this.lunge(best);
    else if (Math.hypot(x - this.me.x, y - this.me.y) < this.w * .24) { this.me.look = this.t; Sound.love(); this.on.touch && this.on.touch(); }
    else if (!Decorate.editing) this.rush(x, y);
  }
  // 빈 물을 톡: 그쪽으로 확 튀어 나간다
  rush(x, y) { let eager; [x, y, eager] = Hand.tap(this, x, y); const m = this.me, o = this.mouth(), dx = x - o[0], dy = y - o[1], L = Math.hypot(dx, dy) || 1, v = RIDE[Genes.traits(this.f).tail][1] * 1.35 * (this.u || this.w) / 390 * (this.soft ? .5 : 1) * eager; m.rush = { x, y, t: this.t, ux: dx / L, uy: dy / L, v }; if (Math.abs(dx) > 20) m.face = Math.sign(dx); Sound.dash(); }
  lunge(food) { if (this.me.dash) return; this.me.dash = { food, t0: this.t, hit: 0 }; Sound.dash(); }
  drop(kind, x, y) { this.foods.push({ kind, x, y, vx: 0, vy: 0, t: this.t, ph: Math.random() * 9, base: y }); }
  splash(x, y, n = 8, col) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 20 + Math.random() * 90; this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, r: 1.5 + Math.random() * 4, life: 1, k: .9 + Math.random(), col }); } }
  frame(ms) {
    const gap = ms - this.last; if (gap < 10) return; const all = Math.min(.12, gap / 1000 || 0), n = Math.ceil(all / .034) || 1, dt = all / n * Juice.rate(all); this.last = ms; if (this.paused || !this.me || !View.art || document.hidden) return Pace.rest(); const seen = this.box.style.visibility !== 'hidden' && !Games.busy; seen ? Pace.tick(gap) : Pace.rest();   // 1초에 120번 도는 폰에서는 한 번씩 걸러 그려 배터리를 아낀다
    if (this.box.style.visibility !== 'hidden') this.dim = 0; else if ((this.dim = (this.dim || 0) + all) > 8 && this.fishC.width > 32) { this.fish.size(32, 32, 1); if (this.fish.r) this.fish.r.slim(); this.fx.width = this.fx.height = 32; }   // 마을이나 가게에 오래 있으면 숨은 어항의 큰 화면을 비운다. 돌아오면 바로 제 크기로 그린다
    for (let i = 0; i < n && !this.paused; i++) { this.t += dt; this.follows(dt); this.on.tick && this.on.tick(dt); if (this.other && this.other.couple) Couple.tick(dt); } if (seen) { this.owed = (this.owed || 0) + all; if (!sheets.length || this.fishC.width <= 32 || (this.odd = !this.odd)) { this.show(this.owed); this.owed = 0; } }   // 폰이 느려 장수가 적어도 물고기는 제 속도로 간다
  }
  // 손을 따라가되, 집 어항에서는 친한 만큼만 (hand.js)
  follows(dt) {
    const g = this.goal, s = this.soft, h = g && Hand.on(this) && !this.me.dash ? Hand.lead(this, dt) : null; if (!h) return this.move(dt);
    this.goal = h.goal; if (h.goal) this.soft = h.soft; this.move(dt); this.goal = g; this.soft = s;
  }
  move(dt) {
    const m = this.me, t = this.t; m.aim = 0; this.loose = this.goal || m.dash || (this.hungry && this.foods.length) ? 1 : Math.max(0, (this.loose || 0) - dt * .8); const F = FEEL[Genes.traits(this.f).tail], s = this.scaleOf(), r = this.fish.r, k = (this.u || this.w) / 390 * (this.stageOf < 3 ? .7 : 1);
    const yaw = r ? r.yaw(MID, t) : 0, box = this.limits(1), head = Math.cos(yaw); let gx, gy, pull = 1, act = null, lively = { calm: .7, curious: 1.2, shy: .75, brave: 1.1, glut: 1 }[this.f.temper] || 1;
    if (this.goal || m.dash || m.rush || Decorate.editing && !m.demo) Idle.stop(m); if (r) r.quick = (this.goal || m.rush) && !this.soft || m.dash || this.brisk ? 2.7 : 1;
    if (m.rush && (this.fly || this.goal || m.dash || t - m.rush.t > .42)) m.rush = null;
    if (this.goal) { [gx, gy] = this.toWorld(this.goal); m.idle = 0; const d = gx - m.x; if (Math.abs(d) > 34 * k) m.face = Math.sign(d); const n = Idle.snout(this) - 15 * s; if (gx - m.face * n < box.l - 9) m.face = -1; else if (gx - m.face * n > box.r + 9) m.face = 1; m.aim = m.face; gx -= m.face * n; }   // 손가락 자리에 입이 온다
    else {
      m.idle = (m.idle || 0) + dt;
      const near = this.hungry && this.foods.length ? this.foods.reduce((a, b) => Math.hypot(b.x - m.x, b.y - m.y) < Math.hypot(a.x - m.x, a.y - m.y) ? b : a) : null;
      if (near) { const wall = box.l, n = Idle.snout(this) - 12 * s, dir = near.x - n < wall ? -1 : near.x + n > this.W - wall ? 1 : Math.abs(near.x - m.x) > 60 * s ? Math.sign(near.x - m.x) : m.face; m.aim = dir; gx = near.x - dir * n; gy = near.y; const o = this.mouth(); if (Math.hypot(near.x - o[0], near.y - o[1]) < 80 * k && !m.dash) this.lunge(near); }
      else if (!m.dash && (!Decorate.editing || m.demo) && t - m.look > 2.4 && (act = Idle.step(this, dt))) { gx = act.x; gy = act.y; pull = act.pull; if (act.face) m.aim = act.face; }   // 대기 행동 (behavior.js)
      else if (this.rest) { gx = this.rest[0] * this.W; gy = this.rest[1] * this.H; pull = .35; }
      else if (this.wander !== false && !this.calm) { const c = this.home || [this.W / 2, this.H * .45], sw = Math.sin(t * .37 * lively + m.ph) > 0 ? 1 : -1; gx = c[0] + sw * this.w * .13; gy = c[1] + Math.sin(t * .5 + m.ph) * this.h * .05; pull = .3 * lively; }
      else { gx = m.x; gy = m.y; }
    }
    if (m.dash) {                                                 // 움츠렸다가 확 튀어 나가 덥석
      const d = m.dash, e = t - d.t0, o = this.mouth(), f = d.food;
      if (!this.foods.includes(f) || e > (d.turn ? 1.7 : 1.1)) m.dash = null;
      else {
        const dx = f.x - o[0], dy = f.y - o[1], L = Math.hypot(dx, dy) || 1; if (Math.abs(f.x - m.x) > 60 * s && (!m.aim || this.goal)) m.face = Math.sign(f.x - m.x); const n = Idle.snout(this); if (f.x - m.face * n < box.l - 9) { m.face = -1; d.turn = 1; } else if (f.x - m.face * n > box.r + 9) { m.face = 1; d.turn = 1; }
        if (e < .13) { m.vx -= dx / L * 420 * dt * k; m.vy -= dy / L * 300 * dt * k; }
        else { const v = 820 * k; m.vx += (dx / L * v - m.vx) * Math.min(1, dt * 14); m.vy += (dy / L * v - m.vy) * Math.min(1, dt * 14); }
        if (L < 26 * k + 5) this.bite(f);
      }
    } else if (m.rush) {
      const d = m.rush, q = 1 - Math.exp(-dt * 13), o = this.mouth(), end = (d.x - o[0]) * d.ux + (d.y - o[1]) * d.uy, v = d.v * Math.max(0, Math.min(1, end / (60 * k))); m.vx += (d.ux * v - m.vx) * q; m.vy += (d.uy * v - m.vy) * q; m.look = -9; m.front = false; m.idle = 0;
    } else if (this.goal && !this.fly) {                          // 손가락을 따라간다. 물에 끌리듯 밀지 않고 바로 그 빠르기로 맞춘다
      const [rate, most] = RIDE[Genes.traits(this.f).tail], dx = gx - m.x, dy = gy - m.y, L = Math.hypot(dx, dy) || 1, v = Math.min(most * k * (this.boost || 1) * (this.soft || 1), L * (this.soft ? 2.6 : 7)) * (L < 3 ? 0 : 1), q = 1 - Math.exp(-dt * rate * (this.boost || 1) * (this.soft ? .45 : 1)); m.front = false;
      m.vx += (dx / L * v - m.vx) * q; m.vy += (dy / L * v - m.vy) * q;
    } else {
      const dx = gx - m.x, dy = gy - m.y, L = Math.hypot(dx, dy), stop = this.goal ? 8 * k : act ? act.stop : 24;
      if (m.aim) m.face = m.aim; else if (Math.abs(dx) > (this.goal ? 34 : 26) * k) m.face = Math.sign(dx);
      const front = t - m.look < 2.4 || (!this.goal && !this.hungry && !this.calm && !this.rest && this.wander !== false && Math.abs(Math.sin(t * .37 * lively + m.ph)) < .24);
      m.front = act ? act.front : front && !this.goal;
      if (L > stop && !m.front) { const f = Math.min(1, L / (110 * k)) * pull; let go = Math.max(m.aim ? .45 : .12, head * Math.sign(dx || 1)); if (!this.goal && pull < .82) go *= Sway.kick(m, t, Math.min(1, L / (120 * k)) * Math.min(1, pull * 3), this.f.temper); m.vx += dx / L * F[0] * k * f * dt * go; m.vy += dy / L * F[0] * k * f * dt * .85; }
      const v = Math.hypot(m.vx, m.vy), top = F[3] * k * (pull < 1 ? .5 : 1); if (v > top) { const q = 1 - Math.min(1, dt * 4) * (1 - top / v); m.vx *= q; m.vy *= q; }
    }
    const drag = this.fly || this.goal || m.rush ? 1 : Math.exp(-F[1] * dt * (this.brisk ? 1.6 : .8)); m.vx *= drag; m.vy *= drag; m.x += m.vx * dt; m.y += m.vy * dt;
    if (m.x < box.l) { m.x = box.l; m.vx = Math.max(0, m.vx); } if (m.x > box.r) { m.x = box.r; m.vx = Math.min(0, m.vx); } if (m.y < box.t) { m.y = box.t; m.vy = Math.max(0, m.vy); } if (m.y > box.b) { m.y = box.b; m.vy = Math.min(0, m.vy); }
    if (r) r.steer(m.front ? 0 : m.face, t); m.near += (1 - m.near) * dt * 2.5; m.flare += ((this.flaring || 0) - m.flare) * dt * (this.flaring ? 3.6 : 2.6); m.full = Math.max(0, m.full - dt * .05); if (this.flaring && m.flare > .6 && window.place === 'tank' && typeof Stress !== 'undefined') Stress.flare(this.f, dt);
    Idle.pose(this, dt, !!act);
    if (t - (m.ate || -9) > 4) m.combo = 0;
    const lip = this.mouth(); for (const f of this.foods) this.foodMove(f, dt, lip);
    this.foods = this.foods.filter(f => !f.gone);
    // 카메라는 가는 쪽을 조금 앞서 보여 준다
    const lead = this.goal || m.rush ? .2 : 0, cx = Math.max(0, Math.min(this.W - this.w, m.x + m.vx * lead - this.w / 2)), cy = Math.max(-(this.head || 0), Math.min(this.H - this.h, m.y + m.vy * lead - this.h * .48)), q = 1 - Math.exp(-dt * 5); this.cam[0] += (cx - this.cam[0]) * q; this.cam[1] += (cy - this.cam[1]) * q;
  }
  foodMove(f, dt, lip) {
    if (FeedUI.move(this, f, dt)) return;
    const k = (this.u || this.w) / 390, a = this.t - f.t, o = lip || this.mouth(), d = Math.hypot(f.x - o[0], f.y - o[1]);
    if (f.kind === 'pellet') { f.vy = a < .8 ? 0 : 20 * k; f.x += Math.sin(this.t * 2 + f.ph) * 6 * dt; }
    if (f.kind === 'flea') { if (Math.random() < dt * 1.7) { f.vx = (Math.random() - .5) * 150 * k; f.vy = -70 * k * Math.random() - 20; } f.vx *= Math.exp(-3 * dt); f.vy += (18 * k - f.vy) * dt * 2; }
    if (f.kind === 'larva') { f.vy = 15 * k; f.vx = Math.sin(this.t * 6 + f.ph) * 26 * k; }
    if (f.kind === 'shrimp') { const scared = d < 85 * k && !(this.me.dash && this.me.dash.food === f && this.t - this.me.dash.t0 > .13); if (scared && this.t - (f.ran || -9) > 1.5) { f.ran = this.t; f.vx = Math.sign(f.x - o[0] || 1) * 260 * k; f.vy = -90 * k; } f.vx *= Math.exp(-2 * dt); f.vy += (12 * k - f.vy) * dt * 2; }
    if (f.kind === 'fly') { f.vx = Math.cos(this.t * .9 + f.ph) * 40 * k; f.vy = 0; f.y = this.H * (this.glass ? .142 : .045) + Math.sin(this.t * 3 + f.ph) * 5; }
    f.x += f.vx * dt; f.y += f.vy * dt; f.x = Math.max(24, Math.min(this.W - 24, f.x)); const lo = this.floor || this.H * .9, hi = this.H * (this.glass ? .165 : .1); if (f.y > lo) { f.y = lo; if (f.kind === 'flea') f.vy = -60; } if (f.kind !== 'fly' && f.y < hi) f.y = hi;
    if (this.me && !this.me.dash && d < (this.goal ? 20 : 11) * k + 4) this.bite(f);
  }
  bite(f) {
    if (f.gone || FeedUI.nibble(this, f)) return; const m = this.me; f.gone = 1; this.foods = this.foods.filter(x => x !== f); m.dash = null; m.ate = this.t; m.combo++; m.full = Math.min(1, m.full + .16); m.vx *= .45; m.vy *= .45;
    this.splash(f.x, f.y, 9); Sound.bite(m.combo); Sound.buzz(18); this.on.eat && this.on.eat(f, m.combo);
  }
  show(dt) {
    const m = this.me, s = this.scaleOf(), px = View.style === 'px', d = View.density(s) * (px ? 1 : Pace.k), t = this.t;
    this.bg.style.transform = `translate3d(${-this.cam[0]}px,${-this.cam[1] - (this.roof || 0)}px,0)`; this.box.classList.toggle('px', px);
    const paintFish = (view, f, q, stage) => {
      view.size(this.w, this.h, d); const r = view.ready(), head = Math.cos(r.yaw(MID, t)), v = Math.hypot(q.vx, q.vy), e = View.extent(f, stage), mid = (500 - (e.l + e.r) / 2) * s;
      const dash = q.dash && t - q.dash.t0 > .13 ? 1 : 0, coil = q.dash && !dash ? 1 : 0; q.sq = (q.sq || 0) + ((dash ? 1 : coil ? -.6 : 0) - (q.sq || 0)) * Math.min(1, dt * 14);
      q.beat = (q.beat || 0) + (this.calm ? 0 : dt * (1 + Math.min(1, v / 260) * .5) * (q.pace == null ? 1 : q.pace));   // 지느러미 박자는 쌓아 간다. 속도가 바뀌어도 튀지 않는다
      const pitch = Math.max(-.6, Math.min(.6, Math.max(-.5, Math.min(.5, q.vy / 330)) + (q.lean || 0))), flow = q.twin ? q.twin.sway && Sway.of(q.twin.sway, q.ph, 1) : Sway.of(Sway.step(q, t, dt, (this.u || this.w) / 390, r.yaw(MID, t), Genes.traits(f).tail, this.calm, pitch, x => r.yaw(x, t)), q.ph);   // 물에 끌리는 결 (sway.js)
      if (flow && q.sweep) flow.whip = Math.max(-1.3, Math.min(1.3, flow.whip + q.sweep));   // 플레어링하며 꼬리를 휘두른다 (flare.js)
      if (flow && q.bow) for (let i = 0; i < 12; i++) flow.ray[i] += q.bow[i];   // 쇼의 두 갈래 맞추기: 살을 따로 접는다 (divshow.js)
      const X = q.x + mid * head * .55, top = Brim.top(this), brim = Brim.side(this, q, e, s, X, r.yaw(MID, t), dt), press = Brim.press(q, top, e, s, dt); if (flow) flow.press = press; if (flow && brim) flow.whip = Math.max(-1.5, Math.min(1.5, flow.whip + brim));
      view.draw(f, { d, water: top == null ? null : top - this.cam[1], flow: q.hug ? Vow.flow(flow, q.hug) : flow, scale: s, x: q.x - this.cam[0] + mid * head * .55, y: q.y - this.cam[1], near: q.near, stage, now: t, time: q.beat + q.ph, tilt: pitch * head + (q.roll || 0), gape: q.gape || 0, flare: Math.max(q.flare, q.full * .3, q.fan || 0, .07 + .05 * Math.sin(q.beat * .9)), gill: Math.max(q.flare * (q.cover == null ? 1 : q.cover), q.puff || 0), len: 1 + q.sq * .14, spread: (1 - q.sq * .3) * (q.wide || 1), fins: 1 - q.sq * .28, ...Strike.live(q, flow, head, pitch) });
    };
    if (this.other) { this.gone = 0; this.mate = this.mate || new View.Guest(this.mateC); this.mateC.style.opacity = this.other.a == null ? 1 : this.other.a; this.mateC.style.filter = this.other.shadow ? 'brightness(.25) blur(2px)' : ''; const o = this.other; this.mate.ready().steer(o.front ? 0 : o.face, t); paintFish(this.mate, o.f, o, 3); }
    else if (this.mate && this.mateC.style.opacity !== '0') { this.mateC.style.opacity = '0'; this.mate.clear(); }
    else if (this.mate && !this.other && (this.gone = (this.gone || 0) + dt) > 8 && this.mateC.width > 64) this.mate.size(64, 64, 1);   // 떠난 지 8초가 지나면 큰 화면을 비워 메모리를 돌려준다. 다시 오면 paintFish가 제 크기로 되돌린다
    if (!this.hideMe) paintFish(this.fish, this.f, m, this.stageOf); else this.fish.clear();
    Swimmers.show(this);
    const cl = this.over && this.over.part && this.over.clip, cs = cl ? cl[1] > 0 ? `inset(0 0 0 ${Math.max(0, cl[0]).toFixed(1)}px)` : `inset(0 ${Math.max(0, this.w - cl[0]).toFixed(1)}px 0 0)` : ''; if (this.clipped !== cs) this.fishC.style.clipPath = this.clipped = cs;   // 항아리 안에 든 몸이 뒤로 삐져나오지 않게
    Decorate.paint(this, dt);
    // 먹이, 거품, 물방울
    const c = this.fx, fd = px ? 1 / 2.4 : Math.min(2, devicePixelRatio || 1), cw = Math.round(this.w * fd), ch = Math.round(this.h * fd); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.setTransform(fd, 0, 0, fd, -this.cam[0] * fd, -this.cam[1] * fd);
    this.on.under && this.on.under(g); Tea.draw(this, g, dt); Idle.draw(this, g, px); this.foods.forEach(f => drawFood(g, f, t, (this.u || this.w) / 390, px));
    if (!this.calm && !this.on.dry && Math.random() < dt * .9) this.bits.push({ x: this.cam[0] + Math.random() * this.w, y: this.cam[1] + this.h * (.7 + Math.random() * .3), vx: 0, vy: -26 - Math.random() * 22, r: 1.5 + Math.random() * 3.5, life: 1, k: .13, up: 1 });
    g.lineWidth = 1.2;
    for (const b of this.bits) { if (this.ebb && b.up && b.y < this.ebb) b.life = 0; b.life -= dt * b.k; b.x += (b.vx + (b.up ? Math.sin(t * 2 + b.r * 9) * 8 : 0)) * dt; b.y += b.vy * dt; if (!b.up) { b.vx *= .96; b.vy = b.vy * .96 - 30 * dt; } if (b.life <= 0) continue; g.globalAlpha = Math.min(1, b.life * 1.6) * .75; bubble(g, b.x, b.y, b.r, px, b.col); }
    g.globalAlpha = 1; this.bits = this.bits.filter(b => b.life > 0); this.on.draw && this.on.draw(g, dt); Juice.draw(g, dt);
  }
}
function bubble(g, x, y, r, px, col) {
  if (px) { r = Math.max(2.4, r); g.fillStyle = col || 'rgba(214,247,250,.85)'; g.fillRect(x - r, y - r / 2, r * 2, r); g.fillRect(x - r / 2, y - r, r, r * 2); return; }
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col || 'rgba(255,255,255,.35)'; g.fill(); if (!col) { g.strokeStyle = 'rgba(70,120,125,.55)'; g.stroke(); g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .25, 0, 7); g.fillStyle = '#fff'; g.fill(); }
}
function drawFood(g, f, t, k, px) {
  g.save(); g.translate(f.x, f.y); g.scale(k * 1.25, k * 1.25); const ink = px ? '#3b2418' : 'rgba(70,45,35,.8)';
  g.strokeStyle = ink; g.lineWidth = px ? 2.4 : 1; g.lineCap = 'round'; if (FeedUI.draw(g, f, t, px)) return g.restore();
  { const p = f.ph || 0, a = f.kind === 'pellet' ? Pics.draw(g, 'pellet1', 10) : f.kind === 'flea' ? Pics.draw(g, 'flea1', 17, { turn: Math.sin(t * 7 + p) * .16 }) : f.kind === 'larva' ? Pics.wave(g, 'larva1', 27, t * 7 + p, .12, 10) : f.kind === 'fly' ? Pics.draw(g, 'fly1', 19, { turn: Math.sin(t * 26) * .07 }) : false; if (a) return g.restore(); }
  if (f.kind === 'pellet') { g.fillStyle = '#c2693a'; g.beginPath(); g.arc(0, 0, 4.2, 0, 7); g.fill(); g.stroke(); }
  if (f.kind === 'flea') { const h = Math.sin(t * 14 + f.ph) * 2; g.fillStyle = '#e8a06a'; g.beginPath(); g.ellipse(0, 0, 3.6, 5, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-1, -4); g.lineTo(-6, -7 + h); g.moveTo(1, -4); g.lineTo(6, -7 + h); g.stroke(); g.fillStyle = '#2b1a1a'; g.beginPath(); g.arc(0, -2, 1.2, 0, 7); g.fill(); }
  if (f.kind === 'larva') { g.strokeStyle = ink; g.lineWidth = 5; const p = () => { g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo((i - 4) * 2.4, Math.sin(t * 9 + i * .8 + f.ph) * 3); g.stroke(); }; p(); g.strokeStyle = '#d0524a'; g.lineWidth = 3.2; p(); }
  if (f.kind === 'fly') { const h = Math.sin(t * 40) * 3; g.fillStyle = 'rgba(255,255,255,.8)'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 5, -4 + h * q * .4, 6, 2.6, q * .5, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#4f7d5b'; g.beginPath(); g.ellipse(0, 0, 2.6, 6, 0, 0, 7); g.fill(); g.stroke(); }
  if (f.kind === 'shrimp') { const dir = f.vx < 0 ? -1 : 1; g.scale(dir, 1); if (Pics.draw(g, 'shrimp', 30, { turn: Math.sin(t * 5) * .08 })) return g.restore(); g.fillStyle = '#f0a58e'; g.beginPath(); g.moveTo(9, -2); g.quadraticCurveTo(3, -8, -5, -3); g.quadraticCurveTo(-10, 1, -8, 6); g.quadraticCurveTo(-5, 2, 0, 3); g.quadraticCurveTo(6, 4, 9, -2); g.fill(); g.lineWidth = px ? 2 : .9; g.stroke(); g.beginPath(); g.moveTo(8, -3); g.lineTo(15, -8 + Math.sin(t * 5)); g.moveTo(8, -2); g.lineTo(16, -3); for (let i = 0; i < 4; i++) { g.moveTo(-3 + i * 3, 3); g.lineTo(-4 + i * 3, 7 + Math.sin(t * 9 + i)); } g.stroke(); g.fillStyle = '#251a20'; g.beginPath(); g.arc(6.5, -3, 1.3, 0, 7); g.fill(); }
  g.restore();
}
