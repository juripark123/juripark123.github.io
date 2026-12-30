// 눈에 띄는 형질(꼬리, 몸, 색, 무늬)의 작은 아이콘. 카드책의 카드 밑, 크게 본 카드의 조건, 베타 정보 창이 쓴다
// 그림: art/ui/{wc,px}-trait.webp (한 줄에 여덟). 만드는 법과 그림의 차례: 합치기/형질아이콘/자르기.py
// 얼굴과 눈처럼 작게 줄이면 구별되지 않는 형질은 아이콘이 없다. 그 자리는 icon()이 null이고 부르는 쪽이 글이나 예전 그림을 쓴다
const TraitPic = (() => {
  const AT = ['tail:veil tail:plakat tail:hmpk tail:delta tail:half tail:round tail:spade tail:crown tail:comb tail:sun tail:rose dbl:2 ear:d',
    'size:G len:short body:glass pat:marble pat:koi pat:star pat:dragon pat:samurai pat:tancho pat:native pat:grizzle finc:cello finp:ray',
    'finp:tint finp:edge finp:fly finp:clear finp:patch finp:dalm finp:flag pig:red pig:black pig:orange pig:yellow pig:clear pig:choco',
    'pig:violet pig:melano bl:0 bl:1 bl:2 met:gold met:plat met:m finc:blue finc:red finc:yellow finc:white finc:black',
    'tone:pale tone:deep tone:milk si:0 si:1 si:2 scale:pine finc:violet finc:choco',
    'eyes:big iris:button iris:ring iris:gold iris:blue iris:speck iris:speckY iris:speckB iris:speckG iris:odd iris:albino finp:stail'].join(' ').split(' '), COL = 8, ROWS = Math.ceil(AT.length / COL);
  const METAL = { clear: 'met:plat', yellow: 'met:gold' };          // 금속광은 바탕색에 따라 플래티넘, 골드, 코퍼로 보인다
  const at = id => { const i = AT.indexOf(id); return i < 0 ? null : el('i', { class: 'ticon', style: `background-position:${i % COL / (COL - 1) * 100}% ${Math.floor(i / COL) / (ROWS - 1) * 100}%` }); };
  // 유전자 자리 k의 모습 v 하나. pig: 금속광의 빛을 정할 바탕색
  const icon = (k, v, pig) => at(k === 'met' && v === 'm' ? METAL[pig] || 'met:m' : `${k}:${v}`);
  const ORDER = ['size', 'len', 'body', 'pig', 'bl', 'met', 'pat', 'finc', 'finp', 'tail', 'dbl', 'ear', 'tone', 'scale', 'eyes', 'iris'], WORDS = ['face', 'snout', 'brow'];
  const cell = (pic, name) => el('span', { class: 'tcell' }, pic, el('span', {}, name));

  // 베타 한 마리의 겉모습. 이름(Genes.name)이 가리는 색은 여기서도 뺀다: 광택이 온몸을 덮으면 바탕색이, 단정이면 바탕과 광택이 이름에 없다
  function fish(f) {
    const t = Genes.traits(f), tancho = t.pat === 'tancho', shiny = !tancho && t.si > 0, metal = t.met === 'm', L = [];
    const tail = t.tail === 'crown' ? t.dbl === '2' ? Genes.crownName(f).replace('더블 레이 ', '') : Genes.crownName(f) : t.tail === 'half' && Genes.wideOpen(f) ? '오버하프문' : t.tail === 'rose' && Genes.plumed(f) ? '페더테일' : Genes.nameOf('tail', t.tail);
    const NAME = { pig: Genes.nameOf('pig', t.pig), bl: (Genes.semi(f) ? '메탈릭 ' : '') + Genes.COD.bl[t.bl], met: Genes.metalOf(t.pig), finc: t.finc === 'cello' ? '셀로판' : Genes.nameOf('finc', t.finc) + ' 지느러미', tail, ear: t.ear === 'd' ? Genes.earName(f) : '' };
    const skip = { pig: tancho || t.si === 2, bl: !shiny || metal, met: !shiny || !metal };
    for (const k of ORDER) { if (skip[k]) continue; const e = icon(k, t[k], t.pig); if (e) L.push(cell(e, NAME[k] || Genes.nameOf(k, t[k]))); if (k === 'finp' && t.finq) { const e = icon(k, t.finq); if (e) L.push(cell(e, Genes.nameOf(k, t.finq))); } }
    const words = WORDS.filter(k => t[k] !== 'n').map(k => Genes.nameOf(k, t[k])); if (Genes.dwarf(f) && t.size !== 'G') words.unshift('드워프'); if (Genes.blueRim(t)) words.push('블루림');
    const name = Core.breedName(f), own = name !== Genes.name(f) || Genes.species(f);   // 따로 지은 이름이나 야생 종의 이름은 그림으로 말할 수 없다
    return el('div', { class: 'tlook', role: 'group', 'aria-label': name }, own ? el('p', { class: 'muted' }, name) : null, el('div', { class: 'tcells' }, L), words.length ? el('div', { class: 'twords' }, words.map(w => el('span', {}, w))) : null);
  }

  // 카드 조건 한 자리의 아이콘들. 여럿 가운데 하나면 셋까지(얼룩눈은 네 빛깔이라 넷까지) 겹쳐 보인다. 하나라도 그림이 없거나 너무 많으면 null
  function any(k, v, need = {}) {
    const V = [].concat(v), pigs = [].concat(need.pig || []); if (V.length > (k === 'iris' ? 4 : 3)) return null; const E = V.map(x => icon(k, x, pigs.length && pigs.every(p => p === pigs[0]) ? pigs[0] : '')); return E.every(Boolean) ? el('span', { class: 'tany' }, E) : null;
  }
  // 크게 본 카드의 조건 한 칸. Easy.chip과 같은 꼴이라 비슷한 꼬리 견주기와 표시를 그대로 쓴다
  const chip = (k, v, need, mark) => { const e = any(k, v, need); return e ? el('div', { class: 'trait tchip' + (k === 'tail' ? ' apart' : '') }, e, el('span', { class: 'nm' }, k === 'iris' && v.length > 2 && Array.isArray(v) ? v.every(x => x.startsWith('speck')) ? '얼룩눈' : v.every(x => ['ring', 'gold', 'blue'].includes(x)) ? '생선눈' : v.map(x => Easy.called(k, x)).join(' · ') : [].concat(v).map(x => k === 'met' ? Genes.metalOf([].concat(need.pig || [])[0]) : Easy.called(k, x)).join('\u00a0· ')), mark ? el('b', { class: 'badge' }, mark) : null) : null; };
  // 카드책의 카드 밑 한 줄. 짧은 두 꼬리는 겹치면 나비넥타이처럼 보여 앞의 하나만 둔다. 그림이 없는 조건은 짧은 글로, 비늘빛의 넓이처럼 거드는 조건은 카드를 열면 보인다
  const line = need => el('span', { class: 'tline', 'aria-hidden': 'true' }, [...ORDER, ...WORDS].filter(k => k in need).map(k => any(k, k === 'tail' ? [].concat(need.tail)[0] : need[k], need) || (WORDS.includes(k) && need[k] !== 'n' ? el('small', {}, Genes.seen(k, [].concat(need[k])[0])) : null)));
  return { icon, fish, chip, line };
})();
