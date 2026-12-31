// 소리와 음악. 파일 없이 모두 Web Audio로 그 자리에서 만든다. 직접 지은 곡이라 남의 음원이 없다
// 음악은 set.music, 효과음과 물소리는 set.sound로 따로 끈다. set.music이 아직 없는 예전 기록은 set.sound를 따른다
// 브라우저 규칙 때문에 첫 터치 전에는 소리 장치를 만들지 않고, 화면이 가려지면 멈춘다
const Sound = (() => {
  let ac = null, out, music, sfx, room, noise, timer = 0, touched = false, want = '', held = null, song = null, bed = null, soon = 0, heard = '';
  const set = () => (typeof Core !== 'undefined' && Core.S && Core.S.set) || null, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const sfxOn = () => { const s = set(); return !!(s && s.sound); }, musicOn = () => { const s = set(); return !!(s && (s.music == null ? s.sound : s.music)); };
  const slot = () => (Core.S && Core.S.slot) || 0;
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12 - 69) / 12); };

  // ---------- 소리 장치 ----------
  function build() {
    if (ac) return true; const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}          // 아이폰에서 듣던 음악을 끊지 않는다
    try { ac = new A(); } catch (e) { ac = null; return false; }
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 10; lim.attack.value = .004; lim.release.value = .2; lim.connect(ac.destination);
    out = gain(1.05, lim); music = gain(musicOn() ? 1 : 0, out); sfx = gain(sfxOn() ? 1 : 0, out);
    const n = ac.sampleRate * 1.9 | 0, ir = ac.createBuffer(2, n, ac.sampleRate);                         // 물속 같은 부드러운 울림
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let v = 0; for (let i = 0; i < n; i++) { v += (Math.random() * 2 - 1 - v) * (.55 - .4 * i / n); d[i] = v * (1 - i / n) ** 3; } }
    room = ac.createConvolver(); room.buffer = ir; room.connect(gain(.5, out)); const send = gain(.4, room); music.connect(send);
    const L = ac.sampleRate * 5 | 0, X = ac.sampleRate * .5 | 0, raw = new Float32Array(L + X); let v = 0; for (let i = 0; i < L + X; i++) { v = v * .985 + (Math.random() * 2 - 1) * .09; raw[i] = v; }
    noise = ac.createBuffer(1, L, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < L; i++) d[i] = i < X ? raw[i] * Math.sqrt(i / X) + raw[L + i] * Math.sqrt(1 - i / X) : raw[i]; // 이음매가 들리지 않게 겹친다
    return true;
  }
  function gain(v, to) { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }
  function filter(type, f, to, q = .7) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }
  function glide(p, v, t) { const n = ac.currentTime; p.cancelScheduledValues(n); p.setValueAtTime(p.value, n); p.linearRampToValueAtTime(v, n + t); }
  // 들릴 것이 있고 화면이 보일 때만 돌린다. 손을 댄 순간에 불러야 소리가 열린다
  function wake() {
    if (!touched && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return; touched = true;
    if (!sfxOn() && !musicOn()) { if (ac && ac.state === 'running') ac.suspend(); return; }
    if (document.hidden || !build()) return; if (ac.state !== 'running') { const p = ac.resume(); p && p.catch(() => {}); } if (!timer) timer = setInterval(tick, 150); later();
  }
  function tick() { if (!ac || ac.state !== 'running') return; if (held) { if (held.el.isConnected) held.gone = 0; else if (++held.gone > 3) { held = null; apply(); } } pump(ac.currentTime + .7); }
  const first = () => { touched = true; wake(); };
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, first, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (ac) ac.suspend(); clearInterval(timer); timer = 0; } else if (touched) wake(); });

  // ---------- 악기 ----------
  let wob = 1;
  // 배음 하나를 울린다. a는 세지는 시간, t는 사라지는 시간
  function osc(to, type, f, at, t, vol, a = .006, bend) {
    f *= wob; if (bend) bend *= wob; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (bend) o.frequency.exponentialRampToValueAtTime(Math.max(20, bend), at + t);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + a); g.gain.exponentialRampToValueAtTime(.0004, at + Math.max(a + .02, t)); o.connect(g); g.connect(to); o.start(at); o.stop(at + Math.max(a + .02, t) + .03); return o;
  }
  const INS = {
    box(to, f, at, d, v) { osc(to, 'sine', f, at, 1.5, v); osc(to, 'sine', f * 3, at, .35, v * .16); osc(to, 'sine', f * 5.4, at, .09, v * .07); },                       // 오르골
    keys(to, f, at, d, v) { osc(to, 'triangle', f, at, 1.1 + d * .5, v * .75, .012); osc(to, 'sine', f * 2, at, .6, v * .18, .012); },                                    // 둥근 건반
    flute(to, f, at, d, v) {                                                                                                                                       // 풀피리
      v *= .52; const t = Math.max(.3, d), g = ac.createGain(), o = ac.createOscillator(), o2 = ac.createOscillator(), l = ac.createOscillator(), lg = gain(f * .006); o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f; l.frequency.value = 4.6; l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); const h = gain(.35, g); o.connect(g); o2.connect(h);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * .8, at + .09); g.gain.setValueAtTime(v * .8, at + t * .75); g.gain.linearRampToValueAtTime(0, at + t + .22); g.connect(to); for (const x of [o, o2, l]) { x.start(at); x.stop(at + t + .25); }
    },
    pad(to, f, at, d, v) { for (const c of [.997, 1.003]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f * c; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * .5, at + d * .35); g.gain.setValueAtTime(v * .5, at + d * .7); g.gain.linearRampToValueAtTime(0, at + d + .7); o.connect(g); g.connect(to); o.start(at); o.stop(at + d + .75); } },
    bass(to, f, at, d, v) { osc(to, 'sine', f, at, d + .3, v, .02); osc(to, 'triangle', f, at, d * .6, v * .25, .02); },
  };

  // ---------- 곡 ----------
  // 화음은 "낮은음:화음", 가락은 한 칸에 음 하나(- 이어짐, . 쉼). step은 한 칸의 초
  const SONGS = {
    tank: { step: .42, lead: 'box', arp: [0, , 1, , 2, , 1, ,], pad: .05,                                    // 집: 바장조, 따뜻한 오르골
      chords: 'F2:A3 C4 E4|D2:A3 C4 F4|Bb2:A3 D4 F4|C3:G3 C4 E4|F2:A3 C4 E4|D2:A3 C4 F4|G2:Bb3 D4 F4|C3:G3 Bb3 E4|Bb2:A3 D4 F4|C3:G3 C4 E4|A2:G3 C4 E4|D2:A3 D4 F4|G2:Bb3 D4 F4|C3:G3 Bb3 E4|F2:A3 C4 E4|F2:A3 C4 F4',
      tune: 'A4 . C5 . F5 - E5 -|D5 - . A4 C5 - - .|Bb4 . D5 . F5 - D5 -|C5 - - - G4 - . .|A4 . C5 . F5 - G5 -|A5 - F5 . D5 - - .|Bb4 . D5 . G5 - F5 -|E5 - - D5 C5 - - .|D5 - F5 - A5 - - .|G5 - E5 - C5 - - .|C5 - E5 - G5 - - .|F5 - - E5 D5 - - .|Bb4 - D5 - F5 - - .|E5 - D5 - C5 - G4 -|A4 - C5 - F5 - - -|. . . . . . . .' },
    village: { step: .29, lead: 'keys', arp: [, , 1, , 2, ,], both: 1, pad: .025,                             // 마을: 사장조 왈츠
      chords: 'G2:B3 D4|E2:B3 E4|C3:C4 E4|D3:A3 D4|G2:B3 D4|E2:B3 E4|A2:C4 E4|D3:C4 F#4|C3:C4 E4|G2:B3 D4|A2:C4 E4|D3:A3 F#4|C3:C4 E4|B2:B3 D4|D3:C4 F#4|G2:B3 D4',
      tune: 'D5 - - B4 D5 -|E5 - - D5 B4 -|C5 - - E5 G5 -|F#5 - - - A4 .|B4 - - D5 G5 -|F#5 - E5 - B4 -|C5 - - B4 A4 -|D5 - - - . .|E5 - - G5 E5 -|D5 - - B4 G4 -|A4 - - C5 E5 -|D5 - F#5 - A5 -|G5 - - E5 C5 -|D5 - - B4 F#4 -|A4 - - B4 C5 -|B4 - - - . .' },
    land: { step: .36, lead: 'flute', arp: [0, , 1, , , 1], pad: .045,                                       // 초록 논: 다섯 음만 쓰는 풀피리
      chords: 'G2:G3 D4|G2:B3 D4|C3:G3 E4|D3:A3 D4|E2:G3 B3|C3:G3 E4|D3:A3 D4|G2:G3 D4|C3:G3 E4|G2:B3 D4|A2:A3 E4|D3:A3 D4|E2:G3 B3|C3:G3 E4|D3:A3 D4|G2:G3 D4',
      tune: 'D5 - - E5 - D5|B4 - - - - .|E5 - - G5 - E5|D5 - - - - .|B4 - - D5 - B4|A4 - - G4 - -|A4 - - B4 - A4|G4 - - - - .|G5 - - E5 - D5|D5 - - B4 - -|E5 - - D5 - A4|A4 - - - - .|G4 - - B4 - D5|E5 - - - D5 -|B4 - A4 - - -|G4 - - - - .' },
    water: { step: .5, lead: 'box', arp: [], pad: .07, free: .3, hold: 2,                                     // 물속: 정해진 가락 없이 화음 안에서 드문드문
      chords: 'C2:G3 B3 E4|C2:G3 D4 E4|A2:G3 B3 E4|A2:G3 C4 E4|F2:A3 C4 E4|F2:A3 C4 G4|G2:A3 B3 E4|G2:G3 B3 D4', tune: '' },
    canal: { step: .47, lead: 'box', arp: [0, , , 2, , , , ,], pad: .07, free: .06,                             // 옛 수로: 라단조, 깊은 울림
      chords: 'D2:A3 D4 F4|D2:A3 C4 F4|Bb2:A3 D4 F4|Bb2:Bb3 D4 F4|G2:Bb3 D4 F4|G2:Bb3 D4 G4|A2:A3 D4 E4|A2:A3 C#4 E4',
      tune: 'D5 - - A4 - - F5 -|E5 - - D5 - - - .|D5 - - F5 - - A5 -|- - - . . . . .|G5 - - F5 - - D5 -|Bb4 - - - - . . .|A4 - - D5 - - E5 -|C#5 - - - - - . .' },
    forest: { step: .33, lead: 'flute', arp: [0, , 2, , 1, , 2, ,], pad: .045,                                // 숲속 개울: 도리아 가락의 풀피리
      chords: 'A2:A3 C4 E4|D3:A3 D4 F#4|A2:A3 C4 E4|E2:G3 B3 E4|C3:G3 C4 E4|G2:G3 B3 D4|D3:A3 D4 F#4|E2:G3 B3 E4|A2:A3 C4 E4|D3:A3 D4 F#4|G2:G3 B3 D4|A2:A3 C4 E4',
      tune: 'E5 - - C5 A4 - - .|F#4 - A4 - D5 - - .|C5 - - B4 A4 - E4 -|G4 - - - - . . .|E5 - - G5 E5 - C5 -|D5 - - B4 G4 - - .|A4 - - D5 F#5 - - .|E5 - - - - . . .|A5 - - G5 E5 - C5 -|D5 - - E5 F#5 - - .|G5 - D5 - B4 - - .|A4 - - - - . . .' },
    marsh: { step: .42, lead: 'flute', arp: [0, , , 1, , , 2, ,], pad: .06, drum: .5,                         // 붉은 습지: 마단조, 멀리서 북소리
      chords: 'E2:G3 B3 E4|G2:G3 B3 D4|A2:A3 C4 E4|E2:G3 B3 E4|C3:G3 C4 E4|D3:A3 D4 F#4|B2:F#3 B3 D4|E2:G3 B3 E4',
      tune: 'B4 - - - E5 - D5 -|B4 - - D5 - - - .|C5 - - - A4 - - .|B4 - - - - - . .|E5 - - - G5 - E5 -|F#5 - - D5 - - - .|D5 - - - B4 - - .|E4 - - - - . . .' },
    lake: { step: .45, lead: 'box', arp: [0, , 1, , 2, , 1, ,], pad: .06, free: .06,                           // 달빛 호수: 가장조 자장가
      chords: 'A2:A3 C#4 E4|F#2:A3 C#4 F#4|D3:A3 D4 F#4|E2:G#3 B3 E4|A2:A3 C#4 E4|C#3:G#3 C#4 E4|D3:A3 D4 F#4|E2:G#3 B3 E4',
      tune: 'E5 - - - C#5 - - -|A4 - - - C#5 - - .|F#5 - - - D5 - A4 -|B4 - - - - - . .|E5 - - - A5 - - -|G#5 - - - E5 - - .|F#5 - - E5 D5 - - .|B4 - - - - - . .' },
    shop: { step: .3, lead: 'keys', arp: [0, , 1, 2, , 1, , 2], pad: .03,                                     // 가게와 찻집: 느긋한 건반
      chords: 'C3:G3 B3 E4|A2:G3 C4 E4|D3:A3 C4 F4|G2:F3 B3 D4|C3:G3 B3 E4|A2:G3 C4 E4|D3:A3 C4 F4|G2:F3 B3 D4|F2:A3 C4 E4|E2:G3 B3 D4|G2:F3 B3 D4|C3:G3 C4 E4',
      tune: 'E5 - - D5 E5 - G5 -|C5 - - - A4 - - .|F5 - - E5 D5 - A4 -|B4 - - - - - . .|E5 - - G5 - - E5 -|A5 - - G5 E5 - - .|D5 - F5 - A5 - F5 -|D5 - - - B4 - - .|A4 - C5 - E5 - - .|D5 - - B4 G4 - - .|F5 - - D5 B4 - D5 -|C5 - - - - . . .' },
    play: { step: .185, lead: 'keys', arp: [0, , 1, , 0, , 2, ,], both: 1, pad: .02, drum: 1,           // 놀이: 통통 튀는 다장조. 밤에도 느려지지 않는다
      chords: 'C3:G3 C4 E4|F2:A3 C4 F4|C3:G3 C4 E4|G2:G3 B3 D4|A2:A3 C4 E4|F2:A3 C4 F4|G2:G3 B3 D4|C3:G3 C4 E4|A2:A3 C4 E4|F2:A3 C4 F4|C3:G3 C4 E4|G2:G3 B3 D4|A2:A3 C4 E4|F2:A3 C4 F4|G2:G3 B3 D4|C3:G3 C4 E4',
      tune: 'E5 . G5 . E5 . C5 .|F5 . A5 . F5 . C5 .|E5 . G5 . C6 - G5 .|D5 . G5 . B4 - . .|C5 . E5 . A5 - E5 .|F5 . A5 . C6 - A5 .|B5 . G5 . D5 . B4 .|C5 - - - . . . .|E5 - C5 . A4 . C5 .|F5 - C5 . A4 . C5 .|G5 - E5 . C5 . E5 .|D5 - - . . . . .|A5 . E5 . C5 . E5 .|A5 . F5 . C5 . F5 .|G5 . B5 . D6 - B5 .|C6 - - - . . . .' },
    fair: { step: .21, lead: 'flute', arp: [0, , 1, 2, , 1], both: 1, pad: .025, drum: 1,               // 계절 축제와 베타 쇼: 덩실거리는 사장조
      chords: 'G2:G3 B3 D4|G2:G3 B3 D4|C3:G3 C4 E4|D3:A3 D4 F#4|E2:G3 B3 E4|C3:G3 C4 E4|D3:A3 D4 F#4|G2:G3 B3 D4|C3:G3 C4 E4|G2:G3 B3 D4|E2:G3 B3 E4|D3:A3 D4 F#4|C3:G3 C4 E4|G2:G3 B3 D4|D3:A3 D4 F#4|G2:G3 B3 D4',
      tune: 'G5 - D5 B4 - D5|G5 - A5 G5 - D5|E5 - G5 E5 - C5|D5 - - A4 - .|B4 - E5 G5 - E5|E5 - D5 C5 - E5|D5 - F#5 A5 - F#5|G5 - - - . .|E5 - G5 C5 - E5|D5 - B4 G4 - B4|E5 - G5 B5 - G5|A5 - F#5 D5 - .|G5 - E5 C5 - E5|D5 - G5 B5 - G5|A5 - F#5 D5 - F#5|G5 - - - . .' },
    night: { step: .5, lead: 'box', arp: [0, , , , 2, , , ,], pad: .06,                                 // 하루 마무리: 짧은 자장가
      chords: 'F2:A3 C4 F4|D2:A3 D4 F4|Bb2:Bb3 D4 F4|C3:G3 C4 E4|F2:A3 C4 F4|A2:A3 C4 E4|C3:G3 Bb3 E4|F2:A3 C4 F4',
      tune: 'A4 - - - C5 - - -|D5 - - - A4 - - .|Bb4 - - - D5 - - -|C5 - - - - - . .|A4 - - - F5 - - -|E5 - - - C5 - - .|G4 - - - Bb4 - - -|A4 - - - - - . .' },
    // 집과 마을은 계절마다 곡이 다르다. 봄은 위의 tank와 village 
    village1: { step: .24, lead: 'flute', arp: [0, , 1, , 2, , 1, ,], pad: .03,   // 마을의 여름: 다장조, 씩씩한 풀피리
      chords: 'C3:G3 C4 E4|G2:G3 B3 D4|A2:A3 C4 E4|F2:A3 C4 F4|C3:G3 C4 E4|G2:G3 B3 D4|F2:A3 C4 F4|G2:G3 B3 D4|F2:A3 C4 F4|G2:G3 B3 D4|E2:G3 B3 E4|A2:A3 C4 E4|F2:A3 C4 F4|G2:G3 B3 D4|C3:G3 C4 E4|C3:G3 C4 E4',
      tune: 'G5 - E5 - C5 - E5 -|D5 - - - B4 - D5 -|C5 - E5 - A5 - G5 -|F5 - - - - - . .|G5 - E5 - C5 - E5 -|D5 - G5 - - - B4 -|C5 - F5 - E5 - C5 -|D5 - - - - - . .|A5 - - G5 F5 - A5 -|G5 - - D5 B4 - D5 -|E5 - - G5 B5 - G5 -|A5 - - - E5 - . .|F5 - A5 - C6 - A5 -|G5 - F5 - D5 - B4 -|C5 - - - - - - .|. . . . . . . .' },
    village2: { step: .3, lead: 'keys', arp: [, , 1, , 2, ,], both: 1, pad: .03,   // 마을의 가을: 마단조 왈츠
      chords: 'E2:G3 B3 E4|C3:G3 C4 E4|G2:G3 B3 D4|D3:A3 D4 F#4|E2:G3 B3 E4|A2:A3 C4 E4|B2:A3 B3 D#4|E2:G3 B3 E4|C3:G3 C4 E4|D3:A3 D4 F#4|G2:G3 B3 D4|E2:G3 B3 E4|A2:A3 C4 E4|B2:A3 B3 D#4|E2:G3 B3 E4|E2:G3 B3 E4',
      tune: 'B4 - - E5 - F#5|G5 - - E5 - .|D5 - - G5 - B5|A5 - - F#5 - .|G5 - - F#5 E5 -|C5 - - E5 - A5|F#5 - - D#5 - B4|E5 - - - - .|G5 - - E5 - G5|F#5 - - D5 - F#5|B5 - - G5 D5 -|E5 - - B4 - .|C5 - E5 A5 - G5|F#5 - - D#5 - F#5|E5 - - - - .|. . . . . .' },
    village3: { step: .33, lead: 'box', arp: [0, , , 1, , , 2, ,], pad: .045,   // 마을의 겨울: 가장조 오르골
      chords: 'A2:A3 C#4 E4|D3:A3 D4 F#4|A2:A3 C#4 E4|E2:G#3 B3 E4|F#2:A3 C#4 F#4|D3:A3 D4 F#4|B2:B3 D4 F#4|E2:G#3 B3 E4|A2:A3 C#4 E4|D3:A3 D4 F#4|A2:A3 C#4 E4|F#2:A3 C#4 F#4|D3:A3 D4 F#4|E2:G#3 B3 E4|A2:A3 C#4 E4|A2:A3 C#4 E4',
      tune: 'E5 - C#5 - E5 - A5 -|F#5 - - - D5 - . .|C#5 - E5 - A5 - C#6 -|B5 - - - - - . .|A5 - F#5 - C#5 - F#5 -|D5 - - - F#5 - . .|D5 - F#5 - B5 - A5 -|G#5 - - - E5 - . .|E5 - C#5 - E5 - A5 -|A5 - F#5 - D5 - - .|E5 - A5 - C#6 - B5 -|A5 - - - F#5 - . .|F#5 - - A5 F#5 - D5 -|E5 - - G#5 B5 - G#5 -|A5 - - - - - - .|. . . . . . . .' },
    tank1: { step: .36, lead: 'keys', arp: [0, , 2, , 1, , 2, ,], pad: .04,   // 집의 여름: 내림나장조, 산들거리는 건반
      chords: 'Bb2:Bb3 D4 F4|G2:Bb3 D4 G4|Eb3:Bb3 Eb4 G4|F2:A3 C4 F4|Bb2:Bb3 D4 F4|D3:A3 D4 F4|Eb3:Bb3 Eb4 G4|F2:A3 C4 F4|G2:Bb3 D4 G4|D3:A3 D4 F4|Eb3:Bb3 Eb4 G4|Bb2:Bb3 D4 F4|C3:G3 C4 Eb4|F2:A3 C4 Eb4|Bb2:Bb3 D4 F4|Bb2:Bb3 D4 F4',
      tune: 'F5 - D5 - Bb4 - D5 -|G5 - - F5 D5 - - .|Eb5 - G5 - Bb5 - G5 -|F5 - - - C5 - . .|D5 - F5 - Bb5 - F5 -|A5 - - F5 D5 - - .|G5 - F5 - Eb5 - Bb4 -|C5 - - - - - . .|D5 - - G5 Bb5 - G5 -|A5 - - F5 D5 - - .|G5 - Eb5 - Bb4 - Eb5 -|D5 - - - F5 - . .|Eb5 - G5 - C5 - Eb5 -|F5 - - Eb5 C5 - A4 -|Bb4 - - - - - - .|. . . . . . . .' },
    tank2: { step: .42, lead: 'flute', arp: [0, , , 1, , 2, , ,], pad: .05,   // 집의 가을: 라단조, 쓸쓸하지만 포근한 풀피리
      chords: 'D3:A3 D4 F4|Bb2:Bb3 D4 F4|F2:A3 C4 F4|C3:G3 C4 E4|D3:A3 D4 F4|G2:Bb3 D4 G4|A2:A3 C#4 E4|D3:A3 D4 F4|Bb2:Bb3 D4 F4|F2:A3 C4 F4|G2:Bb3 D4 G4|A2:A3 C#4 E4|Bb2:Bb3 D4 F4|C3:G3 C4 E4|D3:A3 D4 F4|D3:A3 D4 F4',
      tune: 'A4 - D5 - F5 - - .|F5 - - E5 D5 - - .|C5 - F5 - A5 - - .|G5 - - - E5 - . .|F5 - - E5 D5 - A4 -|Bb4 - D5 - G5 - - .|E5 - - - C#5 - - .|D5 - - - - - . .|F5 - - D5 Bb4 - D5 -|C5 - - F5 A5 - - .|G5 - - F5 D5 - Bb4 -|A4 - - C#5 E5 - - .|D5 - F5 - Bb5 - - .|G5 - - E5 C5 - E5 -|D5 - - - - - - .|. . . . . . . .' },
    tank3: { step: .42, lead: 'box', arp: [0, , 1, , 2, ,], pad: .055,   // 집의 겨울: 다장조 6박자, 난롯가 자장가
      chords: 'C3:G3 C4 E4|A2:A3 C4 E4|F2:A3 C4 F4|G2:G3 B3 D4|C3:G3 C4 E4|E2:G3 B3 E4|F2:A3 C4 F4|G2:G3 B3 D4|A2:A3 C4 E4|E2:G3 B3 E4|F2:A3 C4 F4|C3:G3 C4 E4|D3:A3 D4 F4|G2:G3 B3 F4|C3:G3 C4 E4|C3:G3 C4 E4',
      tune: 'G5 - - E5 - G5|C6 - - A5 - .|A5 - - F5 - A5|G5 - - D5 - .|E5 - - G5 - C6|B5 - - G5 - .|A5 - G5 F5 - C5|D5 - - - - .|C5 - - E5 - A5|G5 - - B4 - E5|F5 - A5 C6 - A5|G5 - - E5 - .|F5 - - D5 - A5|G5 - - F5 - B4|C5 - - - - .|. . . . . .' },
    field: { step: .37, lead: 'keys', arp: [0, , 2, , 1, , 2, ,], pad: .04,                         // 할머니의 뜰, 옛 연못, 모임: 라장조, 볕 드는 오후
      chords: 'D2:A3 D4 F#4|B2:A3 D4 F#4|G2:G3 B3 D4|A2:A3 C#4 E4|D2:A3 D4 F#4|F#2:A3 C#4 F#4|G2:G3 B3 D4|A2:A3 C#4 E4|E2:G3 B3 E4|A2:A3 C#4 E4|D2:A3 D4 F#4|B2:F#3 B3 D4|G2:G3 B3 D4|A2:G3 C#4 E4|D2:A3 D4 F#4|D2:A3 D4 F#4',
      tune: 'F#5 - - E5 D5 - A4 -|B4 - D5 - F#5 - - .|G5 - - F#5 D5 - B4 -|E5 - - - C#5 - - .|F#5 - - G5 A5 - F#5 -|A5 - - F#5 C#5 - - .|B4 - D5 - G5 - F#5 -|E5 - - - - . . .|G5 - - F#5 E5 - B4 -|C#5 - E5 - A5 - - .|F#5 - - E5 D5 - - .|D5 - - B4 F#4 - - .|B4 - - D5 G5 - - .|E5 - - C#5 A4 - C#5 -|D5 - - - - - - .|. . . . . . . .' },
    festival: { step: .34, lead: 'box', arp: [0, , 1, 2, , 1, 2, ,], both: 1, pad: .05, drum: 1,                 // 등불 축제: 라장조
      chords: 'D3:A3 D4 F#4|A2:A3 C#4 E4|B2:B3 D4 F#4|G2:B3 D4 G4|G2:B3 D4 G4|D3:A3 D4 F#4|E2:B3 D4 G4|A2:A3 C#4 E4|D3:A3 D4 F#4|A2:A3 C#4 E4|B2:B3 D4 F#4|G2:B3 D4 G4|E2:B3 D4 G4|A2:G3 C#4 E4|D3:A3 D4 F#4|D3:A3 D4 F#4',
      tune: 'F#5 - - E5 D5 - A4 -|C#5 - - D5 E5 - - .|D5 - - C#5 B4 - F#4 -|B4 - - C#5 D5 - - .|G5 - - F#5 D5 - B4 -|F#5 - - - A5 - - .|E5 - - F#5 G5 - E5 -|C#5 - - - - - . .|F#5 - A5 - D5 - F#5 -|E5 - - D5 C#5 - - .|D5 - F#5 - B5 - A5 -|G5 - - F#5 D5 - - .|E5 - - F#5 G5 - - .|A5 - G5 - E5 - C#5 -|D5 - - - - - - -|. . . . . . . .' },
  };
  // 곡마다 [크기, 조]. 크기는 곡끼리 잰 음량을 맞추는 값이고, 조는 다장조에서 몇 반음 떨어졌는지(축하 소리를 지금 곡에 맞춰 옮긴다)
  const MIX = { tank: [1, 5], village: [1.16, -5], land: [.79, -5], water: [1.05, 0], canal: [1.05, 5], forest: [.83, -5], marsh: [.85, -5], lake: [1.05, -3], shop: [1.18, 0], play: [1.05, 0], fair: [.87, -5], night: [.95, 5], festival: [.87, 2], field: [1.16, 2], village1: [.82, 0], village2: [1.15, -5], village3: [1, -3], tank1: [1.15, -2], tank2: [.82, 5], tank3: [1, 0] };
  for (const s of Object.values(SONGS)) {                          // 읽기 쉬운 글을 한 번만 풀어 둔다
    s.chords = s.chords.split('|').map(x => { const [b, c] = x.split(':'); return { bass: hz(b), notes: c.split(' ').map(hz) }; });
    s.tune = s.tune ? s.tune.split('|').join(' ').split(' ').map((n, i, a) => { if (n === '-' || n === '.') return null; let d = 1; while (a[i + d] === '-') d++; return { f: hz(n), d }; }) : [];
    s.n = s.tune.length ? s.tune.length / s.chords.length : 8;
  }
  function play(kind, v = .5) {
    if (song) { const g = song.g; glide(g.gain, 0, 1.6); setTimeout(() => g.disconnect(), 3500); song = null; }
    if (!kind) return; const s = SONGS[kind], g = gain(0), soft = filter('lowpass', 6000, music); g.connect(soft); glide(g.gain, v * MIX[kind][0], 2.2); song = { v, kind, s, g, soft, deep: 0, i: 0, next: ac.currentTime + .5 };
  }
  // until까지 울릴 음을 미리 적어 둔다. 화면이 잠깐 끊겨도 음악은 끊기지 않는다
  function pump(until) {
    if (song) { if (song.next < ac.currentTime) { if (song.mute) while (song.next < ac.currentTime) { song.i++; song.next += song.s.step; } else song.next = ac.currentTime + .05; } while (song.next < until) { step(song, song.next); song.i++; song.next += song.s.step * (hot && song.kind === 'play' ? 1 - hot * .2 : 1); } }
    { const b = bed; if (b) { if (b.next < ac.currentTime - 1) b.next = ac.currentTime + .3; while (b.next < until) { b.life(b.next); b.next += rnd(...b.gap); } } }
  }
  // 하루의 시간과 비, 눈에는 음악이 달라지지 않는다. 가락 말고 또렷한 음을 더 얹지 않는다. 메아리와 빗방울 음을 넣었더니 음악 두 개가 겹친 것처럼 들렸다
  function step(q, t) {
    const s = q.s, total = s.chords.length * s.n, k = q.i % total, bar = k / s.n | 0, b = k % s.n, pass = q.i / total | 0, c = s.chords[bar];
    const h = () => t + rnd(0, .012), len = s.step * s.n;
    if (!b) { INS.bass(q.g, c.bass < 60 ? c.bass * 2 : c.bass, t, len * .8, .2); if (!(bar % (s.hold || 1))) for (const f of c.notes) INS.pad(q.g, f, t, len * (s.hold || 1), s.pad); }
    const a = s.arp[b]; if (a != null) for (const f of s.both ? c.notes : [c.notes[a % c.notes.length]]) INS.keys(q.g, f, h(), s.step, (s.both ? .06 : .09));
    const m = s.tune[k], sing = pass % 3 !== 2;                       // 세 번째마다 가락을 쉬어 덜 질리게 한다
    if (m && (q.mute ? q.auto.has(k) && !pass : sing)) { INS[s.lead](q.g, m.f, h(), m.d * s.step, b ? .19 : .22); }
    if (Math.random() < (sing && s.tune.length ? 0 : s.free || .13)) INS['box'](q.g, pick(c.notes) * pick([2, 2, 4]), h(), s.step * 2, rnd(.06, .13));
    if (q.kit) {                                                     // 리듬 헤엄의 북: 큰북, 손뼉, 신나는 시간에는 찰랑이
      const w = s.n === 6, big = w ? !(b % 3) : !(b % 4), clap = w ? b === 3 : b % 4 === 2; if (big && !(s.drum && !w)) osc(q.g, 'sine', b ? 130 : 105, t, .2, b ? .2 : .28, .003, 48); if (clap) hiss(q.g, t, .07, 1500, 2400, .22, 1); if (q.kit > 1) hiss(q.g, t, .035, 6500, 8000, b % 2 ? .1 : .16, 1);
    }
    if (s.drum && !(b % (s.n === 6 ? 3 : 4))) osc(q.g, 'sine', b ? 150 : 110, t, .22, (b ? .12 : .2) * s.drum, .004, 55);
  }

  // 리듬 헤엄: 가락을 한 번만 흘린다. 칠 음은 비워 두고 반주만 미리 적으며, 톡 치면 그 음을 바로 울린다
  // 소리 장치가 없거나 꺼져 있으면 화면의 시간으로 센다
  // o: from, to 마디, rate 빠르기, fill 이보다 긴 빈틈을 채움, echo 두 마디씩 짝지어 앞 마디는 저절로 울리고(call) 뒤 마디에서 같은 박자를 친다
  function track(kind, gap, o = {}) {
    wake(); const S0 = SONGS[kind], s = { ...S0, step: S0.step / (o.rate || 1) }, i0 = (o.from || 0) * s.n, i1 = o.to ? o.to * s.n : s.tune.length, notes = [], call = [], auto = new Set(); let last = -9;
    s.tune.forEach((m, i) => { if (!m || i < i0 || i >= i1) return; const at = (i - i0) * s.step, bar = (i - i0) / s.n | 0; if (o.echo && bar % 2) return; if (at - last < gap) return auto.add(i); last = at; const q = { at, f: m.f, d: m.d }; if (!o.echo) return notes.push(q); auto.add(i); call.push(q);
      const c = s.chords[(i / s.n | 0) + 1]; if (!c || i + s.n >= i1) return; const L = c.notes.map(f => f * 2), f = L.reduce((x, y) => Math.abs(Math.log(y / m.f)) < Math.abs(Math.log(x / m.f)) ? y : x); notes.push({ at: at + s.n * s.step, f, d: m.d }); });
    if (o.fill && !o.echo) for (let i = notes.length - 1; i > 0; i--) { const a = notes[i - 1], n = Math.round((notes[i].at - a.at) / s.step), half = n >> 1; if (n * s.step > o.fill) { notes.splice(i, 0, { at: a.at + half * s.step, f: a.f, d: Math.min(2, n - half) }); a.d = Math.min(a.d, half); i += 2; } }
    want = kind; const live = ac && ac.state === 'running' && musicOn(), LEAD = 1.8; let t = -LEAD, start = 0, mine = null;   // 첫 방울이 화면 오른쪽 끝에서 입까지 오는 만큼만 기다린다
    if (live) { apply(); play(kind); start = ac.currentTime + LEAD; mine = Object.assign(song, { s, i: i0, next: start, mute: 1, auto, kit: 1 }); }
    const ring = (f, d, v) => { if (!ac || ac.state !== 'running' || !sfxOn() && !musicOn()) return; const g = gain(.62 * MIX[kind][0], out); INS[s.lead](g, f, ac.currentTime + .004, d * s.step, v); setTimeout(() => g.disconnect(), 4000); };
    return { notes, call, step: s.step, beat: s.n === 6 ? 3 : 2, len: (i1 - i0) * s.step, now: dt => live ? t = Math.max(t, ac.currentTime - start - (ac.outputLatency || 0)) : t += dt, stop: () => { want = 'tank'; if (song && song.mute) play(null); later(); },
      hit: n => ring(n.f, n.d, .24), pluck: (f, v = .15) => ring(f, 1, v), kit: n => { if (mine) mine.kit = n; },              // kit: 1 북, 2 찰랑이까지(신나는 시간)
      dull: () => { if (!mine || song !== mine) return; const q = mine.soft.frequency, n = ac.currentTime; q.cancelScheduledValues(n); q.setValueAtTime(700, n); q.linearRampToValueAtTime(6000, n + .7); } };   // 놓치면 음악이 잠깐 먹먹해진다
  }

  // ---------- 춤 심사의 음악: 북과 튕기는 베이스가 박자를 끌고, 내 차례 앞 마디에서는 하나 둘 셋만 남는다 ----------
  // 한 마디는 열여섯 칸. swing은 뒤 박자를 살짝 늦춰 통통 튀게 한다. 가락은 두지 않는다. 친구와 내가 추는 동작이 가락이 된다
  const GROOVE = {
    turn: { bpm: 122, swing: .16, kick: [0, 6, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [14], bass: { 0: 0, 4: 12, 6: 7, 8: 0, 10: 12, 14: 10 }, stab: [6, 14], wood: [] },
    fan: { bpm: 112, swing: .08, kick: [0, 3, 8, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], open: [6], bass: { 0: 0, 3: 0, 6: 12, 8: 0, 10: 7, 11: 10, 14: 12 }, stab: [4, 7, 15], wood: [] },
    flap: { bpm: 126, swing: 0, kick: [0, 6, 8, 14], snare: [4, 12], hat: [2, 6, 10, 14], open: [], bass: { 0: 0, 3: 7, 6: 12, 8: 0, 11: 7, 14: 12 }, stab: [3, 6, 11], wood: [0, 3, 6, 10, 12] },
    wave: { bpm: 98, swing: .24, kick: [0, 8, 11], snare: [4, 12], hat: [0, 3, 4, 7, 8, 11, 12, 15], open: [6], bass: { 0: 0, 3: 7, 6: 12, 8: 0, 11: 10, 14: 7 }, stab: [4, 11], wood: [] },
    crown: { bpm: 104, swing: 0, kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15], open: [2, 6, 10, 14], bass: { 0: 0, 2: 12, 4: 0, 6: 12, 8: 0, 10: 12, 12: 7, 14: 10 }, stab: [6, 14], wood: [] },
    twin: { bpm: 114, swing: 0, kick: [0, 6, 8, 14], snare: [12], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [], bass: { 0: 0, 3: 7, 6: 12, 8: 0, 11: 7, 14: 12 }, stab: [2, 5, 10, 13], wood: [0, 3, 6, 10, 12] },
    snap: { bpm: 128, swing: .1, kick: [0, 8, 10], snare: [4, 12], hat: [2, 6, 10, 14], open: [14], bass: { 0: 0, 4: 7, 8: 12, 12: 7 }, stab: [2, 6, 10, 14], wood: [6, 14] },
    giant: { bpm: 86, swing: 0, kick: [0, 3, 10], snare: [8], hat: [0, 4, 8, 12], open: [14], bass: { 0: 0, 3: 0, 6: 12, 10: 0, 13: 10 }, stab: [8], wood: [] },
    pose: { bpm: 112, swing: .12, kick: [0, 3, 6, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], open: [], bass: { 0: 0, 3: 12, 4: 10, 6: 12, 10: 0, 11: 7, 14: 10 }, stab: [2, 9, 14], wood: [] },
    glow: { bpm: 118, swing: 0, kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 4, 8, 12], open: [2, 6, 10, 14], bass: { 2: 0, 3: 12, 6: 0, 7: 12, 10: 7, 11: 10, 14: 12 }, stab: [0, 3, 6, 10], wood: [15] } };
  const TURN = { turn: { kick: [0, 3, 8, 11], bass: { 0: 0, 3: 7, 6: 10, 8: 12, 11: 7, 14: 0 } }, fan: { kick: [0, 6, 8, 14], bass: { 0: 0, 2: 12, 4: 0, 7: 10, 8: 7, 12: 0, 14: 12 } }, flap: { kick: [0, 3, 6, 8, 11], bass: { 0: 12, 3: 7, 6: 0, 8: 12, 11: 7, 14: 0 } }, wave: { kick: [0, 6, 8], bass: { 0: 12, 4: 7, 8: 0, 12: 7, 15: 10 } }, crown: { kick: [0, 4, 8, 11, 12], bass: { 0: 0, 3: 0, 4: 12, 7: 7, 8: 0, 11: 0, 12: 12 } }, twin: { kick: [0, 4, 8, 12], bass: { 0: 12, 3: 0, 6: 7, 8: 12, 11: 0, 14: 7 } }, snap: { kick: [0, 3, 8, 14], bass: { 0: 12, 3: 7, 8: 0, 11: 7, 14: 12 } }, giant: { kick: [0, 6, 10], bass: { 0: 12, 4: 0, 6: 0, 10: 7, 14: 0 } }, pose: { kick: [0, 4, 8, 12], bass: { 0: 0, 2: 12, 4: 0, 7: 10, 8: 7, 10: 12, 14: 0 } }, glow: { kick: [0, 3, 8, 11], bass: { 0: 0, 2: 12, 6: 7, 8: 0, 10: 12, 14: 10 } } };
  const PROG = [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'D'], [5, 'M'], [0, 'M']], QUAL = { M: [0, 4, 7, 9, 12], m: [0, 3, 7, 10, 12], D: [0, 4, 7, 10, 12] };
  function groove(kind, fast, plan) {
    wake(); const G = GROOVE[kind], Q = 60 / (G.bpm * fast), BAR = Q * 4, LEAD = BAR, hzm = n => 440 * 2 ** ((n - 69) / 12), low = r => r > 6 ? r - 12 : r, loud = () => musicOn() || sfxOn(), mid = .5 + G.swing / 2;
    const at = s8 => { const b = Math.floor(s8 / 2), f = s8 / 2 - b; return (b + (f < .5 ? f * 2 * mid : mid + (f - .5) * 2 * (1 - mid))) * Q; }, pos = t => { const b = Math.floor(t / Q), f = t / Q - b; return (b + (f < mid ? f / mid * .5 : .5 + (f - mid) / (1 - mid) * .5)) * 2; };
    let t = -LEAD, start = 0, next = -1, bus = null, timer2 = 0, hot = 0, froze = false, tone = null, rise = null; const last = plan.length;
    const blow = (to, type, f, at0, d, v, cut, q = 1) => { const b = filter('lowpass', cut, to, q); b.frequency.setValueAtTime(cut, at0); b.frequency.exponentialRampToValueAtTime(Math.max(180, cut * .25), at0 + d); osc(b, type, f, at0, d, v, .004); };
    // 북과 찰랑이는 밝은 잡음으로 만든다. 폰의 작은 스피커에서도 또렷하게 들린다
    const bright = () => { if (groove.w && groove.w.sampleRate === ac.sampleRate) return groove.w; const b = groove.w = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
    const nz = (x, d, f, v, type = 'highpass', q = .8) => { const n = ac.createBufferSource(), g = ac.createGain(), b = filter(type, f, bus, q); n.buffer = bright(); n.connect(g); g.connect(b); g.gain.setValueAtTime(v, x); g.gain.exponentialRampToValueAtTime(.0005, x + d); n.start(x, Math.random() * .7); n.stop(x + d + .02); };
    const D = { kick: (x, v = 1) => { osc(bus, 'sine', 165, x, .17, .42 * v, .002, 48); osc(bus, 'triangle', 420, x, .03, .16 * v, .001, 120); }, snare: (x, v = 1) => { nz(x, .14, 1500, .24 * v); osc(bus, 'triangle', 215, x, .09, .2 * v, .002, 140); }, clap: (x, v = 1) => { for (const k of [0, .011, .023]) nz(x + k, k > .02 ? .13 : .012, 1700, .5 * v, 'bandpass', 1.1); }, hat: (x, v = 1, d = .035) => nz(x, d, 7500, .15 * v), wood: (x, v = 1, f = 900) => { osc(bus, 'sine', f, x, .06, .2 * v, .001, f * .8); osc(bus, 'triangle', f * 2.4, x, .025, .08 * v, .001); } };
    const bassN = (f, x, d, v) => { blow(bus, 'sawtooth', f, x, d, v * .5, 900, 4); osc(bus, 'sine', f, x, d, v * .42, .004); blow(bus, 'square', f * 2, x, d * .5, v * .14, 1500, 2); }, stab = (r, q, x, v) => { for (const n of [QUAL[q][1], QUAL[q][3], QUAL[q][2] + 12]) blow(bus, 'sawtooth', hzm(60 + low(r) + n), x, .11, v, 2600, 2); };
    function bar(n) {
      const x0 = start + n * BAR, T16 = s => Math.max(ac.currentTime, x0 + at(s / 2)), k = n < 0 ? 'in' : n >= last ? 'end' : plan[n][0], [r, q] = n < 0 || n >= last ? PROG[0] : k === 'count' ? [7, 'D'] : PROG[plan[n][1] % PROG.length], root = hzm(36 + (r > 7 ? r - 12 : r));
      if (k === 'end') { D.kick(T16(0)); D.clap(T16(0)); nz(T16(0), .9, 5500, .13); bassN(root, T16(0), .7, .6); stab(r, q, T16(0), .1); return; }
      if (k === 'in') { [0, 4, 8].forEach((s, i) => D.wood(T16(s), 1.1, 900)); [12, 13, 14, 15].forEach((s, i) => D.snare(T16(s), .35 + i * .17)); return; }
      if (k === 'count') {                                             // 하나, 둘, 셋! 그리고 북이 굴러 내 차례로 넘어간다
        bassN(root, T16(0), .3, .5); stab(r, q, T16(0), .07); [0, 4, 8].forEach((s, i) => { D.clap(T16(s), .9); D.kick(T16(s), .7); osc(bus, 'triangle', 784, T16(s), .13, .2, .004); osc(bus, 'sine', 1568, T16(s), .07, .07, .004); }); [2, 6, 10].forEach(s => D.hat(T16(s), .8)); [12, 13, 14, 15].forEach((s, i) => D.snare(T16(s), .3 + i * .2)); osc(bus, 'triangle', 1047, T16(12), .2, .24, .004); return;
      }
      // 멈춤 춤: 자세를 지키는 동안은 음악도 뚝 끊긴다. 시계 소리만 남는다
      const hush = plan[n][2] || [], quiet = s => hush.some(([a, b]) => s >= a && s < b), on = L => L.filter(s => !quiet(s)); for (let s = 0; s < 16; s += 2) if (quiet(s)) D.wood(T16(s), s % 4 ? .3 : .5, 1700);
      const me = k === 'me', ph = plan[n][1], end = plan.reduce((m, p) => Math.max(m, p[1]), 0), sec = end < 4 ? 0 : ph === end ? 3 : ph === end - 1 ? 2 : ph > 1 ? 1 : 0, V = sec === 1 ? TURN[kind] : sec === 2 ? { kick: [0], bass: G.bass } : G; if (sec === 3) { [2, 6, 10, 14].forEach(s => { if (!quiet(s)) D.hat(T16(s), .9, .12); }); if (!quiet(0)) nz(T16(0), .7, 5500, .1); } on(V.kick).forEach(s => D.kick(T16(s), s ? .85 : 1)); on(G.snare).forEach(s => { if (sec !== 2) D.snare(T16(s), .75); D.clap(T16(s), .7); }); on(G.hat).forEach(s => D.hat(T16(s), s % 4 === 2 ? 1 : .55)); on(G.open).forEach(s => D.hat(T16(s), .8, .16)); on(G.wood).forEach(s => D.wood(T16(s), .55, 1150));
      if (me) nz(T16(0), .6, 6000, .09); for (const s of on(Object.keys(V.bass))) bassN(root * 2 ** (V.bass[s] / 12), T16(+s), Q * .42, .5); on(G.stab).forEach(s => stab(r, q, T16(s), me ? .035 : .05)); if (hot > 1) for (let s = 0; s < 16; s++) if (!quiet(s)) D.hat(T16(s), s % 4 ? .3 : .6, .02);
    }
    const feed = () => { if (froze || !ac || ac.state !== 'running') return; while (next <= last && start + next * BAR < ac.currentTime + .28) { if (musicOn()) bar(next); next++; } };
    // 폰은 처음 누른 뒤에야 소리를 켜 주고, 켜지기까지 잠깐 걸린다. 켜질 때까지 첫 박자를 기다리고(1.5초까지), 그보다 늦으면 지금 박자부터 이어 붙인다
    let live = false, over = false, held = 0;
    const arm = () => { if (live || over || !ac || ac.state !== 'running' || !loud()) return; live = true; want = ''; if (song) play(null); if (bed) { const b = bed; glide(b.g.gain, .25, .4); } tone = filter('lowpass', 18000, out, .5); bus = gain(0.8, tone); bus.connect(gain(.05, room)); bright(); const late = t > -LEAD + .01; start = ac.currentTime - t + (late ? 0 : .12); if (late) next = Math.ceil(t / BAR); feed(); timer2 = setInterval(feed, 70); };
    arm(); if (!live && ac && loud()) { ac.addEventListener('statechange', arm); held = 1.5; }
    const lead = (f, mine, v) => { if (!ac || ac.state !== 'running' || !sfxOn() && !musicOn()) return; const x = ac.currentTime + .003, b = bus || out; if (mine) { blow(b, 'square', f, x, .22, v * .55, 4200, 2); osc(b, 'triangle', f, x, .3, v, .003); osc(b, 'sine', f * 2, x, .12, v * .4, .003); } else { osc(b, 'sine', f, x, .34, v, .003); osc(b, 'sine', f * 4, x, .07, v * .3, .002); } };
    // 꾹 누르는 동안 차오르는 소리. 떼면 바로 멎는다
    const charge = (ph, dur, how) => { settle(); if (!bus || ac.state !== 'running') return; const x = ac.currentTime + .01, [r] = PROG[ph % PROG.length], f = hzm(60 + low(r)), g = ac.createGain(), b = filter('lowpass', 500, g, 5), L = []; g.connect(bus); g.gain.setValueAtTime(.001, x); g.gain.linearRampToValueAtTime(.13, x + dur); b.frequency.setValueAtTime(420, x); b.frequency.exponentialRampToValueAtTime(3600, x + dur); for (const c of how === 'low' ? [.5, .503] : [1, 1.006]) { const o = ac.createOscillator(); o.type = how === 'wave' ? 'triangle' : 'sawtooth'; o.frequency.setValueAtTime(f * c, x); if (how === 'wave') { const n = Math.max(1, Math.round(dur / Q)); for (let i = 0; i < n; i++) { o.frequency.exponentialRampToValueAtTime(f * c * 1.5, x + dur * (i + .5) / n); o.frequency.exponentialRampToValueAtTime(f * c, x + dur * (i + 1) / n); } } else o.frequency.exponentialRampToValueAtTime(f * c * 2, x + dur); o.connect(b); o.start(x); o.stop(x + dur + .4); L.push(o); }
      const n = ac.createBufferSource(), h = filter('highpass', 3000, g); n.buffer = bright(); n.loop = true; n.connect(gain(.12, h)); n.start(x); n.stop(x + dur + .4); rise = g; };
    const settle = () => { if (!rise) return; const g = rise; rise = null; glide(g.gain, 0, .025); setTimeout(() => g.disconnect(), 200); };
    // 딱 맞은 순간: 북, 손뼉, 심벌, 화음, 빠르게 올라가는 세 음을 한 번에 겹친다
    const slam = (ph, power) => { settle(); if (!bus || ac.state !== 'running') return; const x = ac.currentTime + .003, [r, q] = PROG[ph % PROG.length]; D.kick(x, .95 * power); D.clap(x, 1.05 * power); D.snare(x, .55 * power); nz(x, .75, 5200, .16 * power); stab(r, q, x, .13 * power); [0, 2, 4].forEach((n, i) => osc(bus, 'triangle', hzm(84 + low(r) + QUAL[q][n]), x + i * .035, .3, .15 * power, .002)); };
    const snap = v => { if (!bus || ac.state !== 'running') return; const x = ac.currentTime + .003; D.clap(x, .8 * v); D.wood(x, 1.2 * v, 1250); osc(bus, 'sine', 210, x, .09, .3 * v, .001, 70); };
    // 자이언트의 쿵: 아주 낮은 북과 큰 종의 울림
    const stomp = v => { if (!bus || ac.state !== 'running') return; const x = ac.currentTime + .003; osc(bus, 'sine', 120, x, .5, .6 * v, .002, 40); osc(bus, 'triangle', 300, x, .06, .25 * v, .001, 90); nz(x, .3, 260, .3 * v, 'lowpass', .7); [[392, .16], [1082, .07], [2110, .035]].forEach(([f, a]) => osc(bus, 'sine', f, x, .8, a * v, .002)); };
    const dull = () => { settle(); if (!tone) return; const f = tone.frequency, n = ac.currentTime; f.cancelScheduledValues(n); f.setValueAtTime(480, n); f.exponentialRampToValueAtTime(18000, n + .55); };
    const applause = () => { if (!bus || ac.state !== 'running') return; for (let i = 0; i < 14; i++) nz(ac.currentTime + .02 + Math.random() * .65, .05, 1100 + Math.random() * 1200, .1 + Math.random() * .08, 'bandpass', 1.4); };
    // 멈추면 이미 예약한 소리까지 끄고, 이어 하면 to 자리로 되감아 0.6초 뒤에 시작한다
    const freeze = () => { froze = true; settle(); if (bus) { const b = bus; bus = null; glide(b.gain, 0, .04); setTimeout(() => b.disconnect(), 500); } }, resume = to => { froze = false; t = to - .6; if (!live) return; bus = gain(.8, tone); bus.connect(gain(.05, room)); start = ac.currentTime - t; next = Math.ceil(t / BAR); feed(); };
    return { stomp, freeze, resume, charge, settle, slam, snap, dull, applause, Q, BAR, at, pos, now: dt => { if (froze) return t; arm(); if (live) return t = Math.max(t, ac.currentTime - start - (ac.outputLatency || 0)); if (held > 0) { held -= dt; return t; } return t += dt; }, sounding: () => live, cue: (ph, i, mine) => { const [r, q] = PROG[ph % PROG.length]; lead(hzm(72 + low(r) + QUAL[q][i]), mine, mine ? .3 : .26); }, hot: n => { hot = n; },
      stop: () => { over = true; if (ac) ac.removeEventListener('statechange', arm); settle(); clearInterval(timer2); if (bus) { const b = bus; glide(b.gain, 0, .25); setTimeout(() => b.disconnect(), 900); bus = null; } want = 'tank'; later(); } };
  }


  // ---------- 물소리와 장소의 숨소리 ----------
  const bubble = (to, t, v = .05) => { const f = rnd(350, 900); osc(to, 'sine', f, t, rnd(.05, .11), v, .008, f * rnd(1.5, 2.2)); };
  const bubbles = (to, t, n, v) => { for (let i = 0; i < n; i++) bubble(to, t + i * rnd(.05, .13), v * rnd(.5, 1)); };
  const bird = (to, t) => { const f = rnd(2300, 3400); for (let i = 0, n = pick([2, 3, 4]); i < n; i++) osc(to, 'sine', f * rnd(.95, 1.1), t + i * .13, .1, .018, .02, f * rnd(.8, 1.25)); };
  const cricket = (to, t) => { const f = rnd(3900, 4300); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) osc(to, 'sine', f, t + j * .34 + i * .045, .035, .012, .008); };
  const frog = (to, t) => { const f = rnd(210, 330), b = filter('bandpass', f * 3, to, 2); for (let i = 0, n = pick([2, 3, 5]); i < n; i++) osc(b, 'sawtooth', f, t + i * .17, .12, .05, .015, f * 1.25); };
  const drip = (to, t, v = .09) => { const f = rnd(800, 1500); osc(to, 'sine', f, t, .13, v, .003, f * 1.7); osc(to, 'sine', f * 1.02, t + .23, .12, v * .35, .003, f * 1.7); };
  const peck = (to, t) => { const f = rnd(700, 900), n = pick([5, 7, 9]); for (let i = 0; i < n; i++) osc(to, 'triangle', f, t + i * .075, .04, .05 * (1 - i / n * .6), .002, f * .7); };   // 딱따구리
  const clink = (to, t, v = .03) => { const f = rnd(2100, 2700); osc(to, 'sine', f, t, .35, v, .002); osc(to, 'sine', f * 1.51, t + .01, .2, v * .5, .002); };
  const town = (to, t) => { let f = 0; try { f = Town.has('fount'); } catch (e) {} f && Math.random() < .6 ? bubbles(to, t, 5, .022) : outside(to, t); };
  const outside = (to, t) => slot() === 3 ? cricket(to, t) : slot() === 2 ? pick([bird, cricket])(to, t) : bird(to, t);
  // [거르는 높이, 크기, 물결 빠르기, 다음 소리까지 초, 가끔 나는 소리]
  const BED = {
    tank: [520, .07, .13, [2.5, 6], (g, t) => bubbles(g, t, pick([1, 2, 4]), .035)], water: [480, .10, .08, [2, 5], (g, t) => bubbles(g, t, pick([2, 4, 7]), .05)],
    land: [1100, .07, .11, [2.5, 6], (g, t) => Math.random() < (slot() >= 2 ? .55 : .25) ? frog(g, t) : outside(g, t)], village: [800, .06, .16, [4, 9], town],
    canal: [420, .10, .06, [1.8, 5], (g, t) => Math.random() < .65 ? drip(g, t) : bubbles(g, t, 3, .05)], festival: [650, .05, .15, [3, 7], (g, t) => Math.random() < .5 ? cricket(g, t) : drip(g, t, .04)],
    forest: [1300, .07, .1, [2, 5], (g, t) => Math.random() < .3 ? peck(g, t) : Math.random() < .4 ? bubbles(g, t, 5, .03) : outside(g, t)], marsh: [900, .08, .07, [2, 5.5], (g, t) => Math.random() < .5 ? frog(g, t) : Math.random() < .5 ? bubbles(g, t, 3, .04) : slot() === 3 ? cricket(g, t) : 0],
    lake: [600, .06, .09, [2, 5], (g, t) => Math.random() < .5 ? cricket(g, t) : drip(g, t, .05)], shop: [500, .02, .1, [3, 8], (g, t) => clink(g, t, .018)], dusk: [600, .04, .08, [1.5, 4], cricket],
  };
  // 장소 이름 하나에 [곡, 물소리와 숨소리, 물속이면 곡을 먹먹하게 거르는 높이]. 물에 들어가도 같은 곡이 이어진다
  const PLACE = { tank: ['tank', 'tank'], village: ['village', 'village'], land: ['land', 'land'], forest: ['forest', 'forest'], marsh: ['marsh', 'marsh'], lake: ['lake', 'lake'], shop: ['shop', 'shop'],
    field: ['field', 'land'], water: ['water', 'water'], canal: ['canal', 'canal'], play: ['play', 'water'], show: ['fair', 'village'], fair: ['fair', 'village'], night: ['night', 'dusk'], festival: ['festival', 'festival'],
    'sea-land': ['land', 'water', 800], 'sea-forest': ['forest', 'water', 800], 'sea-marsh': ['marsh', 'water', 800], 'sea-lake': ['lake', 'water', 1000] };
  function lay(old, kind) {
    if (old) { const b = old; glide(b.g.gain, 0, 1); b.n.stop(ac.currentTime + 1.2); b.l.stop(ac.currentTime + 1.2); setTimeout(() => b.g.disconnect(), 2600); }
    if (!kind) return null; const [f, v, w, gap, life, low] = BED[kind], g = gain(0, sfx), n = ac.createBufferSource(), wave = gain(v, g), l = ac.createOscillator(), lg = gain(v * .4, wave.gain); g.connect(gain(kind === 'canal' ? .7 : .2, room));
    n.buffer = noise; n.loop = true; n.connect(filter('lowpass', f, low ? filter('highpass', low, wave) : wave)); l.frequency.value = w; l.connect(lg); n.start(0, Math.random() * 4); l.start(); glide(g.gain, 1, 1.5); return { kind, g, n, l, gap, life: t => life(g, t), next: ac.currentTime + rnd(...gap) * .6 };
  }
  // 장소를 알린다. 잇달아 불러도 마지막 장소만 남고, 같은 장소면 음악이 이어진다.
  let hot = 0;                                                    // 놀이 음악의 빠르기 0~1. 막바지나 기세가 올랐을 때 조금 빨라진다
  function ambient(kind) { hot = 0; if (song && song.mute) play(null); const k = PLACE[kind] ? kind : ''; if (k !== want) held = null; want = k; later(); }
  // 창 하나가 열려 있는 동안만 다른 음악을 쓴다. 창이 닫히면 저절로 돌아온다
  function hold(kind, el) { held = { kind, el, gone: 0 }; later(); }
  const KIN = { nipa: 'marsh', falls: 'forest', ruins: 'lake', wash: 'field', mill: 'forest', farm: 'field', peat: 'marsh', reed: 'marsh', maple: 'field', spring: 'lake', warm: 'forest' };
  const inLand = (id, sea) => (id = KIN[id] || id, sea ? 'sea-' : '') + (id === 'field' || !SONGS[id] ? 'land' : id);
  const tune4 = k => { let n = 0; try { n = Core.season(); } catch (e) {} return n && SONGS[k + n] ? k + n : k; };                              // 계절의 곡. 봄은 이름 그대로
  function later() { if (!soon) soon = setTimeout(apply, 120); }
  function apply() {
    clearTimeout(soon); soon = 0; if (!ac) return; const m = musicOn(), s = sfxOn(), sig = m + '/' + s;
    if (sig !== heard) { heard = sig; glide(music.gain, m ? 1 : 0, .3); glide(sfx.gain, s ? 1 : 0, .15); }
    const p = PLACE[held ? held.kind : want] || ['', ''], b = s ? p[1] : '', k = m ? tune4(p[0]) : '', v = p[2] ? .4 : .5;
    if (!(song && song.mute && song.kind === want) && (song ? song.kind : '') !== k) play(k, v); if (song && !song.mute && song.v !== v) { song.v = v; glide(song.g.gain, v * MIX[song.kind][0], 1.6); } if (song && !song.mute && song.deep !== (p[2] || 0)) { song.deep = p[2] || 0; song.soft.frequency.setTargetAtTime(song.deep || 6000, ac.currentTime, .35); }
    if ((bed ? bed.kind : '') !== b) bed = lay(bed, b);
  }
  // 설정에서 켜고 끈다. 값을 바꾸고 저장까지 한다
  function turn(key, on) { const s = set(); if (!s) return; if (key === 'sound' && s.music == null) s.music = s.sound ? 1 : 0; s[key] = on ? 1 : 0; Core.save(); if (ac) apply(); wake(); }

  // ---------- 효과음 ----------
  const last = {};
  // 자주 나는 소리는 부를 때마다 높이가 조금씩 달라 덜 질린다. 값은 달라지는 폭
  const VARY = { tap: .03, pop: .08, plop: .08, bite: .04, splash: .07, dash: .08, stroke: .1, drip: .16, drop: .1, wipe: .08, bonk: .06, dig: .08, step: .08, pour: .08, stamp: .06, wave: .1 };
  function fx(name, gap, f) { return (...a) => { if (!sfxOn()) return; wake(); if (!ac || document.hidden) return; const n = performance.now(); if (n - (last[name] || -1e9) < gap) return; last[name] = n; const d = VARY[name]; if (d) wob = rnd(1 - d, 1 + d); try { f(ac.currentTime + .005, ...a); } finally { wob = 1; } }; }
  const wet = v => { const g = gain(1, sfx); g.connect(gain(v, room)); setTimeout(() => g.disconnect(), 5000); return g; };
  function hiss(to, t, d, f0, f1, v, q = 1) { f0 *= wob; f1 *= wob; const n = ac.createBufferSource(), b = filter('bandpass', f0, to, q), g = ac.createGain(); b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); n.buffer = noise; n.connect(g); g.connect(b); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .15); g.gain.exponentialRampToValueAtTime(.0005, t + d); n.start(t, Math.random() * 4); n.stop(t + d + .02); }
  // 축하 소리를 지금 흐르는 곡의 조로 옮긴다. base는 그 소리를 적은 조(다장조 0). 음악과 어긋난 음이 부딪치지 않는다
  const inKey = (base = 0) => { if (!song || !musicOn()) return 1; const n = ((MIX[song.kind][1] - base) % 12 + 12) % 12; return 2 ** ((n > 5 ? n - 12 : n) / 12); };
  const chime = (to, t, list, gap, v, base) => { const k = inKey(base); list.forEach((n, i) => INS.box(to, hz(n) * k, t + i * gap, .3, v)); };
  // 축하 소리가 묻히지 않게 음악을 잠깐 낮춘다
  function duck(s) { if (!musicOn()) return; const g = music.gain, n = ac.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(.35, n + .12); g.setValueAtTime(.35, n + s); g.linearRampToValueAtTime(1, n + s + .9); }
  const S = {
    wake, ambient, track, groove, sfxOn, musicOn, setSfx: on => turn('sound', on), setMusic: on => turn('music', on), get place() { return want; }, get now() { return [song, bed].map(x => x ? x.kind : '').join('/'); },
    tap: fx('tap', 40, t => { osc(sfx, 'sine', 560, t, .07, .13, .003, 400); osc(sfx, 'sine', 1500, t, .02, .03, .002); }),                                             // 버튼
    open: fx('open', 80, t => { osc(sfx, 'sine', 330, t, .13, .08, .02, 520); }), close: fx('close', 80, t => { osc(sfx, 'sine', 480, t, .12, .07, .01, 300); }),          // 창
    page: fx('page', 80, t => { hiss(sfx, t, .16, 1500, 3800, .5, .8); }),                                                                                           // 도감 넘기기
    plop: fx('plop', 40, t => { osc(sfx, 'sine', 320, t, .11, .24, .004, 950); osc(sfx, 'sine', 520, t + .07, .07, .08, .004, 1200); }),                                   // 먹이가 물에 닿음
    drop: fx('drop', 60, t => drip(wet(.6), t, .2)),                                                                                                            // 물방울
    bite: fx('bite', 50, (t, combo = 1) => {                                                                                                                      // 덥석. 이어서 물면 조금씩 높아진다
      const k = 1 + Math.min(8, Math.max(0, combo - 1)) * .06; osc(sfx, 'triangle', 190 * k, t, .09, .42, .003, 75); hiss(sfx, t, .05, 1900 * k, 700, 1.1, 1.2); osc(sfx, 'sine', 420 * k, t + .035, .08, .24, .004, 1150 * k); bubbles(sfx, t + .12, 3, .07);
    }),
    dash: fx('dash', 80, t => { hiss(sfx, t, .28, 350, 1300, 1, .8); osc(sfx, 'sine', 130, t, .16, .18, .01, 70); }),                                                       // 튀어 나감
    stroke: fx('stroke', 250, t => hiss(sfx, t, .4, 260, 520, .45, .7)),                                                                                           // 헤엄 물살
    splash: fx('splash', 120, t => { hiss(sfx, t, .5, 900, 2600, 1.2, .5); osc(sfx, 'sine', 210, t, .15, .25, .005, 90); bubbles(sfx, t + .16, 6, .08); }),                  // 물 밖으로 뛰었다 들어감
    pop: fx('pop', 40, t => { osc(sfx, 'sine', 430, t, .08, .26, .003, 1350); osc(sfx, 'sine', 1900, t + .05, .05, .04, .003); }),                                           // 물방울이 톡 터짐
    // 환호 무대: 관객이 짝짝짝 치고 와~ 하고 외친다. 사람마다 손뼉의 높이와 빠르기가 다르고, 목소리는 '우'에서 '아'로 입이 벌어진다
    ovation: fx('ovation', 1500, t => {
      duck(3); const N = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = N.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const hall = gain(1, sfx); hall.connect(gain(.35, room)); const L = []; const clap = (to, x, f, v) => { const n = ac.createBufferSource(), b = filter('bandpass', f, to, 1.3), g = gain(0, b); n.buffer = N; n.connect(g); g.gain.setValueAtTime(0, x); g.gain.linearRampToValueAtTime(v, x + .002); g.gain.exponentialRampToValueAtTime(v * .16, x + .022); g.gain.exponentialRampToValueAtTime(.0005, x + .09); n.start(x, Math.random() * .85); n.stop(x + .1); };
      for (let p = 0; p < 11; p++) { const f = rnd(850, 2300), gap = rnd(.2, .29), near = p < 3; let x = t + (near ? p * .012 : .25 + rnd(0, .35)), i = 0; const end = t + rnd(2.7, 3.4), q = ac.createStereoPanner ? ac.createStereoPanner() : gain(1); q.connect(hall); if (q.pan) q.pan.value = near ? (p - 1) * .3 : rnd(-.9, .9); while (x < end) { clap(q, x, f * rnd(.94, 1.06), (near ? 1.5 : .85) * rnd(.75, 1.1) * Math.min(1, (end - x) / .9 + .12)); x += near && i < 3 ? .235 + rnd(0, .012) : gap * rnd(.92, 1.09); i++; } }
      const mouth = gain(0, hall), T0 = t + .3; mouth.gain.setValueAtTime(0, T0); mouth.gain.linearRampToValueAtTime(1, T0 + .4); mouth.gain.setValueAtTime(1, T0 + 1.3); mouth.gain.linearRampToValueAtTime(0, T0 + 2.8);
      const src = gain(1); for (const [a, b, q, v] of [[340, 830, 5, 1], [760, 1280, 7, .7], [2300, 2750, 8, .3]]) { const F = filter('bandpass', a, gain(v, mouth), q); F.frequency.setValueAtTime(a, T0); F.frequency.exponentialRampToValueAtTime(b, T0 + .32); src.connect(F); }
      for (let p = 0; p < 12; p++) { const o = ac.createOscillator(), g = gain(0, src), f = p % 2 ? rnd(230, 340) : rnd(130, 200), x = T0 + rnd(0, .25), e = T0 + rnd(2, 2.8), w = ac.createOscillator(), wg = gain(f * .014, o.frequency); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .8, x); o.frequency.linearRampToValueAtTime(f * 1.18, x + .45); o.frequency.linearRampToValueAtTime(f * .86, e); w.frequency.value = rnd(4.5, 7); w.connect(wg); g.gain.setValueAtTime(0, x); g.gain.linearRampToValueAtTime(.22, x + .15); g.gain.linearRampToValueAtTime(0, e); o.connect(g); for (const z of [o, w]) { z.start(x); z.stop(e + .05); } }
      const n = ac.createBufferSource(); n.buffer = N; n.loop = true; n.connect(gain(.42, src)); n.start(T0); n.stop(T0 + 2.9); setTimeout(() => hall.disconnect(), 6000);
    }),
    good: fx('good', 90, t => chime(wet(.3), t, ['C5', 'E5', 'G5'], .08, .15)), big: fx('big', 250, t => { duck(1.4); chime(wet(.5), t, ['G4', 'C5', 'E5', 'G5', 'C6'], .11, .17); }),
    // 새끼 공개. 희귀도 0~4에 따라 길어지고 5는 새 변이다
    reveal: fx('reveal', 60, (t, tier = 0) => {
      const g = wet(.6), n = Math.max(0, Math.min(5, tier | 0)); osc(g, 'sine', 430, t, .09, .26, .003, 1350); bubbles(g, t + .05, 4, .06); if (n >= 3) duck(1.6);
      chime(g, t + .12, [['E5'], ['E5', 'G5'], ['E5', 'G5', 'C6'], ['C5', 'E5', 'G5', 'C6'], ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], ['D5', 'F#5', 'A5', 'C#6', 'E6', 'A6']][n], n >= 4 ? .1 : .09, .15, n > 4 ? 2 : 0); if (n >= 4) for (let i = 0; i < 9; i++) osc(g, 'sine', rnd(2600, 5200), t + .7 + i * .09, .3, .022, .004);
    }),
    love: fx('love', 150, t => { const g = wet(.4); const k = inKey(2); INS.box(g, hz('A5') * k, t, .2, .1); INS.box(g, hz('D6') * k, t + .11, .2, .11); }),                                              // 쓰다듬기
    learn: fx('learn', 200, t => chime(wet(.4), t, ['D5', 'A5', 'F#5', 'B5'], .1, .13, 2)),                                                                              // 공부
    lantern: fx('lantern', 300, t => { duck(2.4); const g = wet(.8); hiss(g, t, .5, 700, 2400, .5, .6); for (const n of ['D4', 'A4', 'D5', 'F#5']) INS.pad(g, hz(n) * inKey(2), t + .15, 1.5, .09); chime(g, t + .3, ['D5', 'F#5', 'A5', 'D6'], .19, .14, 2); }), // 등불
    coin: fx('coin', 60, t => { for (const [n, d, l] of [['B5', 0, .1], ['E6', .075, .32]]) { osc(sfx, 'triangle', hz(n), t + d, l, .16, .003); osc(sfx, 'sine', hz(n) * 2.76, t + d, l * .4, .035, .002); } }),
    photo: fx('photo', 200, t => { hiss(sfx, t, .04, 3200, 2200, 1.6, 1); hiss(sfx, t + .1, .05, 2400, 1500, 1.4, 1); }),                                                     // 사진 찍기
    no: fx('no', 90, t => { osc(sfx, 'triangle', 247, t, .13, .15, .008, 225); osc(sfx, 'triangle', 196, t + .11, .19, .15, .008, 175); }), pour: fx('pour', 110, t => { hiss(sfx, t, .24, rnd(700, 1000), rnd(1300, 1900), .5, .7); bubbles(sfx, t + .04, 3, .06); }), wipe: fx('wipe', 55, t => { hiss(sfx, t, .1, rnd(900, 1500), rnd(1700, 2500), .45, 1.4); }), // 이끼 닦기
    buzz: ms => { if (set() && set().buzz && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} },
    hold, land: (id, sea) => ambient(inLand(id, sea)),
    // 발소리. 있는 곳의 바닥에 따라 다르다
    step: fx('step', 130, t => {
      const k = want, v = rnd(.75, 1.1);
      if (k === 'tank' || k === 'shop') return osc(sfx, 'triangle', 150 * v, t, .06, .11, .003, 90);
      if (k === 'marsh') { osc(sfx, 'sine', 240 * v, t, .07, .07, .006, 420); return hiss(sfx, t, .09, 700, 1300, .3 * v, .8); } hiss(sfx, t, .07, k === 'village' ? 850 : 1900, k === 'village' ? 600 : 2900, (k === 'village' ? .5 : .32) * v, .9); osc(sfx, 'sine', 110, t, .05, .06, .003, 70);
    }),
    drip: fx('drip', 110, t => { osc(sfx, 'sine', 980, t, .1, .09, .003, 1650); osc(sfx, 'sine', 1010, t + .13, .08, .03, .003, 1700); }),                         // 작은 물방울
    wave: fx('wave', 700, t => { hiss(sfx, t, 1.1, 320, 1250, .55, .6); hiss(sfx, t + .7, 1.2, 1500, 420, .28, .6); bubbles(sfx, t + .9, 4, .025); }),                       // 물결이 밀려왔다 물러감
    stamp: fx('stamp', 90, t => { osc(sfx, 'triangle', 165, t, .1, .3, .002, 72); hiss(sfx, t, .05, 1300, 700, .6, .9); }),                                            // 도장을 꾹, 디디기
    whoosh: fx('whoosh', 250, t => { hiss(sfx, t, .55, 260, 1500, .8, .7); hiss(sfx, t + .3, .5, 1500, 380, .4, .7); }),                                             // 휙 지나감
    bad: fx('bad', 120, t => { osc(sfx, 'sine', 330, t, .14, .15, .012, 312); osc(sfx, 'sine', 277, t + .13, .24, .14, .015, 262); }),                                 // 다시 생각해 봐요. 혼내는 소리가 아니게
    swing: fx('swing', 100, t => hiss(sfx, t, .24, 700, 2600, .7, .9)),                                                                                              // 뜰채 휘두르기
    caught: fx('caught', 300, t => { const g = wet(.5); duck(1); bubbles(g, t, 6, .08); chime(g, t + .08, ['D5', 'G5', 'B5', 'D6'], .07, .17, 7); }),                           // 야생 베타를 건짐
    rustle: fx('rustle', 90, t => { for (let i = 0; i < 4; i++) hiss(sfx, t + i * .06 * rnd(.7, 1.2), .09, rnd(1700, 2600), rnd(2600, 4200), rnd(.4, .75), .8); }),            // 풀숲, 낙엽
    dig: fx('dig', 150, t => { for (const d of [0, .15, .3]) { hiss(sfx, t + d, .09, 900, 420, .9, .8); osc(sfx, 'triangle', 120, t + d, .07, .16, .003, 60); } }),             // 땅 파기
    croak: fx('croak', 120, t => { const b = filter('bandpass', 1000, sfx, 1.6); for (let i = 0; i < 2; i++) osc(b, 'sawtooth', 300, t + i * .1, .09, .3, .012, 400); }),      // 개구리
    flap: fx('flap', 200, t => { for (let i = 0; i < 9; i++) hiss(sfx, t + i * .05, .045, 1400 + i * 120, 900, .75 * (1 - i / 11), .9); for (let i = 0; i < 4; i++) osc(sfx, 'sine', rnd(2700, 3500), t + .04 + i * .09, .07, .04, .01, rnd(3000, 4200)); }), // 참새 떼
    chit: fx('chit', 200, t => { for (let i = 0; i < 5; i++) osc(sfx, 'triangle', rnd(1500, 1900), t + i * .06, .04, .07, .004, 2300); }),                                 // 다람쥐
    quack: fx('quack', 90, (t, i = 0) => { const f = i ? 520 + i * 60 : 300, b = filter('bandpass', f * 3.2, sfx, 1.8); for (const d of i ? [0] : [0, .16]) osc(b, 'sawtooth', f, t + d, .13, .34, .012, f * .72); }), // 오리. 새끼는 높게
    glow: fx('glow', 60, (t, i = 0) => { const n = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6'][Math.max(0, Math.min(9, i | 0))]; INS.box(wet(.5), hz(n) * inKey(), t, .2, .17); }), // 모을수록 한 음씩 올라간다
    star: fx('star', 400, t => { const g = wet(.7); osc(g, 'sine', 2600, t, .95, .09, .15, 620); for (let i = 0; i < 8; i++) osc(g, 'sine', rnd(2400, 4200), t + i * .1, .22, .025, .004); }), // 별똥별
    bell: fx('bell', 200, t => { const g = wet(.4); for (const [f, d, v] of [[1319, 0, .13], [1760, .1, .11]]) { osc(g, 'sine', f, t + d, .9, v, .003); osc(g, 'sine', f * 2.76, t + d, .3, v * .3, .002); } }), // 가게 문 종
    hmm: fx('hmm', 120, (t, n = 0) => { const f = [330, 300, 262][n] || 262; osc(sfx, 'triangle', f, t, .13, .15, .02, f * 1.08); osc(sfx, 'triangle', f * (n > 1 ? .9 : 1.12), t + .15, .16, .15, .02); }),  // 손님의 망설임
    tick: fx('tick', 50, (t, k = 0) => osc(sfx, 'triangle', 420 * 2 ** Math.min(1.4, k), t, .05, .11, .003)),                                                       // 오르는 값
    scoop: fx('scoop', 45, (t, n = 0) => { const f = hz(['G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'D6'][Math.min(8, n / 2 | 0)]) * inKey(7); osc(sfx, 'sine', f, t, .1, .2, .003, f * 1.6); hiss(sfx, t, .06, 1500, 2600, .35, .8); }), // 축제에서 건지기
    bonk: fx('bonk', 120, t => { osc(sfx, 'triangle', 230, t, .13, .36, .002, 95); osc(sfx, 'sine', 520, t, .05, .13, .002, 300); }),                                 // 돌이나 나무에 콩
    paper: fx('paper', 150, t => { hiss(sfx, t, .13, 2200, 3600, .55, .7); hiss(sfx, t + .15, .2, 1700, 4200, .5, .7); chime(wet(.4), t + .28, ['G5', 'C6'], .12, .1); }), // 편지
    clink: fx('clink', 150, t => { const g = wet(.4); clink(g, t, .13); clink(g, t + .13, .09); }),                                                                  // 찻잔
    build: fx('build', 400, t => { duck(1.5); for (const d of [0, .17, .34]) { osc(sfx, 'triangle', 330, t + d, .07, .3, .002, 180); hiss(sfx, t + d, .04, 2000, 1000, .7, 1); } chime(wet(.5), t + .55, ['C5', 'F5', 'A5', 'C6'], .09, .16, 5); }), // 뚝딱 세우기
    toss: fx('toss', 200, t => { osc(sfx, 'sine', 2300, t, .16, .07, .003); osc(sfx, 'sine', 320, t + .32, .11, .24, .004, 950); drip(wet(.6), t + .42, .1); }),            // 분수에 동전
    go: fx('go', 300, t => chime(wet(.4), t, ['G4', 'B4', 'D5', 'G5'], .09, .15, 7)),                                                                                 // 길을 떠남
    win: fx('win', 300, (t, n = 2) => { duck(1.3); chime(wet(.5), t, [['E5', 'G5'], ['C5', 'E5', 'G5'], ['C5', 'E5', 'G5', 'C6'], ['C5', 'E5', 'G5', 'C6', 'E6', 'G6']][Math.max(0, Math.min(3, n | 0))], .1, .17); }), // 놀이 끝. 별이 많을수록 길다
    sleep: fx('sleep', 500, t => { duck(1.8); chime(wet(.7), t, ['C6', 'A5', 'F5', 'C5'], .2, .12, 5); }),                                                                // 잠들기
    season: fx('season', 500, (t, n = 0) => { duck(1.8); const L = [['C5', 'D5', 'E5', 'G5', 'A5', 'C6'], ['D5', 'F#5', 'A5', 'B5', 'D6', 'F#6'], ['A4', 'C5', 'E5', 'G5', 'A5', 'C6'], ['E5', 'B5', 'G#5', 'E6', 'B5', 'E6']][n] || []; chime(wet(.7), t, L, .13, .15, [0, 2, 0, 4][n]); }), // 계절이 바뀜
    party: fx('party', 500, t => { duck(2); chime(wet(.5), t, ['G4', 'C5', 'E5', 'C5', 'G5', 'E5', 'C6'], .15, .17); for (let i = 0; i < 6; i++) hiss(sfx, t + 1 + i * .07, .05, rnd(1800, 3200), 1400, .5, 1); }),      // 생일
    heat: v => { hot = Math.max(0, Math.min(1, v || 0)); },
    snap: fx('snap', 60, (t, n = 0) => { const g = wet(.5), f = inKey() * hz('C5') * 2 ** (Math.min(12, n * 2) / 12); osc(sfx, 'triangle', 150, t, .1, .3, .002, 60); INS.box(g, f, t, .2, .17); INS.box(g, f * 1.5, t + .05, .25, .13); hiss(sfx, t, .05, 3200, 5200, .4, 1); }), // 딱 맞음
    cork: fx('cork', 90, t => { osc(sfx, 'sine', 260, t, .07, .32, .002, 620); hiss(sfx, t, .03, 1400, 700, .7, 1.2); osc(sfx, 'triangle', 140, t + .09, .06, .2, .002, 90); }),  // 마개를 꼭
    heart: fx('heart', 200, t => { osc(sfx, 'sine', 82, t, .13, .34, .006, 52); osc(sfx, 'sine', 74, t + .15, .13, .24, .006, 48); }),                                 // 조마조마
    clock: fx('clock', 200, (t, n = 0) => { osc(sfx, 'triangle', n % 2 ? 880 : 1175, t, .05, .13, .002); osc(sfx, 'sine', 2350, t, .025, .04, .002); }),               // 마지막 몇 초
    slam: fx('slam', 60, (t, i = 0) => { osc(sfx, 'triangle', 170, t, .12, .32, .002, 70); chime(wet(.5), t, [['G4', 'C5'], ['C5', 'E5'], ['E5', 'G5', 'C6', 'E6']][Math.max(0, Math.min(2, i))], .05, .16); }), // 별이 쿵
    finish: fx('finish', 300, t => { duck(1); chime(wet(.6), t, ['G5', 'E5', 'C5'], .1, .15); hiss(sfx, t, .3, 2600, 500, .5, .8); }),                                 // 끝
    songs: Object.keys(SONGS), pump: s => { apply(); pump(ac.currentTime + s); }                                                                                       // 시험에서만 쓴다
  };
  return S;
})();
