// 글 대신 그림으로 보여 주는 도구: 그림 단추, 해와 달 시계, 손가락 안내, 베타의 말풍선, 유리의 이끼, 형질 그림, 등불 목표
// 그림 단추에는 aria-label로 이름을 남겨, 화면 읽기로도 쓸 수 있게 한다
const Easy = (() => {
  const S = () => Core.S, SUN = ['dawn', 'noon', 'dusk', 'moon'], vh = t => el('span', { class: 'vh' }, t);
  const known = k => S().tips['z' + k], learned = k => { if (S() && !known(k)) { S().tips['z' + k] = 1; Core.save(); } };

  // ---------- 그림 단추 ----------
  // ic는 그림 이름(ui.css의 .p-이름)이나 요소. badge는 오른쪽 위의 짧은 숫자
  function tile(ic, name, fn, { dot, badge, full, on, off } = {}) {
    return el('button', { type: 'button', class: 'tile' + (off ? ' off' : ''), 'aria-label': full || name, 'aria-pressed': on == null ? null : String(!!on), onclick: () => { Sound.tap(); fn(); } }, el('span', { class: 'face' }, typeof ic === 'string' ? pict(ic) : ic, badge != null ? el('b', { class: 'badge' }, badge) : null, dot ? el('i', { class: 'dot' }) : null), name ? el('span', { class: 'nm' }, name) : null);
  }
  const tiles = (...L) => { L = L.flat(3).filter(Boolean); return L.length ? el('div', { class: 'tiles' }, L) : null; };
  // 예전 메뉴 줄의 제목 -> 그림과 짧은 이름
  const SHORT = [['카드 재료', 'card', '카드 재료'], ['어항 전시회', 'tank', '전시회'], ['수초 사기', 'plant', '수초'], ['포기 나누기', 'cutting', '포기 나누기'], ['푹 쉬는 어항', 'tank', '푹 쉬는 어항'], ['어항 방', 'tank', '어항'], ['쉬어 가는 손님', 'adopt', '손님'], ['공부하기', 'study', '공부'], ['건강 수첩', 'health', '건강'], ['도감', 'book', '도감'], ['안부 편지', 'mail', '편지'], ['친구 베타', 'family', '친구'], ['우리집 베타 초대하기', 'invite', '초대'], ['지난해 이야기', 'star', '지난해'], ['집 꾸미기', 'nook', '집 꾸미기'], ['집 증축', 'home', '증축'], ['내 캐릭터', 'hero', '내 캐릭터'], ['재료와 장식', 'bag', '가방'], ['난이도 조절', 'level', '난이도'], ['설정과 백업', 'gear', '설정'],
    ['베타 쇼', 'show', '베타 쇼'], ['솔이와 겨루기', 'vigor', '솔이'], ['마을 사람들', 'gift', '이웃'], ['마을 가꾸기', 'plant', '마을 가꾸기'], ['분수에 동전 던지기', 'water', '분수'], ['마을 일 돕기', 'care', '돕기'], ['재료 기부하기', 'bag', '재료 기부'],
    ['분양하기', 'adopt', '분양'], ['새 식구 맞이하기', 'gift', '새 식구'], ['상인의 주문', 'note', '상인 주문'], ['돌봄 용품', 'health', '돌봄 용품'], ['먹이와 영양제', 'feed', '먹이'], ['장식 사기', 'plant', '장식 사기'], ['장식 만들기', 'bag', '장식 만들기'], ['남는 물건 팔기', 'coin', '물건 팔기'], ['어항과 축양장', 'tank', '어항'], ['유전자 검사', 'dna', '유전자 검사'], ['모험 기록', 'fry', '모험 기록'], ['이야기하기', 'talk', '이야기'], ['나가기', 'village', '나가기']];
  function menu(title, sub, fn) {                                 // go(제목, 설명, 할 일) 모양의 옛 부름을 그림 단추로 바꾼다
    const r = SHORT.find(x => title.startsWith(x[0])) || [0, 'star', title.split(' ·')[0]], days = /(\d+)일/.exec(sub || '');
    return tile(r[1], r[2], fn, { full: sub ? `${title}. ${sub}` : title, dot: / · |돌봐|오늘 열려|처음 놀면|있는 사람이/.test(title + (sub || '').replace(/^[^·]*· 돌아온.*/, '')) && !/^(어항 방|솔이)/.test(title), badge: days && /^(베타 쇼|솔이|.*축제)/.test(title) ? days[1] + '일' : null });
  }

  // ---------- 시계 ----------
  function clock(big) { const s = S(); return el('span', { class: 'suns' + (big ? ' big' : ''), role: 'img', 'aria-label': Core.SLOTS[s.slot] }, Core.SLOTS.map((_, i) => el('i', { class: `pict p-${SUN[i] || 'noon'}${i === s.slot ? ' now' : i < s.slot ? ' past' : ''}`, 'aria-hidden': 'true' }))); }
  const date = () => { const n = Core.yearDay(), k = Core.season(); return el('span', { class: 'date q' + k }, el('small', {}, Core.SEASONS[k]), el('b', {}, (n - 1) % 14 + 1)); };

  // ---------- 손가락 안내 ----------
  // kind: tap 톡 누르기, rub 문지르기, drag 누른 채 움직이기. to는 단추 요소나 화면 비율 [x, y]
  let aim = null, handWait = 0;
  function hand(to, kind = 'tap') {
    const box = $('#ui'); aim = null; clearTimeout(handWait); box.querySelectorAll('.hand').forEach(h => h.remove()); if (!to) return null; const h = el('i', { class: 'hand pict p-hand ' + kind, 'aria-hidden': 'true' });
    if (to instanceof Element && !box.contains(to)) return null;
    if (to instanceof Element && to.classList.contains('need')) { to.append(h); return h; }
    if (to instanceof Element) { h.style.visibility = 'hidden'; box.append(h); const look = () => { if (!h.isConnected || !to.isConnected) return; let on = ready(to); if (on) { put(h, box, to); on = !hidden(h); } h.style.visibility = on ? '' : 'hidden'; aim = on && kind === 'tap' ? { h, to } : null; handWait = setTimeout(look, 120); }; handWait = setTimeout(look, 30); return h; }   // 가리킬 단추가 다 나타나 멈춘 뒤에 손이 나오고, 창, 할머니 말씀, 알림이 나와 있는 동안에는 비켜 준다
    put(h, box, to); box.append(h); return h;
  }
  // 단추가 보이는가: 창에 가리지 않고, 할머니가 말하는 중이 아니고, 나타나거나 옮겨 가는 중이 아니다. 끝없이 되풀이되는 움직임은 세지 않는다
  function ready(to) {
    if (sheets.length) return false; if (typeof Teach !== 'undefined') { Teach.look(); if (Teach.pop) return false; } for (let e = to; e && e.id !== 'app'; e = e.parentElement) { const c = getComputedStyle(e); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < .9) return false; if (e.getAnimations && e.getAnimations().some(a => a.effect && a.effect.getComputedTiming().endTime !== Infinity && (a.playState === 'running' || a.playState === 'paused' && !a.animationName))) return false; }
    return true;
  }
  // 알림 글과 겹치면 알림이 사라진 뒤에
  const hidden = h => { const a = h.getBoundingClientRect(); return [...$('#toasts').children].some(t => { const b = t.getBoundingClientRect(); return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }); };
  function put(h, box, to) {
    const u = box.getBoundingClientRect(), r = to instanceof Element ? to.getBoundingClientRect() : null, x = r ? r.left - u.left + r.width / 2 : to[0] * u.width, y = r ? r.top - u.top + r.height * .55 : to[1] * u.height, up = r && y > u.height - 90, under = r && !up && r.height < 110 && to.querySelector('small,.nm,.t') ? Math.max(r.bottom, ...[...to.querySelectorAll('small,.nm,.t')].map(t => t.getBoundingClientRect().bottom)) - u.top - 5 : 0;   // 이름이 있는 단추는 아래에서 가리켜 글을 가리지 않는다
    if (up) h.classList.add('down'); h.style.left = Math.min(u.width - 34, x) + 'px'; h.style.top = (up ? r.top - u.top + 6 : under || y) + 'px';
  }
  addEventListener('click', e => {
    if (!aim || !e.isTrusted || !aim.h.isConnected || !aim.to.isConnected || sheets.length || aim.to.contains(e.target)) return; const r = aim.h.getBoundingClientRect(); if (Math.abs(e.clientX - r.left - r.width / 2) > 18 || e.clientY < r.top || e.clientY > r.bottom) return;
    e.stopPropagation(); e.preventDefault(); aim.to.click();
  }, true);
  // 창 안의 단추를 가리키는 손가락
  const poke = to => { to.append(el('i', { class: 'hand pict p-hand tap in', 'aria-hidden': 'true' })); return to; };

  // ---------- 어항 속의 부름 ----------
  // 베타 머리 위의 말풍선. 바라는 것이 그림으로 보이고, 누르면 바로 한다
  function need(ic, label, fn) {
    const b = el('button', { type: 'button', class: 'need', 'aria-label': label, onclick: () => { Sound.pop(); fn(); } }, pict(ic)); let x = null, y = 0, under = false;   // under: 수면에 올라와 있으면 이름 줄과 얼굴을 가리지 않게 배 밑에 뜬다
    const step = () => { if (!b.isConnected) return; requestAnimationFrame(step); const m = window.stage && stage.me; if (!m || stage.paused) return; const w = stage.w, h = stage.h, low = ($('#ui .name') ? $('#ui .tray') ? 230 : 172 : 120), tx = Math.max(40, Math.min(w - 40, m.x - stage.cam[0] + m.face * w * .1)), y0 = stage.y0 || 0, top = y0 ? y0 + h * Decorate.TANK.rim + 62 : low, above = Math.min(h - 170, m.y - stage.cam[1] - w * .16) + y0; if (y0) under = above < top + (under ? 24 : 0); b.classList.toggle('under', under); const ty = under ? above + w * .3 + 58 : Math.max(top, above); if (x == null) { x = tx; y = ty; } x += (tx - x) * .12; y += (ty - y) * .12; b.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`; };
    requestAnimationFrame(step); return b;
  }
  // 유리에 낀 이끼. 손을 대면 그 자리에서부터 닦는다
  function algae(fn) {
    Rinse.warm(); return [['l', 3], ['r', 8]].map(([side, seed]) => el('button', { type: 'button', class: 'moss ' + side, 'aria-label': '이끼 닦기 (물갈이)', onpointerdown: e => { e.preventDefault(); fn(e); }, onclick: e => { if (!e.detail) fn(); } }, Rinse.patch(110, seed)));
  }
  // 위쪽의 작은 막대. 얼마나 했는지만 보인다
  function gauge(ic, label, end) { const bar = el('i', {}), box = el('span', { class: 'gauge', role: 'progressbar', 'aria-label': label }, pict(ic), el('span', { class: 'meter' }, bar), end ? pict(end) : null); return { box, set(p) { bar.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; box.setAttribute('aria-valuenow', Math.round(p * 100)); } }; }
  // 베타에게서 떠오르는 하트
  function hearts(n = 5) {
    const m = window.stage && stage.me; if (!m) return; const x = Math.max(30, Math.min(stage.w - 30, m.x - stage.cam[0])), y = m.y - stage.cam[1] + (stage.y0 || 0);
    for (let i = 0; i < n; i++) { const h = el('i', { class: 'heartup', style: `left:${x + (i - (n - 1) / 2) * 17}px;top:${y - 26}px;animation-delay:${i * .09}s` }, icon('heart')); $('#toasts').parentNode.append(h); setTimeout(() => h.remove(), 1700); }
  }
  // 그림과 짧은 글로 된 알림
  const tell = (ic, text, long, ms) => toast(el('span', { class: 'tell' }, [].concat(ic).map(pict), text ? el('b', {}, text) : null, long ? vh(long) : null), ms);
  const pips = (n, all, ic) => el('span', { class: 'pips', role: 'img', 'aria-label': `${n} / ${all}` }, Array.from({ length: all }, (_, i) => ic ? el('i', { class: 'pict p-' + ic + (i < n ? '' : ' no') }) : el('i', { class: 'pip' + (i < n ? ' on' : '') })));
  const love = f => { const n = Math.min(5, f.love / 12); return el('span', { class: 'love', role: 'img', 'aria-label': `친밀도 ${f.love}` }, [0, 1, 2, 3, 4].map(i => el('i', { style: `--v:${Math.round((n - i >= 1 ? 1 : Math.max(0, n - i) * .8) * 100)}%` }, icon('heart'), icon('heart')))); };

  // ---------- 형질 그림 ----------
  // 유전자 자리 k의 모습 v. 그린 뒤에는 BookArt.watch(창.box)를 부른다
  const PLAINLY = { tail: v => ({ tail: v }), pig: v => ({ pig: v }), dbl: v => ({ dbl: v }), bl: v => ({ bl: v, si: 2 }), si: v => ({ si: v, bl: 1 }), met: v => ({ met: v, si: 2 }) };   // 다른 자리를 함께 바꿔야 보이는 것
  const trait = (k, v, w = 84, h = 62) => { if (See.PART[k]) return See.art(k, v, w, h); const t = PLAINLY[k]; if (!t) return BookArt.stamp(k + ':' + v, false, Genes.seen(k, v), w, h); const c = { id: 't:' + k + v, name: called(k, v), need: t(v) }; return BookArt.card(c, BookArt.sampleOf(c), w, h); };
  const called = (k, v) => See.PART[k] ? See.label(k, v) : k === 'si' ? ['비늘빛 없음', '비늘빛 절반', '비늘빛 가득'][v] || Genes.seen(k, v) : Genes.seen(k, v);
  // 그림 한 칸: 형질, 이름, 구석의 표시
  const chip = (k, v, mark, fn, on) => el(fn ? 'button' : 'div', { class: 'trait', type: fn ? 'button' : null, 'aria-pressed': on == null ? null : String(on), onclick: fn ? () => { Sound.tap(); fn(); } : null }, trait(k, v), el('span', { class: 'nm' }, called(k, v)), mark == null ? null : el('b', { class: 'badge' + (mark === '?' ? ' q' : '') }, mark));
  const wants = need => Object.entries(need).flatMap(([k, v]) => [].concat(v).map(x => k === 'tail' ? Alike.link(chip(k, x), x, 1) : chip(k, x)));

  // 얻은 것 한 칸(단추가 아님): 그림, 이름, 구석의 숫자. 차례로 톡톡 나타난다
  const loot = (ic, name, badge, i = 0) => el('div', { class: 'tile loot', style: `animation-delay:${Math.min(i, 9) * .09}s` }, el('span', { class: 'face' }, typeof ic === 'string' ? pict(ic) : ic, badge != null ? el('b', { class: 'badge' }, badge) : null), name ? el('span', { class: 'nm' }, name) : null);

  // 주민 얼굴 하나
  const face = (id, w = 56) => { const c = World.portrait(id, '').firstChild; c.style.cssText = `width:${w}px;height:${Math.round(w / .9)}px;flex:none`; return c; };
  // 장식 그림. 처음 쓰는 장식은 그림 파일이 늦게 와서 비어 보이므로 잠시 뒤 다시 그린다
  // 가게 카드의 장식 그림. 카드의 사는 단추 말고 어디를 눌러도 크게 보는 창이 열린다
  const goods = (d, n) => el('button', { type: 'button', class: 'peek', 'aria-label': `${d.name} 크게 보기` }, decor(d.id, n), el('i', { class: 'zoom' }, pict('loupe')));
  const peeks = (d, chip, acts) => ({ onclick: e => { if (!e.target.closest('.btn')) { Sound.tap(); peek(d, chip, acts); } } });
  // 크게 보는 창: 큰 그림과 세 모습. 하나를 골라 사는 것으로 보이지 않게, 셋을 나란히 두고 마음대로 바꾼다고 말한다. acts는 [단추 글, 할 일, 단추 모양]
  function peek(d, chip, [say, buy, cls]) {
    const L = looksOf(d), id = v => d.id + (v ? '~' + v : ''), big = el('div', { class: 'peekbig' }), show = v => big.replaceChildren(decor(id(v), innerHeight < 640 ? 120 : 200)); show('');
    const p = sheet(d.name, [big,
      L ? el('div', { class: 'note peeks' }, el('b', {}, '세 모습으로 마음대로 바꿔 놓아요'), el('div', { class: 'peek3', role: 'group', 'aria-label': '세 가지 모습' }, L.map(([v, t]) => el('button', { type: 'button', 'aria-label': `${t} 모습 크게 보기`, onclick: () => { Sound.tap(); show(v); } }, decor(id(v), 76), el('small', {}, t))))) : null, el('p', { class: 'center' }, d.text), chip ? el('div', { class: 'peekchip' }, chip) : null], { foot: [btn(say, () => { if (buy()) p.close(); }, 'wide ' + cls)] }); return p;
  }
  const decor = (id, n) => World.pic(id, n);                      // 그림이 늦게 와도 스스로 다시 그린다
  // 접어 둔 글. 궁금한 사람만 연다
  const fold = (t, ...L) => { const d = more(...L); d.firstChild.textContent = t; return d; };
  const more = (...L) => el('details', { class: 'pmore' }, el('summary', {}, '알아보기'), L.flat().filter(Boolean).map(t => typeof t === 'string' ? el('p', {}, t) : t));
  // 품종 하나: 완성된 모습과 필요한 형질. 내 베타 가운데 가장 가까운 아이가 가진 형질에는 표시가 붙는다
  function nearest(need) { const K = Object.entries(need), n = f => K.filter(([k, v]) => Core.matches(f, { [k]: v })).length, f = S().fish.filter(f => !f.family).sort((a, b) => n(b) - n(a))[0]; return { f, n: f ? n(f) : 0, all: K.length }; }
  // 아직 없는 품종 카드: 이런 새끼를 낳으면(특징) 이 카드를 얻는다(그림자)
  function wish(b) {
    const { f } = nearest(b.need), N = Object.entries(b.need).filter(x => !loose(x)), like = Genes.traits(BookArt.sampleOf(b)); return el('div', { class: 'note wish', role: 'group', 'aria-label': `귀띔. 아직 없는 카드 ${b.name}. ${Book.needText(b.need)} 새끼를 낳으면 얻어요` }, el('b', {}, `귀띔 : 이런 새끼를 낳으면 '${b.name}' 카드를 얻어요`),
      el('div', { class: 'way', style: `grid-template-columns:repeat(${N.length},minmax(0,1fr)) 24px minmax(0,1.35fr)` }, N.map(([k, v]) => { const have = f && Core.matches(f, { [k]: v }); return chip(k, have ? Genes.traits(f)[k] : like[k]); }), icon('right'), el('div', { class: 'tile' }, el('span', { class: 'face' }, BookArt.card(b, null, 112, 84), GeneMap.isNew()), el('small', {}, b.name))), Object.entries(b.need).filter(loose).map(x => oneOf(x, f)), seen(b));
  }
  // 여럿 가운데 하나면 되는 무늬와 지느러미 색은 그림 한 칸으로 보이면 오해하니 한 줄 글로 적는다. 이러면 안 되는 것(흐린 색, 얼룩 지느러미)은 모아서 한 줄로 적는다
  const LOOSE = ['pat', 'finc', 'finp'], PLAIN = { finp: ['solid', '없음'], body: ['solid', '비치지 않게'] }, plainly = (k, v) => PLAIN[k] && PLAIN[k][0] === v ? PLAIN[k][1] : '';
  const BANDS = { edge: '테두리', fly: '버터플라이', ray: '부챗살' };
  function avoid([k, v]) {                                        // 안 되는 것의 이름들. 그렇게 적을 자리가 아니면 null
    const V = [].concat(v), no = x => !V.includes(x);
    if (k === 'tone' && V.includes('n')) return [no('pale') ? '흐린 색' : no('milk') ? '뿌연 색' : '', no('deep') ? '어두운 색' : ''].filter(Boolean);
    if (k === 'face' && v === 'n') return ['색이 다른 얼굴']; if (k === 'met' && v === 'n') return ['금속빛'];
    if (k === 'finp' && V.length > 2 && V.includes('solid')) return [...Object.keys(BANDS).filter(no).map(x => BANDS[x] + ' 지느러미'), '얼룩 지느러미'];
    if (k === 'pig' && V.length > 4) return Genes.LOCI.pig.a.filter(x => no(x[0])).map(x => x[1] + ' 몸');
    return null;
  }
  const loose = x => plainly(...x) || avoid(x) || Array.isArray(x[1]) && LOOSE.includes(x[0]);
  const seen = (b, f) => { const L = [...Object.entries(b.need).flatMap(x => avoid(x) || []), ...Object.entries(b.not || {}).map(([k, v]) => Genes.nameOf(k, v))]; return [b.tip ? el('p', { class: 'center muted' }, `지느러미 끝 빛깔 : ${{ black: '까망', white: '하양', blue: '파랑', red: '빨강' }[b.tip]}`) : null, b.shown ? el('p', { class: 'center muted' }, `${b.shown[0][0] === 'kinds' ? '보이는 빛깔' : '몸 빛깔'}${f && Core.matches(f, b.need) && !Genes.fits(f, b) ? '만 남았어요' : ''} : ${b.shown[0][2]}`) : null, L.length ? el('p', { class: 'center muted' }, `이러면 안 돼요 : ${L.join(', ')}`) : null]; };
  const oneOf = ([k, v], f) => avoid([k, v]) ? null : el('p', { class: 'center muted' }, `${{ pat: '몸 무늬', finp: '지느러미 무늬', finc: '지느러미 색', body: '몸' }[k]} : ${plainly(k, v) || v.map(x => Genes.nameOf(k, x)).join(', ')}${f && Core.matches(f, { [k]: v }) ? ' ✓' : ''}`);
  function breed(b) {
    const { f } = nearest(b.need), like = Genes.traits(BookArt.sampleOf(b)); return el('div', { class: 'note goalbox' }, el('div', { class: 'tank' }, BookArt.card(b, BookArt.sampleOf(b), 200, 120)), el('b', {}, b.name), el('div', { class: 'traits' }, Object.entries(b.need).filter(x => !loose(x)).map(([k, v]) => { const have = f && Core.matches(f, { [k]: v }), x = have ? Genes.traits(f)[k] : like[k]; if (have && k === 'met' && v === 'n' && 'bl' in b.need) return null; const c = TraitPic.chip(k, v, b.need, have ? '✓' : null) || chip(k, x, have ? '✓' : null); return k === 'tail' ? Alike.link(c, x, 1) : c; })), ...Object.entries(b.need).filter(loose).map(x => oneOf(x, f)), seen(b, f), vh(Book.needText(b.need)));
  }

  // ---------- 등불 목표 ----------
  // 집에 있는 아이로 더 채울 수 있으면 누구를 놓을지. inn: 새로 놓을 아이, out: 내릴 아이
  function springMove() {
    const s = S(), L = s.stand.map(x => x && Core.byId(x.id)).filter(f => f && s.fish.includes(f)), b = Core.springPlan(); if (b.n <= Core.springOf().n) return null;
    const inn = b.L.filter(f => !L.includes(f)), out = L.filter(f => !b.L.includes(f)), full = L.length + inn.length > 3, end = b.n >= 3 ? '켤 수 있어요' : '더 채워져요', N = inn.map(nameOfFish);
    return { L: b.L, inn, out, say: N.length > 2 ? `집에 있는 아이들로 ${end}` : `${full && out.length === 1 ? `${nameOfFish(out[0])} 대신 ` : ''}${N.length > 1 ? josa(N[0], '과', '와') + ' ' : ''}${josa(N[N.length - 1], '을', '를')} 놓으면 ${end}` };
  }
  // 봄 등불의 두 조건을 하나씩. 채운 것은 체크, 모자란 것은 빈 칸
  const needRow = (pic, t, v, n) => el('div', { class: 'lampneed' + (v >= n ? ' ok' : ''), role: 'img', 'aria-label': `${t}. ${v} / ${n}` }, el('i', { class: 'tick', 'aria-hidden': 'true' }, v >= n ? icon('check') : null), pic, el('span', { class: 'grow' }, t), el('b', {}, `${v}/${n}`));
  function springCheck() {
    const c = Core.springOf(); return el('div', { class: 'lampneeds' }, needRow(TraitPic.icon('tail', 'half'), '서로 다른 꼬리 셋', c.tails, 3), needRow(pict('home'), `집에서 태어난 아이 ${c.own > 1 ? '둘' : '하나'}`, c.kids, c.own));
  }
  // 베타 카드에 붙는 두 가지: 꼬리 이름과 집에서 태어난 아이인지. mates: 먼저 놓인 아이들. 같은 꼬리면 누구와 같은지 말한다
  function springTag(f, mates = [], more = null) {
    if (f.family) return el('span', { class: 'lamptag' }, el('span', { class: 'nolamp' }, '등불에는 세지 않아요')); const t = Genes.traits(f).tail, same = mates.find(x => x && x !== f && !x.family && Genes.traits(x).tail === t);
    return el('span', { class: 'lamptag' }, el('span', {}, TraitPic.icon('tail', t), Genes.nameOf('tail', t)), same ? el('span', { class: 'same' }, `${josa(nameOfFish(same), '과', '와')} 같은 꼬리`) : null, f.parents ? el('span', {}, pict('home'), '집에서 태어남') : el('span', { class: 'nolamp' }, '데려온 아이'), more ? el('span', { class: 'nolamp' }, more) : null);
  }
  const springSay = g => { if (g.at() >= g.n) return '다 모였어요! 손님을 맞지 않아도 켜져요'; const go = springMove(); if (go) return go.say; if (S().fish.some(f => f.parents)) {   // 첫 새끼를 본 뒤에는 규칙 대신 우리 집에 모자란 것을 말한다
      const x = Core.giftDue() ? null : springHope(); if (x) return `${josa(nameOfFish(x.m), '과', '와')} ${nameOfFish(x.f)}의 새끼로 채울 수 있어요`;
      const L = Core.bestStand(S().fish).L, tails = 3 - L.length, kids = (g.own === '한' ? 1 : 2) - L.filter(f => f.parents).length, far = L.filter(f => !f.parents).map(f => Genes.nameOf('tail', Genes.traits(f).tail));
      if (tails > 0) return `다른 꼬리 ${tails > 1 ? '둘' : '하나'}이 더 필요해요. ${Core.giftDue() ? '할머니의 새 식구를 맞아 보세요' : '모험에서 만나거나 새끼에게서 찾아요'}`.replace('하나이', '하나가');
      if (kids > 0 && far.length) return `집에서 태어난 ${far.map((n, i) => josa(n, ...(i < far.length - 1 ? ['이나', '나'] : ['이', '가']))).join(' ')} ${kids > 1 ? '둘 더 ' : ''}필요해요`;
    }
    return '새끼가 태어나면 진열대에 함께 놓아 봐요'; };
  // 달력의 등불에서 바로 다음 걸음으로
  const lampGo = (at, box) => { if (at ? Core.lampNow() !== at : !Core.springOpen()) return null; const st = !at && (springMove() || !S().fish.some(f => f.parents)) ? { say: '진열대에 놓기', fn: World.toStand } : at ? wildStep() : springStep(); return st ? btn(st.say, () => { sheets.slice().forEach(p => p.close()); st.fn(); }, !at && Core.springOf().n < 3 && Core.springPlan().n >= 3 ? 'wide' : 'sub wide') : S().nursery ? el('p', { class: 'muted center' }, '새끼가 자라는 중이에요') : null; };
  const slotPic = f => el('div', { class: 'trait' }, f ? el('div', { class: 'tank' }, View.picture(f, 84, 62)) : el('div', { class: 'tank none' }, '?'));
  function goalArt(i) {
    const s = S(), g = Core.GOALS[i], n = Math.min(g.at(), g.n);
    if (i === 0) { const seen = {}, L = s.stand.filter(Boolean).map(x => Core.byId(x.id)).filter(f => f && !f.family && !seen[Genes.traits(f).tail] && (seen[Genes.traits(f).tail] = 1)); return [el('div', { class: 'traits' }, [0, 1, 2].map(j => slotPic(L[j]))), springCheck(), el('p', { class: 'center' }, springSay(g))]; }
    if (i === 1) return [el('div', { class: 'traits' }, el('div', { class: 'trait' }, n || !wildOnes()[0] ? BookArt.stamp('wild:sp', false, '야생 베타', 84, 62) : el('div', { class: 'tank' }, View.picture(wildOnes()[0], 84, 62))), el('div', { class: 'plus' }, pict('breed')), el('div', { class: 'trait' }, n ? el('div', { class: 'tank none' }, pict('star')) : el('div', { class: 'tank none' }, '?'))), el('p', {}, '야생 베타의 새끼 간직하기')];
    const from = i * 14, late = Object.entries(s.stamps).filter(([k, d]) => d > from && !k.startsWith('wild')).length, dna = needRow(pict('dna'), `${Core.SEASONS[i]}부터 찾은 새 형질`, Math.min(late, g.n), g.n);
    return i === 2 ? [el('div', { class: 'lampneeds' }, dna), el('p', {}, '도감에 없는 모습의 아이가 오면 채워져요')]
      : [el('div', { class: 'lampneeds' }, needRow(pict('card'), `${Core.SEASONS[i]}부터 찾은 새 카드`, Object.values(s.cards).some(c => c.day > from) ? 1 : 0, 1), el('span', { class: 'lampor' }, '둘 중 하나만 채워도 돼요'), dna)];
  }
  const GIFT = new Map(), KIDS = 8, TRY = 40;
  function gifts(a, b) {
    const s = S(), no = { L: [], v: 0, c: 0 }; if (!a || !b || a.family || b.family || Genes.apart(a, b)) return no;   // 새끼가 안 생기는 짝(먼 야생 종)은 셀 것이 없다
    const mark = [s.day, Core.stampCount(), Object.keys(s.cards).length, Object.values(s.study).join()].join('|'), key = a.id + '+' + b.id; if (GIFT.mark !== mark) { GIFT.clear(); GIFT.mark = mark; } if (GIFT.has(key)) return GIFT.get(key);
    const P = Core.predict(a, b), seen = {}, add = (m, k) => m[k] = (m[k] || 0) + 1, card = Core.cardsFrom(a, b, 1)[0];
    for (let i = 0; i < TRY; i++) {
      const g = {}; P.forEach((o, j) => { let r = ((j * 37 + i * 61 + 17) * 2654435761 >>> 0) % 997 / 997; const x = (o.sure ? o.odds.find(x => (r -= x.p) < 0) : o.odds[Math.floor(r * o.odds.length)]) || o.odds[0], A = Genes.LOCI[o.k].a; g[o.k] = Genes.COD[o.k] ? [0, 1].map(n => A[n < +x.id ? 0 : 1][0]) : x.id === 'nm' ? ['n', 'm'] : [x.id, x.id]; });
      const f = { g }; for (const k of new Set(Core.stampsOf(f))) if (!s.stamps[k]) add(seen, k);
    }
    const odds = m => Object.entries(m).map(([k, n]) => [k, 1 - (1 - n / TRY) ** KIDS]).sort((x, y) => y[1] - x[1]), L = odds(seen), out = { L: L.map(x => x[0]), v: L.reduce((t, x) => t + x[1], 0), c: card ? card.p * (card.sure ? 1 : .5) : 0 }; GIFT.set(key, out); return out;
  }
  const worth = (a, b) => { const x = gifts(a, b); return x.v + (Core.lampNow() === 3 ? x.c * Core.GOALS[3].n : 0); };
  // 새 도장이 가장 많이 나올 만한 짝. 쉬거나 아픈 아이는 뺀다
  function bestPair() {
    const can = S().fish.filter(f => !f.family && Core.ready(f) && !Health.sick(f)); let best = null;
    for (const m of can) if (m.sex === 'm') for (const f of can) if (f.sex === 'f') { const v = worth(m, f); if (v > .5 && (!best || v > best.v)) best = { m, f, v }; } return best;
  }
  // 짝을 고르는 창에서 등불 표시를 붙일 아이들
  function goodMates(L, other) { if (Core.lampNow() < 2 || !other) return () => false; const V = new Map(L.map(f => [f, f.sex === 'm' ? worth(f, other) : worth(other, f)])), top = Math.max(...V.values()); return f => top > .5 && V.get(f) >= top * .75; }
  // 교배 창: 이 짝에게서 나올 수 있는 새 도장 그림. 등불을 다 켠 뒤에도 도감을 채울 짝을 알려 준다
  const calm = () => Core.lampNow() < 0 && S().act >= 2 && S().day > 14;
  // 데려올지 고르는 창에서: 함께 살면 새 카드가 몇 장 들어오는지. 모르고 보내지 않게
  const cardRow = (f, pre = '') => { const n = Core.newCards(f); return n ? el('span', { class: 'row cardin' }, pict('card'), `${pre}새 카드 ${n}장`) : null; };
  function giftRow(m, f) {
    if (Core.lampNow() < 2 && !calm()) return null; const x = gifts(m, f), L = x.L.slice(0, 4), name = k => Core.ALL_STAMPS.find(s => s.key === k)?.name || ''; if (!L.length) return null;
    return Home.peek(calm() ? 'book' : 'lampoff', '새 형질', L.slice(0, 2).map(k => BookArt.stamp(k, false, name(k), 56, 42)), () => el('div', { class: 'note gifts', role: 'group', 'aria-label': `새 형질이 나올 수 있어요: ${L.map(name).join(', ')}` }, el('b', {}, '도감에 아직 없는 형질이 나올 수 있어요'), pict(calm() ? 'book' : 'lampoff'), L.map(k => el('div', { class: 'trait' }, BookArt.stamp(k, false, name(k), 84, 62), GeneMap.isNew(), el('span', { class: 'nm' }, name(k))))));
  }
  // 가을과 겨울 등불의 다음 걸음
  function stampStep() {
    const s = S(), i = Core.lampNow(), name = Core.GOALS[i].name;
    if (s.opened || Core.stage() === 3) return { why: 'fry', name: `${name}. 새끼 만나기`, say: '새끼 만나기', fn: () => Home.breedOpen(i) }; if (!Core.penFree()) return null;
    if (bestPair()) return s.coin >= Core.fee() || s.helpDay !== s.day ? { why: 'breed', name: `${name}. 새 형질이 나올 짝 교배하기`, say: '교배하기', fn: () => Home.breedOpen(i) } : null;
    return s.slot < 3 && !s.today.trip ? { find: 1, name: `${name}. 새 베타 찾으러 가기`, say: '모험 가기', fn: () => Trip.start() } : null;
  }
  // 켤 등불이 없는 날: 다 자란 새끼와, 새 도장이 나올 짝
  function broodStep() {
    const s = S(); if (!calm()) return null; if (s.opened || Core.stage() === 3) return { pic: 'fry', name: '새끼 만나기', fn: () => Home.breedOpen() };
    return Core.penFree() && s.coin >= Core.fee() && bestPair() ? { pic: 'breed', name: '새 형질이 나올 짝 교배하기', fn: () => Home.breedOpen(4) } : null;
  }
  // 등불의 다음 걸음. 기다리는 동안은 null
  const wildOnes = () => S().fish.filter(f => !f.family && Core.helps(f, 'mate'));
  const wildNeed = () => Core.lampNow() === 1 && !wildOnes().length && ![...Core.broodsNow(), S().opened].some(n => n && n.kids.some(k => Core.helps(k, 'now')));   // 집에 야생 베타도, 그 새끼도 없다
  function wildStep() {
    const s = S(); if (Core.lampNow() > 1) return stampStep(); if (Core.lampNow() === 0) return springStep(); if (Core.lampNow() !== 1) return null; const L = wildOnes();
    if (s.opened || Core.stage() === 3) { const n = s.opened || s.nursery, other = n && !n.kids.some(k => Core.helps(k, 'now')); return { why: 'fry', pic: other && 'fry', name: other ? '새끼 만나기' : '여름 등불. 새끼 만나기', say: other ? '먼저 태어난 새끼 만나기' : '새끼 만나기', fn: () => Home.breedOpen(1) }; }
    if (Core.broodsNow().some(n => n.kids.some(k => Core.helps(k, 'now')))) return null;
    if (!L.length && Core.pondAll().some(f => Core.helps(f, 'mate'))) return { why: 'breed', name: '여름 등불. 야생 물터에서 베타 데려오기', say: '물터 가기', fn: () => WildPond.open() };
    if (!L.length) return s.slot < 3 && (!Land.trips() || Land.openId(Land.needAt())) ? { find: 1, name: Land.trips() ? `여름 등불. ${Land.of(Land.needAt()).name}에서 야생 베타 찾기` : '여름 등불. 첫 모험 다녀오기', say: '모험 가기', fn: () => Trip.start() } : null;
    return Core.penFree() && L.some(f => Core.ready(f) && !Health.sick(f)) ? { why: 'breed', name: '여름 등불. 야생 베타와 교배하기', say: '교배하기', fn: () => Home.breedOpen(1) } : null;
  }
  // 봄 등불: 진열대에 모자란 아이가 태어날 만한 우리 집 짝. 첫 새끼를 본 뒤에, 열여섯 번 낳아 본 셈으로 가장 자주 나오는 짝을 권한다
  let hopeKey = '', hopeOf = new Map(), hopeBest = null;
  function springHope() {
    const s = S(); hopeBest = null; if (!Core.springOpen() || !s.fish.some(f => f.parents)) return null;
    const key = [s.day, s.fish.map(f => f.id).join(), s.stand.map(x => x ? x.id : 0).join()].join('|'); if (key !== hopeKey) { hopeKey = key; hopeOf = new Map(); }
    if (Core.bestStand(s.fish).n >= Core.GOALS[0].n) return null; const can = s.fish.filter(f => !f.family && !f.myth && Core.ready(f) && !Health.sick(f));
    for (const m of can) if (m.sex === 'm') for (const f of can) if (f.sex === 'f') { const v = springOdds(m, f); if (v >= .25 && (!hopeBest || v > hopeBest.v)) hopeBest = { m, f, v }; } return hopeBest;
  }
  function springOdds(m, f) {
    const k = m.id + '+' + f.id; if (hopeOf.has(k)) return hopeOf.get(k); let q = 7, n = 0; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; if (!Genes.apart(m, f)) for (let i = 0; i < 16; i++) if (Core.helps({ ...Genes.breed(m, f, rnd), id: 'hope', parents: [m.id, f.id] })) n++;
    hopeOf.set(k, n / 16); return n / 16;
  }
  function springStep() {
    const s = S(); if (Core.giftDue() || s.opened || Core.stage() === 3 || !Core.penFree() || Core.broodsNow().some(n => n.kids.some(k => Core.helps(k)))) return null; const x = springHope();
    return x ? { why: 'breed', name: `봄 등불. ${josa(nameOfFish(x.m), '과', '와')} ${nameOfFish(x.f)} 교배하기`, say: '이 짝 보기', fn: () => Home.breedOpen({ m: x.m, f: x.f }) } : null;
  }
  // 교배 창에서 고른 짝이 봄 등불에 보탬이 될 만한지
  const springRow = (m, f) => springHope() && springOdds(m, f) >= .25 ? el('div', { class: 'bchip memo' }, pict('lantern'), el('span', {}, '봄 등불에 모자란 새끼가 나올 수 있어요')) : null;
  // 새해 아침에 소원이 새로 시작되니, 겨울에는 남은 날을 알려 준다
  const wishLeft = () => { const n = Core.YEAR - Core.yearDay(); return n > 13 ? '' : n ? `${n + 1}일 남음` : '오늘까지'; };
  // 지금 켤 수 있는 등불 하나와 얼마나 했는지. 누르면 달력의 등불이 열린다
  function lampBtn() {
    const s = S(); if (s.act < 2 || s.mode !== 'story') return Aim.button(); const L = [0, 1, 2, 3].filter(i => !s.lanterns[i] && Core.opens(i)), i = L.includes(Core.season()) ? Core.season() : L[0], w = Core.wishOn();
    if (i == null && !w && s.act >= 4 && s.wish !== 'free' && Core.year() > 1 && !Festival.todo() && Core.openWishes().length) return el('button', { class: 'lampbtn', 'aria-label': '새 소원 고르기', onclick: () => { Sound.tap(); Festival.wish().then(() => World.ui()); } }, pict('star'), el('b', {}, '?'), el('small', { class: 'tag2' }, '새 소원'));   // 소원을 이루고 새로 고르기 전에 껐다 켜도 길이 남는다
    if (i == null) return !w ? Aim.button() : el('button', { class: 'lampbtn forwish', 'aria-label': `올해의 소원. ${w.name}. ${w.at()} / ${w.n}`, onclick: () => { Sound.tap(); Home.dayOpen(); } }, pict('star'), el('b', {}, `${Math.min(w.at(), w.n)}/${w.n}`), el('small', { class: 'tag2' }, wishLeft() || '소원'));
    const g = Core.GOALS[i], n = Math.min(g.at(), g.n); return el('button', { class: 'lampbtn forlamp', 'aria-label': `${g.name}. ${g.text}. ${n} / ${g.n}`, onclick: () => { Sound.tap(); Home.dayOpen(); } }, pict('lampoff'), el('b', {}, `${n}/${g.n}`), el('small', { class: 'tag2' }, /남음|까지/.test(Daily.lampTag(g.name)) ? Daily.lampTag(g.name) : '등불'));
  }
  // 등불 하나의 목표 카드
  const lampCard = (i, note) => el('div', { class: 'note goalbox' }, el('b', { class: 'row', style: 'justify-content:center' }, pict('lampoff'), Core.GOALS[i].name), note ? el('p', { class: 'muted center' }, note) : goalArt(i));
  // 그 계절에 생일이 있는 이웃들. 지난 날은 흐리게, 오늘은 테두리로
  function births(q) {
    const now = Core.yearDay(), L = Object.entries(Birthday.DAY).filter(([, d]) => Math.floor((d - 1) / 14) === q).sort((a, b) => a[1] - b[1]);
    return L.length ? el('div', { class: 'births' }, el('span', { class: 'bq' }, pict('gift'), '생일'), L.map(([id, d]) => { const n = (d - 1) % 14 + 1, name = World.person(id).name, today = d === now, done = d < now || today && Birthday.done(), f = World.portrait(id, '').firstChild; f.style.cssText = 'width:47px;height:52px;display:block'; return el('button', { type: 'button', class: 'born' + (today ? ' now' : '') + (done ? ' past' : ''), 'aria-label': `${name}의 생일 ${Core.SEASONS[q]} ${n}일${done ? ', 지났어요' : ''}`, onclick: () => { Sound.tap(); if (today && !done) { sheets.slice().forEach(p => p.close()); return World.talk(id); } toast(`${name} · ${Core.SEASONS[q]} ${n}일`); } }, f, el('b', { class: 'badge' }, n + '일')); })) : null;
  }
  // 등불을 다 켠 뒤의 다음 목표: 첫해에는 축제 등불 줄, 그다음 해부터는 올해의 소원
  function nextGoal() {
    const s = S(); if (s.mode !== 'story' || !s.lanterns.every(Boolean)) return null; const w = Core.wishOn(), go = (ic, name, sub, n, all, fn) => el('button', { type: 'button', class: 'note goalnext', onclick: () => { Sound.tap(); sheets.slice().forEach(p => p.close()); fn(); } }, el('span', { class: 'row' }, pict(ic), el('span', { class: 'grow' }, el('small', {}, sub), el('b', {}, name)), all ? el('b', {}, `${n}/${all}`) : null, icon('right')), all ? meter(n, all) : null);
    if (Parade.on()) return go('lantern', '빛깔 초롱 걸기', `다음 목표 · 새해 축제까지 ${Parade.left()}일`, Parade.count(), Parade.all(), Parade.open);
    return s.act < 4 ? null : w ? go(w.ic || 'star', w.name, '올해의 소원' + (wishLeft() && ` · ${wishLeft()}`), w.at(), w.n, WISHGO[w.id] || (() => Book.open())) : Core.openWishes().length ? go('star', '새 소원 고르기', '다음 목표', 0, 0, () => Festival.wish().then(() => World.ui())) : null;
  }
  const WISHGO = { rare: () => World.toStand(), show: () => Show.open(), strain: () => Home.breedOpen(), strain3: () => Home.breedOpen(), aqua: () => Across.open(), life: () => Trip.start(), marsh: () => Marsh.open(), school: () => School.open() };
  function lanterns() {
    const s = S(), box = el('div', { class: 'lamps' }); let at = s.lanterns.findIndex((x, i) => !x && Core.opens(i)); if (at < 0) at = Core.season(); if (Core.lampNow() >= 0) at = Core.lampNow(); let q = Core.season();
    const next = nextGoal() || Aim.card(), draw = () => {
      const g = Core.GOALS[at], on = s.lanterns[at], left = (at + 1) * 14 - s.day, w = Core.WISHES.find(x => x.id === s.wish);
      box.replaceChildren(next || '', el('div', { class: 'tiles' }, Core.GOALS.map((x, i) => tile(s.lanterns[i] ? 'lantern' : 'lampoff', Core.SEASONS[i], () => { at = q = i; draw(); }, { full: `${x.name}. ${x.text}. ${s.lanterns[i] ? '켜졌어요' : `${Math.min(x.at(), x.n)} / ${x.n}`}`, on: at === i }))),
        on && next ? '' : el('div', { class: 'note goalbox' }, on ? el('p', { class: 'center' }, pict('lantern'), '켜졌어요') : [goalArt(at), el('p', { class: 'muted center' }, !Core.opens(at) ? `${josa(Core.SEASONS[at], '이', '가')} 오면 켜져요` : left > 0 ? `${left}일 남음` : left === 0 ? `${Core.SEASONS[at]}의 마지막 날` : '이 등불은 언제든 켤 수 있어요'), lampGo(at)]), births(q) || '',
        w && !next ? el('div', { class: 'note' }, el('div', { class: 'row' }, pict('star'), el('span', { class: 'grow' }, w.name), el('b', {}, s.wishDone.includes(w.id + Core.year()) ? '완성' : `${w.at()}/${w.n}`)), meter(w.at(), w.n)) : ''); const v = box.closest('.in'); v && BookArt.watch(v);
    };
    draw(); return box;
  }
  // 치어가 다 자랄 때까지
  const fry = () => { const n = S().nursery; return n ? el('div', { class: 'note row' }, pict('fry'), el('span', { class: 'grow' }, el('small', { class: 'fryat' }, Core.stage() === 3 ? '새끼가 다 자랐어요' : `${Core.STAGE[Core.stage()]}${Core.stage() ? '가 자라는 중' : '을 돌보는 중'}`), pips(n.step, Core.GROW))) : null; };

  // ---------- 자리 표지 ----------
  // 언제나 그림과 이름. 그림만 남기면 어디였는지 잊는다
  const SIGN = { plants: 'plant', home: 'home', stand: 'stand', adopt: 'adopt', goods: 'basket', plaza: 'plaza', lab: 'lab', empty: 'empty', gate: 'boat', tea: 'glass', breed: 'breed', fry: 'fry', book: 'book', desk: 'study', calendar: 'cal', door: 'village', tank: 'tank', living: 'home', myroom: 'moon', kitchen: 'tea', annex: 'home', dream: 'star', jelly: 'jelly', nook: 'nook', hang: 'frame' };
  const sign = (k, name, dot, id) => el('span', { class: 'sign' }, pict(SIGN[k] || 'star'), el('em', {}, name), dot ? el('i', { class: 'dot' }) : null);

  // 빨간 점은 한 화면에 하나만: 오늘 줄, 아래 막대, 나머지 차례로 가장 먼저 할 일에 남긴다
  function oneDot(box) { const L = ['.today .dot', '.bar .dot', '.dot'].flatMap(q => [...box.querySelectorAll(q)]), keep = L[0]; for (const d of L) if (d !== keep) d.remove(); }
  // 할 일 귀띔에서 오류가 나도 집과 마을은 그려져야 한다. 오류는 삼키지 않고 뒤에서 다시 알린다(시험이 잡도록)
  const safe = f => (...a) => { try { return f(...a); } catch (e) { setTimeout(() => { throw e; }); return null; } };
  return { goods, peeks, oneDot, springSay, springMove, springCheck, springTag, wish, broodStep: safe(broodStep), bestPair, goodMates, cardRow, giftRow, gifts, tile, tiles, menu, SHORT, clock, date, hand, poke, need, algae, gauge, hearts, tell, pips, love, trait, called, chip, wants, face, decor, more, fold, nearest, breed, loot, goalArt, wildStep: safe(wildStep), springRow: safe(springRow), springStep: safe(springStep), wildNeed, lampBtn, lampCard, lanterns, fry, sign, learned, known, vh, births };
})();
