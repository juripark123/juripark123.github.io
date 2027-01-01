// 도감 그림. 형질 목록(Core.ALL_STAMPS)과 품종 조건(BREEDS)에서 견본 베타를 만들어, 게임과 똑같은 그리기로 그때그때 그린다.
// 그림 파일이 없으므로 형질이나 그리는 법이 바뀌면 도감도 저절로 바뀐다
const BookArt = (() => {
  // 견본의 바탕: 무늬 없는 붉은 하프문 수컷. 보여 줄 형질만 바꾼다
  const BASE = { pig: 'red', si: 0, bl: 2, met: 'n', tail: 'half' };
  // 그 형질이 더 잘 보이는 바탕
  const SHOW = {
    // 무늬는 몸이 크게 보이게 짧은 꼬리로. 밝은 비늘이 흩어지는 무늬(갤럭시, 그리즐)는 까만 몸에서 보인다
    pat: { pig: 'clear', tail: 'plakat' }, 'pat:star': { pig: 'black', si: 1, bl: 0, tail: 'plakat' }, 'pat:grizzle': { pig: 'black', si: 1, bl: 0, tail: 'plakat' }, 'pat:koi': { pig: 'clear', bl: 0, tail: 'plakat' }, 'pat:dragon': { pig: 'black', tail: 'plakat' }, 'pat:samurai': { pig: 'black', tail: 'plakat' }, 'pat:tancho': { pig: 'red', tail: 'plakat' }, 'pat:native': { pig: 'black', bl: 2, tail: 'plakat' },
    finp: { pig: 'clear' }, 'finp:tint': { pig: 'yellow' }, 'finp:fly': { pig: 'orange' }, 'finp:stail': { pig: 'red', tail: 'hmpk' }, 'finp:low': { pig: 'black', si: 1, tail: 'hmpk' }, 'finp:bars': { pig: 'black', si: 2, tail: 'hmpk' }, 'finp:bars+low': { pig: 'black', si: 2 }, 'finp:fly+low': { pig: 'black', si: 2 }, 'finp:edge+low': { pig: 'black', si: 2 }, 'finp:ray+low': { pig: 'black' }, 'finp:stail+low': { pig: 'black' }, 'finp:ray+edge': { pig: 'black', si: 2 }, 'finp:tint+edge': { pig: 'black', si: 2, finc: 'yellow' }, 'finp:clear': { pig: 'black' }, 'finp:stail+fly': { pig: 'red' }, 'finp:ray+fly': { pig: 'red' }, 'finp:tint+fly': { pig: 'yellow' }, 'finp:patch+edge': { pig: 'yellow' }, 'finp:dalm+clear': { pig: 'orange' }, tail: { pig: 'clear' }, body: { pig: 'orange', tail: 'plakat' }, scale: { pig: 'yellow' },
    // 얼굴 셋은 광택이 온몸을 덮은 같은 몸이고(sameBody, make의 pt) 머리만 다르다: 보통은 까만 머리, 풀마스크는 몸과 같은 회색, 흰얼굴은 흰 머리
    face: { pig: 'black', si: 2, bl: 0, tail: 'plakat' }, snout: { pig: 'yellow' }, brow: { pig: 'yellow' }, eyes: { pig: 'yellow' }, iris: { pig: 'yellow' }, 'iris:albino': { pig: 'clear' }, 'iris:ring': { pig: 'black' }, 'iris:gold': { pig: 'black' }, 'iris:blue': { pig: 'black' }, 'iris:odd': { pig: 'clear' }, 'iris:speck': { pig: 'clear' }, 'iris:speckY': { pig: 'clear' }, 'iris:speckB': { pig: 'clear' }, 'iris:speckG': { pig: 'clear' }, size: { tail: 'plakat', pig: 'yellow' }, ear: { tail: 'plakat', pig: 'clear' }, 'finc:red': { pig: 'black' }, film: { pig: 'orange', finc: 'blue', bl: 1 }, wild: { pig: 'black', si: 1, tail: 'plakat' },
  };
  // 보여 줄 자리만 크게. 몸 가운데가 (500, 275)인 그림에서 왼쪽, 오른쪽, 위, 아래. same은 몸 크기를 서로 견주게 같은 배율로 그린다
  const HEAD = { l: 585, r: 775, up: 72, dn: 72 }, ZOOM = { face: { l: 400, r: 780, up: 132, dn: 150 }, 'pat:native': { l: 400, r: 780, up: 132, dn: 150 }, body: { l: 330, r: 780, up: 162, dn: 172 }, snout: HEAD, brow: HEAD, eyes: HEAD, iris: HEAD, ear: { l: 330, r: 780, up: 155, dn: 180 }, scale: { l: 400, r: 690, up: 108, dn: 110 }, size: { l: 45, r: 875, up: 305, dn: 318, same: 1 } };
  const L = Genes.LOCI, num = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  // 겉모습 값 -> 유전자 두 개
  const pair = (k, v) => { if (v === 'nm') return ['n', 'm']; if (k === 'finp' && String(v).includes('+')) return v.split('+'); if (!Genes.COD[k]) return [v, v]; const [a, b] = L[k].a.map(x => x[0]); return [v > 0 ? a : b, v > 1 ? a : b]; };
  function make(id, want, x) {
    const g = {}; for (const k of Genes.KEYS) g[k] = Genes.COD[k] ? pair(k, 0) : [Genes.plain(k), Genes.plain(k)];
    for (const [k, v] of Object.entries({ ...BASE, ...want })) if (L[k]) g[k] = pair(k, [].concat(v)[0]);
    return Core.dress({ id: 'book:' + id, g, sex: 'm', seed: /^body:/.test(id) ? 8 : 7, fin: .6, tint: .3, pt: Genes.pattern(num(/^face:/.test(id) ? 'face:1' : id) % Genes.SEEDS) }, { x: x || { wild: [0, 0], nov: [0, 0] }, temper: 'calm', cared: Core.S.day });
  }
  // 도장 하나 -> 그 형질을 가진 견본
  function want(key) {
    const i = key.indexOf(':'), k = key.slice(0, i), v = key.slice(i + 1), base = SHOW[key] || SHOW[k] || (HUED.includes(k) ? {} : { pig: 'orange' });
    if (k === 'color') { for (const [p] of L.pig.a) for (const si of [0, 1, 2]) for (const met of ['n', 'm']) for (const bl of [0, 1, 2]) { const w = { pig: p, si, met, bl }; if (Core.colorName(make(key, w)) === v) return w; } return base; }
    if (k === 'tail') { for (const [t] of L.tail.a) for (const [d] of L.dbl.a) if (t + d === v) return { ...base, tail: t, dbl: d }; return base; }
    return L[k] ? { ...base, [k]: Genes.COD[k] ? +v : v } : base;
  }
  // 품종 카드의 견본. 이름과 조건이 비슷한 카드끼리 섞이지 않게 색을 고르고(조건은 지킨다), 얼굴이나 몸 앞쪽이 주제인 카드는 그 자리를 크게 본다
  // 견본의 색. 카드끼리 꼬리를 빼고도 색과 무늬로 구별되게 고른다. 잰 도구: compare/재미있는카드/col.mjs
  const LOOK = { blackrose: { si: 0 }, ironking: { finc: 'black', pig: 'black' }, wedding: { finc: 'white', finp: 'clear' }, blackstar: { si: 0, finc: 'red', finp: 'ray' }, nebula: { si: 0, bl: 1 }, onecolor: { pig: 'orange', tone: 'pale' }, lav: { tone: 'pale' }, grape: { si: 1, bl: 1, finp: 'ray' }, scholar: { pig: 'choco', finc: 'white', pat: 'star' }, moonring: { si: 0, bl: 1, pat: 'star', finc: 'white', finp: 'ray' }, puppy: { pig: 'choco', finc: 'white', pat: 'marble' }, ladybug: { pig: 'red', finc: 'black' }, elephant: { pig: 'black', si: 1, bl: 0, pat: 'grizzle' }, heron: { pig: 'clear', si: 2, bl: 0, pat: 'grizzle', finp: 'edge', finc: 'black' }, owl: { pig: 'choco', pat: 'grizzle', bl: 0, finp: 'edge' }, fishnet: { pig: 'orange', si: 0, bl: 2, finc: 'yellow', finp: 'ray' }, grizzlecard: { pig: 'black', si: 1, bl: 1 }, stardress: { pig: 'violet', si: 0, finp: 'tint' }, king: { pig: 'black', si: 2, bl: 2, finc: 'red', finp: 'ray' }, sunrise: { pig: 'yellow', finc: 'red' }, bonfire: { finc: 'red' }, maple: { pig: 'orange', finp: 'edge' }, mustard: { si: 1, bl: 1 }, redcrown: { finc: 'yellow', finp: 'solid' }, steelmoon: { pig: 'violet' }, jade: { pig: 'black', finp: 'edge', pat: 'star' }, flagn: { pig: 'black', bl: 1 }, copperpot: { pig: 'choco' }, inkbrush: { pig: 'black', finc: 'black', pat: 'marble', tone: 'deep' }, chick: { tone: 'pale' }, dumpling: { finc: 'white' }, inkstick: { finp: 'edge' }, baektal: { pig: 'black', si: 0, finp: 'clear' }, sunflower: { pig: 'black', si: 0, finp: 'tint' }, dumbolav: { finc: 'white' }, peony: { pig: 'red', tone: 'pale', pat: 'grizzle', finp: 'fly' }, bean: { finc: 'yellow', pat: 'marble', bl: 0 }, tanchocard: { finc: 'black' }, palm: { pig: 'black', finp: 'ray', pat: 'grizzle' }, monster: { bl: 0 }, bubble: { pig: 'violet', si: 1, bl: 1 }, mermaid: { pig: 'black' }, amber: { iris: 'speck', finc: 'blue' }, socks: { finc: 'blue', finp: 'fly' }, husky: { pig: 'black', si: 0, bl: 0, finc: 'white' }, glasses: { pig: 'choco', finc: 'black' }, dawnlake: { pig: 'black', finc: 'red', pat: 'star', finp: 'tint' }, glassfan: { pat: 'marble', pig: 'orange', bl: 0 }, ripple: { pig: 'violet', finp: 'fly', tone: 'pale' }, sprinter: { pig: 'orange', si: 1, bl: 1 }, yellowfly: { pat: 'dragon', pig: 'yellow' }, chestnut: { tone: 'deep' }, cloudear: { pat: 'grizzle', bl: 0 }, nemo: { finp: 'edge' }, dragbi: { pig: 'black' }, orchid: { pig: 'melano', bl: 1 }, tiger: { finc: 'black' }, avatar: { finp: 'edge', bl: 2 }, redcopper: { pig: 'choco' }, giantkoi: { finc: 'white' }, meteor: { finc: 'cello' }, bluerim: { iris: 'button' } };
  // 꼬리 조건이 없는 카드는 견본의 꼬리도 저마다 다르게. 이름과 어울리는 꼬리를 고르되 열한 가지 꼬리가 고르게(여덟에서 아홉 장씩) 나오게
  const TAILS = Object.fromEntries(Object.entries({ half: 'glasses butterflygent mustard pinkheart', veil: 'dawnlake bubble cambodian bluebird elephant nebula', plakat: 'socks nishikigoi sprinter king chick puppy nativecard nemo avatar panda', hmpk: 'amber tanchocard samuraicard hellboy ironking giantkoi twins fancy bluerim', crown: 'orchid onecolor dragbi redcopper coppermustard vampire superblack', delta: 'blacklace jade redfly bluefly yellowfly flagn', round: 'dumpling chestnut bean owl superred', spade: 'husky devil salamander meteor scholar chococard heron', rose: 'mermaid cloudear opaque lav dumbolav albino candy', sun: 'moonring goldbar redgal rgg ygg armageddon', comb: 'baektal pinecard grizzlecard tiger monster mamba blackstar dalmatian' }).flatMap(([t, s]) => s.split(' ').map(id => [id, t])));
  const FRONT = { l: 440, r: 780, up: 120, dn: 131 }, CLOSE = { heron: FRONT, scholar: FRONT, owl: FRONT, bean: FRONT, moonring: FRONT, albino: FRONT, amber: FRONT, socks: FRONT, husky: FRONT, glasses: FRONT, baektal: FRONT, tanchocard: FRONT, king: ZOOM.size, cloudear: ZOOM.ear };
  // 테두리를 겹쳐 견줄 보통 베타
  const PLAIN = { size: Genes.COD.size ? 'size:0' : 'size:n' };
  const memo = new Map(), keep = (id, f) => { if (!memo.has(id) || memo.get(id).cared !== Core.S.day) memo.set(id, f()); return memo.get(id); };
  // 꼬리 도장의 견본은 기본 모습으로(크라운은 싱글 레이, 하프문은 180도)
  const basic = f => (f.pt.v[1] = .2, f);
  // 코이는 이름대로 흰 바탕에 붉은 얼룩과 검은 얼룩이 함께 보이는 무늬로
  const carp = f => (f.pt = { ...Genes.pattern(num('card:nishikigoi') % Genes.SEEDS), col: [0, 0, 0] }, f);
  const star = f => (f.pt.v[5] = .2, f.pt.v[8] = .7, f.pt.col = [0, 0, 1], f);          // 별꼬리의 견본은 살이 하나씩 갈라진 흰 별로
  const sample = key => keep(key, () => key === 'finp:stail' ? star(make(key, want(key))) : key === 'pat:koi' ? carp(make(key, want(key))) : key.startsWith('myth:') ? Core.dress({ ...Genes.makeMyth(key.slice(5)), id: 'book:' + key }, { temper: 'calm', cared: Core.S.day }) : /^tail:(crown|rose|half)/.test(key) ? basic(make(key, want(key))) : key === 'size:dwarf' ? { ...make(key, want(PLAIN.size)), bulk: .05 } : key === 'ear:big' ? { ...make(key, want('ear:d')), ear: .3 } : key === 'ear:d' ? { ...make(key, want(key)), ear: .85 } : /^wild:/.test(key) ? Core.dress({ ...Genes.wildKin(key.slice(5, 7), () => .42, key.endsWith(':f') ? 'f' : 'm'), id: 'book:' + key, seed: 7, fin: .6, tint: .3, pt: (q => (Genes.FORMS[key.slice(5, 7)] && (q.v[1] = .2), q))(Genes.pattern(num(key.slice(0, 7)) % Genes.SEEDS)) }, { temper: 'calm', cared: Core.S.day }) : make(key, want(key)));
  const chips = (f, dust) => { if (f.g.pat.includes('star')) f.pt.v[8] = dust ? .9 : .3; return f; };
  // 얼룩무늬가 가장 예쁘고 이름과 어울리게 나오는 무늬 번호
  const SEED = { panda: 74, nemo: 422, giantkoi: 285, nishikigoi: 970, candy: 1518 }, spot = (f, id) => { if (SEED[id]) f.pt = Genes.pattern(SEED[id]); return f; };
  const tipped = (f, c) => { if (c.tip) for (let i = 0; i < 14; i++) { f.pt.col[1] = i; if (Genes.fits(f, { need: {}, tip: c.tip })) break; } return f; };   // 지느러미 끝의 빛깔이 정해진 카드
  
  const sampleOf = card => keep('card:' + card.id, () => tipped(chips(spot(make('card:' + card.id, SHAPE.test('card:' + card.id) ? { pig: 'orange', ...card.need } : { ...card.need, ...(TAILS[card.id] ? { tail: TAILS[card.id] } : {}), ...LOOK[card.id] }), card.id), card.dust), card));
  // 색이 주제인 도장만 색으로 그리고, 무늬나 모양처럼 색과 상관없는 도장은 회색으로 그린다. 지느러미 색은 몸만 회색
  const SHAPE = /^card:t:(tail|dbl)/, HUED = ['color', 'finc', 'film', 'tone', 'wild', 'card', 'myth'], kindOf = key => key.split(':')[0], isGray = key => !/^(iris:(albino|ring|gold|blue|odd|speck[YBG]?)|finp:(low|[a-z]+\+low|ray\+edge|tint\+edge)|pat:koi|pat:tancho|body:)/.test(key) && !HUED.includes(kindOf(key));
  const DEEP = /^finp:(?!fly|clear|tint|stail|low|bars|ray\+)/;                              // 흰 바탕이라 줄기가 옅은 칸. 같은 그림을 곱해 명암을 짙게 한다
  function gray(c, deep) {
    const a = copy(c), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height); if (deep) { g.globalCompositeOperation = 'multiply'; g.drawImage(copy(c), 0, 0); } g.globalCompositeOperation = 'destination-in'; g.drawImage(a, 0, 0); g.globalCompositeOperation = 'source-over'; return c;
  }
  // 그 칸이 말하는 부위. 그 부위만 밝게 두고 나머지는 어둡게 한다. 숫자는 얼굴을 크게 본 그림 안의 타원 [가운데 x, y, 반지름 x, y]
  const PART = { tail: 'tail', finp: 'fins', ear: 'pec', body: 'body', scale: 'body', face: 'body', snout: [.8, .6, .27, .3], brow: [.47, .2, .3, .22], eyes: [.5, .46, .16, .2], iris: [.5, .46, .16, .2] }, DIM = .3, CRISP = { face: 1.3, scale: 2.1, body: 1.7 };
  const clear = (c, op, draw) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = op; draw(g); g.globalCompositeOperation = 'source-over'; return c; };
  // 부위 가리개: 같은 베타를 그 부위만 희고 나머지는 검게 한 번 더 그려 밝은 곳만 남긴다
  function maskOf(kind, f, w, h, o) {
    if (Array.isArray(kind)) { const c = document.createElement('canvas'), [x, y, a, b] = kind; return (W, H) => { c.width = W; c.height = H; return clear(c, 'source-over', g => { g.scale(W, H); g.translate(x, y); g.scale(a, b); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, '#fff'); r.addColorStop(.72, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-9, -9, 18, 18); }); }; }
    const it = { ...f }, lk = View.lookOf(it), O = [0, 0, 0], I = [1, 1, 1], tail = kind === 'tail', pec = kind === 'pec';
    Object.assign(lk, { pig: O, irid: O, edgec: O, finc: tail ? O : I, ink1: pec ? O : I, ink2: pec ? O : I, finp: tail || pec ? 5 : 0, finq: 0, shine: 0, finShine: 0, metal: 0, pat: 0, face: 0, pine: 0, glass: false, cello: false, iris: 1 });
    if (pec && lk.dumbo) lk.dumbo = .3;                            // 크기는 덤보 그대로 두고, 끝을 다른 색으로 칠하는 것만 끈다(셰이더는 .5를 넘을 때만 칠한다)
    const c = View.snap(it, w, h, { ...o, part: tail ? { fins: .02 } : {} }), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), q = d.data, back = kind === 'body';
    let end = c.width; if (tail) { const e = View.extent(f, 3); end = c.width * (.5 + (335 - (e.l + e.r) / 2) * Math.min(w * .95 / (e.r - e.l), h * .95 / (e.up + e.dn)) / w); }   // 배지느러미는 꼬리가 아니다
    for (let i = 0; i < q.length; i += 4) { let v = q[i + 3] < 9 ? 0 : Math.min(1, Math.max(0, (q[i] / q[i + 3] * 255 - 105) / 45)); if (back) v = 1 - v; if (i / 4 % c.width > end) v = 0; q[i] = q[i + 1] = q[i + 2] = 255; q[i + 3] = v * 255; }
    g.putImageData(d, 0, 0); return () => c;
  }
  function light(c, key, f, w, h, o) {                            // c는 이미 회색
    const kind = PART[kindOf(key)], full = copy(c); if (!kind) return c;
    const crisp = key.startsWith('finp:tint') ? 1.9 : CRISP[kindOf(key)]; if (crisp) punch(full, crisp);
    const m = maskOf(kind, f, w, h, o)(c.width, c.height), v = Math.round(255 * DIM), keep = copy(c);
    clear(c, 'multiply', g => { g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, 0, c.width, c.height); }); clear(c, 'destination-in', g => g.drawImage(keep, 0, 0));
    clear(full, 'destination-in', g => g.drawImage(m, 0, 0)); return clear(c, 'source-atop', g => g.drawImage(full, 0, 0));
  }
  function punch(c, k) { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), q = d.data; let s = 0, n = 0; for (let i = 0; i < q.length; i += 4) if (q[i + 3] > 200) { s += q[i]; n++; } const m = n ? s / n : 128; for (let i = 0; i < q.length; i += 4) q[i] = q[i + 1] = q[i + 2] = Math.min(255, Math.max(18, (q[i] - m) * k + m * 1.12)); g.putImageData(d, 0, 0); }
  // 몸 크기 칸에는 보통 베타의 테두리를 겹쳐 얼마나 다른지 보이게 한다
  const sized = key => /^size:(1|2|G|dwarf)|^card:king/.test(key);
  function ruler(c, key, w, h, o) {
    if (!sized(key)) return c;
    const s = View.snap(sample(PLAIN.size), w, h, o), r = Math.max(1, Math.round(c.width / 112)), ring = document.createElement('canvas'); ring.width = c.width; ring.height = c.height;
    clear(ring, 'source-over', g => { for (const [x, y] of [[r, 0], [-r, 0], [0, r], [0, -r]]) g.drawImage(s, x, y); }); clear(ring, 'destination-out', g => { for (let i = 0; i < 4; i++) g.drawImage(s, 0, 0); });
    clear(ring, 'source-in', g => { g.fillStyle = '#2b2b2b'; g.fillRect(0, 0, c.width, c.height); }); return clear(c, 'source-over', g => g.drawImage(ring, 0, 0));
  }
  const zoomOf = key => ZOOM[key] || ZOOM[key.split(':')[0]];

  // ---------- 화면에 보이는 것부터 한 번에 하나씩 그린다 ----------
  // 메모리가 넉넉한 기기에서는 미리 그려 둔 것까지 들고 있는다(36MB). 아니면 24MB. dry: 화면에 붙이지 않고 미리 그리는 중
  const ROOMY = (navigator.deviceMemory || 0) >= 4; let dry = 0;
  const done = new Map(); let style = '', wait = [], busy = 0; const eyes = new Map();
  const shade = c => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#7fa5a6'; g.fillRect(0, 0, c.width, c.height); return c; };
  function fresh() { const v = View.style + (typeof PaintedBetta !== 'undefined' && PaintedBetta.wild && PaintedBetta.wild[View.style] || []).filter(Boolean).length + '/' + View.round; if (style !== v) { style = v; done.clear(); } }   // 야생 종의 그림이 더 오면 새로 그린다
  const copy = s => { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); return c; };
  function put(slot, c, w, h) { if (c.parentNode) c = copy(c); c.className = 'pic'; c.style.cssText = `width:100%;aspect-ratio:${w}/${h}`; slot.prepend(c); slot.job = null; }
  // 그림 자리. draw는 새 캔버스를 돌려준다. hide면 실루엣과 물음표
  // save: 늘 같은 견본이면 그리기 전에 폰에 남긴 그림(drawn.js)을 찾고, 없으면 그린 뒤 남긴다. save()가 거짓이면 아직 옷 그림이 안 온 것이라 남기지 않는다
  function slot(id, w, h, draw, hide, name, save) {
    fresh(); id += '|' + (hide ? 1 : 0); const own = id + '|' + w + 'x' + h; const e = el('div', { class: 'tank art' + (hide ? ' hid' : ''), role: 'img', 'aria-label': hide ? '아직 못 만난 모습' : name, style: `aspect-ratio:${w}/${h}` }, hide ? el('span', { 'aria-hidden': 'true' }, '?') : null);
    if (done.has(id)) { if (!dry) put(e, copy(done.get(id)), w, h); } else e.job = () => { const c = done.get(id) || draw(); if (!c.lost) { const k = copy(c); done.set(id, k); View.trim(done, ROOMY ? 9e6 : 6e6); if (save && save()) Drawn.put(own, k); } put(e, c, w, h); };   // 기억하는 것은 따로 한 장. 화면에 붙인 것을 기억하면 닫은 창이 통째로 남는다
    if (e.job && save && w < 300 && Drawn.has(own)) { const real = e.job, at = style, mine = dry; e.kept = 1; e.job = () => { e.job = null; Drawn.get(own).then(b => {   // 꺼내는 동안은 그릴 것이 없다. 못 꺼내면 그린다
      if (!b || at !== style) { if (b) b.close(); e.job = real; if (e.isConnected) { wait.push(e); go(); } return; } const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); b.close(); done.set(id, copy(c)); View.trim(done, ROOMY ? 9e6 : 6e6); if (!mine) put(e, c, w, h); }); }; }
    e.wide = w; e.again = () => { const old = e.querySelector('canvas.pic'), c = draw(); if (old) old.remove(); put(e, c, w, h); };
    return e;
  }
  // 못 만난 것은 색을 뺀 모양만 보여 준다. 모양이 같은 실루엣은 한 번만 그려 나눠 쓴다
  const FORM = ['tail', 'dbl', 'ear', 'size', 'snout', 'brow'];
  function shadow(f, w, h, o) {
    if (f.myth) return shade(copy(View.snap(f, w, h, o)));
    const t = Genes.traits(f), want = Object.fromEntries(FORM.filter(k => k in t).map(k => [k, t[k]])), id = 'form:' + JSON.stringify([want, w, h, o]);
    if (!done.has(id)) done.set(id, shade(copy(View.snap(make('form', want), w, h, o)))); return copy(done.get(id));
  }
  const dressed = f => { const k = suitName(f); return !k || !!suitArt(k, View.style); };
  const fish = (id, f, w, h, o, hide, name, mine) => slot(id, w, h, () => { if (hide) return shadow(f(), w, h, o); const mono = isGray(id) || SHAPE.test(id), it = /^finc:(?!match)/.test(id) ? plainBody({ ...f() }) : /^face:/.test(id) ? sameBody({ ...f() }) : f(), c = View.snap(it, w, h, o), k = o && o.zoom ? c : copy(c); return !mono ? sized(id) ? ruler(copy(c), id, w, h, o) : k : SHAPE.test(id) ? gray(k) : ruler(light(gray(k, DEEP.test(id)), id, it, w, h, o), id, w, h, o); }, hide, name, mine ? null : () => dressed(f()));
  const sameBody = f => { const lk = View.lookOf(f), G = [.45, .45, .45]; lk.irid = G; lk.pig = [.03, .03, .03]; lk.coat = [...lk.coat.slice(0, 4), ...G, 0, ...G, 0]; return f; };
  const plainBody = f => { const lk = View.lookOf(f); lk.pig = [.62, .62, .62]; lk.irid = [.72, .72, .72]; return f; };
  // 옷 그림이 아직 안 온 아이는 빈칸으로 두었다가 그림이 오면 그린다. 끝내 못 받으면 예전 그림으로 그린다
  const tardy = (e, key) => {
    const job = e.job; if (!job || e.kept || !/^(myth|wild):/.test(key)) return e; const k = suitName(sample(key)); if (!k || suitArt(k, View.style)) return e;
    e.job = () => { e.job = null; View.dress(sample(key)).then(() => { e.job = job; if (e.isConnected) { wait.push(e); go(); } }); }; return e;
  };
  const stamp = (key, hide, name, w = 112, h = 84) => tardy(fish(key + w, () => sample(key), w, h, zoomOf(key) ? { zoom: zoomOf(key), front: key === 'iris:odd' } : {}, hide, name), key);
  // 야생 종의 수컷과 암컷을 나란히. 암컷의 열쇠는 'wild:종:f'
  const couple = (key, name) => el('div', { class: 'wpair' }, [['m', '수컷'], ['f', '암컷']].map(([x, n]) => { const e = stamp(x === 'f' ? key + ':f' : key, false, `${name} ${n}`, 320, 176); e.append(el('span', { class: 'who' }, sexMark({ sex: x }), n)); return e; }));
  const card = (c, own, w = 160, h = 118) => (e => { if (own && own.sex && !/^book:/.test(own.id)) e.append(nameTag(own)); return e; })(fish('card:' + c.id + (own ? own.id : '') + w, () => own || sampleOf(c), w, h, CLOSE[c.id] ? { zoom: CLOSE[c.id], front: c.id === 'socks' } : {}, !own, c.name, own && !/^book:/.test(own.id)));
  // 진짜 비율로 나란히 보는 크기. 넓이 w가 15cm다
  const span = (k, hide, name, w = 270) => {
    const W = Math.round(w * Genes.CM[k] / 15), box = document.createElement('canvas'); let ratio = .5;
    const trim = c => { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let l = c.width, r = 0, t = c.height, b = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } box.width = r - l + 1; box.height = b - t + 1; box.getContext('2d').drawImage(c, -l, -t); ratio = box.height / box.width; return copy(box); };
    const e = slot('span:' + k, W, Math.round(W * ratio), () => { const c = trim(View.snap(sample('wild:' + k), 260, 190, { flare: .55, gill: 0 })); return hide ? shade(c) : c; }, hide, name), job = e.job, fit = () => { const c = e.querySelector('canvas'); if (c) e.style.aspectRatio = c.style.aspectRatio = c.width + '/' + c.height; };
    e.className = 'art span'; e.style.width = W + 'px'; if (job) e.job = () => { job(); fit(); }; else fit(); return tardy(e, 'wild:' + k);
  };
  const critter = (c, hide, w = 160, h = 118) => slot('life:' + c.id + w, w, h, () => { const d = Math.min(2, window.devicePixelRatio || 1), k = document.createElement('canvas'); k.width = w * d; k.height = h * d; const g = k.getContext('2d'); g.scale(d, d); g.translate(w / 2, h / 2); Scenes.critter(g, c.id, h * .84, { style: View.style, px: 2 }); return hide ? shade(k) : k; }, hide, c.name);
  function step() {
    busy = 0; const t = performance.now(); let e;                    // 한 장에 10ms까지는 이어서 그린다. 빠른 폰에서는 여러 칸이 한꺼번에 찬다
    do { while ((e = wait.shift()) && !(e.job && e.isConnected && e.near)); if (!e) return; try { e.job(); } catch (err) { e.job = null; console.warn(err); } } while (performance.now() - t < 10); go();
  }
  const go = () => { if (!busy && wait.length) busy = requestAnimationFrame(step); };
  // 창의 내용을 채운 뒤 부른다
  function watch(box) {
    // 창마다 따로 지켜본다. 위에 다른 창이 떠도 아래 창의 빈칸이 마저 그려진다
    for (const [b, x] of eyes) if (b === box || !b.isConnected) { x.disconnect(); eyes.delete(b); } wait = wait.filter(e => e.isConnected);
    const eye = new IntersectionObserver(L => { for (const x of L) { x.target.near = x.isIntersecting; if (x.isIntersecting && x.target.job && !wait.includes(x.target)) wait.push(x.target); } go(); }, { root: box, rootMargin: '260px 0px' });
    eyes.set(box, eye); const L = [...box.querySelectorAll('.art')].filter(e => e.job); if (L.length < 3 && L.every(e => e.wide >= 300)) for (const e of L) try { e.job(); } catch (err) { e.job = null; console.warn(err); }   // 한두 장뿐인 창(크게 보기)은 빈칸 없이 그려서 연다
    L.forEach(e => e.job && eye.observe(e));
  }
  // 집에서 쉬는 틈에 L(그림 자리를 만드는 함수들)을 하나씩 미리 그려 둔다. 도중에 야생 종의 그림이 더 와서 그려 둔 것이 비워지면 처음부터 다시 본다
  let round = 0; function ahead(later, L) {
    const my = ++round; let i = 0, at = null; const more = () => {
      if (my !== round) return; fresh(); if (at !== style) { at = style; i = 0; } const t = performance.now();
      while (i < L.length && performance.now() - t < 8) { dry = 1; try { let e = L[i++](); if (e && e.querySelector && !e.classList.contains('art')) e = e.querySelector('.art'); if (e && e.job) e.job(); } catch (err) { console.warn(err); } finally { dry = 0; } }
      if (i < L.length) later(more); }; Drawn.ready.then(() => { if (my === round) later(more); });   // 남긴 그림이 있는지 먼저 본다
  }
  // 그래픽 연결이 끊긴 동안 빈칸이 된 그림을 다시 그린다 (fishview.js)
  function mend(empty) { for (const e of document.querySelectorAll('.art')) { const c = e.again && e.querySelector('canvas.pic'); if (c && empty(c)) try { e.again(); } catch (err) {} } }
  return { ahead, ROOMY, slot, stamp, couple, card, span, critter, watch, mend, sample, sampleOf, want };
})();
