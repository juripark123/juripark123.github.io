// 진짜 베타 이야기(data/truths.js)를 그 일이 벌어질 때 조용히 모은다. 하던 것을 가리지 않게 화면에는 아무것도 띄우지 않고, 잠들고 난 밤 창(night)과 모아 보기(open)에서 읽는다
// 저장: S.truths { 이야기: 들은 날 }, S.truthNew [아직 안 읽은 이야기. 장식 이야기는 앞에 'd:']. 어항에서 저절로 나오는 것은 게임의 하루에 하나, 주민이 해 주는 것도 하루에 하나
const Truth = (() => {
  const S = () => Core.S, had = () => S().truths || {}, next = at => TRUTHS.find(x => x.at === at && !had()[x.id]);
  let seen = '', since = 0, proud = -1e9;
  const mark = k => { S().truthNew = [...(S().truthNew || []).filter(x => x !== k), k]; }, fresh = () => (S().truthNew || []).map(k => k.startsWith('d:') ? (x => x && { k, ic: 'plant', text: x.text })(TANK_FACTS.find(x => 'd:' + x.at === k)) : (x => x && { k, ic: x.ic, text: x.text })(TRUTHS.find(x => x.id === k))).filter(Boolean);
  const keep = x => { S().truths = { ...had(), [x.id]: S().day }; Core.save(); }, show = x => { mark(x.id); keep(x); };
  // 하루에 한 번. at마다 따로 센다
  const free = at => !(S().today.truth || {})[at], spend = at => { S().today.truth = { ...S().today.truth, [at]: 1 }; Core.save(); };
  // 물갈이, 먹이, 치어장처럼 부르는 쪽이 있는 일
  function after(at) { const x = S() && S().day > 1 && free(at) && next(at); if (x) { show(x); spend(at); } }
  // 1초에 한 번 어항을 본다. 베타가 정말로 그 행동을 하고 있을 때만 적어 둔다
  function look() {
    if (!S() || document.hidden || !window.stage || !stage.me) return; const now = performance.now(), m = stage.me, home = window.place === 'tank';
    if (stage.flaring || m.act && m.act.puff > .5) proud = now;
    if (S().day < 2) return; let k = '';
    if (home && Home.mode === 'mirror') k = stage.flaring && m.flare > .7 ? 'mirror' : '';
    else if (home && !Home.mode && stage.stageOf >= 3 && !Decorate.editing && m.act) { const a = m.act; k = a.k === 'breathe' && now - proud < 60000 && had().air ? 'pant' : a.k; if (/^(breathe|pant|nest|nap|beg)$/.test(k) && !a.go) k = ''; }
    else if (window.place === 'trip') k = Trip.T && Land.of(Trip.T.land).only === 3 && next('stray') ? 'stray' : 'trip';
    if (k !== seen) { seen = k; since = now; } if (!k || !free('look') || sheets.length) return;
    if ((k === 'trip' || k === 'stray') && now - since < 3500) return; const x = next(k); if (x) { show(x); spend('look'); }
  }
  setInterval(look, 1000);
  // 주민의 말. 처음 만난 날의 인사 다음부터 하루에 하나. 부탁이 있는 주민은 부탁을 먼저 말하니 아껴 둔다
  function say(id) { if (!free('say') || S().quests.some(q => (QUESTS.find(y => y.id === q) || {}).who === id)) return ''; const x = next(id); if (!x || !x.say) return ''; spend('say'); keep(x); return x.say; }
  const decor = () => TANK_FACTS.filter(x => (S().tankFacts || {})[x.at]), count = () => TRUTHS.filter(x => had()[x.id]).length + decor().length, all = () => TRUTHS.length + TANK_FACTS.length;
  // 밤 창에 싣는 한 장. 그날 모은 것 가운데 먼저 온 하나만 읽어 주고, 남은 것은 다음 밤이나 모아 보기에서 읽는다
  function night() { const x = fresh()[0]; if (!x) return null; S().truthNew = S().truthNew.filter(k => k !== x.k); Core.save(); return el('div', { class: 'truthnight' }, pict(x.ic), el('span', {}, el('small', {}, '진짜 베타 이야기'), el('b', {}, x.text))); }
  // 모아 보기: 들은 것은 한 줄 이야기로, 못 들은 것은 언제 들을 수 있는지만
  function open() {
    const h = had(), neo = fresh(), isNeo = k => neo.some(x => x.k === k), yes = TRUTHS.filter(x => h[x.id]).sort((a, b) => isNeo(b.id) - isNeo(a.id)), no = TRUTHS.filter(x => !h[x.id] && next(x.at) === x), row = (ic, t, g, n) => el('div', { class: 'truthrow' + (n ? ' neo' : '') }, n ? el('b', { class: 'new' }, 'NEW') : null, pict(ic), el('p', {}, t, g ? el('small', {}, g) : null)), wait = [...new Set(no.map(x => x.when))];
    if (decor().length < TANK_FACTS.length) wait.push('어항에 새 장식을 놓을 때'); S().truthNew = []; Core.save();
    sheet('진짜 베타', [el('div', { class: 'row count', role: 'img', 'aria-label': `${count()} / ${all()}` }, el('div', { class: 'grow' }, meter(count(), all())), el('b', {}, `${count()}/${all()}`)),
      el('div', { class: 'truths' }, decor().filter(x => isNeo('d:' + x.at)).map(x => row('plant', x.text, '', 1)), yes.map(x => row(x.ic, x.text, x.game, isNeo(x.id))), decor().filter(x => !isNeo('d:' + x.at)).map(x => row('plant', x.text))), wait.length ? el('h3', { class: 'part' }, '다음 이야기는 이럴 때') : null, wait.length ? el('div', { class: 'truthwait' }, wait.slice(0, 3).map(t => el('span', {}, t)), wait.length > 3 ? el('span', { class: 'etc' }, `그리고 ${wait.length - 3}가지 더`) : null) : null], { full: true, ic: 'note' });
  }
  const row = tile => tile('note', '진짜 베타', open, { full: `진짜 베타 이야기. ${count()} / ${all()}${fresh().length ? `, 새 이야기 ${fresh().length}개` : ''}`, badge: fresh().length || null });
  return { after, night, fresh, mark: at => mark('d:' + at), say, open, row, count, all, look };
})();
