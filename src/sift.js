// 베타 골라 보기: 암수, 꼬리, 빛깔, 무늬, 성격으로 거른다. 어항 방과 베타를 고르는 창에서 같이 쓴다
// 지금 있는 베타에게서 볼 수 있는 것만 나오고, 마릿수는 다른 줄에서 고른 것까지 셈한 수다
const Sift = (() => {
  const KIND = [
    ['암수', f => f.sex, f => f.sex === 'm' ? '♂ 수컷' : '♀ 암컷'],
    ['꼬리', f => Genes.traits(f).tail, f => Genes.nameOf('tail', Genes.traits(f).tail)],
    ['빛깔', f => { const t = Genes.traits(f); return t.si === 2 ? Core.colorName(f) : t.pig; }, f => { const t = Genes.traits(f); return t.si === 2 ? Core.colorName(f) : Genes.nameOf('pig', t.pig); }],
    ['무늬', f => Genes.traits(f).pat, f => Genes.nameOf('pat', Genes.traits(f).pat)],
    ['성격', f => f.temper || '', f => Core.TEMPERS[f.temper] || '']];
  const MANY = 6;                                                 // 이보다 많을 때만 나온다
  // draw는 고른 것이 바뀔 때 부른다. 돌려주는 것: el(줄), pass(베타), on(고른 것이 있는가)
  function make(list, draw) {
    const pick = KIND.map(() => null), box = el('div', { class: 'sift' }); let open = -1;
    const pass = (f, skip = -1) => KIND.every((k, i) => i === skip || pick[i] == null || k[1](f) === pick[i]), on = () => pick.some(x => x != null);
    const kinds = i => { const M = new Map(); for (const f of list) { const v = KIND[i][1](f), o = M.get(v) || { v, name: KIND[i][2](f), n: 0 }; if (pass(f, i)) o.n++; M.set(v, o); } return [...M.values()].sort((a, b) => b.n - a.n); };
    const change = () => { Sound.pop(); show(); draw(); };
    function show() {
      const K = KIND.map((_, i) => kinds(i));
      box.replaceChildren(el('div', { class: 'siftrow', role: 'group', 'aria-label': '골라 보기' }, KIND.map((k, i) => K[i].length < 2 ? null : el('button', { type: 'button', class: pick[i] != null ? 'set' : '', 'aria-expanded': String(open === i), 'aria-label': `${k[0]}${pick[i] != null ? ` ${K[i].find(o => o.v === pick[i]).name}` : ''} 골라 보기`, onclick: () => { Sound.tap(); open = open === i ? -1 : i; show(); } }, pick[i] != null ? K[i].find(o => o.v === pick[i]).name.replace(/^([♂♀]).*/, '$1') : k[0])),
        on() ? el('button', { type: 'button', class: 'off', 'aria-label': '모두 보기', onclick: () => { pick.fill(null); open = -1; change(); } }, icon('x')) : null));
      if (open >= 0) box.append(el('div', { class: 'siftrow opts', role: 'group', 'aria-label': KIND[open][0] }, K[open].filter(o => o.n || o.v === pick[open]).map(o => el('button', { type: 'button', 'aria-pressed': String(o.v === pick[open]), onclick: () => { pick[open] = o.v === pick[open] ? null : o.v; open = -1; change(); } }, o.name, el('small', {}, o.n)))));
    }
    show(); return { el: box, pass: f => pass(f), on };
  }
  return { make, MANY };
})();
