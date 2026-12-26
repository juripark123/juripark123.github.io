// 시작
const Main = (() => {
  function intro() {
    let style = View.style, mode = 'story'; const S = Core.fresh(mode); S.set.style = style; window.place = 'tank'; Sound.ambient('tank'); stage.paused = false; stage.items = []; stage.shade = ''; stage.on = {}; stage.zoom = .74; stage.home = null; stage.rest = null; stage.wander = true; stage.stageOf = 3; stage.put(S.fish[0]); stage.world(1, 1); stage.home = [stage.W / 2, stage.H * .29]; $('#scene').replaceChildren(); $('#stage').style.visibility = '';
    const st = el('div', { class: 'styles' }), draw = () => st.replaceChildren(...Book.stylePick(style, async k => { style = k; await Book.setStyle(k); stage.home = [stage.W / 2, stage.H * .29]; draw(); })); draw();
    $('#ui').replaceChildren(el('div', { class: 'intro' }, el('h1', {}, '물빛 마을 베타'), st, btn('시작하기', () => { Sound.wake(); modePick(style); }, 'wide'), keepBtn()));
  }
  // 앞에 하던 기록이 하나 남아 있으면 시작 화면과 설정에서 되돌릴 수 있다. 지금 기록과 자리를 바꾼다
  function keepBtn(done) {
    const o = Core.oldOne(); if (!o) return null;
    return btn('지난 기록으로 돌아가기', async () => { if (!await ask('지난 기록으로 돌아갈까요?', `${o.day}일째, 베타 ${o.fish}마리${o.name ? ` (${o.name})` : ''}`, '돌아가기')) return; if (!Core.takeOld()) return toast('기록을 읽을 수 없어요'); if (done) done(); await Book.setStyle(Core.S.set.style); Home.enter(); World.room(true); }, 'sub wide');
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
    if (s) { const a = Core.away(); Home.enter(); World.room(); if (a) sheet('다녀오셨어요', [a.grew ? el('p', { class: 'row' }, pict('fry'), el('b', {}, `+${a.grew}칸`)) : null, el('div', { class: 'traits' }, Object.entries(a.got).map(([k, n]) => el('div', { class: 'trait', 'aria-label': `${ITEMS.find(i => i.id === k).name} ${n}개` }, World.pic(k, 64, 'item'), el('b', { class: 'badge' }, '+' + n))))]); }
    else intro();
    if (Core.rescued) setTimeout(() => sheet('기록을 되살렸어요', el('p', {}, `저장된 기록이 깨져 있어서, 따로 보관해 둔 ${Core.S.day}일째 기록으로 이었어요. 찍은 사진은 돌아오지 않아요.`)), 900);
    let told = false; Core.onSave = () => { if (!Core.failed) told = false; else if (!told) { told = true; toast('저장 공간이 부족해서 기록하지 못했어요. 사진을 몇 장 지워 주세요', 6000); } };
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    setTimeout(World.ahead, 900); $('#veil').classList.add('off'); setTimeout(() => $('#veil').remove(), 700);
    let rz = 0, size = innerWidth + 'x' + innerHeight; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const n = innerWidth + 'x' + innerHeight; if (n !== size && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { size = n; if (['room', 'village', 'shop'].includes(window.place)) World.ui(true); } }, 250); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Core.S && Core.S.kept) Core.save(); } else if (Core.S && Core.S.broods) { const a = Core.away(); if (a && window.place) Home.ui(); } });
  }
  return { boot, intro, keepBtn };
})();
Main.boot();
