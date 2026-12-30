// 베타 엽서의 규칙: 베타 한 마리를 짧은 글자 묶음으로 적고 다시 읽는다. 화면을 모르므로 node에서도 돌아간다
// 사람이 쓴 글은 하나도 담지 않는다. 이름과 별명은 정해진 목록의 번호로만 적어서, 개인 정보나 나쁜 말이 오갈 길이 없다
// 목록과 자리(유전자, 이름, 별명)는 끝에만 더한다. 번호로 적기 때문이다
const Post = (() => {
  const HEAD = 'BETTA-', ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', VER = 1, STEP = [0, 3, 5, 9, 17], TEMPER = ['calm', 'curious', 'shy', 'brave', 'glut'];
  const ADJ = ['느긋한', '반짝이는', '졸린', '씩씩한', '다정한', '조용한', '배고픈', '용감한', '수줍은', '즐거운', '포근한', '엉뚱한', '부지런한', '꿈꾸는', '산뜻한', '동그란', '말랑한', '새침한', '따뜻한', '날쌘', '노래하는', '궁금한', '햇살같은', '비오는날', '촉촉한', '살랑대는', '푸른', '달콤한', '든든한', '신난', '차분한', '보송한'];
  const NOUN = ['조약돌', '물풀', '개구리', '달팽이', '연잎', '소금쟁이', '물방울', '수달', '조각배', '등불', '징검다리', '갈대', '오리', '반딧불', '찻잔', '우산', '구슬', '잠자리', '새우', '물레방아', '종이배', '솔방울', '단풍잎', '눈송이', '무지개', '별똥별', '거북이', '두루미', '도롱뇽', '물안개', '모래성', '나뭇잎'];
  const nick = w => `${ADJ[w[0]]} ${NOUN[w[1]]}`, hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, short = id => hash(id) & 0xffffff;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  class Out { constructor() { this.b = []; } put(v, n) { v = Math.round(v); if (!(v >= 0 && v < 2 ** n)) throw new Error('엽서에 적을 수 없는 값: ' + v + '/' + n); for (let i = n - 1; i >= 0; i--) this.b.push(Math.floor(v / 2 ** i) & 1); } }
  class In { constructor(b) { this.b = b; this.i = 0; } get(n) { if (this.i + n > this.b.length) throw new Error('짧은 엽서'); let v = 0; while (n--) v = v * 2 + this.b[this.i++]; return v; } }
  const sumOf = b => { let h = 2166136261; for (const x of b) h = Math.imul(h ^ x + 1, 16777619); return (h ^ h >>> 16) & 0xffff; };
  function seal(b) { b = [...b]; const s = sumOf(b); for (let i = 15; i >= 0; i--) b.push(s >> i & 1); while (b.length % 5) b.push(0); let t = ''; for (let i = 0; i < b.length; i += 5) t += ABC[b[i] * 16 + b[i + 1] * 8 + b[i + 2] * 4 + b[i + 3] * 2 + b[i + 4]]; return HEAD + ABC[t.length >> 5] + ABC[t.length & 31] + t; }
  // 대화 글 사이에 섞여 있어도, 줄이 나뉘어도 찾아 읽는다
  function unseal(text) {
    const s = String(text).toUpperCase(), at = s.lastIndexOf(HEAD); if (at < 0) return null; const t = s.slice(at + HEAD.length).replace(/[\s\u200b]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), n = ABC.indexOf(t[0]) * 32 + ABC.indexOf(t[1]), q = t.slice(2, 2 + n); if (n < 40 || q.length < n) return null;
    const b = []; for (const c of q) { const v = ABC.indexOf(c); if (v < 0) return null; for (let i = 4; i >= 0; i--) b.push(v >> i & 1); } return { b, code: HEAD + t.slice(0, 2 + n) };
  }

  const putPattern = (o, p) => { p.v.forEach(x => o.put(clamp(x, 0, 1) * 127, 7)); p.col.forEach(c => o.put(c < 0 ? 15 : c, 4)); }, getPattern = i => ({ v: Array.from({ length: 9 }, () => i.get(7) / 127), col: Array.from({ length: 3 }, () => { const c = i.get(4); if (c < 0) throw new Error('없는 색'); return c === 15 ? -1 : c; }) });
  const putMarks = (o, m) => { o.put(m ? 1 : 0, 1); ['color', 'swim', 'flare'].forEach(k => o.put(m ? Math.max(0, STEP.indexOf(m[k])) : 0, 3)); o.put(m && m.care ? 1 : 0, 1); }, getMarks = i => { const has = i.get(1), a = [i.get(3), i.get(3), i.get(3)], c = i.get(1); if (a.some(x => x > 4)) throw new Error('없는 점수'); return has ? { color: STEP[a[0]], swim: STEP[a[1]], flare: STEP[a[2]], care: c * 3 } : null; };
  // 놀이 기록: 놀이마다의 가장 좋은 점수(층, 점, 판). 새 놀이는 끝에만 더한다
  const GAMES = ['tower', 'foam', 'sort', 'trio', 'hunt', 'trick'];
  // o = { f, uid 보내는 사람의 번호, who [별명 번호 둘], name 이름 번호, marks 쇼 기록, nov 나만의 변이, best { 놀이: 점수 }, reply: { uid, fid, marks } }
  function write({ f, uid, who, name, marks, nov, both, reply, best }) {
    const o = new Out(), L = Genes.LOCI, at = (k, id) => Math.max(0, L[k].a.findIndex(x => x[0] === id)); Genes.fill(f);
    const kin = f.kin ? Genes.KIN.map(([k]) => f.kin[k] || 0) : null; const small = Genes.dwarf(f), ear = small || f.ear != null && Genes.traits(f).ear === 'd'; o.put(small ? VER + 3 : ear ? VER + 2 : kin ? VER + 1 : VER, 4); o.put(reply ? 1 : 0, 2); o.put(uid, 24); o.put(short(f.id), 24); o.put(who[0], 5); o.put(who[1], 5); o.put(f.sex === 'm' ? 1 : 0, 1); o.put(Math.max(0, TEMPER.indexOf(f.temper)), 3); o.put(name, 6); o.put(clamp(f.gen || 0, 0, 255), 8); o.put(clamp(f.seed || 0, 0, 100) * 163, 14); o.put(clamp(f.fin, 0, 1) * 255, 8); o.put(clamp(f.tint, 0, 1) * 255, 8);
    o.put(Genes.KEYS.length, 6); for (const k of Genes.KEYS) for (const id of k === 'finp' && Genes.duoOf(...f.g.finp) ? (q => f.finp0 ? q : q.reverse())([...f.g.finp].sort((a, b) => Genes.order(k).indexOf(a) - Genes.order(k).indexOf(b))) : f.g[k]) { const n = at(k, id); o.put(k === 'finp' && n >= 9 ? n + 1 : n, 4); } o.put(f.tail0 ? at('tail', f.tail0) + 1 : 0, 4);
    o.put(f.pt.seed, 27); putPattern(o, f.pt); const w = f.x && f.x.wild || [0, 0]; o.put(w[0] ? 1 : 0, 1); o.put(w[1] ? 1 : 0, 1);
    o.put(nov ? 1 : 0, 1); if (nov) { o.put(both ? 1 : 0, 1); o.put(nov.pat ? at('pat', nov.pat) + 1 : 0, 4); putPattern(o, nov); for (const k of ['len', 'spread', 'fins']) o.put(clamp(nov[k], .5, 1.5) * 255 - 127.5, 8); o.put(nov.dom ? 1 : 0, 1); o.put(nov.word[0], 4); o.put(nov.word[1], 3); }
    putMarks(o, marks); if (reply) { o.put(reply.uid, 24); o.put(reply.fid, 24); putMarks(o, reply.marks); } o.put(GAMES.length, 4); for (const k of GAMES) o.put(clamp(Math.floor((best || {})[k] || 0), 0, 16383), 14); if (kin || ear) { const K = [...kin || []]; while (K.length && !K[K.length - 1]) K.pop(); o.put(Math.min(15, K.length), 4); if (K.length > 14) o.put(K.length, 6); K.forEach(n => o.put(n, 5)); } if (ear) o.put(Math.min(31, Math.floor(Genes.earOf(f) * 32)), 5); if (small) o.put(Math.floor(Genes.bulkOf(f) * 32), 5); return seal(o.b);   // 야생 종의 피가 있는 아이만 새 판(2)으로 적는다. 나머지 엽서는 예전 앱에서도 열린다
  }
  function read(text) {
    const u = unseal(text); if (!u) return null;
    try {
      const i = new In(u.b), ver = i.get(4); if (ver < VER || ver > VER + 3) return { newer: ver > VER }; const kind = i.get(2), uid = i.get(24), fid = i.get(24), who = [i.get(5), i.get(5)], sex = i.get(1) ? 'm' : 'f', temper = TEMPER[i.get(3)], name = i.get(6), gen = i.get(8), seed = i.get(14) / 163, fin = i.get(8) / 255, tint = i.get(8) / 255, g = {}, n = i.get(6);
      for (let q = 0; q < n; q++) { const k = Genes.KEYS[q], a = [i.get(4), i.get(4)]; if (!k) continue; if (k === 'finp') a.forEach((x, j) => { if (x >= 9) a[j] = x === 9 ? 3 : x - 1; }); if (a.some(x => !Genes.LOCI[k].a[x])) return { newer: true }; /* 9는 잠깐 유전자이던 블루림. 테두리로 읽는다. 그래서 별꼬리부터는 엽서에 하나 큰 번호로 적는다 */ g[k] = a.map(x => Genes.LOCI[k].a[x][0]); }
      const t0 = i.get(4), ps = i.get(27), pt = { seed: ps, ...getPattern(i) }, wild = [i.get(1), i.get(1)].map(x => x ? 'moss' : 0); let nov = null, both = 0;
      if (t0 > Genes.LOCI.tail.a.length) return { newer: true };
      if (i.get(1)) { both = i.get(1); const p = i.get(4); if (p > Genes.LOCI.pat.a.length) return { newer: true }; nov = { pat: p ? Genes.LOCI.pat.a[p - 1][0] : '', ...getPattern(i) }; for (const k of ['len', 'spread', 'fins']) nov[k] = (i.get(8) + 127.5) / 255; nov.dom = !!i.get(1); nov.word = [i.get(4), i.get(3)]; }
      const marks = getMarks(i), reply = kind === 1 ? { uid: i.get(24), fid: i.get(24), marks: getMarks(i) } : null, best = {}, N = i.get(4); for (let q = 0; q < N; q++) { const v = i.get(14); if (GAMES[q] && v) best[GAMES[q]] = v; } const kin = {}; if (ver > VER) { let N = i.get(4); if (N === 15) N = i.get(6); if (N > Genes.KIN.length) return { newer: true }; for (let q = 0; q < N; q++) { const v = i.get(5); if (v > 16) return null; if (v) kin[Genes.KIN[q][0]] = v; } } const ear = ver > VER + 1 ? (i.get(5) + .5) / 32 : null, bulk = ver > VER + 2 ? (i.get(5) + .5) / 32 : null; const end = i.i, sum = i.get(16); if (sum !== sumOf(u.b.slice(0, end)) || !temper || u.b.length - i.i > 4) return null;
      const f = Genes.fill({ id: 'p' + uid.toString(36) + '-' + fid.toString(36), g, sex, seed, fin, tint, pt }); if (Object.keys(kin).length) f.kin = kin; if (ear != null) f.ear = ear; if (bulk != null) f.bulk = bulk; if (t0) f.tail0 = Genes.LOCI.tail.a[t0 - 1][0]; if (Genes.duoOf(...g.finp || []) && Genes.over('finp', ...g.finp) === g.finp[0]) f.finp0 = g.finp[0];   // 섞이는 무늬는 숨은 쪽을 먼저 적는다. 보이는 쪽이 먼저면 섞이기 전부터 있던 아이
      return { code: u.code, uid, fid, who, f, temper, name, gen, wild, nov, both, marks, reply, best };
    } catch (e) { return null; }
  }
  // 쇼에 나간 적이 없는 아이의 점수: 엽서에 적힌 번호로 정해져서 누가 열어도 같다
  const guess = (uid, fid) => { const r = k => hash(k + uid + '.' + fid) % 1000 / 1000, roll = k => STEP[r(k) < .15 ? 0 : r(k) < .5 ? 1 : r(k) < .85 ? 2 : 3]; return { color: roll('c'), swim: roll('s'), flare: roll('f'), care: 0 }; };
  const total = m => m.color + m.swim + m.flare + m.care;
  return { HEAD, GAMES, ADJ, NOUN, STEP, nick, hash, short, write, read, guess, total };
})();
if (typeof module !== 'undefined') module.exports = Post;
