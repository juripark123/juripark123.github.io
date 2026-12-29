// 시작
const Main = (() => {
  function intro() {
    let style = View.style, mode = 'story'; const S = Core.fresh(mode); S.set.style = style; S.raw = 1; window.place = 'tank'; World.stageFull(); Sound.ambient('tank'); stage.paused = false; stage.items = []; stage.shade = ''; stage.on = {}; stage.zoom = .74; stage.home = null; stage.rest = null; stage.wander = true; stage.stageOf = 3; stage.put(S.fish[0]); stage.world(1, 1); stage.home = [stage.W / 2, stage.H * .29]; $('#scene').replaceChildren(); $('#stage').style.visibility = '';
    const st = el('div', { class: 'styles' }), draw = () => st.replaceChildren(...Book.stylePick(style, async k => { style = k; await Book.setStyle(k); stage.home = [stage.W / 2, stage.H * .29]; draw(); })); draw();
    $('#ui').replaceChildren(el('div', { class: 'intro' }, el('h1', {}, '물빛 마을 베타'), st, btn('시작하기', () => { Sound.wake(); Opening.play({ style }); }, 'wide'), Core.files().some(o => !o.now && (o.day || o.broken)) ? btn('세이브 슬롯', () => files(), 'sub wide') : null, keepBtn()));
  }
  // 앞에 하던 기록이 하나 남아 있으면 시작 화면과 설정에서 되돌릴 수 있다. 지금 기록과 자리를 바꾼다
  function keepBtn(done) {
    const o = Core.oldOne(); if (!o) return null;
    return btn('지난 기록으로 돌아가기', async () => { if (!await ask('지난 기록으로 돌아갈까요?', `${o.day}일째, 베타 ${o.fish}마리${o.name ? ` (${o.name})` : ''}`, '돌아가기')) return; if (!Core.takeOld()) return toast('기록을 읽을 수 없어요'); if (done) done(); await Book.setStyle(Core.S.set.style); Home.enter(); World.room(true); }, 'sub wide');
  }
  // 자리를 비운 동안 자란 것과 모은 것
  function welcome(a) { if (a) sheet('다녀오셨어요', [a.grew ? el('p', { class: 'row' }, pict('fry'), el('b', {}, `치어가 ${a.grew}칸 자랐어요`)) : null, el('div', { class: 'traits' }, Object.entries(a.got).map(([k, n]) => el('div', { class: 'trait', 'aria-label': `${ITEMS.find(i => i.id === k).name} ${n}개` }, World.pic(k, 64, 'item'), el('b', { class: 'badge' }, '+' + n))))]); }
  // 세이브 슬롯 셋. 누르면 그 칸으로 옮긴다. 하던 것은 옮기기 전에 저장된다
  function files(done) {
    const p = sheet('세이브 슬롯', []), when = d => `${d > Core.YEAR ? `${Math.floor((d - 1) / Core.YEAR) + 1}년째 ` : ''}${Core.SEASONS[Math.floor((d - 1) % Core.YEAR / 14)]} ${(d - 1) % 14 + 1}일`;
    const face = f => { try { return View.picture(f, 96, 72); } catch (e) { return pict('tank'); } };
    const go = async n => {
      const r = Core.moveTo(n); if (r === 0) return toast(Core.failed ? '저장 공간이 부족해서 옮기지 않았어요' : '이 기록을 읽을 수 없어요. 지금 기록은 그대로예요');
      sheets.slice().forEach(q => q.close()); if (done) done(); if (!r) return intro();
      const a = Core.away(); await Book.setStyle(r.set.style); Home.enter(); World.room(true); welcome(a); setTimeout(Cards.regrade, 700); setTimeout(() => MythGarden.knock(Invite.knock), 1200); Shots.adopt();
    };
    const row = o => {
      const no = el('b', { class: 'no' }, String(o.n));
      if (o.now) return el('div', { class: 'file now' }, no, el('span', { class: 'art' }, face(o.face)), el('span', { class: 'grow' }, el('b', {}, when(o.day)), el('small', {}, `베타 ${o.fish}마리 · 지금`)));
      const tap = fn => () => { Sound.tap(); fn(); }, bin = () => el('button', { type: 'button', class: 'bin', 'aria-label': `${o.n}번 칸 비우기`, onclick: tap(async () => { if (!await ask(`${o.n}번 칸을 비울까요?`, `${o.day ? `${when(o.day)}, 베타 ${o.fish}마리 기록이에요. ` : ''}다른 칸은 그대로예요. 이 칸에 새 기록을 쌓기 전까지는 되살릴 수 있어요.${Shots.wide ? '' : ' 찍은 사진은 사라져요.'}`, '비우기')) return; if (!Core.clear(o.n)) toast('저장 공간이 부족해서 비우지 않았어요'); draw(); }) }, '비우기');
      if (o.broken) return el('div', { class: 'file' }, no, el('span', { class: 'grow' }, el('b', {}, '읽을 수 없는 기록')), bin());
      if (o.day) return el('div', { class: 'file' }, el('button', { type: 'button', class: 'open', 'aria-label': `${o.n}번 칸, ${when(o.day)} 이어 하기`, onclick: tap(() => go(o.n)) }, no, el('span', { class: 'art' }, face(o.face)), el('span', { class: 'grow' }, el('b', {}, when(o.day)), el('small', {}, `베타 ${o.fish}마리${o.mode === 'story' ? '' : ' · 자유'}`))), bin());
      return el('div', { class: 'file' }, el('button', { type: 'button', class: 'open', 'aria-label': `${o.n}번 칸에서 새로 시작`, onclick: tap(() => go(o.n)) }, no, el('span', { class: 'grow' }, el('b', {}, '빈 칸'), el('small', {}, '새로 시작하기'))), o.old ? el('button', { type: 'button', class: 'bin', onclick: tap(() => { if (Core.revive(o.n)) toast('되살렸어요'); else toast('되살릴 수 없어요'); draw(); }) }, '되살리기') : null);
    };
    const draw = () => p.fill(el('div', { class: 'files' }, Core.files().map(row))); draw();
  }
  function modePick(style) {
    const d = { ill: 1, rate: 'mid', lantern: 1, fry: 1 }, box = el('div', { style: 'display:grid;gap:10px' }), draw = () => box.replaceChildren(...[btn('난이도 조절', () => { opened = !opened; draw(); }, 'sub wide'), opened ? HealthView.controls(d, (k, v) => { d[k] = v; draw(); }) : null].flat(4).filter(Boolean)); let opened = false; draw();
    const go = m => { p.close(); const S = Core.fresh(m); S.set.style = style; S.diff = d; Maker.open({ first: true, done: naming }); };
    const p = sheet('어떻게 할까요', [el('div', { class: 'styles modes' }, el('button', { type: 'button', 'aria-label': '이야기 모드. 1년 동안 등불 네 개를 켜요', onclick: () => go('story') }, el('span', { class: 'lots' }, [0, 1, 2, 3].map(() => pict('lantern'))), '이야기', el('small', {}, '1년, 등불 넷')), el('button', { type: 'button', 'aria-label': '자유 모드. 기한 없이 키워요', onclick: () => go('free') }, el('span', { class: 'one' }, pict('tank')), '자유', el('small', {}, '기한 없음'))), box]);
  }
  function naming() { Starter.open({ done: names }); }            // 주사위로 두 마리를 고른 다음 이름을 짓는다
  function names() {
    const S = Core.S, [a, b] = S.fish, n = [...Core.NAMES].sort(() => Math.random() - .5); a.name = n[0]; b.name = n[1];
    const box = f => el('div', { class: 'fishcard' }, el('div', { class: 'tank' }, View.picture(f, 160, 120)), el('input', { type: 'text', maxlength: 8, value: f.name, 'aria-label': (f.sex === 'm' ? '수컷' : '암컷') + ' 이름', oninput: e => f.name = e.target.value.trim() }));
    const p = sheet('이름을 지어 주세요', [el('div', { class: 'two' }, box(a), box(b))], { lock: true, foot: [btn('함께 살기', () => { p.close(); Core.save(); Sound.big(); Home.enter(); World.room(true); }, 'wide')] });
  }
  async function boot() {
    const s = Core.load(), wf = $('#webfont'), type = wf ? new Promise(ok => { const l = el('link', { rel: 'stylesheet', href: wf.href }); l.onload = l.onerror = ok; document.head.append(l); }) : 0; window.stage = null;
    const st = s ? s.set.style : 'wc'; Scenes.onart = World.arrived; Pics.load(st);
    try { const home = Scenes.load(st).catch(() => {}); await Promise.all([View.use(st), s ? home : 0]); } catch (e) { $('#veil').replaceChildren(el('p', {}, e.message), btn('다시 해 보기', () => location.reload())); return; }
    $('#app').className = View.style; try { await Promise.race([Promise.resolve(type).then(() => document.fonts.ready), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
    try { const c = document.createElement('canvas'); if (!c.getContext('webgl2')) throw 0; } catch (e) { $('#veil').textContent = '이 브라우저에서는 베타를 그릴 수 없어요. 다른 브라우저로 열어 주세요.'; return; }
    window.stage = new Stage($('#stage')); Core.ripen();
    if (s) { const a = Core.away(); Home.enter(); World.room(); welcome(a); setTimeout(Cards.regrade, 700); setTimeout(() => MythGarden.knock(Invite.knock), 1200); }
    else intro();
    if (Core.rescued) setTimeout(() => sheet('기록을 되살렸어요', el('p', {}, `저장된 기록이 깨져 있어서, 따로 보관해 둔 ${Core.S.day}일째 기록으로 이었어요.`)), 900);
    let told = false; Core.onSave = () => { if (!Core.failed) told = false; else if (!told) { told = true; toast('저장 공간이 부족해서 기록하지 못했어요. 사진을 몇 장 지워 주세요', 6000); } };
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    setTimeout(Shots.wake, 3000); setTimeout(World.ahead, 900); $('#veil').classList.add('off'); setTimeout(() => $('#veil').remove(), 700);
    let rz = 0, size = innerWidth + 'x' + innerHeight; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const n = innerWidth + 'x' + innerHeight; if (n !== size && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { size = n; if (['room', 'village', 'shop'].includes(window.place)) World.ui(true); } }, 250); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Core.S && Core.S.kept) Core.save(); } else if (Core.S && Core.S.broods) { const a = Core.away(); if (a && window.place) Home.ui(); } });
  }
  return { boot, intro, keepBtn, files };
})();
Main.boot();
