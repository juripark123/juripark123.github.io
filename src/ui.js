// 창, 알림, 아이콘 같은 화면 도구
const $ = q => document.querySelector(q);
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) { if (k.startsWith('on')) e[k] = v; else if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...kids.flat(3).filter(x => x != null && x !== false).map(x => typeof x === 'string' && tag !== 'textarea' ? won(x) : x)); if (/\b(tank|gulp|fishcard)\b/.test(e.className)) tagged(e); return e;
}
// 베타 그림(View.picture)이 바로 들어 있으면 이름과 암수를 붙인다
function tagged(e) { const c = [...e.children].find(c => c.who); if (c && c.who.sex && !e.querySelector(':scope > .who')) { e.append(nameTag(c.who)); const w = c.span >= 110 && c.span <= 200 && wildWord(c.who); if (w) e.append(el('span', { class: 'wildmark' + (w === '야생' ? '' : ' mix') }, w)); } return e; }
// 고르는 칸에 붙는 야생 딱지. 진짜 야생 종은 "야생", 쇼베타와 섞여 야생의 피가 4분의 1 넘게 남은 아이는 "야생 섞임". 작은 그림과 크게 보는 창에는 붙이지 않는다(큰 창은 종 이름이 글로 나온다)
const wildWord = f => f.family || f.myth ? '' : Genes.species(f) || Core.isWild(f) ? '야생' : f.kin && Object.values(f.kin).reduce((a, b) => a + b, 0) >= 4 ? '야생 섞임' : '';
// 글 속의 "40코인"을 코인 그림과 숫자로 바꾼다. 화면 읽기에는 "40코인"으로 남는다. "코인을"처럼 이어지는 말은 그대로 둔다
const COIN = /(?: · )?(\+?\d[\d,]*)코인(?![가-힣])/g;
function won(t) {
  COIN.lastIndex = 0; if (!COIN.test(t)) return t; const out = el('span', { class: 'wonline' }); let at = 0; COIN.lastIndex = 0;
  for (let m; (m = COIN.exec(t)); at = COIN.lastIndex) { const a = t.slice(at, m.index); if (a) out.append(a); const w = document.createElement('span'), i = document.createElement('i'), h = document.createElement('span'); w.className = 'won'; h.className = 'vh'; h.textContent = '코인'; w.append(i, m[1], h); out.append(w); }
  const z = t.slice(at); if (z) out.append(z); return out;
}
const ICON = {
  check: 'M5 13l5 5 9-11', swap: 'M4 9h14l-4-4M20 15H6l4 4',
  drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', food: 'M5 9h14l-1.5 11h-11zM8 9V5h8v4M10 13h.01M14 13h.01M12 16h.01', mirror: 'M12 3a6 7 0 1 1 0 14 6 7 0 0 1 0-14zM12 17v4M9 21h6M9.5 8l3-2.5', heart: 'M12 20C5 15 3.5 11.5 3.5 8.7 3.5 4.5 9.5 3.5 12 8c2.5-4.5 8.5-3.5 8.5.7 0 2.8-1.5 6.3-8.5 11.3z',
  book: 'M12 6c-2-1.6-5-2-8-1.6v14c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6v-14C17 4 14 4.400 12 6zM12 6v14', more: 'M5 12h.01M12 12h.01M19 12h.01', play: 'M4 12c3-5 9-6 13-2l3-3v10l-3-3c-4 4-10 3-13-2zM8 11h.01', x: 'M6 6l12 12M18 6L6 18', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7',
  camera: 'M4 8h4l1.500-3h5L16 8h4v11H4zM12 10.500a3 3 0 1 1 0 6 3 3 0 0 1 0-6z', eye: 'M2.500 12c5-7.500 14-7.500 19 0-5 7.500-14 7.500-19 0zM12 9.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', town: 'M3 20V11l5-4 5 4v9M13 13h8v7M3 20h18M7 20v-4h2v4M16 16h2', moon: 'M19 14.500A8 8 0 1 1 9.500 5a6.500 6.500 0 0 0 9.500 9.500z', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01', pen: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3', plant: 'M12 21V9M12 13C7 13 5 10 5 6c4 0 7 2 7 7zM12 11c0-4 2-6 6-7 1 5-2 7-6 7z', gear: 'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2 2M16.400 16.400l2 2M5.600 18.400l2-2M16.400 7.600l2-2', map: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14',
};
function icon(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICON[n]); s.append(p); return s; }
// 그림 아이콘. 그림은 그림체를 따라 바뀐다(ui.css의 .pict)
const pict = n => el('i', { class: 'pict p-' + n, 'aria-hidden': 'true' });
const btn = (label, onclick, cls = '', ic) => el('button', { class: 'btn ' + cls, type: 'button', onclick: e => { Sound.tap(); onclick(e); } }, ic ? icon(ic) : null, label);
// 받침에 맞는 조사
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 || /[013678lmnr]$/i.test(w) ? a : b); };   // 숫자와 로마자는 소리 나는 대로: 새끼18이, 새끼2가
const lackCoin = cost => { const n = cost - Core.S.coin; return n > 0 ? `코인이 ${n.toLocaleString()}개 모자라요` : '지금은 살 수 없어요'; };   // 못 살 때는 얼마가 더 있어야 하는지 말한다
function toast(text, ms = 2600) {
  if (typeof text === 'string') { const m = /^(\d[\d,]*)코인을 받았어요$/.exec(text); if (m) text = el('span', { class: 'tell' }, el('b', {}, `+${m[1]}코인`)); if (/^코인이 부족해요/.test(text)) { const c = $('#ui .coin'); if (c) { c.classList.remove('lack'); void c.offsetWidth; c.classList.add('lack'); } } }
  const t = el('div', {}, text); above(); if (typeof text === 'string') for (const x of [...$('#toasts').children]) if (x.textContent === text) x.remove(); $('#toasts').append(t); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); above(); setTimeout(() => { t.remove(); above(); }, ms); }
