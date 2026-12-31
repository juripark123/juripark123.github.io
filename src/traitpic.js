// 눈에 띄는 형질(꼬리, 몸, 색, 무늬)의 작은 아이콘. 카드책의 카드 밑, 크게 본 카드의 조건, 베타 정보 창이 쓴다
// 그림: art/ui/wc-trait.webp (한 줄에 여덟). 만드는 법과 그림의 차례: 합치기/형질아이콘/자르기.py
// 얼굴과 눈처럼 작게 줄이면 구별되지 않는 형질은 아이콘이 없다. 그 자리는 icon()이 null이고 부르는 쪽이 글이나 예전 그림을 쓴다
const TraitPic = (() => {
  const AT = ['tail:veil tail:plakat tail:hmpk tail:delta tail:half tail:round tail:spade tail:crown tail:comb tail:sun tail:rose dbl:2 ear:d',
    'size:G - body:glass pat:marble pat:koi pat:star pat:dragon pat:samurai pat:tancho pat:native pat:grizzle finc:cello finp:ray',
    'finp:tint finp:edge finp:fly finp:clear finp:patch finp:dalm finp:flag pig:red pig:black pig:orange pig:yellow pig:clear pig:choco',
    'pig:violet pig:melano bl:0 bl:1 bl:2 met:gold met:plat met:m finc:blue finc:red finc:yellow finc:white finc:black',
    'tone:pale tone:deep tone:milk si:0 si:1 si:2 scale:pine finc:violet finc:choco',
    'eyes:big iris:button iris:ring iris:gold iris:blue iris:speck iris:speckY iris:speckB iris:speckG iris:odd iris:albino finp:stail finp:low finp:bars finc:orange'].join(' ').split(' '), COL = 8, ROWS = Math.ceil(AT.length / COL);
  const METAL = { clear: 'met:plat', yellow: 'met:gold' };          // 금속광은 바탕색에 따라 플래티넘, 골드, 코퍼로 보인다
  const at = id => { const i = AT.indexOf(id === 'film:film' ? 'finc:cello' : id); return i < 0 ? null : el('i', { class: 'ticon', style: `background-position:${i % COL / (COL - 1) * 100}% ${Math.floor(i / COL) / (ROWS - 1) * 100}%` }); };
  // 유전자 자리 k의 모습 v 하나. pig: 금속광의 빛을 정할 바탕색
  const icon = (k, v, pig) => at(k === 'met' && v === 'm' ? METAL[pig] || 'met:m' : `${k}:${v}`);
  // 도감 도장 하나의 아이콘들. 꼬리는 갈래까지, 색은 바탕과 광택까지 둘이 될 수 있다. 빅이어는 정보 창처럼 덤보와 같은 그림. 보통, 단색처럼 그림이 없는 것은 null
  function ofStamp(key) {
    const i = key.indexOf(':'), k = key.slice(0, i), v = key.slice(i + 1); let L;
    if (k === 'tail') L = [icon('tail', v.slice(0, -1)), v.endsWith('2') ? icon('dbl', '2') : null];
    else if (k === 'color') { const p = Genes.LOCI.pig.a.find(x => v.split(' ')[0] === x[1]), s = p ? v.slice(p[1].length + 1) : v, b = Genes.COD.bl.indexOf(s), m = { 코퍼: 'm', 플래티넘: 'plat', 골드: 'gold' }[s]; L = [p ? icon('pig', p[0]) : null, b >= 0 ? icon('bl', b) : m ? at('met:' + m) : null]; }
    else L = [icon(k, k === 'ear' && v === 'big' ? 'd' : v)];
    L = L.filter(Boolean); return L.length ? el('span', { class: 'tmark', 'aria-hidden': 'true' }, L) : null;
  }
  const ORDER = ['size', 'body', 'pig', 'bl', 'met', 'pat', 'finc', 'film', 'finp', 'tail', 'dbl', 'ear', 'tone', 'scale', 'eyes', 'iris'], WORDS = ['face', 'snout', 'brow'];
  const cell = (pic, name) => el('span', { class: 'tcell' }, pic, el('span', {}, name));

  // 베타 한 마리의 겉모습. 이름(Genes.name)이 가리는 색은 여기서도 뺀다: 광택이 온몸을 덮으면 바탕색이, 단정이면 바탕과 광택이 이름에 없다
  function looks(f) {                                              // key: 같은 형질인지 견주는 이름, base: 살 모양 같은 꾸밈말을 뺀 이름
    const t = Genes.traits(f), tancho = t.pat === 'tancho', shiny = !tancho && t.si > 0, metal = t.met === 'm', L = [];
    const tail = t.tail === 'crown' ? t.dbl === '2' ? Genes.crownName(f).replace('더블 레이 ', '') : Genes.crownName(f) : t.tail === 'half' && Genes.wideOpen(f) ? '오버하프문' : t.tail === 'rose' && Genes.plumed(f) ? '페더테일' : Genes.nameOf('tail', t.tail);
    const NAME = { pig: Genes.nameOf('pig', t.pig), bl: (Genes.semi(f) ? '메탈릭 ' : '') + Genes.COD.bl[t.bl], met: Genes.metalOf(t.pig), finc: t.finc === 'cello' ? '투명 셀로판' : Genes.nameOf('finc', t.finc) + ' 지느러미', tail, ear: t.ear === 'd' ? Genes.earName(f) : '' };
    const skip = { pig: tancho || t.si === 2, bl: !shiny || metal, met: !shiny || !metal, film: t.finc === 'cello' };
    for (const k of ORDER) { if (skip[k]) continue; const add = v => { const pic = () => icon(k, v, t.pig), name = NAME[k] || Genes.nameOf(k, v); if (pic()) L.push({ key: `${k}:${k === 'met' || k === 'ear' ? name : v}`, pic, name, base: k === 'tail' ? Genes.nameOf(k, v) : k === 'bl' ? Genes.COD.bl[v] : name }); }; add(t[k]); if (k === 'finp' && t.finq) add(t.finq); }
    return L;
  }
  const wordsOf = f => { const t = Genes.traits(f), L = WORDS.filter(k => t[k] !== 'n').map(k => ({ key: `${k}:${t[k]}`, base: Genes.nameOf(k, t[k]) })); if (Genes.dwarf(f) && t.size !== 'G') L.unshift({ key: 'size:dwarf', base: '드워프' }); for (const v of [t.finp, t.finq]) if ((v === 'low' || v === 'bars') && !icon('finp', v)) L.push({ key: `finp:${v}`, base: Genes.nameOf('finp', v) }); return L; };
  function fish(f) {
    const words = wordsOf(f).map(x => x.base); if (Genes.blueRim(Genes.traits(f))) words.push('블루림');
    const name = Core.breedName(f), own = name !== Genes.name(f) || Genes.species(f);   // 따로 지은 이름이나 야생 종의 이름은 그림으로 말할 수 없다
    return el('div', { class: 'tlook', role: 'group', 'aria-label': name }, own ? el('p', { class: 'muted' }, name) : null, el('div', { class: 'tcells' }, looks(f).map(x => cell(x.pic(), x.name))), words.length ? el('div', { class: 'twords' }, words.map(w => el('span', {}, w))) : null);
  }

  // 카드 조건 한 자리의 아이콘들. 여럿 가운데 하나면 셋까지(얼룩눈은 네 빛깔이라 넷까지) 겹쳐 보인다. 하나라도 그림이 없거나 너무 많으면 null
  function any(k, v, need = {}) {
    const V = [].concat(v), pigs = [].concat(need.pig || []); if (V.length > (k === 'iris' ? 4 : 3)) return null; const E = V.map(x => icon(k, x, pigs.length && pigs.every(p => p === pigs[0]) ? pigs[0] : '')); return E.every(Boolean) ? el('span', { class: 'tany' }, E) : null;
  }
  // 크게 본 카드의 조건 한 칸. Easy.chip과 같은 꼴이라 비슷한 꼬리 견주기와 표시를 그대로 쓴다
  const chip = (k, v, need, mark) => { const e = any(k, v, need); return e ? el('div', { class: 'trait tchip' + (k === 'tail' ? ' apart' : '') }, e, el('span', { class: 'nm' }, k === 'iris' && v.length > 2 && Array.isArray(v) ? v.every(x => x.startsWith('speck')) ? '얼룩눈' : v.every(x => ['ring', 'gold', 'blue'].includes(x)) ? '반지눈' : v.map(x => Easy.called(k, x)).join(' · ') : [].concat(v).map(x => k === 'met' ? Genes.metalOf([].concat(need.pig || [])[0]) : Easy.called(k, x)).join('\u00a0· ')), mark ? el('b', { class: 'badge' }, mark) : null) : null; };
  // 카드책의 카드 밑 한 줄. 짧은 두 꼬리는 겹치면 나비넥타이처럼 보여 앞의 하나만 둔다. 그림이 없는 조건은 짧은 글로, 비늘빛의 넓이처럼 거드는 조건은 카드를 열면 보인다
  const line = need => el('span', { class: 'tline', 'aria-hidden': 'true' }, [...ORDER, ...WORDS].filter(k => k in need).map(k => any(k, k === 'tail' ? [].concat(need.tail)[0] : need[k], need) || (WORDS.includes(k) && need[k] !== 'n' ? el('small', {}, Genes.seen(k, [].concat(need[k])[0])) : null)));

  // ---------- 마지막 형질 ----------
  // go의 아이들이 떠나면 우리 집에서 볼 수 없게 되는 형질. 겉으로 보이는 것만 센다. 숨은 유전자는 플레이어가 모를 수 있어 세지도 말하지도 않는다
  // 남는 아이: 어항의 아이와 데려올 수 있는 수족관, 야생 물터의 아이, more(아직 고르는 중인 형제). 밤에 팔려 갈 진열대의 아이와 새끼를 보지 않는 가족은 뺀다
  const seenOn = f => { const n = Core.shown(f, 'nov'), v = n && Core.S.novel[n]; return [...(v ? [{ key: 'nov:' + n, base: v.name }] : []), ...looks(f), ...wordsOf(f)]; };
  function last(go, more = []) {
    const s = Core.S, L = go.filter(f => !f.family && !f.myth), sold = f => (s.stand || []).some(x => x && x.sell && x.id === f.id), stay = [...s.fish.filter(f => !sold(f)), ...Aqua.all(), ...Core.pondAll(), ...more].filter(f => !f.family && !f.myth && !go.some(x => x.id === f.id));
    const have = new Set(stay.flatMap(f => seenOn(f).map(x => x.key))), out = new Map();   // 암수는 나누지 않는다(12-31 주리)
    for (const f of L) for (const x of seenOn(f)) if (!have.has(x.key)) out.set(x.key, x);
    return [...out.values()];
  }
  // 묻는 창에 넣을 한 칸. 사라지는 것이 없으면 null
  function lastNote(go, more) {
    const L = last(go, more), P = L.filter(x => x.pic), W = L.filter(x => !x.pic); if (!L.length) return null;
    return el('span', { class: 'lastone' }, el('b', {}, '우리 집의 마지막 형질이에요'), P.length ? el('span', { class: 'tcells' }, P.map(x => cell(x.pic(), x.base))) : null, W.length ? el('span', { class: 'twords' }, W.map(x => el('span', {}, x.base))) : null, el('span', {}, '보내면 이 형질을 가진 베타가 없어요'));
  }
  // 따로 묻는 창이 없는 자리에서: 사라지는 형질이 있을 때만 묻는다. 보내도 되면 true
  const lastAsk = async (go, title = '정말 분양할까요?', yes = '분양하기') => { const n = lastNote(go); return !n || ask(title, n, yes); };
  return { icon, ofStamp, fish, chip, line, last, lastNote, lastAsk };
})();
