// 앱 껍데기. 폰에 설치해서 열었을 때만 하는 일과, 새 판을 알아채는 일. 게임 링크에는 들어가지 않고 앱을 만들 때만 붙는다
(() => {
  const mq = m => matchMedia(`(display-mode: ${m})`).matches, inside = mq('fullscreen') || mq('standalone') || mq('minimal-ui'), here = window.BettaInfo ? window.BettaInfo.version : '', kakao = /KAKAOTALK/i.test(navigator.userAgent);
  window.BettaInstalled = inside; let later = null;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  if (inside) for (const k of ['fullscreenEnabled', 'webkitFullscreenEnabled']) try { Object.defineProperty(document, k, { value: false, configurable: true }); } catch (e) {}   // 이미 꽉 찬 화면이라 게임의 전체 화면 단추와 안내가 필요 없다
  const mk = (tag, css, text, go) => { const n = document.createElement(tag); n.style.cssText = css; if (text) n.textContent = text; if (go) n.onclick = go; return n; };
  const pill = 'font:700 16px "Gowun Dodum",sans-serif;border:0;border-radius:999px;padding:13px 22px;background:#2f6f78;color:#fff;box-shadow:0 3px 12px #0003';

  // 새 판. 다른 앱에 다녀왔을 때 방에 있으면 바로 바꾸고, 하던 일이 있으면 단추만 띄운다
  let asked = 0, gone = 0, bar = null; const TRIED = 'betta-app-tried';
  const calm = () => { try { return window.place === 'room' && !sheets.length && !Decorate.editing && !!document.querySelector('#ui .top .coin') && !document.querySelector('#veil'); } catch (e) { return false; } };
  function swap(v) { try { if (Core.S && Core.S.kept) Core.save(); } catch (e) {} try { sessionStorage.setItem(TRIED, v); } catch (e) {} location.reload(); }
  // 창을 열어 고르는 중이거나 놀이를 하는 중이면 숨긴다. 가리지 않게 하고, 눌러서 하던 것이 사라지지 않게 한다. 알 수 없으면 보여 준다
  const hush = () => { try { return sheets.length > 0 || Decorate.editing || ['swim', 'show', 'trip'].includes(window.place); } catch (e) { return false; } };
  function tell(v) { if (bar) return; bar = mk('button', pill + ';position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999', '새 판 받기', () => swap(v)); bar.type = 'button'; const see = () => { bar.style.display = hush() ? 'none' : ''; }; see(); setInterval(see, 300); document.body.append(bar); }
  async function look(back) {
    if (!here || document.hidden || Date.now() - asked < 15000) return; asked = Date.now();
    try {
      const j = await (await fetch('files.json?t=' + Date.now(), { cache: 'no-store' })).json(); if (!j.v || j.v === here) return;
      let tried = null; try { tried = sessionStorage.getItem(TRIED); } catch (e) {}
      if (back && tried !== j.v && calm()) swap(j.v); else tell(j.v);
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) gone = Date.now(); else look(Date.now() - gone > 10000); });
  setInterval(() => look(false), 180000); addEventListener('load', () => setTimeout(() => look(false), 20000));

  // 와이파이면 남은 그림을 미리 받아 둔다. 그러면 인터넷이 없어도 열린다
  addEventListener('load', () => setTimeout(async () => { try { const n = navigator.connection; if (!n || n.saveData || n.type && n.type !== 'wifi' && n.type !== 'ethernet' || !inside && !n.type) return; (await navigator.serviceWorker.ready).active.postMessage('fill'); } catch (e) {} }, 15000));

  // 폰의 뒤로 단추. 한 걸음씩 뒤로 가고, 방에서는 한 번 더 눌러야 나간다
  if (inside) {
    const DEEP = 4, depth = () => (history.state && history.state.betta) || 0; let out = 0;
    const stack = () => { for (let i = depth() + 1; i <= DEEP; i++) history.pushState({ betta: i }, ''); };
    addEventListener('click', stack, true);
    addEventListener('popstate', () => { let did = false; try { did = !!window.bettaBack && window.bettaBack(); } catch (e) {} if (did) return; if (Date.now() - out < 2500) { history.go(-depth() - 1); return; } out = Date.now(); try { toast('한 번 더 누르면 나가요'); } catch (e) {} });
  }

  // 아직 설치하지 않았으면 설치부터 권한다
  if (!inside) {
    let hold = null, box = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); hold = e; }); addEventListener('appinstalled', () => { if (box) box.firstChild.replaceChildren(mk('h2', 'margin:0;font-size:22px', '설치했어요'), mk('p', 'margin:0', '이 창은 닫고, 홈 화면의 "물빛 마을"을 눌러 시작하세요.')); });
    const show = () => {
      box = mk('div', 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:24px;background:#dfeeee;font:17px/1.6 "Gowun Dodum",sans-serif;color:#24474d;text-align:center;word-break:keep-all');
      const card = mk('div', 'display:grid;gap:16px;justify-items:center;max-width:320px'), img = mk('img', 'width:112px;height:112px;border-radius:26px;box-shadow:0 4px 16px #0002'), msg = mk('p', 'margin:0', kakao ? '카카오톡 안에서는 설치할 수 없어요. 크롬으로 열어 주세요.' : '홈 화면에 두면 앱처럼 열리고, 새 판도 저절로 받아요.');
      img.src = 'icons/icon-192.png'; img.alt = '';
      const go = mk('button', pill, kakao ? '크롬으로 열기' : '앱으로 설치하기', async () => {
        if (kakao) { location.href = 'intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end'; return; }
        if (hold) { const p = hold; hold = null; p.prompt(); return; }
        msg.textContent = '크롬 오른쪽 위 점 세 개(⋮)를 누르고 "홈 화면에 추가"를 고른 다음 "설치"를 눌러 주세요.';
      }), no = mk('button', 'font:16px "Gowun Dodum",sans-serif;border:0;background:none;color:#24474d;text-decoration:underline;padding:12px', '그냥 여기서 하기', () => box.remove());
      go.type = no.type = 'button'; card.append(img, mk('h2', 'margin:0;font-size:24px', '물빛 마을 베타'), msg, go, no); box.append(card); document.body.append(box);
    };
    addEventListener('DOMContentLoaded', show);
  }
})();
