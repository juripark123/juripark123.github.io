// 다음 목표. 첫해에 이 계절의 등불을 일찍 켜면 다음 계절까지 며칠씩 목표가 비었다. 그동안 작은 목표를 하나씩 보여 준다
// 스스로 정해지고 기한이 없다. 이루면 선물을 받고 다음 목표로 넘어간다. 켤 등불이 생기면 뒤로 물러났다가 다시 나온다
// S.aim = { k: 목표, from: 시작할 때의 수, n: 더 해야 하는 수, i: 목표 차례. 건너뛴 것도 센다(방금 이룬 목표가 바로 또 나오지 않게) }
const Aim = (() => {
  const S = () => Core.S, COIN = 60;
  const LIST = [
    { k: 'ask', pic: 'note', n: 3, name: n => `이웃 부탁 ${n}가지 들어주기`, at: () => S().questDone, go: () => World.asks() },
    { k: 'card', pic: 'card', n: 1, name: n => `새 카드 ${n}장 찾기`, at: () => Object.keys(S().cards).length, ok: () => BREEDS.length - Object.keys(S().cards).length > 5, go: () => Home.breedOpen() },
    { k: 'show', pic: 'show', n: 1, name: () => '베타 쇼에 나가기', at: () => (S().show || {}).n || 0, ok: () => Contest.next(S().day) < 4, go: () => Show.open() },
    { k: 'stamp', pic: 'dna', n: 6, name: n => `새 형질 ${n}개 찾기`, at: () => Core.stampCount(), ok: () => Core.ALL_STAMPS.length - Core.stampCount() > 20, go: () => Home.breedOpen() },
    { k: 'trip', pic: 'boat', n: 3, name: n => `모험 ${n}번 다녀오기`, at: () => Land.trips(), go: () => S().slot < 3 ? Trip.start() : toast('밤에는 쉬어요. 내일 떠나요') },
  ];
  const of = k => LIST.find(x => x.k === k);
  // 켤 등불, 초롱 줄, 올해의 소원이 있으면 그쪽이 먼저다. 느긋하게 하는 사람에게는 이틀째부터 늘 보인다
  function on() {
    const s = S(); if (!s || s.raw || s.act < 2 || !s.fish.length) return false; if (s.mode !== 'story') return s.day > 1 && !Core.wishOn();
    return s.act < 4 && s.lanterns.some(Boolean) && Core.lampNow() < 0 && !Parade.on();
  }
  function set(i) { let x; for (let j = 0; j < LIST.length; j++, i++) { x = LIST[i % LIST.length]; if (!x.ok || x.ok()) break; } S().aim = { k: x.k, from: x.at(), n: x.n, i }; }
  function now() { if (!on()) return null; if (!S().aim || !of(S().aim.k)) set(0); { const a = S().aim, x = of(a.k); if (x.ok && !x.ok() && x.at() <= a.from) set(a.i); }   // 쇼가 지나가 며칠 동안 못 하게 된 목표는 다음 것으로 바꾼다
    const a = S().aim, x = of(a.k), n = Math.max(0, Math.min(a.n, x.at() - a.from)); return { x, n, all: a.n, name: x.name(a.n), done: n >= a.n }; }
  const act = a => a.done ? claim() : a.x.go();
  // 달력과 등불이 켜진 창에 들어가는 한 줄
  function card() {
    const a = now(); if (!a) return null;
    return el('button', { type: 'button', class: 'note goalnext', 'aria-label': `다음 목표. ${a.name}. ${a.n} / ${a.all}${a.done ? '. 선물 받기' : ''}`, onclick: () => { Sound.tap(); sheets.slice().forEach(p => p.close()); act(a); } }, el('span', { class: 'row' }, pict(a.x.pic), el('span', { class: 'grow' }, el('small', {}, a.done ? '목표를 이뤘어요' : '다음 목표'), el('b', {}, a.name)), a.done ? el('b', {}, '선물 받기') : el('b', {}, `${a.n}/${a.all}`), icon('right')), meter(a.n, a.all));
  }
  // 마을 아래, 등불이 있던 자리
  function button() { const a = now(); return a && el('button', { class: 'lampbtn foraim', 'aria-label': `다음 목표. ${a.name}. ${a.n} / ${a.all}`, onclick: () => { Sound.tap(); a.done ? claim() : Home.dayOpen(); } }, pict(a.done ? 'gift' : 'star'), el('b', {}, `${a.n}/${a.all}`), el('small', { class: 'tag2' }, a.done ? '선물' : '목표')); }
  const todo = () => { const a = now(); return a && a.done ? { pic: pict('gift'), name: `목표를 이뤘어요. ${a.name}`, fn: claim } : null; };
  function claim() {
    const s = S(), a = now(); if (!a || !a.done) return; const it = ITEMS.find(i => i.season === Core.season()); s.coin += COIN; s.vital += 3; Core.give(it.id, 1); set(s.aim.i + 1); Core.save(); Sound.good();
    sheet('목표를 이뤘어요', [el('p', { class: 'center' }, a.name), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${COIN}`), Easy.loot(World.pic(it.id, 54, 'item'), it.name, '+1', 1)), card()], { foot: [btn('좋아요', () => sheets.at(-1).close(), 'wide')], onclose: () => ['room', 'village'].includes(window.place) && World.ui(true) });
  }
  return { on, now, card, button, todo, claim, LIST };
})();
