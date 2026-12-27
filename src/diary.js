// 할머니의 일지와 전설의 베타 셋. 흩어진 쪽지 아홉 장을 모으면 비법이 드러나고, 그대로 이어 낳은 아이는 어항에서 둘레가 빛난다
const Diary = (() => {
  const S = () => Core.S, G = f => Genes.traits(f), TAU = Math.PI * 2;
  const LEGEND = [
    { id: 'moon', look: [['pig', 'clear'], ['tail', 'half'], ['tone', 'pale']], name: '달빛 베타', sub: '보름달이 뜬 밤에만 보였다는 푸르스름한 하얀 베타', prize: 800, need: [f => G(f).pig === 'clear', f => G(f).tail === 'half', f => ['pale', 'milk'].includes(G(f).tone)],
      page: ['달빛은 색이 없단다. 바탕에 아무 색도 얹지 않은 하얀 아이여야 해.', '꼬리를 펴면 꼭 반달 두 개를 맞댄 모양이었지. 하프문이라 불렀단다.', '눈이 부신 하양이 아니라, 안개 낀 밤처럼 흐리고 옅은 빛깔이었어.'], key: ['화이트 바탕색', '하프문 꼬리', '연한빛이나 우윳빛 발색'], end: '창가에 두면 물속에 달이 하나 더 뜬 것 같구나. 내 평생 다시 볼 줄은 몰랐단다.' },
    { id: 'petal', look: [['pig', 'red'], ['tone', 'pale'], ['tail', 'rose']], name: '벚꽃 베타', sub: '꽃잎이 물에 떨어져 태어났다는 베타', prize: 800, need: [f => G(f).pig === 'red', f => ['pale', 'milk'].includes(G(f).tone), f => G(f).tail === 'rose'],
      page: ['꽃물이 들려면 먼저 붉어야 한단다. 붉은 바탕에서 시작하렴.', '붉은 물감에 물을 한 방울, 또 한 방울. 옅어져야 비로소 꽃빛이 되지.', '꼬리는 꽃잎처럼 겹겹이 물결쳤어. 장미꽃 이름이 붙은 꼬리였지.'], key: ['레드 바탕색', '연한빛이나 우윳빛 발색', '로즈테일'], end: '봄이 지나도 지지 않는 꽃이구나. 광장 사람들이 모두 보러 오겠어.' },
    { id: 'star', look: [['pat', 'star'], ['pig', 'black'], ['tail', 'sun']], name: '은하수 베타', sub: '등불이 꺼진 밤에 길을 밝혔다는 베타', prize: 1000, need: [f => G(f).pat === 'star', f => ['black', 'violet'].includes(G(f).pig), f => G(f).tail === 'sun'],
      page: ['온몸에 별을 뿌려 놓은 무늬였어. 사람들은 갤럭시라고 하더구나.', '별은 어두워야 보이는 법. 밤하늘처럼 검거나 보랏빛인 바탕이었지.', '꼬리는 반달보다 더 크게, 해님처럼 활짝 펴졌단다.'], key: ['갤럭시 무늬', '블랙이나 바이올렛 바탕색', '하프선 꼬리'], end: '옛 물길이 어두웠던 밤, 이 아이가 앞장서 헤엄쳤지. 이제 우리 마을 밤길은 걱정 없겠구나.' }];
  const D = () => S().diary = S().diary || { pages: ['moon0'], made: {}, fresh: 1 }, ALL = LEGEND.flatMap(l => l.page.map((_, i) => l.id + i));
  const legendOf = f => f && f.parents && !f.family ? LEGEND.find(l => l.need.every(n => n(f))) : null, open3 = () => S().act >= 3;
  // 쪽지를 찾는다. p는 찾을 확률. 찾으면 쪽지를 보여 줄 말이 돌아온다
  function find(p, where) { if (!open3() || Math.random() > p) return ''; const d = D(), L = ALL.filter(x => !d.pages.includes(x)); if (!L.length) return ''; d.pages.push(L[Math.random() * Math.min(3, L.length) | 0]); d.fresh = 1; Core.save(); toast(`${where} 할머니의 일지 한 쪽을 찾았어요 (${d.pages.length}/${ALL.length})`, 4200); return 1; }
  // 꼭 한 장 받는다. 아직 일지가 열리지 않았거나 다 모았으면 빈 글자
  function gain() { if (!open3()) return ''; const d = D(), L = ALL.filter(x => !d.pages.includes(x)); if (!L.length) return ''; const x = L[Math.random() * Math.min(3, L.length) | 0]; d.pages.push(x); d.fresh = 1; return x; }
  // 새로 어항에 들어온 아이가 전설인지 본다
  function check() {
    if (!S() || S().act < 3 || sheets.length) return; const d = D(), f = S().fish.find(f => { const l = legendOf(f); return l && !d.made[l.id]; }); if (!f) return; const l = legendOf(f); d.made[l.id] = { day: S().day, f: f.id }; S().coin += l.prize; S().vital += 10; const n = Object.keys(d.made).length; let deco = ''; if (n === LEGEND.length) { S().decor.crown = (S().decor.crown || 0) + 1; S().invites++; deco = ' 전설을 모두 만난 기념으로 축제 왕관과 초대장도 받았어요.'; } Core.save(); Sound.big();
    sheet(`전설의 ${l.name}`, [el('div', { class: 'tank pop' }, View.picture(f, 330, 240, { flare: 1 })), el('p', {}, `할머니: "${l.end}"`), el('p', { class: 'muted' }, `${l.prize}코인을 받았어요. 이 아이가 있는 어항에는 언제나 특별한 빛이 어려요.${deco}`)], { onclose: () => Home.ui() });
  }
  function open() {
    const d = D(); d.fresh = 0; Core.save(); const p = sheet('할머니의 일지', [el('div', { class: 'row', role: 'img', 'aria-label': `쪽지 ${d.pages.length} / ${ALL.length}` }, pict('diary'), el('b', {}, '쪽지'), el('div', { class: 'grow' }, meter(d.pages.length, ALL.length)), el('b', {}, `${d.pages.length}/${ALL.length}`)),
      LEGEND.map(l => { const m = d.made[l.id], f = m && Core.byId(m.f), all = l.page.every((_, i) => d.pages.includes(l.id + i)); return el('div', { class: 'note saga' }, el('div', { class: 'tank' }, f ? View.picture(f, 320, 190) : BookArt.card({ id: 'legend:' + l.id, name: l.name, need: Object.fromEntries(l.look) }, null, 300, 180)), el('b', {}, m || d.pages.some(x => x.startsWith(l.id)) ? l.name : '???', m ? ' ♥' : ''),
        el('div', { class: 'clues' }, l.page.map((t, i) => d.pages.includes(l.id + i) ? el('button', { class: 'trait', type: 'button', 'aria-label': `${l.key[i]}. ${t}`, onclick: () => { Sound.tap(); toast(`"${t}"`, 5200); } }, Easy.trait(...l.look[i]), el('span', { class: 'nm' }, l.key[i])) : el('div', { class: 'trait lost', 'aria-label': '아직 찾지 못한 쪽지' }, el('span', { class: 'q' }, '?')))), all && !m ? el('p', { class: 'muted' }, '세 가지를 모두 지닌 아이를 낳아 보세요') : null); }), d.pages.length < ALL.length ? el('p', { class: 'muted' }, '쪽지는 모험, 찻집, 분수, 할머니의 뜰에 숨어 있어요.') : null], { full: true, onclose: () => Home.ui() }); BookArt.watch && BookArt.watch(p.box);
  }
  // 전설 베타 둘레의 빛: 달빛 알갱이, 꽃잎, 별
  function aura(f) {
    const l = legendOf(f); if (!l || !S().diary || !D().made[l.id]) return null; const P = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * TAU, r: .5 + Math.random() * .5, s: .2 + Math.random() * .3, z: Math.random() * 9 }));
    return (g, dt) => { const m = stage.me, w = stage.w * .36, h = stage.w * .25, px = View.style === 'px'; g.save(); for (const p of P) { p.a += dt * p.s; const x = m.x + Math.cos(p.a) * w * p.r * 1.2, y = m.y + Math.sin(p.a * 1.3 + p.z) * h * p.r * 1.2, k = .5 + .5 * Math.sin(stage.t * 2 + p.z); g.globalAlpha = .35 + .6 * k;
      if (l.id === 'petal') { g.fillStyle = '#f6b9c6'; if (px) g.fillRect(x - 3, y - 2, 7, 5); else { g.save(); g.translate(x, y); g.rotate(p.a * 3); g.beginPath(); g.ellipse(0, 0, 5.5, 3.2, 0, 0, TAU); g.fill(); g.restore(); } }
      else if (l.id === 'moon') { g.fillStyle = '#fffbe0'; if (px) g.fillRect(x - 2, y - 2, 4 + k * 2, 4 + k * 2); else { g.beginPath(); g.arc(x, y, 1.6 + k * 2, 0, TAU); g.fill(); g.globalAlpha *= .3; g.beginPath(); g.arc(x, y, 6 + k * 4, 0, TAU); g.fill(); } }
      else { const r = 2.5 + k * 4; g.fillStyle = ['#ffe59a', '#cfe4ff', '#ffffff'][p.z * 3 % 3 | 0]; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * .28, y - r * .28); g.lineTo(x + r, y); g.lineTo(x + r * .28, y + r * .28); g.lineTo(x, y + r); g.lineTo(x - r * .28, y + r * .28); g.lineTo(x - r, y); g.lineTo(x - r * .28, y - r * .28); g.closePath(); g.fill(); } } g.restore(); };
  }
  const card = f => { const l = legendOf(f); return l && S().diary && D().made[l.id] ? el('p', {}, el('b', {}, `전설의 ${l.name}`)) : null; };
  const fresh = () => open3() && !!D().fresh, count = () => D().pages.length;
  return { LEGEND, ALL, legendOf, find, gain, check, open, aura, card, fresh, count, open3 };
})();
