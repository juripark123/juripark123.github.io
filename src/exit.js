// 폰의 "뒤로"와 앱 껍데기(안드로이드)와의 이음. 브라우저로 할 때는 뒤로 단추를 건드리지 않는다
const Exit = (() => {
  const app = () => window.BettaApp || null;                      // 안드로이드 앱이 넣어 주는 다리. 없으면 브라우저다
  const seen = b => b && !b.disabled && b.offsetWidth > 0;
  // 한 걸음 뒤로. 할 일이 있었으면 true. false이면 앱이 바탕 화면으로 나가도 된다
  function back() {
    const top = sheets.at(-1); if (top) { if (!top.lock) top.close(); return true; }
    if ($('#veil') || !Core.S) return false; if ($('#ui .intro')) return false;
    const L = [...document.querySelectorAll('#ui button,#scene button')].filter(seen), stop = L.find(b => /^(그만하기|집으로)$/.test(b.getAttribute('aria-label') || '')) || L.find(b => b.classList.contains('chip') && b.textContent === '집으로') || $('#ui .deco-end .btn:last-child') || (Decorate.editing ? $('.deco-done') : null);
    if (stop) { stop.click(); return true; }
    if (window.place === 'shop') { World.village(); return true; }
    if (window.place === 'village' || window.place === 'tank' && Core.S.act >= 2 && $('#ui .bar')) { World.room(true); return true; }
    return window.place !== 'room' && !(window.place === 'tank' && $('#ui .bar'));   // 모험과 놀이 가운데에는 실수로 나가지 않는다
  }
  const bytes = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(blob); });
  // 그림 나누기. 앱이면 폰의 "공유" 창, 브라우저는 되는 곳에서만
  const file = (blob, name) => { try { return new File([blob], name, { type: blob.type }); } catch (e) { return null; } };
  const canShare = () => { if (app() && app().share) return true; if (/claude/.test(location.hostname) || !navigator.canShare) return false; const f = file(new Blob(['x'], { type: 'image/png' }), 'a.png'); try { return !!f && navigator.canShare({ files: [f] }); } catch (e) { return false; } };
  async function share(blob, name) { try { if (app() && app().share) return void app().share(name, blob.type, await bytes(blob)); await navigator.share({ files: [file(blob, name)] }); } catch (e) { if (e && e.name !== 'AbortError') toast('지금은 보낼 수 없어요'); } }
  async function save(blob, name) { if (!app() || !app().save) return false; const ok = app().save(name, blob.type, await bytes(blob)); toast(ok ? '폰의 사진첩에 저장했어요' : '저장하지 못했어요'); return true; }
  // 게임 정보: 개인정보, 글꼴, 그림. 앱에서는 판 번호와 문의할 곳도 보인다
  function about() {
    const i = window.BettaInfo || {}, row = (t, ...k) => el('div', { class: 'note' }, el('b', {}, t), ...k.map(x => el('p', {}, x)));
    sheet('게임 정보', [el('p', { class: 'center' }, el('b', {}, '물빛 마을 베타'), i.version ? ` ${i.version}` : ''),
      row('개인정보', '이 게임은 이름, 위치, 사진을 모으지 않아요.', '기록은 이 기기에만 있고, 초대하는 사진은 기기 안에서 색만 읽어요.'),
      row('베타의 건강', '게임 속 병과 돌보는 법은 놀이에 맞게 줄인 거예요. 진짜 베타가 아프면 물고기를 보는 수의사에게 물어보세요.'),
      row('만든 것들', '배경, 사람, 물건 그림은 AI 그림 도구로 만들고 다듬었어요. 베타와 음악은 코드로 직접 만들었어요.', '글꼴: 고운바탕, 고운돋움, 갈무리11 (SIL OFL 1.1)'),
      i.privacy ? el('p', { class: 'center' }, el('a', { href: i.privacy, target: '_blank', rel: 'noopener' }, '개인정보처리방침')) : null, i.mail ? el('p', { class: 'center' }, el('a', { href: 'mailto:' + i.mail }, '문의: ' + i.mail)) : null]);
  }
  return { back, canShare, share, save, about, app };
})();
window.bettaBack = () => { try { return Exit.back(); } catch (e) { return false; } };   // 앱이 뒤로 단추를 받을 때 부른다
