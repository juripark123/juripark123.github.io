// 받을 보상 표시: 하는 동안 지금까지 얼마를 받게 되었는지와 다음 보상까지 남은 것을 늘 보인다. 놀이, 모험, 어디서나 이 하나를 쓴다
// const r = Reward.show({ host, end })       host: 붙일 곳(없으면 #ui의 왼쪽 위). end: 끝까지 해야 받는 놀이면 1
// r.now([[그림, 수], …], { next: [그림, 수], left: '3층', part: 0~1 })   지금 끝내면 받을 것과 다음 것. 수가 늘면 그림이 날아와 톡 튄다
// r.steps(걸음들, 바탕)  걸음 하나: { at: 점수, ic: 그림, n: 더 받는 수 } 또는 여러 가지면 { at, L: [[그림, 수, 이름], …], left: '별 2개' } (그림이 요소면 이름이 같은 것끼리 더한다. 다음 것으로는 맨 앞을 보인다). 바탕: 걸음에 못 미쳐도 받는 것.  r.set(점수, 단위)   걸음으로 저절로 셈한다
// 그림은 아이콘 이름(pict)이거나 만들어 둔 그림 요소. 보이는 수는 정말 주는 수와 같은 식에서 가져온다
const Reward = (() => {
  const pic = ic => typeof ic === 'string' ? ic === 'heart' ? icon('heart') : pict(ic) : ic instanceof HTMLCanvasElement ? copy(ic) : ic.cloneNode(true);
  function copy(c) { const e = el('canvas', { width: c.width, height: c.height }); e.style.cssText = c.style.cssText; e.getContext('2d').drawImage(c, 0, 0); return e; }
  const list = s => s.L || [[s.ic, s.n, s.id || s.ic]], say = n => /^\d/.test(n) ? '+' + n : n, key = L => L.map(x => (typeof x[0] === 'string' ? x[0] : '#') + x[1]).join(), many = L => L.reduce((a, x) => a + (parseInt(String(x[1]).replace(/\D+/, '')) || 0), 0);
  function show({ host, end, word } = {}) {
    const row = el('div', { class: 'rwnow' }), bar = el('i', {}), line = el('i', { class: 'pbar' }, bar), more = el('small', {}), box = el('div', { class: 'reward' + (end ? ' end' : ''), role: 'img' }, end || word ? el('small', { class: 'rwend' }, word || '끝까지 하면') : null, row, line, more); (host || $('#ui')).append(box);
    let was = null, sum = 0, said = null, none = '', S = [], base = [], top = false;
    function fly(ic) { if (stage.calm || !box.isConnected) return; const b = row.getBoundingClientRect(), h = $('#ui').getBoundingClientRect(), k = h.width / ($('#ui').offsetWidth || h.width) || 1, e = el('div', { class: 'rwfly', 'aria-hidden': 'true' }, pic(ic)), x = (b.left - h.left) / k + 14, y = (b.top - h.top) / k + 12; e.style.cssText = `left:${x}px;top:${y}px;--x:${h.width / k / 2 - x}px;--y:${h.height / k * .45 - y}px`; $('#ui').append(e); setTimeout(() => e.remove(), 800); }
    const r = { el: box,
      now(L, { next, left, part } = {}) {
        box.style.visibility = ''; const q = key(L), m = many(L); if (q !== was) { const up = was !== null && m > sum || was !== null && L.length && q.split(',')[0].replace(/\d+$/, '') !== was.split(',')[0].replace(/\d+$/, ''); row.replaceChildren(...(L.length ? L.slice(0, r.most || 3).map(([ic, n]) => el('span', {}, pic(ic), el('b', {}, say(n)))) : [el('span', { class: 'none' }, next ? pic(next[0]) : null, el('b', {}, '0'))])); if (up) { fly((L[L.length - 1] || next)[0]); box.classList.remove('up'); void box.offsetWidth; box.classList.add('up'); setTimeout(() => Sound.coin(), 420); } was = q; sum = m; }
        const t = next ? `${left || ''}|${next[1]}` : 'x'; if (t !== said) { said = t; more.replaceChildren(...(next ? [left ? el('span', {}, left) : '', pic(next[0]), el('b', {}, say(next[1]))] : [icon('check'), none])); box.classList.toggle('full', !next); box.setAttribute('aria-label', `지금 받을 보상 ${m}${next ? `. ${left || ''} 하면 ${next[1]} 더` : '. 다 모았어요'}`); }
        bar.style.width = Math.max(0, Math.min(1, next ? part || 0 : 1)) * 100 + '%';
      },
      steps(L, b = [], word, hold) { S = L; base = b; none = L.length ? '' : word || '다 받음'; if (hold) box.style.visibility = 'hidden'; else r.set(0); return r; },
      set(v, unit = r.unit || '') {
        r.unit = unit; const on = S.filter(s => v >= s.at), next = S.find(s => v < s.at), L = []; for (const s of on) for (const [ic, n, id = ic] of list(s)) { const o = L.find(o => o[2] === id); o ? o[1] += n : L.push([ic, n, id]); }
        const from = on.length ? on[on.length - 1].at : 0; r.now(on.length ? L : v > 0 || end ? base : [], next ? { next: list(next)[0], left: next.left != null ? next.left : next.at > 1 ? (unit === '고리' ? `고리 ${next.at - v}개` : Math.ceil(next.at - v) + unit) : '', part: (v - from) / (next.at - from) } : {});
      } };
    return r;
  }
  return { show };
})();
