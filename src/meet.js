// 이웃이 부탁한 베타와 만나는 장면, 옛 사진과 같은 자리에서 찍는 사진기. 둘 다 살아 있는 베타가 어항에서 헤엄친다
const Meet = (() => {
  const W = 340, D = 2, TAU = Math.PI * 2, px = () => View.style === 'px';
  // 성격마다 손님을 맞는 모습: [한 줄, 자리(가로, 세로), 얼마나 펴나, 얼마나 빨리 다가오나]
  const WAY = { brave: ['성큼 다가와 지느러미를 활짝 폈어요', .33, .47, 1, 2.6], curious: ['코앞까지 와서 빤히 바라봐요', .31, .46, .35, 2], calm: ['느긋하게 곁을 맴돌아요', .45, .5, .2, 1], shy: ['멀리 있다가 살짝 다가왔어요', .55, .62, .1, .8], glut: ['밥 주는 줄 알고 물 위로 올라왔어요', .32, .22, .25, 2.2] };
  // 어항 그림(뒤)과 베타(앞)를 겹친 상자. move(q, t, dt)가 q.x, q.y(0~1), q.face, q.flare를 정한다
  function live(f, H, box, label, back, move, front, wide = .5) {
    const bg = el('canvas', { width: W * D, height: H * D, role: 'img', 'aria-label': label }), fc = el('canvas', { class: 'mtfish' + (px() ? ' px' : ''), 'aria-hidden': 'true' }), fx = el('canvas', { class: 'mtfish', width: W * D, height: H * D, 'aria-hidden': 'true' }), wrap = el('div', { class: 'mtbox', style: `aspect-ratio:${W}/${H}` }, bg, fc, fx), g = bg.getContext('2d'), z = fx.getContext('2d'), fv = new View.Fish(fc), q = { x: .7, y: .5, face: -1, flare: 0 };
    let made = '', at = 0; const { x0, y0, w, h } = box;
    Games.run(bg, (dt, t) => {
      const key = [View.style, Scenes.miss, at < 480 ? at++ >> 4 : 30].join(); if (key !== made) { made = key; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); back(g); }   // 늦게 오는 그림이 있어 처음 몇 번은 다시 그린다
      move(q, t, dt); const k = wrap.clientWidth / W || 1, e = View.extent(f, 3), s = Math.min(w * wide / (e.r - e.l), h * wide * 1.24 / (e.up + e.dn)) * k, d = View.density(s); fv.size(wrap.clientWidth || W, wrap.clientHeight || H, d); fv.ready().steer(q.face, t);
      fv.draw(f, { d, scale: s, x: (x0 + w * q.x) * k + (500 - (e.l + e.r) / 2) * s * q.face * .55, y: (y0 + h * q.y) * k, stage: 3, now: t, time: t, flare: q.flare, tilt: 0 });
      if (front) { z.setTransform(D, 0, 0, D, 0, 0); z.clearRect(0, 0, W, H); front(z, t, q); }
    }); return { wrap, q };
  }
  const tankArt = (g, x, y, w, h) => { g.save(); g.beginPath(); px() ? g.rect(x, y, w, h) : g.roundRect(x, y, w, h, 10); g.save(); g.clip(); View.water('tank')(g, x * 2 + w, y * 2 + h); g.restore(); g.lineWidth = 2; g.strokeStyle = px() ? '#22303f' : '#5d5146'; g.stroke(); g.restore(); };
  // 이웃이 어항 앞에 와서 베타를 만난다
  function scene(who, f) {
    const H = 176, box = { x0: 122, y0: 12, w: 206, h: 152 }, [say, X, Y, fl, fast] = WAY[f.temper] || WAY.calm, born = performance.now(), hearts = []; let next = 1.7;
    const v = live(f, H, box, `${josa(World.person(who).name, '이', '가')} ${josa(nameOfFish(f), '을', '를')} 만나요`, g => { tankArt(g, box.x0, box.y0, box.w, box.h); World.put(g, who, 62, H - 4, 158, 0, 1); }, (q, t, dt) => {
      const a = (performance.now() - born) / 1000, near = a > (f.temper === 'shy' ? 1.6 : .4), x = near ? X + Math.sin(t * .8) * (f.temper === 'calm' ? .18 : .05) : .74, y = (near ? Y : .55) + Math.sin(t * 1.3) * .03, ox = q.x; q.x += (x - q.x) * Math.min(1, dt * fast); q.y += (y - q.y) * Math.min(1, dt * fast); const vx = (q.x - ox) / Math.max(dt, .001); q.face = f.temper === 'calm' && Math.abs(vx) > .03 ? Math.sign(vx) : f.temper === 'calm' ? q.face : -1;
      q.flare += ((near && a > 1.1 ? fl : 0) - q.flare) * Math.min(1, dt * 3); if (a > next && hearts.length < 9) { next += .55; hearts.push(a); }
    }, z => { const a = (performance.now() - born) / 1000; hearts.forEach((b, i) => { const e = (a - b) / 1.5; if (e > 1) return; z.save(); z.globalAlpha = Math.min(1, (1 - e) * 2); z.translate(104 + Math.sin(i * 2.4 + e * 4) * 12, 62 - e * 48); Pics.draw(z, 'heart2', 20); z.restore(); }); }, .64);
    return el('div', { class: 'mtscene' }, v.wrap, el('p', { class: 'center' }, `${josa(nameOfFish(f), '이', '가')} ${say}`));
  }
  // 옛 사진의 베타가 있던 자리에 오늘의 베타가 왔을 때 찍는다. 언제 눌러도 찍히고, 잘 맞으면 칭찬만 한 번 더 한다
  function shoot({ who, old, f, pic }, done) {
    const H = 252, box = { x0: 0, y0: 0, w: W, h: H }, goal = [.62, .44]; let over = false, v, p, hint = 0;
    const near = q => Math.hypot((q.x - goal[0]) * W, (q.y - goal[1]) * H) / 46;
    const ghost = document.createElement('canvas'); let shape = null;
    const outline = () => { const s = View.snap(old, 176, 134, { flare: .8 }); ghost.width = s.width; ghost.height = s.height; const g = ghost.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff6dc'; g.fillRect(0, 0, ghost.width, ghost.height); shape = View.style; };
    v = live(f, H, box, '사진기로 본 어항', g => { View.water('tank')(g, W, H); g.fillStyle = 'rgba(255,246,222,.28)'; g.fillRect(0, 0, W, H); World.put(g, who, W * .17, H * 1.03, H * .86, 0, 1); }, (q, t, dt) => {
      if (over) { q.flare += (.8 - q.flare) * Math.min(1, dt * 6); return; } hint += dt; const a = hint * .95, x = .64 + Math.sin(a) * .24, y = goal[1] + Math.sin(a * 1.31 + .5) * .15 * Math.min(1, .35 + Math.abs(Math.sin(a * .5))); q.x += (x - q.x) * Math.min(1, dt * 4); q.y += (y - q.y) * Math.min(1, dt * 4); q.face = Math.cos(a) > 0 ? 1 : -1; q.flare += ((near(q) < 1 ? .6 : .15) - q.flare) * Math.min(1, dt * 3);
    }, (z, t, q) => {
      if (over) return; if (shape !== View.style) outline(); const on = near(q) < 1 && q.face > 0; z.save(); z.globalAlpha = on ? .16 : .42 + Math.sin(t * 3) * .06; z.drawImage(ghost, goal[0] * W - 88, goal[1] * H - 67, 176, 134); z.restore();
      z.strokeStyle = on ? '#2f7d72' : '#fffaf0'; z.lineWidth = 4; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = goal[0] * W + sx * 96, Y = goal[1] * H + sy * 72; z.beginPath(); z.moveTo(X - sx * 20, Y); z.lineTo(X, Y); z.lineTo(X, Y - sy * 20); z.stroke(); }
    });
    const go = btn('찰칵', () => {
      if (over) return; over = true; go.disabled = true; const good = near(v.q) < 1 && v.q.face > 0; v.q.face = 1; Sound.good(); v.wrap.append(el('i', { class: 'mtflash' })); if (good) Easy.tell('star', '옛 사진과 꼭 같은 자리예요!'); setTimeout(() => { if (!p.el.isConnected) return; p.close(); done(good); }, window.Pace && Pace.lock ? 80 : 900);
    }, 'wide', 'camera');
p = sheet('옛 사진처럼 찍기', [el('div', { class: 'mtold' }, pic), el('p', { class: 'center' }, '흐린 그림자에 겹칠 때 눌러요'), el('div', { class: 'mtview' }, v.wrap)], { full: true, ic: 'star', foot: [go] }); return p;
  }
  return { scene, shoot, WAY };
})();