// 창 아래쪽의 표시. 더 내려볼 내용이 있을 때만 보이고, 누르면 그만큼 내려간다
function below(box) {
  let tall = 0; const cue = el('div', { class: 'below', 'aria-hidden': 'true' }, el('button', { type: 'button', tabindex: '-1', onclick: () => box.scrollBy({ top: box.clientHeight * .8, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) }, icon('down')));
  const see = () => { const h = box.scrollHeight; if (h > tall + 40) cue.classList.remove('seen'); tall = h; cue.classList.toggle('on', h - box.scrollTop - box.clientHeight > 24); };   // 처음에는 제자리를 차지해 단추를 가리지 않고, 한 번 내리면 옅은 그늘만 남는다
  box.addEventListener('scroll', () => { if (box.scrollTop > 30) cue.classList.add('seen'); see(); }, { passive: true }); box.addEventListener('load', see, true);
  new MutationObserver(see).observe(box, { childList: true, subtree: true, characterData: true }); new ResizeObserver(see).observe(box); return cue;
}
const sheets = [];
// 잘못 눌림 막기. 하나, 손가락이 닿을 때 열린 창은 그 손가락을 떼는 것으로 눌리지 않는다. 둘, 빠르게 두 번 누르는 사이에 같은 자리로 들어온 다른 단추는 눌리지 않는다
let press = 0; {
  let last = null; addEventListener('pointerdown', () => { press++; }, true);
  addEventListener('click', e => {
    if (!e.isTrusted || !e.detail || !e.target.closest) return; const inside = e.target.closest('#sheets'), top = e.target.closest('.sheet,.shade');
    const on = e.target.closest('button,summary,a,label,input') || e.target, q = on.getBoundingClientRect(), o = top ? top.getBoundingClientRect() : { x: 0, y: 0 }, r = { x: q.x - o.x, y: q.y - o.y, width: q.width, height: q.height }, now = e.timeStamp, l = last;
    const same = l && (l.on === on || ['x', 'y', 'width', 'height'].every(k => Math.abs(l.r[k] - r[k]) < 2)), slip = l && l.press !== press && now - l.t < 350 && Math.hypot(e.clientX - l.x, e.clientY - l.y) < 20 && !same;
    if (inside && (top && top.born === press || slip)) { e.preventDefault(); e.stopImmediatePropagation(); if (slip) l.t = now; return; }
    const me = last = { on, r, t: now, x: e.clientX, y: e.clientY, press }; requestAnimationFrame(() => requestAnimationFrame(() => { me.t = performance.now(); }));   // 느린 폰에서는 새 화면이 늦게 보이니, 보인 때부터 잰다
  }, true);
}
function sheet(title, body, { full, foot, onclose, tabs, lock, ic, tap } = {}) {   // tap: 보기만 하는 창. 아무 데나 누르면 닫힌다
  const back = document.activeElement, shade = full ? null : el('div', { class: 'shade', onclick: () => lock || close() }), box = el('div', { class: 'in' }), purse = el('span', { class: 'sheetcoin', hidden: true });
  // 가진 코인이 다른 자리에 보이지 않을 때만 창 머리에 적는다. 아래에서 올라온 창은 위쪽 코인 표시를 덮었을 때
  const hid = () => { if (full) return true; const under = sheets.filter(q => q.el !== s && q.el.classList.contains('full')).at(-1), at = under ? under.el.querySelector('header .sheetcoin:not([hidden])') : document.querySelector('.top .coin'); if (!at) return !!under; const r = at.getBoundingClientRect(); return !r.width || s.offsetTop < r.bottom - 6; };
  const money = () => { const on = !lock && Core.S && !box.querySelector('.purse,.won.big,.bpurse,.sheetcoin') && !!s.querySelector('.btn .won,.pack,.price .won,.cost .won,.price.won,.cost.won') && hid(); purse.hidden = !on; if (on) purse.replaceChildren(pict('coin'), el('b', {}, Core.S.coin.toLocaleString()), el('span', { class: 'vh' }, '코인 있음')); };
  if (!lock) { new MutationObserver(money).observe(box, { childList: true, subtree: true }); box.addEventListener('click', () => setTimeout(money, 60)); }
  const s = el('section', { class: 'sheet' + (full ? ' full' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' }, el('header', {}, ic ? pict(ic) : null, el('h2', {}, title), purse, lock ? null : el('button', { class: 'close', 'aria-label': '닫기', onclick: () => close() }, icon('x'))), tabs, box, below(box), foot ? el('footer', {}, foot) : null);
  const fill = (...k) => { const y = box.scrollTop; box.replaceChildren(...k.flat(3).filter(x => x != null && x !== false)); box.scrollTop = y; above(); };
  fill(body); const api = { box, fill, close, el: s }; function close() { if (!s.isConnected) return; Sound.close(); s.remove(); shade && shade.remove(); sheets.splice(sheets.indexOf(api), 1); live(); try { back && back.isConnected && back.focus({ preventScroll: true }); } catch (e) {} onclose && onclose(); }
  if (tap) setTimeout(() => box.addEventListener('click', e => { if (!e.target.closest('button,input,summary,a')) close(); }), 350);   // 앞 창을 누르던 손가락에 바로 닫히지 않게
  s.born = press; if (shade) shade.born = press; api.lock = lock; if (shade) $('#sheets').append(shade); $('#sheets').append(s); sheets.push(api); Sound.open(); live(); money(); s.focus({ preventScroll: true }); if (typeof Teach !== 'undefined') Teach.sheet(title, api); return api;
}
const above = () => { const q = sheets.at(-1), y = q && !q.el.classList.contains('full') ? q.el.offsetTop : 0; const row = !q && $('#ui > .today'), r = row && row.childElementCount && row.getBoundingClientRect(), base = r && $('#toasts').parentNode.getBoundingClientRect(), low = r && r.top - base.top < base.height * .3 ? Math.max(r.bottom, ...[...row.querySelectorAll('.tag2')].map(t => t.getBoundingClientRect().bottom)) - base.top + 8 : 0; $('#toasts').style.top = y ? (y < 58 ? y + 62 : Math.max(8, y - 8 - Math.max(46, $('#toasts').offsetHeight))) + 'px' : low ? low + 'px' : ''; };   // 위쪽에 오늘 줄이 있으면 이름표까지 비켜 그 아래에
const live = () => { above(); setTimeout(above, 60); setTimeout(above, 350); if (window.stage) stage.paused = sheets.some(s => s.el.classList.contains('full')); };
addEventListener('keydown', e => { if (e.key === 'Escape' && sheets.length && !sheets[sheets.length - 1].lock) sheets[sheets.length - 1].close(); });
// 크게 보는 창에서 옆으로 쓸어 넘기기. 왼쪽으로 쓸면 다음(1), 오른쪽으로 쓸면 이전(-1). 어항 화면의 쓸기와 방향이 같다. turn은 넘겼으면 true
// 손가락을 따라 내용이 움직이고, 휙 쓸거나 3분의 1쯤 끌면 넘어간다. 크게 본 카드(.cstage)는 천천히 끌면 기울기만 하고 휙 쓸 때만 넘어간다
function swipes(q, turn) {
  const box = q.box, still = matchMedia('(prefers-reduced-motion:reduce)').matches; let d = null, eat = 0; box.classList.add('leafy');
  const slide = x => { for (const k of box.children) k.style.transform = x ? `translateX(${x}px)` : ''; }, play = (from, fade) => { slide(0); if (!still && from) for (const k of box.children) k.animate([{ transform: `translateX(${from}px)`, opacity: fade ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'cubic-bezier(.2,.8,.3,1)' }); };
  const go = n => { slide(0); if (!turn(n)) return false; Sound.page(); box.scrollTop = 0; play(n * 70, 1); return true; };
  box.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('pointerdown', e => { eat = 0; if (!e.isPrimary || e.button || e.target.closest('input,textarea,select')) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, card: !!e.target.closest('.cstage'), dx: 0, far: 0, on: 0 }; });
  box.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.dx = dx; d.far = Math.max(d.far, Math.abs(dx));
    if (!d.on) { if (Math.hypot(dx, dy) < 10) return; if (Math.abs(dx) < Math.abs(dy) * 1.3) { d = null; return; } d.on = 1; try { if (!d.card) box.setPointerCapture(d.id); } catch (err) {} }
    if (!d.card) slide(dx * .8);
  });
  const end = e => {
    if (!d || e.pointerId !== d.id) return; const { on, card, t } = d, dx = e.clientX - d.x, dy = e.clientY - d.y, w = box.clientWidth, back = d.dx * .8, far = d.far; d = null; if (!on) return; eat = e.timeStamp;
    const quick = e.timeStamp - t < 420 && Math.abs(dx) > Math.min(70, w * .16), long = !card && Math.abs(dx) > w * .32;
    if (e.type === 'pointerup' && (quick || long) && Math.abs(dx) > Math.abs(dy) * 1.3 && Math.abs(dx) > far * .8 && go(dx < 0 ? 1 : -1)) return; if (!card) play(back);
  };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  box.addEventListener('click', e => { if (eat && e.timeStamp - eat < 400) { eat = 0; e.preventDefault(); e.stopPropagation(); } }, true);   // 쓸다가 뗀 손가락이 단추를 누르지 않게
  q.el.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!n || e.target.matches('input,textarea,select')) return; e.preventDefault(); e.stopPropagation(); go(n); });
  return go;
}
// 목록 L에서 at번째를 크게 본 창 q에 옆 칸으로 가는 길을 붙인다: 쓸기, 아래의 이전과 다음, 화살표 글쇠. 끝에서 넘기면 처음으로 돈다
// draw(칸)은 창의 내용을 바꿔 그린다. 돌려주는 함수는 창을 닫을 때 불러, 뒤의 목록을 마지막에 본 칸으로 옮긴다
function leaf(q, L, at, draw) {
  if (!L || L.length < 2 || at < 0) return () => {}; const first = at, num = el('span', { class: 'flipat', 'aria-live': 'polite' }), keep = () => { q.el.style.minHeight = `min(${q.el.offsetHeight}px, 88%)`; };   // 글이 짧은 칸으로 넘어가도 창이 줄어 그림이 오르내리지 않게
  const say = () => { num.textContent = `${at + 1}/${L.length}`; }, go = swipes(q, n => { keep(); at = (at + n + L.length) % L.length; draw(L[at]); say(); return true; });
  q.el.append(el('footer', {}, el('button', { type: 'button', class: 'btn sub flipbtn', onclick: () => go(-1) }, '이전'), num, el('button', { type: 'button', class: 'btn sub flipbtn', onclick: () => go(1) }, '다음'))); say(); keep(); above();
  return () => { const u = sheets.at(-1), C = u && at !== first ? u.box.querySelectorAll('.stamp.has,.ccell:not(.cplus)') : []; if (C.length === L.length) C[at].scrollIntoView({ block: 'center' }); };
}
function ask(title, text, yes, no = '아니요') { return new Promise(ok => { let v = false; const s = sheet(title, el('p', {}, text), { foot: [btn(no, () => s.close(), 'sub'), btn(yes, () => { v = true; s.close(); })], onclose: () => ok(v) }); }); }
const tier = f => { if (f.myth) return el('span', { class: 'tier myth' }, Genes.tierName(f)); const n = Genes.tier(f); return el('span', { class: 'tier t' + n }, Genes.TIERS[n]); };
const nameOfFish = f => f.name || Core.breedName(f);
const sexMark = f => el('i', { class: 'sx ' + f.sex, role: 'img', 'aria-label': f.sex === 'm' ? '수컷' : '암컷' }, f.sex === 'm' ? '♂' : '♀');
// 좁은 칸의 이름이 말줄임으로 잘리지 않게: 넘치면 두 줄로 접고, 그래도 넘치면 글씨를 조금씩 줄인다
const snug = (() => {
  const fit = e => { e.classList.remove('snug'); e.style.fontSize = ''; if (!e.clientWidth || e.scrollWidth <= e.clientWidth + 1) return; const s = parseFloat(getComputedStyle(e).fontSize); e.classList.add('snug'); for (const z of [.92, .86, .8, .74, .68]) { e.style.fontSize = s * z + 'px'; if (e.scrollHeight <= s * z * 2.5 && e.scrollWidth <= e.clientWidth + 1) break; } };
  const eye = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(L => { for (const x of L) if (x.target.isConnected) fit(x.target); }); return e => { if (eye) eye.observe(e); return e; };
})();
const nameTag = f => el('span', { class: 'who' }, sexMark(f), snug(el('b', {}, nameOfFish(f))));
// 헤엄치는 베타를 따라다니는 이름표. 이름이 이미 화면에 적혀 있는 방과 어항에서는 숨긴다
const Swimmers = (() => {
  const T = {}; let n = 0, off = false;
  function put(st, k, f, q, stage) {
    let t = T[k]; if (!f || !f.sex) { if (t) t.e.style.display = 'none'; return; }
    if (!t || t.f !== f || t.name !== f.name || !t.e.isConnected) { if (t) t.e.remove(); t = T[k] = { f, name: f.name, e: nameTag(f) }; t.e.classList.add('live'); st.box.append(t.e); }
    t.e.classList.toggle('chosen', k === 'me' && !!st.other && !!st.other.couple);
    const x = q.x - st.cam[0], e = View.extent(f, stage), y = q.y - st.cam[1] + (q.tagUp ? -e.up * st.scaleOf() - 26 : e.dn * st.scaleOf() + 6); t.e.style.display = ''; t.e.style.transform = `translate(${Math.max(34, Math.min(st.w - 34, x)).toFixed(1)}px,${Math.max(8, Math.min(st.h - 28, y)).toFixed(1)}px) translateX(-50%)`;
  }
  function show(st) {
    if (n++ % 12 === 0) off = st.other && st.other.couple && window.place === 'tank' ? Decorate.editing : !!(st.f && st.f.myth && !Core.S.fish.includes(st.f)) || !!st.glass || ['room', 'shop'].includes(window.place) || !!document.querySelector('.intro') || !!document.querySelector('#ui .name') && !(Girls.list().length > 1 && Girls.list().includes(st.f));
    const o = st.other; put(st, 'me', off || o && o.notag || st.hideMe || st.me && st.me.strike ? null : st.f, st.me, st.stageOf); put(st, 'other', o && !o.notag && (o.couple ? !off : !st.glass) && !o.shadow && o.tagUp !== 2 && (o.a == null || o.a > .5) ? o.f : null, o, 3);
  }
  return { show };
})();
// 등불에 보탬이 되는 아이에게 붙는 작은 등불
const LAMP_FULL = '등불에 이미 채운 모습';                         // 방금 간직한 아이가 그 자리를 채웠다
const lampMark = full => el('span', { class: 'lampy' + (full ? ' full' : ''), role: 'img', 'aria-label': full ? LAMP_FULL : '등불에 보탬이 돼요' }, pict('lantern'));
// 짝이 되면 새 품종 카드가 나올 수 있는 아이
const cardMark = () => el('span', { class: 'lampy cardy', role: 'img', 'aria-label': '새 카드가 나올 수 있어요' }, pict('card'));
// 몸도 지느러미도 깨끗한 한 색인 아이
const oneMark = f => !f.family && !f.myth && Genes.oneColor(f) && !Core.shown(f, 'nov') ? el('span', { class: 'tier one' }, '온몸 한 색') : null;
// 오늘 교배해서 쉬는 아이인가(내일 다시 된다). 친구의 베타는 친구 집 날짜라 보지 않는다
const bred = f => (f.rest || 0) > Core.S.day && Core.byId(f.id) === f;
const bredMark = f => bred(f) ? el('span', { class: 'tier bredtag' }, '교배함', el('small', {}, '내일 또')) : null;
function fishCard(f, { onclick, pressed, sub, stage: st, lamp } = {}) {
  return el(onclick ? 'button' : 'div', { class: 'fishcard', type: onclick ? 'button' : null, 'aria-pressed': pressed == null ? null : String(pressed), onclick: onclick ? () => { Sound.tap(); onclick(f); } : null },
    el('div', { class: 'tank' }, View.picture(f, 160, 118, { stage: st, later: 1 }), lamp ? lamp === true ? lampMark() : lamp : null), el('b', {}, nameOfFish(f)), sub === nameOfFish(f) ? null : el('span', { class: 'muted' }, sub || `${f.sex === 'm' ? '수컷' : '암컷'} · ${Core.TEMPERS[f.temper] || ''}`), el('div', { class: 'tiers', style: 'display:flex;flex-wrap:wrap;gap:4px' }, f.family ? el('span', { class: 'tier' }, '우리 가족') : See.late(() => tier(f), () => el('span', { class: 'tier', style: 'visibility:hidden' }, '보통')), oneMark(f), Couple.tag(f), bredMark(f)));
}
const meter = (v, n) => el('div', { class: 'meter', role: 'img', 'aria-label': `${v} / ${n}` }, el('i', { style: `width:${Math.min(100, v / n * 100)}%` }));
