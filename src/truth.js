// 진짜 베타 이야기(data/truths.js)를 그 순간에 한 줄로 들려주고 모아 둔다. 놓쳐도 손해는 없고, 못 들은 것은 다음에 또 나온다
// 저장: S.truths { 이야기: 들은 날 }. 어항에서 저절로 나오는 것은 게임의 하루에 하나, 주민이 해 주는 것도 하루에 하나
const Truth = (() => {
  const S = () => Core.S, had = () => S().truths || {}, next = at => TRUTHS.find(x => x.at === at && !had()[x.id]);
  const GAP = 25000, HOLD = 5200; let last = -1e9, seen = '', since = 0, proud = -1e9;
  const keep = x => { S().truths = { ...had(), [x.id]: S().day }; Core.save(); };
  const calm = () => !$('#toasts').children.length && !$('.truthbar') && performance.now() - last > GAP;                    // 다른 알림이 없고, 앞 이야기에서 한참 지났을 때
  function show(x) {
    last = performance.now(); keep(x); Sound.pop();
    const e = el('span', { class: 'truth' }, pict(x.ic), el('span', {}, el('small', {}, '진짜 베타는'), el('b', {}, x.text)));
    if (sheets.length) return toast(e, HOLD); const b = el('div', { class: 'truthbar' + (window.place === 'trip' ? ' up' : ''), role: 'status' }, e); $('#app').append(b); setTimeout(() => b.remove(), HOLD);   // 어항에서는 베타를 가리지 않게 바닥 쪽에, 모험에서는 나와 길을 가리지 않게 하늘 쪽에 띄운다
  }
  // 하루에 한 번. at마다 따로 센다
  const free = at => !(S().today.truth || {})[at], spend = at => { S().today.truth = { ...S().today.truth, [at]: 1 }; Core.save(); };
  // 물갈이, 먹이, 치어장처럼 부르는 쪽이 있는 일. 다른 알림이 있으면 지나갈 때까지 조금 기다리고, 그래도 바쁘면 다음 기회로 둔다. box는 그 이야기를 들려줄 창
  function after(at, box, tries = 6) {
    if (!S() || S().day < 2 || !free(at) || !next(at)) return;
    setTimeout(() => { const x = next(at), top = sheets.at(-1); if (!x || !free(at) || box && !box.isConnected) return; if ((box ? top && top.box === box : !top) && calm()) { show(x); spend(at); } else if (tries > 0) after(at, box, tries - 1); }, 1500);
  }
  // 1초에 한 번 어항을 본다. 베타가 정말로 그 행동을 하고 있을 때만 말한다
  function look() {
    const bar = $('.truthbar'); if (bar && sheets.length) bar.remove();                                       // 창을 열면 비켜 준다
    if (!S() || document.hidden || !window.stage || !stage.me) return; const now = performance.now(), m = stage.me, home = window.place === 'tank';
    if (stage.flaring || m.act && m.act.puff > .5) proud = now;
    if (S().day < 2) return; let k = '';
    if (home && Home.mode === 'mirror') k = stage.flaring && m.flare > .7 ? 'mirror' : '';
    else if (home && !Home.mode && stage.stageOf >= 3 && !Decorate.editing && m.act) { const a = m.act; k = a.k === 'breathe' && now - proud < 60000 && had().air ? 'pant' : a.k; if (/^(breathe|pant|nest|nap|beg)$/.test(k) && !a.go) k = ''; }
    else if (window.place === 'trip') k = 'trip';
    if (k !== seen) { seen = k; since = now; } if (!k || !free('look') || sheets.length || !calm()) return;
    if (k === 'trip' && now - since < 3500) return; const x = next(k); if (x) { show(x); spend('look'); }
  }
  setInterval(look, 1000);
  // 주민의 말. 처음 만난 날의 인사 다음부터 하루에 하나. 부탁이 있는 주민은 부탁을 먼저 말하니 아껴 둔다
  function say(id) { if (!free('say') || S().quests.some(q => (QUESTS.find(y => y.id === q) || {}).who === id)) return ''; const x = next(id); if (!x || !x.say) return ''; spend('say'); keep(x); return x.say; }
  const decor = () => TANK_FACTS.filter(x => (S().tankFacts || {})[x.at]), count = () => TRUTHS.filter(x => had()[x.id]).length + decor().length, all = () => TRUTHS.length + TANK_FACTS.length;
  // 모아 보기: 들은 것은 한 줄 이야기로, 못 들은 것은 언제 들을 수 있는지만
  function open() {
    const h = had(), yes = TRUTHS.filter(x => h[x.id]), no = TRUTHS.filter(x => !h[x.id] && next(x.at) === x), row = (ic, t, g) => el('div', { class: 'truthrow' }, pict(ic), el('p', {}, t, g ? el('small', {}, g) : null)), wait = [...new Set(no.map(x => x.when))];
    if (decor().length < TANK_FACTS.length) wait.push('어항에 새 장식을 놓을 때');
    sheet('진짜 베타', [el('div', { class: 'row count', role: 'img', 'aria-label': `${count()} / ${all()}` }, el('div', { class: 'grow' }, meter(count(), all())), el('b', {}, `${count()}/${all()}`)),
      el('div', { class: 'truths' }, yes.map(x => row(x.ic, x.text, x.game)), decor().map(x => row('plant', x.text))), wait.length ? el('h3', { class: 'part' }, '이럴 때 들을 수 있어요') : null, wait.length ? el('div', { class: 'truthwait' }, wait.map(t => el('span', {}, t))) : null], { full: true, ic: 'note' });
  }
  const row = tile => tile('note', '진짜 베타', open, { full: `진짜 베타 이야기. ${count()} / ${all()}` });
  return { after, say, open, row, count, all, look };
})();
