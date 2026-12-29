// 베타 골라 보기와 줄 세우기: 암수, 등급, 꼬리, 빛깔, 무늬, 성격으로 거르고, 등급이나 친한 순서로 늘어놓는다. 베타가 여럿 나오는 모든 화면에서 같이 쓴다
// 지금 있는 베타에게서 볼 수 있는 것만 나오고, 마릿수는 다른 줄에서 고른 것까지 셈한 수다
const Sift = (() => {
  const rank = f => f.family ? -1 : Genes.tier(f), KIND = [
    ['교배', f => bred(f) ? 1 : 0, f => bred(f) ? '오늘 교배한 아이' : '교배 안 한 아이'],   // 오늘 교배한 아이가 있는 날에만 나온다
    ['암수', f => f.sex, f => f.sex === 'm' ? '♂ 수컷' : '♀ 암컷'],
    ['꼬리', f => Genes.traits(f).tail, f => Genes.nameOf('tail', Genes.traits(f).tail)],
    ['빛깔', f => { const t = Genes.traits(f); return t.si === 2 ? Core.colorName(f) : t.pig; }, f => { const t = Genes.traits(f); return t.si === 2 ? Core.colorName(f) : Genes.nameOf('pig', t.pig); }],
    ['무늬', f => Genes.traits(f).pat, f => Genes.nameOf('pat', Genes.traits(f).pat)],
    ['등급', rank, f => f.family ? '우리 가족' : Genes.tierName(f)],
    ['성격', f => f.temper || '', f => Core.TEMPERS[f.temper] || '']];
  const MANY = 5;                                                 // 이보다 많을 때만 나온다. 첫날의 네댓 마리는 한눈에 보인다
  // 늘어놓는 순서. [이름, 값(큰 것이 앞), 글로 견주는가]. 모두 값이 같으면 그 순서는 보이지 않는다
  const came = f => { const i = Core.S.fish.indexOf(f); return i < 0 ? -1 : i; }, SORTS = [['귀한 순', f => f.family ? -1 : Genes.tier(f) * 1000 + Genes.score(f)], ['친한 순', f => f.love || 0], ['새로 온 순', came], ['오래된 순', f => -came(f)], ['이름 순', nameOfFish, 1]];
  // draw는 고른 것이 바뀔 때 부른다. first: 처음 차례의 이름, sorts, more: 이 화면에만 있는 순서(앞에, 뒤에), sort: 처음부터 골라 둘 순서의 이름, keep: 창을 다시 그려도 고른 것을 남길 빈 객체
  // 돌려주는 것: el(줄), pass(베타), on(거르는 중인가), sorted(고른 순서의 이름, 없으면 ''), view(베타들) 걸러서 늘어놓은 것
  // 등급을 아직 모르는 베타가 있으면 자리만 비워 두고, 다 잰 뒤에 거르는 줄을 넣는다. 골라 둔 순서나 거른 것이 있으면 바로 셈한다
  function make(list, draw, o = {}) {
    const k = o.keep || {}; if (typeof See === 'undefined' || o.sort || k.by || k.pick && k.pick.some(v => v != null)) return build(list, draw, o); const [v, need] = See.soft(() => build(list, draw, o)); if (!need) return v; let real = null, n = 0;
    const hold = el('div', { class: 'sift', 'aria-hidden': 'true' }, el('div', { class: 'siftrow', style: 'visibility:hidden' }, el('button', { type: 'button', tabindex: '-1' }, '정렬')));
    const go = () => { const [v, more] = n++ < 6 ? See.soft(() => build(list, draw, o)) : [build(list, draw, o)]; if (more) return See.prep(more, go); real = v; hold.replaceWith(v.el); }; See.prep(need, go);
    return { get el() { return real ? real.el : hold; }, pass: f => real ? real.pass(f) : true, on: () => real ? real.on() : false, view: L => real ? real.view(L) : L, sorted: () => real ? real.sorted() : '' };
  }
  function build(list, draw, { first = '처음 차례', sorts = [], sort = '', keep = {}, more = [] } = {}) {
    const pick = keep.pick ||= KIND.map(() => null), box = el('div', { class: 'sift' }), S = [...sorts, ...SORTS, ...more].filter(s => new Set(list.map(s[1])).size > 1); let open = -1, by = S.find(s => s[0] === (keep.by ?? sort)) || null; pick.forEach((v, i) => { if (v != null && !list.some(f => KIND[i][1](f) === v)) pick[i] = null; });
    const pass = (f, skip = -1) => KIND.every((k, i) => i === skip || pick[i] == null || k[1](f) === pick[i]), on = () => pick.some(x => x != null);
    const kinds = i => { const M = new Map(); for (const f of list) { const v = KIND[i][1](f), o = M.get(v) || { v, name: KIND[i][2](f), n: 0 }; if (pass(f, i)) o.n++; M.set(v, o); } return KIND[i][0] === '등급' ? [...M.values()].sort((a, b) => b.v - a.v) : [...M.values()].sort((a, b) => b.n - a.n); };
    const view = L => { L = L.filter(f => pass(f)); if (!by) return L; const v = new Map(L.map(f => [f, by[1](f)])); return L.map((f, i) => [f, i]).sort(([a, i], [b, j]) => (by[2] ? v.get(a).localeCompare(v.get(b), 'ko') : v.get(b) - v.get(a)) || i - j).map(x => x[0]); };
    const change = () => { keep.by = by ? by[0] : ''; Sound.pop(); show(); draw(); }, toggle = i => { Sound.tap(); open = open === i ? -1 : i; show(); };
    function show() {
      const K = KIND.map((_, i) => kinds(i)), at = box.firstChild ? box.firstChild.scrollLeft : 0, opt = (name, sel, n, fn) => el('button', { type: 'button', 'aria-pressed': String(sel), onclick: fn }, name, n == null ? null : el('small', {}, n));
      box.replaceChildren(el('div', { class: 'siftrow', role: 'group', 'aria-label': '정렬과 골라 보기' },
        on() || by ? el('button', { type: 'button', class: 'off', 'aria-label': '처음대로 모두 보기', onclick: () => { pick.fill(null); by = null; open = -1; change(); } }, icon('x')) : null,
        S.length ? el('button', { type: 'button', class: 'order' + (by ? ' set' : ''), 'aria-expanded': String(open === 9), 'aria-label': `정렬${by ? ' ' + by[0] : ''}`, onclick: () => toggle(9) }, el('i', { class: 'updown', 'aria-hidden': 'true' }), by ? by[0] : '정렬') : null,
        KIND.map((k, i) => K[i].length < 2 ? null : el('button', { type: 'button', class: pick[i] != null ? 'set' : '', 'aria-expanded': String(open === i), 'aria-label': `${k[0]}${pick[i] != null ? ` ${K[i].find(o => o.v === pick[i]).name}` : ''} 골라 보기`, onclick: () => toggle(i) }, pick[i] != null ? K[i].find(o => o.v === pick[i]).name : k[0]))));
      const row = box.firstChild, fade = () => row.classList.toggle('more', row.scrollWidth - row.clientWidth - row.scrollLeft > 6); row.scrollLeft = at; row.onscroll = fade; requestAnimationFrame(fade);   // 옆으로 더 있으면 끝이 흐려진다
      if (open === 9) box.append(el('div', { class: 'siftrow opts', role: 'group', 'aria-label': '정렬' }, opt(first, !by, null, () => { by = null; open = -1; change(); }), S.map(s => opt(s[0], by === s, null, () => { by = s; open = -1; change(); }))));
      else if (open >= 0) box.append(el('div', { class: 'siftrow opts', role: 'group', 'aria-label': KIND[open][0] }, K[open].filter(o => o.n || o.v === pick[open]).map(o => opt(o.name, o.v === pick[open], o.n, () => { pick[open] = o.v === pick[open] ? null : o.v; open = -1; change(); }))));
    }
    show(); return { el: box, pass: f => pass(f), on, view, sorted: () => by ? by[0] : '' };
  }
  // 거르는 줄이 달린 베타 칸들. card(베타)는 한 번만 부르고 다시 쓴다. o는 make와 같고, cls: 칸을 늘어놓는 모양, after: 다시 늘어놓은 뒤, few: 이만큼까지는 거르는 줄 없이
  function grid(list, card, o = {}) {
    const made = new Map(), get = f => made.get(f) || (made.set(f, card(f)), made.get(f)), cls = o.cls || 'two' + (list.length > 6 ? ' many' : ''); if (list.length <= (o.few || MANY)) return el('div', { class: cls }, list.map(get));
    const box = el('div', { class: 'sifted' }), body = el('div', {}), draw = () => { const L = s.view(list); body.replaceChildren(L.length ? el('div', { class: cls }, L.map(get)) : el('p', { class: 'center' }, '이런 아이는 없어요')); o.after && o.after(); }, s = make(list, draw, o); draw(); box.append(s.el, body); return box;
  }
  return { make, grid, MANY };
})();
