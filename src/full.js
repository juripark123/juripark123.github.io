// 전체 화면. 주소창을 치우고 폰 비율 그대로 본다. 첫 누름에 들어가고, 풀리면 위 줄에 다시 들어가는 단추가 생긴다.
// 안 되는 브라우저에서는 아무것도 보이지 않고 예전 그대로다. 고른 것은 이 기기에만 적는다(기록 옮기기와 상관없다)
const Full = (() => {
  const d = document, root = d.documentElement, KEY = 'betta-full', req = root.requestFullscreen || root.webkitRequestFullscreen, out = d.exitFullscreen || d.webkitExitFullscreen;
  let no = false, armed = true, busy = false, mine = false, left = -1e9, want = true;
  try { want = localStorage.getItem(KEY) !== '0'; } catch (e) {}
  const can = () => !no && !!req && !!(d.fullscreenEnabled || d.webkitFullscreenEnabled), on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const keep = v => { want = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} };
  async function enter() {                                        // 누르는 순간에만 부를 수 있다. 거절되면 다시 조르지 않는다
    if (busy || on() || !can()) return on(); busy = true; armed = false;
    try { await req.call(root, { navigationUI: 'hide' }); } catch (e) { no = true; }
    busy = false; show(); return on();
  }
  async function leave() { mine = true; try { await out.call(d); } catch (e) {} mine = false; show(); }
  async function toggle() { if (on()) { keep(false); await leave(); } else { keep(true); if (!await enter()) toast('이 브라우저는 전체 화면이 안 돼요'); } }
  // 위 줄(시간과 코인)의 단추. 들어가고 나올 때 화면을 다시 그리지 않고 단추만 붙였다 뗀다
  const back = () => can() && want && !armed && !on() ? el('button', { class: 'chip fullbtn', type: 'button', 'aria-label': '전체 화면으로 보기', onclick: () => { Sound.tap(); enter(); } }, pict('full')) : null;
  function show() { const top = d.querySelector('#ui .top:has(.coin)'); if (!top) return; const old = top.querySelector('.fullbtn'), b = back(); if (old) old.remove(); if (b) top.querySelector('.coin').before(b); }
  // 놀이나 모험 가운데에 화면 크기가 바뀌지 않게, 시작 화면과 시간 줄이 보일 때의 누름에만 들어간다
  d.addEventListener('click', e => { if (armed && want && can() && !on() && !e.target.closest('.full-tile') && $('#ui .intro, #ui .top .coin')) enter(); }, true);
  const change = () => { if (!on() && !mine) left = performance.now(); show(); };
  d.addEventListener('fullscreenchange', change); d.addEventListener('webkitfullscreenchange', change);
  d.addEventListener('visibilitychange', () => { if (d.hidden ? on() : performance.now() - left < 1500) armed = true; if (!d.hidden) setTimeout(() => { if (on()) armed = false; show(); }, 900); });   // 다른 앱에 다녀와서 풀린 것은 다음 누름에 저절로 돌아간다
  return { can, on, enter, leave, toggle, back };
})();
