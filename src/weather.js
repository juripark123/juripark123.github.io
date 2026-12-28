// 비 오는 날과 눈 오는 날. 날짜로 정해지므로 저장하지 않고, 다시 열어도 같다
const Weather = (() => {
  const roll = d => { let t = Math.imul(d + 77, 0x6D2B79F5); t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const NAME = { rain: '비', snow: '눈' };
  // 비는 앞뒤 이틀 가운데 가장 낮은 날에만 온다(하루 걸러 하루씩 오지 않게). 마을 축제 사흘에는 오지 않는다. 눈은 쌓이는 맛이 있어 이어 와도 된다
  const RAIN = [.24, .5, .24];
  function of(day) {
    if (!Core.S || Core.S.act < 2 || day < 6) return ''; const se = Math.floor((day - 1) % Core.YEAR / 14), dd = (day - 1) % 14 + 1, x = roll(day);
    if (se === 3) return x < .4 && !(roll(day - 1) < .16) ? 'snow' : '';
    return x < RAIN[se] && !(dd > 7 && dd < 11) && [-2, -1, 1, 2].every(i => x < roll(day + i)) ? 'rain' : '';
  }
  const now = () => of(Core.S.day), rain = () => now() === 'rain', name = () => NAME[now()] || '';
  let P = [];
  function draw(g, W, H, dt) {
    const k = now(); if (!k) return; const n = k === 'rain' ? 70 : 46, px = View.style === 'px'; if (P.k !== k || P.length !== n) { P = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: .5 + Math.random() * .5, t: Math.random() * 6 })); P.k = k; }
    g.save(); if (k === 'rain') { g.fillStyle = 'rgba(70,96,120,.2)'; g.fillRect(0, 0, W, H); g.strokeStyle = px ? 'rgba(214,236,246,.75)' : 'rgba(240,248,252,.85)'; g.lineWidth = px ? 2 : 1.6; g.beginPath(); for (const p of P) { p.y += dt * (1 + p.z * .55); if (p.y > 1) { p.y -= 1.04; p.x = Math.random(); } const x = p.x * W, y = p.y * H; g.moveTo(x, y); g.lineTo(x - (px ? 0 : 3), y + 13 * p.z); } g.stroke(); }
    else { g.fillStyle = 'rgba(255,255,255,.92)'; for (const p of P) { p.t += dt; p.y += dt * .07 * (1 + p.z); if (p.y > 1) { p.y = -.02; p.x = Math.random(); } const x = p.x * W + Math.sin(p.t) * 9, y = p.y * H, r = p.z * 3.2; if (px) g.fillRect(Math.round(x), Math.round(y), 3 + (p.z > .75 ? 2 : 0), 3 + (p.z > .75 ? 2 : 0)); else { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } }
    g.restore();
  }
  function news() { if (rain()) toast('비가 와요. 할머니가 거들어 주셔서 오늘은 교배 준비가 반값이에요', 4600); else if (now()) toast('눈이 와요. 마을이 하얗게 덮였어요', 3600); }
  return { of, now, rain, name, draw, news };
})();
