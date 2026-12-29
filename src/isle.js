// 물길 끝 섬: 뱃사공이 데려다주는 야생 베타의 섬. 뱃사공의 사연 둘을 들으면 열리고 사흘에 한 번 간다. 하루의 칸은 쓰지 않는다
// 못에 세 종이 한 쌍씩 나와 있다. 눌러서 누구인지 모두 볼 수 있고, 한 종을 골라 함께 돌아온다. 서른한 종이 모두 오고 아직 못 만난 종부터 온다
// 데려온 쌍은 야생 물터(wildpond.js)에서 산다. 고르지 않고 나오면 배는 그대로 기다리고, 그 세 종도 그대로 있다
// 환상의 조가비 베타는 이 섬에만 산다. 섬에 갈 때마다 나올 만큼이 오르고(GEM) 여섯 번째에는 꼭 나온다. 못에 가기 전에 만나고, 그날의 세 종은 그대로 고를 수 있다
// 저장: miss: 조가비를 못 만난 횟수, gem: 1이면 지금 와 있다. S.boon.isle = { on: 섬이 열린 것을 알린 날, three: [나와 있는 종], seen: [눌러 본 종] }
const Isle = (() => {
  const S = () => Core.S, R = Math.random, TAU = Math.PI * 2, GAP = 3, on = () => Boon.on('boat'), I = () => { const b = Boon.B(); return b.isle = b.isle || { on: 0 }; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), left = () => Math.max(0, Boon.of('boat').day + GAP - S().day), name = k => Genes.kinName(k), known = k => !!S().stamps['wild:' + k];
  const mix = L => L.map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const GEM = [0, .15, .3, .45, .7, 1];
  // 못 만난 종, 물터에 짝이 비는 종, 나머지의 차례로 셋
  function three() {
    const v = I(); if (v.three && v.three.length === 3) return v.three; const K = Genes.KIN.map(x => x[0]), one = k => !Core.pondAt(k, 'm') || !Core.pondAt(k, 'f'), a = mix(K.filter(k => !known(k))), b = mix(K.filter(k => known(k) && one(k))), c = mix(K.filter(k => known(k) && !one(k)));
    v.three = [...a, ...b, ...c].slice(0, 3); v.seen = []; if (!Core.mythOf('shell') && !v.gem) { if (R() < GEM[Math.min(5, v.miss || 0)]) v.gem = 1; else v.miss = (v.miss || 0) + 1; } Core.save(); return v.three;
  }
  // 밤배에서 모으던 별빛은 코인으로 돌려주고, 별빛 유리병이 없으면 준다. 섬을 처음 알릴 때 한 번
  function gift() {
    const v = I(), b = Boon.B(), L = []; if (v.on) return L; v.on = S().day; const n = Math.round((b.star || 0) * 2.5); b.star = 0; if (n) { S().coin += n; L.push(Easy.loot('coin', '모은 별빛', '+' + n)); }
    if (!S().decor.starjar) { S().decor.starjar = 1; L.push(Easy.loot(Easy.decor('starjar', 56), Core.decorOf('starjar').name, '+1', 1)); } Core.save(); return L;
  }
  // 예전 저장: 밤배를 타 본 사람에게도 섬이 열린 것을 한 번 알린다
  function shift() { const b = Boon.B(); if (on() && !I().on && b.use.boat && b.use.boat.seen) b.use.boat = { n: 0, day: -99 }; }

  const shades = new Map(); function look(f, dark) {
    const key = [View.style, f.id, dark].join(); if (shades.has(key)) return shades.get(key); const s = View.snap(f, 200, 150, { flare: .3, gill: 0 }), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d'); g.drawImage(s, 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = dark ? 'rgba(24,62,72,.94)' : 'rgba(150,196,200,.2)'; g.fillRect(0, 0, c.width, c.height); if (shades.size > 14) shades.clear(); shades.set(key, c); return c;
  }

  // 조가비 베타를 만난다. 만나고 나면 배는 그대로 있어 섬의 못으로 이어서 갈 수 있다
  Myth.add('shell', { isle: 1, when: () => false, title: '모래 속에서 무언가 반짝여요', tip: '물을 문질러 맑게 해요', hand: [[.5, .44], 'drag'], hint: '물길 끝 섬', text: '조가비를 두른 아이예요. 지느러미가 부채처럼 퍼져요.', back: '섬의 모래톱으로 돌아가요.',
    water: ['rgba(206,234,226,.40)', 'rgba(112,184,184,.52)', 'rgba(44,104,120,.70)'], veil: { cols: ['#cfe8df', '#9fcfca', '#e2cfa4'], line: ['#ffffff', '#7a5a40'] }, mote: MythArt.bits('bubble', ['#ffffff', '#fff0dc', '#dff4f0']), fall: -1 });
  function shine() {
    let go = 0; const c = document.createElement('div'); c.className = 'islegem'; if (View.style === 'px') { const im = new Image(), m = el('canvas', { width: 112, height: 62 }); im.onload = () => { const h = im.width * 62 / 112; m.getContext('2d').drawImage(im, 0, (im.height - h) * .97, im.width, h, 0, 0, 112, 62); }; im.src = 'art/myth-bg-9.webp'; c.append(m); } const p = sheet('못가 모래가 반짝여요', [c, World.portrait('boat', '"저건 나도 처음 본다. 가까이 가 봐라."')], { foot: [btn('살펴보기', () => { go = 1; p.close(); }, 'wide')], onclose: () => { if (!go) return; while (sheets.length) { const q = sheets.at(-1); q.close(); if (sheets.at(-1) === q) break; } MythWay.meet('shell', 'nipa', () => { delete I().gem; I().miss = 0; Core.save(); open(); }); } }); test.gem = p; return p;
  }
  const test = {};
  function open() {
    if (!on()) return; if (left()) return toast(`${left()}일 뒤에 다시 배가 떠요`); for (const L of [gift()]) if (L.length) return sheet('뱃사공이 챙겨 줬어요', [World.portrait('boat', '"밤 물에서 건진 별빛이다. 가져가라."'), el('div', { class: 'tiles c3 mid' }, L)], { tap: 1, onclose: open });
    const K = three(), v = I(); if (v.gem) { if (!Core.mythOf('shell')) return shine(); delete v.gem; } const b = BoonPlay.board('물길 끝 섬', 'boat', { bg: 'isle', year: 1, tip: '못에 누가 있는지 눌러 보세요', ic: 'boat', color: '#b9d3cf', sound: 'water', at: .85 }), g = b.g, px = View.style === 'px'; b.p.el.classList.add('isleplay');
    const P = K.map((k, i) => { const two = ['m', 'f'].map(s => Core.wildKin(k, s)), label = el('span', {}), e = el('button', { type: 'button', class: 'islespot', onclick: () => { Sound.drip && Sound.drip(); o.ring = .001; meet(o); } }, label), o = { k, i, two, e, label, t: R() * 9, ring: 0 }; b.top.parentNode.append(e); return o; });
    const tag = () => P.forEach(o => { const s = v.seen.includes(o.k); o.label.textContent = s || known(o.k) ? name(o.k) : '처음 보는 종'; o.e.classList.toggle('new', !known(o.k)); o.e.setAttribute('aria-label', o.label.textContent + ' 만나 보기'); }); tag();
    function meet(o) {
      const [m, f] = o.two, no = o.two.map(x => Core.pondNo(x)), go = o.two.filter((x, i) => !no[i]), fresh = !known(o.k); if (!v.seen.includes(o.k)) { v.seen.push(o.k); Core.save(); tag(); }
      const p = sheet(name(o.k), [el('div', { class: 'pondtwo' }, [m, f].map(x => el('div', { class: 'pondhalf' }, el('div', { class: 'tank' }, View.picture(x, 160, 118, { flare: .8 }))))), el('div', { class: 'row', style: 'justify-content:center' }, tier(m), fresh ? el('span', { class: 'newtag islenew' }, 'NEW') : null),
        el('p', { class: 'row muted', style: 'flex-wrap:nowrap;justify-content:center' }, WildPond.token(34), go.length === 2 ? '한 쌍이 야생 물터에서 살아요' : go.length ? `물터에 없는 ${go[0].sex === 'm' ? '수컷' : '암컷'}이 함께 가요` : '물터에 이미 한 쌍이 있어 집으로 와요')], { foot: [btn('다른 아이 보기', () => p.close(), 'sub'), btn(go.length === 1 ? '데려가기' : '한 쌍 데려가기', () => take(o, go, p))] }); BookArt.watch(p.box); test.meet = p;
    }
    // 고른 쌍과 돌아온다. 물터에 이미 한 쌍이 살면 집의 어항 하나에 함께 들어온다
    function take(o, go, p) {
      if (!go.length && !Core.freeTanks().length) return Tanks.makeRoom(o.two[0], () => take(o, go, p)); for (const x of o.two) if (!x.name) x.name = Core.freshName(); const out = { stamps: [], cards: [], coin: 0 }, add = r => { if (r && r.stamps) { out.stamps.push(...r.stamps); out.cards.push(...r.cards); out.coin += r.coin; } };
      if (go.length) go.forEach(x => add(Core.toPond(x))); else { const r = Core.keepPair(o.two); if (typeof r === 'string') return toast(r); add(r); } Boon.used('boat'); delete v.three; delete v.seen; Core.save(); p.close(); b.close(); Sound.win(2);
      const q = sheet(go.length === 1 ? `${josa(nameOfFish(go[0]), '이', '가')} 함께 왔어요` : `${name(o.k)} 한 쌍이 왔어요`, [World.portrait('boat', '"좋은 녀석들이다. 사흘 뒤에 또 타라."'), el('div', { class: 'pondtwo' }, (go.length ? go : o.two).map(x => el('div', { class: 'pondhalf' }, el('div', { class: 'tank' }, View.picture(x, 160, 118)))))], { foot: go.length ? [btn('좋아요', () => q.close(), 'sub'), btn('물터에 가 보기', () => { q.go = 1; q.close(); })] : [btn('좋아요', () => q.close(), 'wide')], onclose: () => { if (out.stamps.length || out.cards.length) Book.got(out); if (q.go) WildPond.open(); else Home.ui(); } });
      if (go.length === 1) q.box.querySelector('.pondtwo').style.gridTemplateColumns = 'minmax(0,60%)', q.box.querySelector('.pondtwo').style.justifyContent = 'center';
    }
    let t = 0; b.run(dt => {
      t += dt; b.back(); const W = b.W, H = b.H, [bx, by, bw, bh] = b.box, y0 = Math.max(by + bh * .6, 66), y1 = Math.min(by + bh * .9, H - 74), n = Math.min(W * .46, (y1 - y0) * .62, 220), mid = W / 2, off = Math.min(W * .25, 170), dusk = [0, 0, .16, .4][S().slot];
      if (dusk) { g.fillStyle = S().slot === 3 ? `rgba(20,34,80,${dusk})` : `rgba(226,128,70,${dusk})`; g.fillRect(0, 0, W, H); }
      P.forEach((o, i) => {
        o.t += dt; const X = mid + [-off, off, off * .12][i], Y = y0 + (y1 - y0) * [.2, .3, .76][i], s = v.seen && v.seen.includes(o.k) || known(o.k); Object.assign(o.e.style, { left: X - n * .62 + 'px', top: Y - n * .42 + 'px', width: n * 1.24 + 'px', height: n * .98 + 'px' });
        o.two.forEach((f, j) => { const c = look(f, !s), a = o.t * .55 + j * Math.PI, x = X + Math.cos(a) * n * .2, y = Y + Math.sin(a) * n * .13 + (j ? n * .08 : -n * .08), w = n * .8, h = w * .75, dir = -Math.sin(a) > 0 ? 1 : -1, turn = clamp(Math.abs(Math.sin(a)) * 3, .34, 1);
          g.save(); g.globalAlpha = s ? .86 : .5; g.translate(x, y); g.scale(dir * turn, 1 + Math.sin(o.t * 5 + j) * .015); g.imageSmoothingEnabled = !px; g.drawImage(c, -w / 2, -h / 2, w, h); g.restore(); });
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.6; for (let q = 0; q < 2; q++) { const e = (o.t * .22 + q / 2 + i * .3) % 1; g.globalAlpha = (1 - e) * .55; g.beginPath(); g.ellipse(X, Y + n * .04, n * (.3 + e * .34), n * (.12 + e * .14), 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
      });
    });
    test.view = { P, b, meet: i => meet(P[i]) }; return b.p;
  }
  // "어디로 갈까요" 창의 카드
  const door = close => { if (!on()) return null; const n = left(); return el('button', { class: 'choice girlcard dreamdoor isledoor' + (n ? ' rest' : ''), type: 'button', onclick: () => { Sound.tap(); if (n) return toast(`${n}일 뒤에 다시 배가 떠요`); close && close(); open(); } }, el('span', { class: 'islepic', 'aria-hidden': 'true' }), el('span', { class: 'grow' }, el('b', {}, '물길 끝 섬'), el('small', {}, n ? `${n}일 뒤에 가요` : '배가 기다려요')), n ? null : el('i', { class: 'dot' })); };
  return { on, open, left, three, gift, shift, door, test };
})();
