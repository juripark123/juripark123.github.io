// 첫 화면에 꼭 필요한 그림은 코드를 받는 동안 함께 받기 시작한다. 예전에는 코드를 다 읽은 뒤에야 받기 시작했다. 목록이 틀려도 그림은 제 차례에 다시 받으니 게임은 그대로다
try {
  const n = localStorage.getItem('betta-slot') || 1, j = localStorage.getItem('betta-save-' + n) || localStorage.getItem('betta-save-' + n + '-day') || '', st = /"set":\{[^}]*"style":"px"/.test(j) ? 'px' : 'wc';
  for (const f of [`img/fish-${st}`, `img/face-${st}`, `art/flow/${st}-water-tank`, 'art/flow/quill', ...(j ? [`art/flow/${st}-home`, `art/flow/${st}-things`, `art/flow/${st}-more`] : [])]) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = f + '.webp'; document.head.append(l); }
} catch (e) {}
// 접는 폰을 펼쳤거나 태블릿일 때. 폰 화면을 그대로 키워 채운다(화면 배율을 바꾸므로 누르는 자리도 함께 맞는다)
// 세로보다 가로가 더 긴 화면만 가운데에 놓고 양옆을 물빛으로 둔다. 보통 폰은 아무것도 바꾸지 않는다
const Fit = (() => {
  const TALL = 700, SLIM = 480, SQUARE = 1.02;                    // 키운 뒤 화면의 높이, 원래 폭, 이보다 넓적하면 양옆을 비운다
  const meta = document.querySelector('meta[name=viewport]'), base = meta.content; let was = '';
  // 창의 진짜 크기 W x H(dp)를 주면 [화면 폭, 게임 폭]. 짧은 쪽이 600보다 작으면 보통 폰이다
  function plan(W, H) {
    if (Math.min(W, H) < 600) return null; const tall = Math.min(TALL, H), w = tall * W / H, game = Math.min(w, tall * SQUARE);
    return w < SLIM ? [SLIM, SLIM] : [Math.round(w), Math.round(game)];
  }
  function now() {
    const p = matchMedia('(pointer:coarse)').matches ? plan(outerWidth || innerWidth, outerHeight || innerHeight) : null, key = p ? p.join() : ''; if (key === was) return; was = key;
    meta.content = p ? `width=${p[0]},viewport-fit=cover` : base; const s = document.documentElement; s.classList.toggle('big', !!p); p ? s.style.setProperty('--game', p[1] + 'px') : s.style.removeProperty('--game');
  }
  // 전체 화면으로 바뀔 때 화면 높이가 주소창만큼 크게 잡혀 아래 메뉴가 잘린 적이 있다(12-27 사용자 화면). 기기 화면보다 크지 않게 막는다
  function cap() { const a = document.getElementById('app'); if (a) a.style.maxHeight = matchMedia('(pointer:coarse)').matches && screen.width && Math.abs(outerWidth - screen.width) < 2 ? Math.ceil(innerWidth * screen.height / screen.width) + 'px' : ''; }
  const caps = () => { cap(); setTimeout(cap, 300); setTimeout(cap, 1200); }; caps(); for (const k of ['resize', 'orientationchange']) addEventListener(k, caps); for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, caps);
  // PC: 마우스가 있고 옆으로 넓은 창이면 가로 화면(wide.js, wide.css). 창을 줄이면 폰 모양으로 돌아온다
  let wide = false; const pc = () => { wide = matchMedia('(pointer:fine)').matches && innerWidth >= 960 && innerWidth >= innerHeight * 1.25; document.documentElement.classList.toggle('wide', wide); }; pc(); addEventListener('resize', pc);
  now(); addEventListener('resize', now); addEventListener('orientationchange', () => setTimeout(now, 200));
  return { plan, now, get wide() { return wide; } };
})();
