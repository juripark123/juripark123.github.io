// PC의 키보드. 넓은 창(Fit.wide)에서만 듣는다. 글쇠의 자리(e.code)를 보므로 한글 자판이어도 같다
// 숫자: 아래 단추 줄, Q W E R T Y U: 돌보기, 화살표: 걷기와 헤엄, 스페이스: 뜰채와 누르기, Esc: 닫기나 뒤로
const Keys = (() => {
  const TRAY = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU'], DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }, down = new Set(), seen = b => b && !b.disabled && b.offsetWidth > 0;
  let space = false, raf = 0, last = 0, ring = null, at = null, on = null;   // at: 글쇠로 움직이는 손끝(창 좌표). on: 지금 누르고 있는 판
  const free = () => { const a = document.activeElement; return !a || !a.closest('input,textarea,select,[contenteditable]'); };
  const send = (to, type, [x, y]) => to.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, buttons: type === 'pointerup' ? 0 : 1 }));
  const dir = () => { let x = 0, y = 0; for (const k of down) { x += DIR[k][0]; y += DIR[k][1]; } const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const press = to => { on = to; send(to, 'pointerdown', at); }, lift = () => { if (!on) return; send(on, 'pointerup', at || [0, 0]); on = null; };
  // 지금 글쇠가 움직이는 것: walk 길, swim 베타, grip 손끝으로 끄는 놀이, tap 누르기만 하는 놀이, pad 장소의 놀이
  function what() {
    const p = window.place; if (sheets.length || !window.stage || !stage.me) return ''; if (p === 'trip') return Walk.W ? 'walk' : pad() ? 'pad' : ''; if ($('#ui .bar') || Decorate.editing || p !== 'swim' && p !== 'tank' && p !== 'show') return '';
    return stage.on.drag ? 'grip' : stage.on.down ? 'tap' : 'swim';
  }
  const pad = () => [...document.querySelectorAll('#scene>div')].reverse().find(d => d.style.touchAction === 'none');
  const area = k => (k === 'pad' ? pad() : $('#stage')).getBoundingClientRect(), mid = r => [r.left + r.width / 2, r.top + r.height * .5];
  // 손끝이 어디 있는지 보이는 고리
  function show(k) { if (!at || k !== 'pad') { ring && ring.remove(); ring = null; return; } if (!ring) document.body.append(ring = el('i', { class: 'keydot' })); ring.style.translate = `${at[0]}px ${at[1]}px`; ring.classList.toggle('on', space); }
  // 스페이스로 길에서 하는 일: 가까운 그림자에 뜰채, 물에 들어가는 자리, 언 물에서는 얼음 두드리기
  function reach() {
    const w = Walk.W, { Z, M, sc } = w, box = pad(); if (!box) return; const r = box.getBoundingClientRect(), K = 844 / 390, far = o => Math.hypot(o.x - Z.x, (o.y - Z.y) * K); let o = Z.o.filter(o => o.Q && !o.cover || o.k === 'dive').sort((a, b) => far(a) - far(b))[0];
    if (!o && Z.holes) for (let i = 0, d = 9; i < 60; i++) { const Q = M.water[i % M.water.length], [x, y] = Q[Math.random() * Q.length | 0], c = Q.reduce((a, q) => [a[0] + q[0] / Q.length, a[1] + q[1] / Q.length], [0, 0]), u = Math.random(), p = { x: x + (c[0] - x) * u, y: y + (c[1] - y) * u }; if (p.x > w.v.l && p.x < w.v.r && p.y < w.v.b && Walk.wet(M, p.x, p.y) && !Z.holes.some(h => Math.hypot(h.x - p.x, h.y - p.y) < .12) && far(p) < d) { d = far(p); o = p; } }
    if (!o) return; const q = [r.left + (sc.x + o.x * sc.w) * r.width / sc.W, r.top + (sc.y + o.y * sc.h) * r.height / sc.H]; send(box, 'pointerdown', q); send(box, 'pointerup', q);
  }
  function step(ms) {
    raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || .016), k = what(), [x, y] = dir(), go = x || y; last = ms;
    if (!k || !Fit.wide) { stop(); return; }
    if (k === 'walk') { const w = Walk.W; if (go && !w.gone && !w.busy) { const { Z, M, v } = w, a = Walk.near(M, Math.max(v.l, Math.min(v.r, Z.x + x * .1)), Math.min(v.b - .015, Z.y + y * .07)); w.hunt = 0; w.then = null; w.to = [a[2], a[3], a[1]]; Core.S.tips.walk = 1; } }
    else {
      const r = area(k); if (at && (at[0] < r.left || at[0] > r.right || at[1] < r.top || at[1] > r.bottom)) at = mid(r);
      if (k === 'swim') { if (go) { const m = stage.me, z = Math.min(r.width, r.height) * .3; at = [r.left + m.x - stage.cam[0] + x * z, r.top + m.y - stage.cam[1] + y * z]; if (!on) press($('#stage')); else send(on, 'pointermove', at); } else lift(); }
      else if (go) { at ||= mid(r); const v = Math.min(r.width, r.height) * .95 * dt; at = [Math.max(r.left + 2, Math.min(r.right - 2, at[0] + x * v)), Math.max(r.top + 2, Math.min(r.bottom - 2, at[1] + y * v))]; if (k === 'grip' && !on) press($('#stage')); else if (on) send(on, 'pointermove', at); }
      else if (k === 'grip' && on && !space) lift();
    }
    show(k); if (go || space) raf = requestAnimationFrame(step);
  }
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  function stop() { down.clear(); space = false; lift(); at = null; show(''); }
  function hit() {   // 스페이스를 누를 때
    const k = what(); if (!k) return false; if (k === 'walk') { if (!Walk.W.gone) reach(); return true; }
    if (k === 'swim') { const r = area(k), m = stage.me, [x, y] = dir(), z = Math.min(r.width, r.height) * .42, p = [r.left + m.x - stage.cam[0] + (x || y ? x : m.face || 1) * z, r.top + m.y - stage.cam[1] + y * z]; lift(); at = p; press($('#stage')); lift(); return true; }
    space = true; at ||= mid(area(k)); if (!on) press(k === 'pad' ? pad() : $('#stage')); run(); return true;
  }
  const click = b => { if (!seen(b)) return false; b.click(); return true; };
  addEventListener('keydown', e => {
    if (!Fit.wide || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !free()) return; const c = e.code, a = document.activeElement, held = a && a.matches('button,a,summary,[role=button]') && a.matches(':focus-visible'), top = sheets.at(-1);
    if (top) {   // 창이 열려 있을 때: 위아래로 넘기고, 단추가 하나뿐이면 Enter로 누른다
      const y = { ArrowDown: 90, ArrowUp: -90, PageDown: 420, PageUp: -420 }[c]; if (y && !a.closest('[role=slider],.pad')) { top.box.scrollBy({ top: y, behavior: 'smooth' }); return e.preventDefault(); }
      const L = [...top.el.querySelectorAll('footer .btn')].filter(seen); if (c === 'Enter' && !e.repeat && !held && L.length === 1) { L[0].click(); e.preventDefault(); } return;
    }
    if (DIR[c]) { if (what()) { if (stage.on.step) { if (!e.repeat && DIR[c][0]) stage.on.step(DIR[c][0]); return e.preventDefault(); } down.add(c); run(); return e.preventDefault(); } if (window.place === 'tank' && !e.repeat && DIR[c][0] && click($(`#ui .name button[aria-label="${DIR[c][0] < 0 ? '이전' : '다음'} 어항"]`))) e.preventDefault(); return; }
    if (e.repeat) { if (c === 'Space' && what()) e.preventDefault(); return; }
    if (c === 'Space') { if (!held && hit()) e.preventDefault(); return; }
    if (c === 'Escape') { if (!$('#ui .intro') && window.place !== 'room' && Exit.back()) e.preventDefault(); return; }
    if (e.key === '?' || c === 'F1') { help(); return e.preventDefault(); }
    const n = /^(?:Digit|Numpad)([1-9])$/.exec(c); if (n) { const b = [...document.querySelectorAll('#ui .bar>button')].filter(seen)[n[1] - 1]; if (click(b)) e.preventDefault(); return; }
    const t = TRAY.indexOf(c); if (t >= 0) { const b = document.querySelectorAll('#ui .pcside .tray>button')[t]; if (click(b)) e.preventDefault(); }
  });
  addEventListener('keyup', e => { if (DIR[e.code]) { down.delete(e.code); if (!down.size && Walk.W && Walk.W.to && !Walk.W.then) Walk.W.to = null; if (!down.size) run(); } if (e.code === 'Space' && space) { space = false; if (!(down.size && what() === 'grip')) lift(); run(); } });
  addEventListener('blur', stop); addEventListener('pointerdown', e => { if (e.isTrusted && (at || on)) stop(); }, true);
  // 마우스 바퀴로 옆으로 긴 줄을 넘긴다
  addEventListener('wheel', e => { if (!Fit.wide || e.deltaX || !e.deltaY || e.ctrlKey || !e.target.closest) return; for (let n = e.target; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (n.scrollHeight > n.clientHeight + 2 && /auto|scroll/.test(s.overflowY)) return; if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(s.overflowX)) { n.scrollLeft += e.deltaY; return e.preventDefault(); } } }, { passive: false });
  // 글쇠 안내. ? 를 누르거나 더보기에서 연다
  function help() {
    if (sheets.some(s => s.el.classList.contains('keyhelp'))) return; const row = (k, t) => el('li', {}, el('span', {}, k.map(x => el('kbd', {}, x))), el('b', {}, t));
    const p = sheet('키보드로 하기', [el('ul', { class: 'keys' }, row(['1', '~', '5'], '아래 단추'), row(['Q', 'W', 'E', '…'], '돌보기 단추'), row(['←', '→'], '옆 어항 보기'), row(['←', '↑', '↓', '→'], '걷기, 헤엄치기'), row(['스페이스'], '뜰채, 빠르게 헤엄치기, 누르기'), row(['Enter'], '창의 단추가 하나일 때 누르기'), row(['Esc'], '닫기, 뒤로'), row(['?'], '이 안내')), el('p', { class: 'muted' }, '마우스로는 폰에서 손가락으로 하듯 누르고 끌면 돼요.')], { tap: 1, foot: [btn('알겠어요', () => p.close(), 'wide')] }); p.el.classList.add('keyhelp');
  }
  // 처음 한 번만 알려 준다. 넓은 창에서만 부른다
  const once = (k, t) => { const s = Core.S; if (!Fit.wide || !s || (s.tips.keys || '').includes(k)) return; s.tips.keys = (s.tips.keys || '') + k; toast(t, 4200); };
  return { help, once, what };
})();
