// 전체 화면. 주소창을 치우고 폰 비율 그대로 본다. 첫 누름에 들어가고, 풀리면 위 줄에 다시 들어가는 단추가 생긴다.
// 안 되는 브라우저에서는 아무것도 보이지 않고 예전 그대로다. 고른 것은 이 기기에만 적는다(기록 옮기기와 상관없다)
const Full = (() => {
  const d = document, root = d.documentElement, KEY = 'betta-full', req = root.requestFullscreen || root.webkitRequestFullscreen, out = d.exitFullscreen || d.webkitExitFullscreen;
  let no = false, armed = true, busy = false, want = true;
  try { want = localStorage.getItem(KEY) !== '0'; } catch (e) {}
  const can = () => !no && !!req && !!(d.fullscreenEnabled || d.webkitFullscreenEnabled), on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const keep = v => { want = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} };
  async function enter() {                                        // 누르는 순간에만 부를 수 있다. 거절되면 다시 조르지 않는다
    if (busy || on() || !can()) return on(); busy = true; armed = false;
    try { await req.call(root, { navigationUI: 'hide' }); } catch (e) { no = true; }
    busy = false; show(); return on();
  }
  async function leave() { try { await out.call(d); } catch (e) {} show(); }
  async function toggle() { if (on()) { keep(false); await leave(); } else { keep(true); if (!await enter()) toast('이 브라우저는 전체 화면이 안 돼요'); } }
  // 위 줄(시간과 코인)의 단추. 들어가고 나올 때 화면을 다시 그리지 않고 단추만 붙였다 뗀다
  const back = () => can() && want && !armed && !on() ? el('button', { class: 'chip fullbtn', type: 'button', 'aria-label': '전체 화면으로 보기', onclick: () => { Sound.tap(); enter(); } }, pict('full')) : null;
  function show() { const top = d.querySelector('#ui .top:has(.coin)'); if (!top) return; const old = top.querySelector('.fullbtn'), b = back(); if (old) old.remove(); if (b) top.querySelector('.coin').before(b); }
  // 놀이나 모험 가운데에 화면 크기가 바뀌지 않게, 시작 화면과 시간 줄이 보일 때의 누름에만 들어간다
  d.addEventListener('click', e => { if (armed && !Fit.wide && want && can() && !on() && !e.target.closest('.full-tile') && $('#veil:not(.off), #ui .intro, #ui .top .coin')) enter(); }, true);
  // 들어갈 때 브라우저가 띄우는 안내(4초쯤)는 끌 수 없다. 물을 채우는 동안 들어가면 놀이를 가리지 않는다
  const veil = $('#veil'); if (veil && want && can() && !on()) veil.append(el('div', { class: 'tapfull' }, pict('full'), '톡 누르면 전체 화면'));
  const change = () => { const t = $('#veil .tapfull'); if (t && on()) t.style.visibility = 'hidden'; show(); };
  d.addEventListener('fullscreenchange', change); d.addEventListener('webkitfullscreenchange', change);
  d.addEventListener('visibilitychange', () => { if (!d.hidden) setTimeout(show, 900); });   // 다녀와서 풀려 있으면 안내가 또 뜨지 않게 단추만 보여 준다
  return { can, on, enter, leave, toggle, back };
})();
