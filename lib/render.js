// 유전자 -> 그림. 몸길이 약 100 단위, 머리는 왼쪽(-x), 아래가 +y.
const VERT = `#version 300 es
in vec2 pos; in vec2 uv; in float fold;
uniform vec4 xf; out vec2 q; out float f;
void main(){ q=uv; f=fold; gl_Position=vec4(pos*xf.xy+xf.zw,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 q; in float f; out vec4 o;
uniform int part, pat, finp, sty;
uniform float N, recess, seed, shine, metal, solid, far;
uniform vec3 pig, irid, finc, edgec;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),u=fract(p); u=u*u*(3.-2.*u);
  return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ return n(p)*.6+n(p*2.1+7.)*.28+n(p*4.3+3.)*.12; }
const vec3 PALE=vec3(.97,.93,.91);

void fin(){
  float u=q.x, v=q.y, r=u*N;
  float d=abs(fract(r+.5)-.5)*2.;                       // 0 = 지느러미살 위
  float edge=1.-recess*pow(d,.55)-.035*n(vec2(r*2.3,seed));
  float a=smoothstep(0.,fwidth(v)*1.5+.006,edge-v);
  float fu=fwidth(u)*1.5+.0005; a*=smoothstep(0.,fu,u)*smoothstep(0.,fu,1.-u);
  float fork=.5*smoothstep(.2,.95,v)*(1.-min(1.,recess*2.));
  float line=1.-smoothstep(.03,.24,abs(d-fork));
  vec3 c=finc;
  float streak=shine*(.3+.7*line)*(1.-.55*v);
  c=mix(c,irid,streak);
  if(pat==1){ float m=fbm(vec2(u*5.,v*2.6)+seed); c=mix(c,PALE,smoothstep(.5,.6,m)*.9); }
  if(pat==2){ float m=fbm(vec2(u*4.,v*2.2)+seed); c=mix(PALE,c,smoothstep(.46,.54,m));
              c=mix(c,vec3(.07,.06,.09),smoothstep(.62,.68,fbm(vec2(u*6.,v*3.)+seed+20.))); }
  float thin=0.;
  if(finp==2){ thin=smoothstep(-.05,.1,v-.5-.14*(n(vec2(r*1.7,seed))-.5)); c=mix(c,edgec,thin); }
  if(finp==1) c=mix(c,edgec,smoothstep(.8,.9,v/edge));
  vec3 base=c; float cov=a, k=clamp(v/edge,0.,1.);
  float lum=dot(c,vec3(.3,.6,.1));
  c*=1.-line*.22*smoothstep(.25,.8,lum);
  c+=line*(1.-lum)*.07;
  c*=.86+.26*f;                                          // 비단 주름
  c+=c*max(f,0.)*.22+irid*max(f,0.)*metal*.1;
  a*=mix(.98,.76,v)*(1.-.25*thin)*solid+line*.08*a;
  if(sty==1){ float g=fbm(vec2(u*9.,v*5.)+seed), pool=smoothstep(.74,1.,k);            // 수채: 물감이 가장자리에 고임
    c=mix(base,vec3(1.),.22*(1.-g)); c*=1.-.3*pool-.13*line; a=cov*clamp(mix(.86,.42,v)*(.62+.6*g)+.32*pool,0.,1.); }
  if(sty==2){ c=base*(.5+.35*f)+(base*.55+irid*.45)*line*(1.1-.4*v)+(base+.15)*pow(k,3.)*.75; a=cov*mix(.92,.5,v); }
  if(sty==3){ c=c*1.06+base*.22*v+vec3(0.,.05,.07); }
  if(sty==4){ c=base*(f>.2?1.1:(f<-.3?.8:1.)); c*=1.-.24*smoothstep(.5,.62,line); a=cov*.97; }
  if(sty==5){ c=c*vec3(1.12,1.03,.88); }
  if(sty==6){ float s=n(vec2(r*1.4,v*3.5+n(vec2(r*5.,1.))*2.)+seed); c=base*(.68+.6*floor(s*4.)/3.); c=mix(c,vec3(1.,.9,.62),.18*step(.72,s)); a=cov*.96; }
  if(sty==8){ c=mix(base*vec3(.7,.68,.88),base,smoothstep(-.12,-.02,f)); c+=smoothstep(.52,.58,f)*.16; c*=1.-.16*smoothstep(.5,.75,line); a=cov*mix(.98,.84,v); }
  if(sty==9){ c=base*(fract(r)<.5?1.12:.8)*(.93+.14*h(floor(vec2(u*260.,v*130.)))); a=cov; }
  if(sty==10){ c=mix(base*.78,mix(base,vec3(1.),.3),h(vec2(floor(r),3.))); c=mix(c,vec3(1.),.16*step(.62,v)); a=cov*.96; }
  c*=1.-.32*far;
  if(sty==2){ o=vec4(max(c,0.)*cov*.95,a); return; }
  o=vec4(clamp(c,0.,1.)*a,a);
}

float seg(vec2 p,vec2 a,vec2 b){ vec2 k=b-a; return length(p-a-k*clamp(dot(p-a,k)/dot(k,k),0.,1.)); }
void body(){
  vec2 p=q; float t=f;
  float a=smoothstep(0.,fwidth(t)*1.6,1.-abs(t));
  float trunk=smoothstep(-31.,-22.,p.x+t*t*4.);
  vec2 s=vec2(p.x/3.7,p.y/3.1); s.x+=.5*mod(floor(s.y),2.);
  vec2 k=fract(s)-.5;
  bool plain=sty==1||sty==4||sty==6||sty>=8;
  float rim=plain?0.:smoothstep(.3,.58,length(k*vec2(1.,1.1)))*trunk;
  float lit=smoothstep(.4,-.4,k.x+k.y)*(1.-rim)*trunk;
  vec3 c=pig;
  float cover=shine*(.25+.75*trunk)*(1.-.5*rim)*(.8+.35*n(p*.12+seed));
  c=mix(c,irid,clamp(cover,0.,1.));
  if(pat==1){ float m=fbm(p*vec2(.055,.09)+seed); c=mix(c,PALE,smoothstep(.5,.57,m)); }
  if(pat==2){ float m=fbm(p*vec2(.06,.09)+seed); c=mix(PALE,c,smoothstep(.45,.51,m));
              c=mix(c,vec3(.07,.06,.09),smoothstep(.57,.62,fbm(p*vec2(.07,.11)+seed+20.))); }
  if(pat==3){ float m=trunk*smoothstep(.85,.35,t+.2*n(p*.15+seed)); c=mix(c,mix(vec3(.88,.92,.95),irid,.18),m*(1.-.45*rim)); }
  vec3 base=c; c*=1.-.2*rim;
  c+=lit*(.05+.13*max(shine,pat==3?1.:0.)+.1*metal);
  c*=1.12-.5*smoothstep(-.35,1.05,t);
  c+=exp(-pow((t+.5)/.2,2.))*(.12+.12*metal);
  c*=1.-.35*smoothstep(.8,1.,abs(t));
  if(sty==1){ float g=fbm(p*.09+seed); c=mix(base,vec3(1.),.28*(1.-g)); c*=1.-.3*smoothstep(.62,1.,abs(t)); a*=.95; }
  if(sty==2){ c=c*.75+irid*lit*.35+base*pow(abs(t),4.)*.7; }
  if(sty==3){ c=c*1.05+vec3(0.,.04,.06); }
  if(sty==4){ c=base*(t<-.35?1.14:(t>.5?.78:1.)); }
  if(sty==5){ c=c*vec3(1.12,1.03,.88); }
  if(sty==6){ float s=n(p*vec2(.12,.45)+seed); c=base*(.7+.55*floor(s*4.)/3.)*(1.1-.25*smoothstep(-.2,1.,t)); }
  if(sty==8){ c=mix(base,base*vec3(.7,.68,.88),smoothstep(.3,.36,t+.12*sin(p.x*.15))); c+=.2*(1.-smoothstep(.05,.09,abs(t+.55)))*trunk*step(p.x,30.); }
  if(sty==9){ c=base*(t<0.?1.1:.84)*(.93+.14*h(floor(p*2.6))); }
  if(sty==10){ c=mix(mix(base,vec3(1.),.25),base*.76,step(-.1,t)*.6+step(.45,t)*.4); }
  c=mix(c,c*.72,(1.-smoothstep(-46.,-26.,p.x))*(pat==0||pat==3?.6:.15));
  float g=length((p-vec2(-37.,1.))*vec2(1.,.86));        // 아가미덮개
  float gm=smoothstep(-34.,-28.,p.x);
  c*=1.-.45*gm*exp(-pow((g-11.2)/.75,2.)); c+=.1*gm*exp(-pow((g-9.8)/.8,2.));
  c*=1.-.65*(1.-smoothstep(.25,.9,seg(p,vec2(-50.,-.4),vec2(-44.5,2.6))));
  float e=length(p-vec2(-39.6,-2.6))*((sty==4||sty==8||sty>=9)?.82:1.), w=fwidth(p.x)*1.2+.05;  // 눈
  vec3 ring=mix(vec3(.86,.68,.3),irid,.45);
  c=mix(c,c*.45,1.-smoothstep(4.,4.9,e));
  c=mix(c,ring,1.-smoothstep(4.-w,4.+w,e));
  c=mix(c,vec3(.03,.03,.05),1.-smoothstep(2.7-w,2.7+w,e));
  c=mix(c,vec3(1.),1.-smoothstep(.95-w,.95+w,length(p-vec2(-40.6,-3.8))));
  o=vec4(clamp(c,0.,1.)*a,a);
}
void main(){ if(part==1) body(); else fin(); }`;

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));

const PIG = { red: '#c8101f', black: '#232129', orange: '#f2661a', yellow: '#f6c52f', clear: '#f6e4dc', choco: '#6b3d26', violet: '#7a4fb0', melano: '#020203' };
const PIG2 = { red: '#8f0a26', black: '#272227', orange: '#e8431c', yellow: '#f0a81c', clear: '#f7d5cf', choco: '#4f2a1c', violet: '#5b3a9c', melano: '#030203' };   // 블랙은 짙은 숯빛, 멜라노는 새까맣다
const FINC = { red: '#cf1224', yellow: '#f7c93a', white: '#faf4f0', black: '#1a1720', violet: '#8c3095', choco: '#6a3b22', orange: '#f0701c' };
// 금속 비늘의 하이라이트 색 [등, 배 쪽]. nm은 금속 유전자 하나일 때 스틸, 로열, 터콰이즈 순서. 실제 사진의 진하기에 맞춤
const SHEEN = { nm: [['#c4ecff', '#8fb4ff'], ['#5fe0ff', '#4aa0ff'], ['#8dffd0', '#3fe0e8']], copper: ['#fbeec4', '#f0c8b8'], gold: ['#ffeaa0', '#ffc878'], plat: ['#e6f2ff', '#dcdcf0'] };
const IRID = ['#86a7c9', '#1b46dd', '#12b3a4'];

// 무늬에 쓰는 색. 실제 베타에게 있는 색만 쓰고, 몸 색에 따라 어울리는 것 안에서 고른다. 고르는 번호는 genes.js의 pattern()이 정한다
const HUE = Object.fromEntries(Object.entries({ white: '#fbf1ea', flesh: '#f6d6c9', peach: '#efae88', black: '#1b1820', red: '#c4281f', orange: '#ee6b26', yellow: '#f4c04a', blue: '#2450cf', teal: '#1d9fbe', steel: '#a3bbd1', silver: '#edf0f1', gold: '#ead9b4', ice: '#c3def0', rust: '#8d4a2a' }).map(([k, v]) => [k, rgb(v)]));
const PATS = ['solid', 'marble', 'koi', 'dragon', 'star', 'samurai', 'tancho', 'native', 'grizzle', 'mamba'];   // 끝의 mamba는 유전자가 아니라 블랙맘바의 그림
// 바탕, 첫째 무늬, 둘째 무늬의 색. 네 번째 값이 1이면 그 베타의 몸 색 그대로다. o는 바탕색 이름(pig)과 광택색(irid)
function coat(p, body, kind, o = {}) {
  const at = (i, list) => { const c = list[p.col[i] === 14 ? 0 : (p.col[i] + 1) % list.length]; return typeof c === 'string' ? HUE[c] : c; }, l = body[0] * .3 + body[1] * .6 + body[2] * .1 - (o.pig === 'black' ? .04 : 0), light = l > .6, irid = o.irid || HUE.teal, own = [...body, 1], out = (a, b, c) => [...(a === own ? own : [...a, 0]), ...b, 0, ...c, 0];
  if (kind === 'koi') {                                           // 흰 바탕이나 노란 바탕에 붉은 얼룩과 검은 얼룩
    const gold = o.pig === 'yellow' || (o.pig === 'orange' && p.col[0] % 4 === 1);
    return out(gold ? HUE.yellow : p.col[0] === 14 ? HUE.peach : at(0, ['flesh', 'flesh', 'white']), o.pig === 'red' ? HUE.red : o.pig === 'orange' && !gold ? HUE.orange : gold ? at(1, ['black', 'orange', 'black']) : o.pig === 'choco' ? HUE.rust : at(1, ['red', 'red', 'orange', 'black']), at(2, ['black', 'black', 'black', 'blue']));
  }
  if (kind === 'dragon') { const m = mix3(at(1, ['silver', 'silver', 'ice', 'silver', 'gold']), irid, .14); return out(own, m, m); }              // 두꺼운 은빛 비늘
  if (kind === 'samurai') { const m = mix3(at(1, ['silver', 'silver', 'ice', 'silver']), irid, .10); return out(mix3(HUE.black, body, .07), m, m); }   // 까만 몸에 은빛 갑옷
  if (kind === 'mamba') return out(own, HUE.silver, HUE.silver);   // 블랙맘바: 까만 몸에 흰 비늘이 점점이
  if (kind === 'panda') return out(own, HUE.black, HUE.black);   // 판다: 하얀 바탕에 까만 얼룩만
  if (kind === 'tancho') { const red = o.pig === 'orange' || o.pig === 'yellow' ? HUE.orange : HUE.red; return out(at(0, ['white', 'white', 'flesh']), red, red); }   // 흰 몸에 붉은 점
  if (kind === 'native') return out(mix3(rgb('#4d3a27'), body, .16), rgb('#8e2a22'), mix3(mix3(irid, rgb('#2f9d78'), .5), rgb('#4d3a27'), .18));      // 야생형: 갈색 몸, 아가미의 붉은 세로줄, 비늘마다 청록 점
  if (kind === 'grizzle') return out(own, l > .5 ? mix3(irid, body, .2) : mix3(body, [.04, .04, .07], .6), l > .5 ? mix3(mix3(irid, HUE.white, .15), body, .42) : mix3(mix3(irid, HUE.white, o.shine > .4 ? .76 : .5), body, o.shine > .4 ? .05 : .18));   // 그리즐: 밝고 어두운 빛이 붓으로 턴 듯 곱게 섞인다
  if (kind === 'star' && o.ore) { const g = mix3(irid, o.ore === 'plat' ? HUE.white : rgb(o.ore === 'gold' ? '#fff1c4' : '#ffd98a'), o.ore === 'gold' ? .85 : .6); return out(own, mix3(g, body, .25), at(2, [g, mix3(g, HUE.white, .55), g, mix3(g, HUE.white, .8)])); }   // 금속 유전자가 둘이면 칩이 제 광택으로 빛난다: 레드 골드 갤럭시, 옐로 골드 갤럭시
  if (kind === 'star' && l <= .5) { const w = p.col[2] === 14 || p.col[2] % 5 < 2, c = w ? mix3(HUE.white, irid, .06) : mix3(irid, HUE.white, .16); return out(own, mix3(irid, [0, 0, 0], .3), o.pig === 'red' || o.pig === 'orange' ? mix3(c, HUE.white, .7) : c); }   // 갤럭시: 어두운 몸에는 하얗거나 광택색인 비늘, 붉은 몸에는 하얀 비늘. 색 번호라 부모를 닮는다
  if (kind === 'star') return out(own, l > .5 ? HUE.black : mix3(irid, [0, 0, 0], .3), l > .5 ? at(2, ['black', 'blue', 'teal']) : mix3(irid, at(2, ['white', 'ice', 'ice', 'white']), l < .13 ? .3 : .62));   // 별처럼 흩어진 밝은 비늘. 밝은 몸에는 짙은 비늘
  return light ? out(own, at(1, ['black', 'blue', 'black', 'red', 'steel']), at(2, ['blue', 'black', 'red'])) : out(own, at(1, ['white', 'flesh', 'white', 'steel']), l < .2 ? mix3(irid, HUE.white, .1) : at(2, ['black', 'flesh', 'black', 'blue']));
}

// 발색: 색 하나를 우윳빛(뿌옇고 하얗게), 연한빛(밝고 말갛게), 짙은빛(어둡고 깊게)으로 바꾼다
const TONE = {
  milk: c => mix3(c, [.95, .955, .965], .68),
  pale: c => mix3(c, c[1] > .72 && c[2] > .6 ? [.94, .62, .68] : [1, .78, .62], .3).map(x => Math.min(1, x * 1.12 + .03)),
  deep: c => { const l = c[0] * .3 + c[1] * .6 + c[2] * .1; return c.map(x => Math.max(.03, (l + (x - l) * 1.12) * .5)); },
};
// 야생 종마다 다른 모습: 몸 색, 막 색, 광택색 / red 꼬리 끝의 붉은 초승달, dots 살을 따라 난 검은 점, blue 아가미 줄이 푸름, plate 아가미에 푸른 비늘판 / spot 비늘 점의 크기
// slim 푸른 줄기가 가늘어 붉은 막이 넓게 보임, leg 배지느러미가 붉음. 근거는 ScienceAsia 46 (2020) 382쪽부터의 표 1과 그림 4
const KINS = { im: { body: '#46301f', fin: '#2a1c1b', irid: '#2fc3cc', red: 1, dots: 0, blue: 1, plate: 0, spot: -.13, slim: 0, leg: 1 }, si: { body: '#1d1715', fin: '#1c1515', irid: '#3cc4cf', red: 1, dots: 0, blue: 0, plate: 0, spot: -.17, slim: 0, leg: 1 }, mh: { body: '#2a211a', fin: '#1d1a18', irid: '#45d0ae', red: 0, dots: 1, blue: 1, plate: 0, spot: .02, slim: 0, leg: 0 }, sm: { body: '#4b3022', fin: '#7a3322', irid: '#38bfc4', red: 0, dots: 1, blue: 1, plate: 1, spot: -.06, slim: .25, leg: .8 }, sp: { body: '#55371f', fin: '#8e2a1d', irid: '#3bb3b8', red: 0, dots: 0, blue: 0, plate: 0, spot: -.24, slim: 1, leg: 1 },
  // 먼 종 둘. far는 셰이더의 무늬 번호, short가 음수면 몸이 가늘다. 마크로스토마 암컷은 붉은 데 없이 회갈색에 어두운 줄 둘이다(maf)
  br: { body: '#8f2318', fin: '#861a16', irid: '#35c9a8', red: 0, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 1, far: 1, short: -.55 }, ma: { body: '#a5452a', fin: '#9a3a26', irid: '#d8c9a0', red: 0, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 2, short: -.45 }, maf: { body: '#8a7c69', fin: '#8f8778', irid: '#c9c4b0', red: 0, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 3, short: -.45 },
  // 먼 종 일곱. red는 수컷이 1이고 암컷은 줄어든다(kin.y). 셰이더가 띠와 비늘 빛의 세기로 쓴다
  ch: { body: '#c8321a', fin: '#cf2c18', irid: '#e8a070', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 4, short: -0.4 }, di: { body: '#7a4a2a', fin: '#8a4a30', irid: '#4aa8e0', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 5, short: -0.8 }, ru: { body: '#c92f12', fin: '#d62410', irid: '#e07050', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 6, short: -0.6 }, an: { body: '#5a4a34', fin: '#3f5f55', irid: '#35b8b8', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 7, short: -0.55 }, he: { body: '#3f211c', fin: '#2a2440', irid: '#3fc0b4', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 8, short: -0.5 }, pe: { body: '#1c1819', fin: '#15161f', irid: '#3f86e8', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 9, short: -0.5 }, rb: { body: '#a83a22', fin: '#a23020', irid: '#9fc04a', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 10, short: -0.5 },
  md: { body: '#17151a', fin: '#14161f', irid: '#2a62c8', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 11, short: -0.5 }, fo: { body: '#3a2418', fin: '#3a1a14', irid: '#2f9f86', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 12, short: -0.6 }, st: { body: '#20283a', fin: '#1a2234', irid: '#3d7fae', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 13, short: -0.55 }, ap: { body: '#b8281f', fin: '#c0221c', irid: '#bfe0ee', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 14, short: -0.7 }, al: { body: '#a03418', fin: '#a8301a', irid: '#e8a070', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 15, short: -0.4 }, co: { body: '#6a2a26', fin: '#a5262a', irid: '#35a5d8', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 16, short: -0.5 }, ub: { body: '#7c1c1e', fin: '#7a1a20', irid: '#3ec48a', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 17, short: -0.45 }, be: { body: '#5c4636', fin: '#5a6430', irid: '#8cae4c', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 18, short: -0.6 }, pa: { body: '#8a6a48', fin: '#7a5a44', irid: '#58b8a0', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 19, short: -0.5 }, mm: { body: '#b8809c', fin: '#a8a4c0', irid: '#52b4e4', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 20, short: -0.55 }, ja: { body: '#7c2a2a', fin: '#b0202c', irid: '#4a9fd8', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 21, short: -0.65 }, bu: { body: '#7a1428', fin: '#84162c', irid: '#a9cf9a', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 22, short: -0.5 }, mi: { body: '#6a4a28', fin: '#7a5a34', irid: '#ecc050', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 23, short: -0.45 }, un: { body: '#5e4a34', fin: '#4a5a5c', irid: '#7cc4dc', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 24, short: -0.6 }, wa: { body: '#7a6430', fin: '#5c6a3a', irid: '#c8b04a', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 25, short: -0.15 }, li: { body: '#521820', fin: '#5a141e', irid: '#48c08a', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 26, short: -0.5 }, so: { body: '#33261a', fin: '#3a3020', irid: '#5aa860', red: 1, dots: 0, blue: 0, plate: 0, spot: 0, slim: 0, leg: 0, far: 27, short: -0.75 } };
// 야생 다섯 종의 몸매. 몸 높이가 몸길이의 26~28%가 되게 맞췄다(마하차이엔시스 25.9, 스플렌덴스 26.6, 스마라그디나 27.9는 잰 평균: Zootaxa 3522의 표 1. 나머지 둘은 자료를 못 찾아 스플렌덴스와 같게 둔다)
const THIN = { sp: .62, im: .62, si: .62, mh: .72, sm: .42 }, LONG = -.42;
const wildness = f => f.kin ? Math.min(1, Object.keys(THIN).reduce((n, k) => n + (f.kin[k] || 0), 0) / 16) : 0;          // 섞인 아이는 야생의 피만큼만 날씬하다
const backOf = f => { const v = f.pt && f.pt.v; if (!v || f.myth) return [0, 0, 0]; const k = 1 - Math.min(1, wildness(f)), one = (a, b) => Math.max(-1, Math.min(1, (v[a] + v[b] - 1) * 1.4)) * k; let round = one(3, 6); if (round < 0) round *= Genes.traits(f).brow === 'dome' ? .25 : .85; const low = Math.min(0, round); return [round, one(4, 7) * (1 + .45 * low), k * (1 + .7 * low)]; };   // 등선: [둥근 정도, 가장 높은 자리, 모서리 둥글리기] (paint.js의 ridge)
const thinOf = f => f.kin ? Math.min(.72, Object.entries(THIN).reduce((n, [k, v]) => n + (f.kin[k] || 0) * v / 16, 0)) : 0;
// 종마다 따로 그린 그림(paint.js의 SUIT)을 입는 아이. 순수한 야생 종만 입고, 섞인 아이는 유전자대로 그린다
// 이름 끝의 F는 암컷만의 그림. 암컷 그림이 없는 종은 수컷 그림의 색을 빼고 지느러미를 줄인다
const suitName = f => { if (typeof SUIT === 'undefined') return ''; if (f.myth) return SUIT[f.myth] && SUIT[f.myth].my ? f.myth : ''; if (!f.kin) return ''; const k = Genes.species(f), n = k && Genes.formOf(f); if (k && f.sex === 'f' && SUIT[k + 'F'] && !(k === 'pa' && n === 2)) return k + 'F'; return SUIT[k + n] ? k + n : SUIT[k] ? k : ''; };
const suitOf = f => { const k = suitName(f); return k && typeof View !== 'undefined' && suitArt(k, View.style) ? k : ''; };   // 그림이 아직 안 왔으면 예전 그림으로 그린다
// 아이마다 조금씩 다른 색조와 진하기. 암컷은 수수하다
const ownSuit = k => /F$/.test(k) || !!SUIT[k].my;   // 암컷 그림이 따로 있거나, 모습이 고정된 환상의 베타
const dyeOf = f => { if (f.myth) return [0, 1, 1]; const r = k => { const x = Math.sin((f.pt.seed % 9973) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, girl = f.sex === 'f' && !/F$/.test(suitName(f)); return [(r(1) - .5) * .14, (girl ? .46 : 1) * (.93 + .14 * r(2)), (girl ? 1.02 : 1) * (.96 + .08 * r(3))]; };
const shortOf = f => suitOf(f) ? 0 : LONG * wildness(f);   // 0 보통, 음수면 길다
function kinLook(lk, f) {
  if (!f.kin || lk.t.pat !== 'native') return; const L = Object.entries(KINS).filter(([k]) => f.kin[k]).map(([k, v]) => [k === 'ma' && f.sex === 'f' ? KINS.maf : v, f.kin[k] / 16]), W = Math.min(1, L.reduce((n, x) => n + x[1], 0)); if (!W) return;
  const sum = L.reduce((n, x) => n + x[1], 0), avg = g => L.reduce((n, [v, w]) => n + g(v) * w / sum, 0), hue = k => [0, 1, 2].map(i => avg(v => rgb(v[k])[i])), irid = hue('irid');
  lk.irid = mix3(lk.irid, irid, W); lk.coat = [...mix3(lk.coat.slice(0, 3), hue('body'), W), 0, ...mix3(lk.coat.slice(4, 7), mix3(rgb('#d22a1c'), irid, avg(v => v.blue)), W), 0, ...mix3(lk.coat.slice(8, 11), mix3(irid, [.9, 1, .95], .12), W), 0];
  if (lk.t.finc === 'match') lk.finc = mix3(lk.finc, hue('fin'), W); lk.finShine = lerp(lk.finShine, .5, W); lk.kin = [W, avg(v => v.red), avg(v => v.dots), W * avg(v => v.plate)]; lk.kinSpot = [W * avg(v => v.spot), avg(v => v.slim), avg(v => v.leg)];
  if (W > .8 && f.kin.sm) { lk.finp = 0; lk.finq = 0; }          // 순종에 가까운 스마라그디나의 가로줄은 셰이더의 야생 지느러미가 그린다
  const form = Genes.formOf(f);                                    // 스마라그디나: 기타는 꼬리의 그물이 촘촘하고 부리람은 푸른 줄이 굵다. 파토티: 레드페서는 온몸이 붉은 갈색, 미니는 옅은 노란빛
  if (form && f.kin.sm) lk.kin[2] = 1 + form; if (form && f.kin.pa) { const [a, b] = form === 1 ? ['#8a3c26', '#a8402a'] : ['#c8b478', '#cbbd84']; lk.coat = [...mix3(lk.coat.slice(0, 3), rgb(a), .9), ...lk.coat.slice(3)]; lk.finc = mix3(lk.finc, rgb(b), .9); lk.kin[2] = form; }
  if (f.sex === 'f' && L[0][0].far !== 3) {                       // 암컷은 옅은 갈색에 푸른 점이 작고 적다. 기분이 오르면 색도 조금 오른다(flush)
    const dull = (c, to, k) => mix3(c, rgb(to), k * W), n = L[0][0].far ? { 1: .4, 4: 1.3, 6: .35, 9: .55 }[L[0][0].far] || .8 : 1; lk.flush = W;
    lk.coat = [...dull(lk.coat.slice(0, 3), '#a07a52', .5 * n), 0, ...dull(lk.coat.slice(4, 7), '#8a5a3e', .35 * n), 0, ...dull(lk.coat.slice(8, 11), '#8d8f78', .42 * n), 0];
    lk.irid = dull(lk.irid, '#8d8f78', .42 * n); if (lk.t.finc === 'match') lk.finc = dull(lk.finc, '#8a6448', .45 * n); lk.finShine *= 1 - .4 * W * n; lk.kinSpot[0] -= .13 * W * n; lk.kinSpot[2] *= 1 - .4 * W; lk.kin[1] *= 1 - .45 * W;
  }
  if (L[0][0].far) { lk.kinFar = L[0][0].far; lk.short = L[0][0].short; lk.finShine = 0; if ([2, 3, 7, 19, 20, 24, 25].includes(lk.kinFar)) lk.snout = .45; if (lk.kinFar > 3) lk.gillc = { main: mix3(hue('body'), [.1, .05, .06], .25), second: hue('fin'), k: [0, 0, .5] }; }
}
// 알비노: 남은 어두운 자리(마블의 검정, 지느러미 끝 등)를 살빛으로 옅게 한다. 노랑은 그대로다
function albino(lk) {
  lk.kinFar = -1; const warm = c => c[0] > .5 && c[1] < .35 && c[2] < .35 ? mix3(c, [1, .72, .64], .42) : c;   // 검은 색소가 받치지 않는 빨강은 산홋빛으로 옅다
  const pale = c => { const L = c[0] * .3 + c[1] * .6 + c[2] * .1, S = Math.max(...c) - Math.min(...c); return L < .36 && S < .3 ? mix3(c, [.97, .87, .84], .88) : warm(c); };
  for (const k of ['pig', 'finc', 'edgec', 'ink1', 'ink2', 'dots', 'q1', 'q2', 'qe']) if (lk[k]) lk[k] = pale(lk[k]); lk.irid = mix3(lk.irid, [.95, .97, 1], .3); lk.coat = [0, 4, 8].flatMap(i => [...pale(lk.coat.slice(i, i + 3)), lk.coat[i + 3]]);
}
// 환상의 베타. 무늬는 paint.js의 mythBody와 mythFin이 그리고, 여기서는 눈, 아가미 막, 광택의 색만 정한다
const MYTHC = { drop: { pig: '#6cc3c8', finc: '#a8e2e0', irid: '#e6fbf8', eyec: '#f2fffb', main: '#3b97a2', second: '#c9f1ec', shine: .3 }, moon: { pig: '#2a3158', finc: '#3a4474', irid: '#c4cdee', eyec: '#fff0bd', main: '#1b2144', second: '#d9dcf2', shine: .2 } };
// 5번부터의 열 종. 옷 그림(SUIT)이 오기 전에 잠깐 쓰는 색이다
Object.assign(MYTHC, {
  maple: { pig: '#e0682a', finc: '#c8321f', irid: '#ffd98a', eyec: '#ffd257', main: '#8c1f1a', second: '#f0a02c', shine: .2 },
  ink: { pig: '#efece2', finc: '#3a3b40', irid: '#ffffff', eyec: '#f2eee2', main: '#23242a', second: '#8f8f92', shine: .1 },
  leaf: { pig: '#7dbb4c', finc: '#5fa840', irid: '#e6f7b0', eyec: '#f5f0b0', main: '#3a7d36', second: '#b9e07a', shine: .25 },
  coral: { pig: '#ef7f69', finc: '#f7a48c', irid: '#fff0e4', eyec: '#ffe9d8', main: '#d2503f', second: '#ffd9c8', shine: .2 },
  bow: { pig: '#eef1f6', finc: '#dfe6f4', irid: '#ffffff', eyec: '#dff1ff', main: '#e2607a', second: '#6fb7ea', shine: .5 },
  bolt: { pig: '#2c3354', finc: '#2a2f5e', irid: '#7f90d8', eyec: '#ffe45a', main: '#1d2140', second: '#ffd838', shine: .3 },
  fire: { pig: '#2a1c1a', finc: '#c2381a', irid: '#ff9a3c', eyec: '#ffb52e', main: '#3a120c', second: '#ff8a24', shine: .1 },
  dusk: { pig: '#d9607a', finc: '#e8843e', irid: '#ffe0a0', eyec: '#ffd98a', main: '#5a3f86', second: '#ff9d5a', shine: .3 },
  jade: { pig: '#a3c8b3', finc: '#93bda6', irid: '#f0fbf2', eyec: '#e2c46a', main: '#5f927c', second: '#dcefe2', shine: .6 },
  melon: { pig: '#4d9a3f', finc: '#e2433f', irid: '#d8f0a8', eyec: '#f4f7d0', main: '#2c6a30', second: '#ee5a52', shine: .3 } });
Object.assign(MYTHC, {
  peony: { pig: '#eac3bd', finc: '#8c2f45', irid: '#ffffff', eyec: '#f4ecd4', main: '#5e1c30', second: '#f4ded4', shine: .1 },
  lotus: { pig: '#f3dcd8', finc: '#e9a5b8', irid: '#ffffff', eyec: '#f4ecd4', main: '#c9758c', second: '#fff4ea', shine: .1 },
  moss: { pig: '#7f9080', finc: '#5f8f45', irid: '#ffffff', eyec: '#f4ecd4', main: '#2f5230', second: '#c8dc94', shine: .1 },
  candy: { pig: '#f0b8de', finc: '#9fd3f0', irid: '#ffffff', eyec: '#f4ecd4', main: '#b98fd8', second: '#ffe2f2', shine: .1 },
  honey: { pig: '#eea24a', finc: '#dd7d1e', irid: '#ffffff', eyec: '#f4ecd4', main: '#a8520f', second: '#ffe3ac', shine: .1 },
  knit: { pig: '#e6d3bb', finc: '#b0453a', irid: '#ffffff', eyec: '#f4ecd4', main: '#8f342c', second: '#e0ac48', shine: .1 },
  puff: { pig: '#f2ab38', finc: '#f6f6f2', irid: '#ffffff', eyec: '#f4ecd4', main: '#8796a2', second: '#ffffff', shine: .1 },
  pearl: { pig: '#3f2f2c', finc: '#e2d3e2', irid: '#ffffff', eyec: '#f4ecd4', main: '#241a19', second: '#c2e6dc', shine: .1 },
  glass: { pig: '#8f5a86', finc: '#5a7cc4', irid: '#ffffff', eyec: '#f4ecd4', main: '#26232e', second: '#e0a23a', shine: .1 },
  fold: { pig: '#e6dcc4', finc: '#33457c', irid: '#ffffff', eyec: '#f4ecd4', main: '#26325c', second: '#c9392f', shine: .1 },
  silk: { pig: '#8fcac6', finc: '#dfe6d6', irid: '#ffffff', eyec: '#f4ecd4', main: '#4f9a98', second: '#fff8ea', shine: .1 },
  lamp: { pig: '#f4c9a4', finc: '#cf3f2f', irid: '#ffffff', eyec: '#f4ecd4', main: '#3f62a8', second: '#ffdca0', shine: .1 },
  song: { pig: '#f0e6d0', finc: '#e9dcc0', irid: '#ffffff', eyec: '#f4ecd4', main: '#3a332c', second: '#fffaf0', shine: .1 },
  gear: { pig: '#e2ad78', finc: '#b85f34', irid: '#ffffff', eyec: '#f4ecd4', main: '#6d3a22', second: '#f0d6a0', shine: .1 },
  wave: { pig: '#4d6d92', finc: '#2f8fae', irid: '#ffffff', eyec: '#f4ecd4', main: '#17345c', second: '#eef8fb', shine: .1 },
  mist: { pig: '#aebcc6', finc: '#dfe6ea', irid: '#ffffff', eyec: '#f4ecd4', main: '#6f8494', second: '#f8e3da', shine: .1 },
  aurora: { pig: '#4a4690', finc: '#7ad0e0', irid: '#ffffff', eyec: '#f4ecd4', main: '#282660', second: '#c79ae0', shine: .1 },
  comet: { pig: '#f0cf88', finc: '#e6b84c', irid: '#ffffff', eyec: '#f4ecd4', main: '#2c3266', second: '#fffbe8', shine: .1 },
  dragon: { pig: '#3d7d78', finc: '#d9a050', irid: '#ffffff', eyec: '#f4ecd4', main: '#1f4a4a', second: '#d4553a', shine: .1 },
  angel: { pig: '#f6efe6', finc: '#f2f2f4', irid: '#ffffff', eyec: '#f4ecd4', main: '#c9ccd4', second: '#e8c98a', shine: .1 },
  devil: { pig: '#6e2a36', finc: '#8c2230', irid: '#ffffff', eyec: '#f4ecd4', main: '#2e1a22', second: '#f0604a', shine: .1 },
  shell: { pig: '#ecd9bb', finc: '#f0bd9c', irid: '#ffffff', eyec: '#f4ecd4', main: '#a9714c', second: '#fff3e2', shine: .1 } });
function mythLook(lk, id) {
  const m = MYTHC[id]; if (m) { Object.assign(lk, { myth: Genes.MYTH[id].n, pat: 0, finp: 0, metal: 0, face: 0, glass: false, cello: false, finShine: 0, iris: 2, shine: m.shine, pig: rgb(m.pig), finc: rgb(m.finc), irid: rgb(m.irid), eyec: rgb(m.eyec) }); lk.gillc = { main: rgb(m.main), second: rgb(m.second), k: [.3, .1, .5] }; return lk; }
  const ice = id === 'ice'; Object.assign(lk, { myth: Genes.MYTH[id].n, pat: 0, finp: 0, metal: 0, face: 0, glass: false, cello: false, finShine: 0, iris: 2, shine: ice ? .5 : 0,
    pig: rgb(ice ? '#a9d4ee' : '#10141d'), finc: rgb(ice ? '#d8effa' : '#0e1520'), irid: rgb(ice ? '#dff4ff' : '#1d4a4c'), eyec: rgb(ice ? '#e4f7ff' : '#d6f26a') });
  lk.gillc = { main: rgb(ice ? '#5d97cc' : '#0c1a1c'), second: rgb(ice ? '#d5edfa' : '#a9d63e'), k: [ice ? .4 : .22, ice ? .2 : 0, .5] }; return lk;
}
// 반지눈의 홍채 색과 얼룩눈의 얼룩 색. 유전자가 정한다
const EYEC = { speck: [.86, .89, .90], speckY: [.96, .80, .34], speckB: [.42, .72, .98], speckG: [.30, .84, .58], ring: [.78, .82, .83], gold: [.93, .78, .24], blue: [.49, .77, .92] };
// 형질 -> 색과 모양 값
function look(fish) {
  const lk = looks(fish), tone0 = TONE[lk.t.tone], hold = lk.t.tone === 'deep' ? 0 : { melano: .82, black: .45 }[lk.t.pig], tone = tone0 && hold ? c => c[0] * .3 + c[1] * .6 + c[2] * .1 < .2 ? mix3(tone0(c), c, hold) : tone0(c) : tone0;   // 검은 색소는 연한빛과 우윳빛에서도 잘 바래지 않는다
  kinLook(lk, fish); if (lk.t.iris === 'albino') albino(lk);
  if (fish.myth) return mythLook(lk, fish.myth);
  if (tone) { for (const k of ['pig', 'irid', 'finc', 'dots', 'ink1', 'ink2', ...(lk.finq ? ['q1', 'q2'] : [])]) lk[k] = tone(lk[k]); lk.coat = lk.coat.flatMap((x, i, a) => i % 4 ? [] : [...tone(a.slice(i, i + 3)), a[i + 3]]); if (lk.t.finp !== 'edge') lk.edgec = lk.t.tone === 'deep' ? lk.edgec : tone(lk.edgec); }
  return lk;
}
// 테두리 색. 밝은 지느러미에는 까망, 남색, 빨강, 어두운 지느러미에는 흰색이 많고 푸른 지느러미에는 붉은 띠도 있다. 색 번호는 부모를 닮는다
function rimOf(c, lum, finc, blue) {
  const k = (c + 15) % 6, warm = finc[0] - finc[2] > .28; if (lum > .45) return rgb(k < 3 ? '#23202c' : k < 5 ? (warm ? '#c4201c' : '#1c3f96') : warm ? '#23202c' : '#b3161f');
  return blue || finc[2] > finc[0] + .1 || lum < .2 ? rgb(k < 4 ? '#fbf7f4' : '#d3182a') : rgb(k < 5 ? '#fbf7f4' : '#120d14');
}
// 지느러미 무늬의 번호. paint.js 셰이더가 같은 번호를 쓴다
const FINP = ['solid', 'edge', 'fly', 'dalm', 'ray', 'tint', 'clear', 'patch', 'flag', 'rim', 'stail', 'low', 'bars'];
// 새 지느러미 무늬에 쓰는 색 둘(ink1, ink2). 지느러미 색에 따라 잘 보이고 실제 베타에게 있는 색으로 고른다
function finInk(t, finc, irid, shine, own, col) {
  const blue = !own && shine > .3 ? irid : finc, l = c => c[0] * .3 + c[1] * .6 + c[2] * .1, L = l(blue) - (t.pig === 'black' && blue === finc && !own ? .04 : 0), cool = blue[2] > blue[0] + .08, h = HUE, sky = mix3(irid, h.white, .35);
  if (t.finp === 'ray' && own === false && shine < .1 && (t.pig === 'black' || t.pig === 'melano')) return { ink1: h.white, ink2: mix3(h.white, irid, .25) };   // 블랙맘바: 새까만 꼬리의 뿌리에서 흰 줄기가 뻗는다
  if (t.finp === 'ray' && t.finc === 'cello') return { ink1: mix3(irid, h.white, .15), ink2: irid };   // 셀로판: 맑은 막 위로 하늘빛 줄기
  if (t.finp === 'ray' && !own && shine < .1 && ['red', 'orange', 'yellow'].includes(t.pig)) { const b = mix3(irid, h.blue, .3); return { ink1: mix3(b, h.white, .74), ink2: mix3(b, h.white, .5) }; }   // 헬보이: 붉은 꼬리의 뿌리에서 푸른빛 도는 흰 줄기가 뻗는다
  if (t.finp === 'ray') return { ink1: L > .62 ? mix3(irid, h.blue, .25) : cool ? [.90, .97, 1] : sky, ink2: irid };
  if (t.finp === 'tint' && own && shine > .3 && finc[0] - finc[2] > .28) return { ink1: finc, ink2: mix3(irid, h.black, .12) };   // 머스터드: 몸의 푸른빛이 뿌리에서 노랑, 주황 끝으로 번진다
  if (t.finp === 'tint') return cool ? { ink1: rgb('#a3245f'), ink2: blue } : finc[2] < .45 && L > .55 ? { ink1: rgb('#dd4a1e'), ink2: finc } : L > .72 ? { ink1: rgb('#a9559c'), ink2: mix3(irid, h.white, .3) } : L < .16 ? { ink1: rgb('#8e1424'), ink2: mix3(irid, h.black, .35) } : { ink1: finc, ink2: mix3(irid, h.white, .12) };   // ink2가 뿌리, ink1이 끝
  if (t.finp === 'clear') return { ink1: [.95, .97, .98], ink2: blue };
  if (t.finp === 'patch' && col[2] === 14 && L < .16) return { ink1: mix3(mix3(irid, h.blue, .4), h.black, .3), ink2: h.white };   // 까만 지느러미에 흰 조각과 푸른 조각
  if (t.finp === 'patch' && t.finc === 'yellow') return { ink1: rgb('#d2331c'), ink2: finc };   // 아마겟돈: 노란 지느러미에 크고 붉은 얼룩
  if (t.finp === 'patch') return cool ? { ink1: h.red, ink2: h.white } : t.finc === 'red' || t.pig === 'red' && !own ? { ink1: h.orange, ink2: mix3(irid, h.black, .3) } : L < .16 ? { ink1: h.red, ink2: h.orange } : { ink1: rgb('#8f1a1f'), ink2: L > .72 ? irid : h.black };
  // 아래만 다른 색: 뒷지느러미와 배지느러미는 붉거나 노란 색소, 꼬리와 등은 푸른 광택이나 까만 막. ink1이 아래, ink2가 위. 지느러미가 이미 붉거나 노라면 그 색이 아래에 남는다
  if (t.finp === 'low') { const warm = finc[0] > .5 && finc[0] - finc[2] > .28 && !(!own && shine > .3), up = ['black', 'melano', 'choco'].includes(t.pig) && shine < .4 ? mix3(irid, h.black, .72) : mix3(irid, h.black, .12), c = (col[1] + 15) % 5; return { ink1: warm ? finc : c < 3 ? rgb('#d01c1c') : c < 4 ? rgb('#f5b02e') : rgb('#ee6b26'), ink2: warm ? up : blue }; }
  // 가로줄: 야생 스마라그디나의 피가 섞인 에일리언 베타처럼 밝은 막을 어두운 토막이 가로지른다. ink1이 막, ink2가 토막
  if (t.finp === 'bars') return { ink1: !cool && L > .2 && !(!own && shine > .3) ? mix3(finc, h.white, .12) : mix3(irid, h.white, .22), ink2: mix3(L < .2 ? finc : h.black, h.black, .7) };
  if (t.finp === 'stail') return { ink1: (col[2] + 15) % 5 === 0 ? mix3(irid, [1, 1, 1], .30) : mix3(irid, [1, 1, 1], .95), ink2: mix3(irid, [1, 1, 1], .1), edgec: rgb('#17121a') };   // 별꼬리: 흰 살, 드물게 광택색 살, 까만 끝
  if (t.finp === 'flag') return { ink1: h.white, ink2: finc[0] > .55 && finc[1] < .5 && !(!own && shine > .3) ? h.blue : h.red, edgec: L > .6 ? h.blue : finc };
  if (Genes.blueRim(t)) return { ink1: rgb(['#5b83cc', '#2a55d8', '#2380bd'][t.bl]), ink2: rgb(['#84a6dc', '#5f84e6', '#58a8d2'][t.bl]) };   // 블루림: ink1이 끝, ink2가 번지는 안쪽
  return { ink1: finc, ink2: irid };
}
// 금속 유전자 둘이 모이면 바탕색에 따라 빛이 다르다. 어두운 색소가 없는 화이트는 백금, 옐로는 금, 나머지는 구리
// 셀로판 자리. 1 배경이 맑음, 2와 3 무늬 쪽이 맑음(영역이 셋이면 서로 다른 띠), 4부터는 색 조각이 뿌리 쪽에 모인 코이와 마블. 아이마다 정해져 있다
// 색 있는 셀로판(film)은 7~7.9(비치는 정도), 온통 맑은 것은 8
const sheer = pt => 7 + .9 * ((pt.v[2] * 7.3 + pt.v[5] * 5.1) % 1), CLEAR_TONE = { milk: .1, pale: .2, n: .3, deep: .4 };   // 반투명 몸의 비늘에 든 색소의 양
function celloOf(t, pt) {
  if (t.finc !== 'cello') return 0; const k = Math.imul(pt.seed + 7, 2654435761) >>> 12, x = k % 100, mixed = t.pat === 'koi' || t.pat === 'marble';
  const cz = t.finp === 'tint' || t.finp === 'flag' ? k % 3 : ['edge', 'fly', 'clear', 'patch'].includes(t.finp) ? +(x < 50) : t.finp === 'solid' && mixed ? +(x < 20) : 0;
  return 1 + cz + (mixed && x >= 40 ? 3 : 0);
}
const oreOf = t => t.met !== 'm' ? '' : { clear: 'plat', yellow: 'gold' }[t.pig] || 'copper';
function looks(fish) {
  const t = Genes.traits(fish);
  const pig = t.pig === 'black' && t.tone === 'deep' ? rgb('#3a3843') : mix3(rgb(PIG[t.pig]), rgb(PIG2[t.pig]), fish.tint);   // 짙은빛 블랙도 멜라노보다는 밝다
  const semi = Genes.semi(fish), ore = oreOf(t), irid = ore === 'plat' ? mix3(rgb(t.si > 1 ? '#dbe4f0' : '#eef0f5'), rgb(IRID[t.bl]), .08) : ore === 'gold' ? mix3(rgb(t.si > 1 ? '#d8952c' : '#ecc058'), rgb(IRID[t.bl]), .06) : ore ? mix3(rgb('#d9975a'), rgb(IRID[t.bl]), .22) : semi ? mix3(rgb(IRID[t.bl]), rgb('#e8c49a'), .24) : rgb(IRID[t.bl]);   // 금속 유전자가 하나면 광택색에 따뜻한 빛이 돈다
  const thin = t.pig === 'violet' || ore === 'plat' || ore === 'gold';   // 밑색과 광택색이 비슷한 셋은 절반일 때 지느러미에 밑색을 남기고, 온몸일 때와 갈라 놓는다
  const shine = (t.pig === 'melano' ? [0, .32, .8] : [.06, ore && thin ? .42 : thin ? .26 : .5, .95])[t.si];   // 멜라노는 검은 색소가 두꺼워 광택이 덜 비친다
  const c0 = celloOf(t, fish.pt), clearOn = c0 > 0 && (c0 - 1) % 3 > 0, cello = c0 === 1 ? 8 : c0 || (t.film === 'film' ? sheer(fish.pt) : 0);
  const rim = Genes.blueRim(t), own = t.finc !== 'match' && !rim, native = t.pat === 'native' && !own;
  const finc = rim ? pig : t.finc === 'blue' ? rgb(['#8fa6d8', '#2553d6', '#1593ad'][t.bl]) : t.finc === 'cello' ? clearOn && t.pig !== 'clear' ? pig : mix3(rgb('#f3f6f8'), pig, t.pig === 'clear' ? .16 : t.pig === 'black' || t.pig === 'melano' ? .55 : .85) : own ? rgb(FINC[t.finc]) : native ? mix3(rgb('#7c2f22'), pig, .2) : pig;
  const lum = finc[0] * .3 + finc[1] * .6 + finc[2] * .1;
  const night = t.pig === 'black' || t.pig === 'melano' || t.pig === 'choco', edgec = night && t.finp === 'edge' && t.finc === 'red' ? rgb('#120d14') : t.finc === 'yellow' && t.finp === 'patch' ? rgb('#23202c') : t.finp === 'edge' ? rimOf(fish.pt.col[1], lum, finc, !own && shine > .3) : t.finp === 'fly' && lum > .25 && (fish.pt.col[1] + 15) % 6 > 3 ? rgb('#17121a') : rgb('#fbf7f4');   // 버터플라이의 끝은 희거나, 셋에 하나쯤은 까맣다
  const named = id => typeof BREEDS !== 'undefined' && !fish.kin && Genes.fits(fish, { ...BREEDS.find(c => c.id === id), shown: 0 }, t), hell = named('hellboy'), mamba = named('mamba'), devil = named('devil'), panda = named('panda'), glow = panda ? rgb('#3a3944') : irid;   // 유전자가 아니라 부르는 이름에 딸린 모습. 글로 된 설명과 출처: compare/사진견주기/글설명.md
  const two = Genes.duo(fish), tb = two ? { ...t, finp: two[0] } : t, over2 = {};      // 무늬가 둘이면 tb가 바탕 무늬이고, 위에 얹히는 무늬의 색은 q1, q2, 끝 색은 qe
  if (two) { const ink = finInk({ ...t, finp: two[1] }, finc, glow, shine, own, fish.pt.col), dark = two[0] === 'stail' ? lum > .16 : two[1] === 'edge' && lum > .25; Object.assign(over2, { finq: FINP.indexOf(two[1]), q1: two[0] === 'flag' ? mix3(finc, irid, .55) : ink.ink1, q2: ink.ink2, qe: two[0] === 'ray' && two[1] === 'edge' ? rimOf(fish.pt.col[1], lum, finc, !own && shine > .3) : dark ? rgb('#17121a') : rgb('#fbf7f4') }); }   // 별꼬리의 넓은 끝은 까맣다. 까만 지느러미에서는 희다
  const male = fish.sex === 'm', film = mix3(finc, irid, own ? shine * .35 : shine * .9), seenLum = film[0] * .3 + film[1] * .6 + film[2] * .1;   // 광택까지 얹힌 지느러미의 밝기
  return {
    t, ore, pig, irid: glow, shine, finc, edgec: hell ? rgb('#120d14') : edgec, male, seed: fish.seed,
    finShine: t.finc === 'yellow' && t.finp === 'patch' ? shine * .1 : native ? Math.max(.38, shine * .5) : own ? shine * (t.finc === 'orange' || t.finc === 'yellow' ? .13 : .35) : t.pat === 'dragon' && !ore && (fish.pt.col[0] + 15) % 5 < 3 ? .05 : ore && thin && t.si === 1 ? .06 : shine * .9,
    metal: t.met === 'm' ? 1 : semi ? .45 : 0, ...(ore || semi ? (z => ({ hiA: mix3([1, 1, 1], rgb(z[0]), ore ? 1 : [0, .75, 1][t.si]), hiB: mix3([1, 1, 1], rgb(z[1]), ore ? 1 : [0, .75, 1][t.si]) }))(ore ? SHEEN[ore] : SHEEN.nm[t.bl]) : {}),
    pat: mamba ? 9 : PATS.indexOf(t.pat), pt: fish.pt, fine: devil ? 3 : Genes.nebula(fish) ? 1 : (t.pat === 'koi' || t.pat === 'marble') && fish.pt.seed % 100 < 7 ? 2 : t.pat === 'koi' && fish.pt.v[0] > .78 ? 4 : 0,   // 1 네뷸라, 2 색 자리가 우연히 등지느러미에만 몰린 아이
    coat: coat(fish.pt, mix3(pig, irid, shine * .9), mamba ? 'mamba' : panda ? 'panda' : t.pat, { pig: t.pig, irid: glow, shine, ore }), iris: { n: 0, button: 1, ring: 2, speck: 3, speckY: 3, speckB: 3, speckG: 3, albino: 4, gold: 2, blue: 2, odd: 2 }[t.iris], eyec: EYEC[t.iris === 'odd' ? 'blue' : t.iris], eye2: t.iris === 'odd' ? [[5], [1], [2, EYEC.gold]][fish.pt.seed % 3] : null,   // eye2: 오드아이의 반대쪽 눈. 호박색, 까만 눈, 노란 눈 가운데 하나
    finp: FINP.indexOf(rim ? 'rim' : tb.finp), ...finInk(tb, finc, glow, shine, own, fish.pt.col), ...over2,
    dots: t.pig === 'orange' || t.pig === 'yellow' || named('meteor') ? mix3(finc, rgb(t.finc === 'cello' ? '#b3200f' : '#930d08'), .94) : seenLum > .3 ? mix3(finc, [.20, .02, .05], .88) : mix3(finc, [1, .87, .64], .84),      // 달마시안 점. 어두운 지느러미에는 밝은 점
    face: hell && t.face === 'n' && fish.pt.seed % 10 < 7 ? 3 : ['n', 'mask', 'pie'].indexOf(t.face), pine: t.scale === 'pine' ? 1 : 0,
    short: shortOf(fish), thin: thinOf(fish), back: backOf(fish), eyeBig: (t.size === 'G' ? .86 : 1) * (t.eyes === 'big' ? 1.26 : 1),
    snout: { long: 1, stub: -1 }[t.snout] || 0, brow: { dome: 1 }[t.brow] || 0,                    // 얼굴 모양 (paint.js의 mold)
    ...(cello && two && two[1] === 'fly' && t.finc !== 'cello' && (fish.pt.col[1] + 15) % 6 > 3 ? { qe: rgb('#17121a') } : {}), solid: t.finc === 'match' && t.pig === 'clear' && t.si < 2 ? .8 : 1,
    size: (male ? 1 : .5) * lerp(.9, 1.12, fish.fin),
    over: t.tail === 'half' && Genes.wideOpen(fish), rays: t.tail === 'crown' ? Genes.rayOf(fish) : t.tail === 'rose' && Genes.plumed(fish) ? 3 : t.tail === 'half' && Genes.wideOpen(fish) ? 4 : 0, cello, glass: t.body === 'glass' ? 2 + (CLEAR_TONE[t.tone] || .3) : 0, dbl: t.dbl === '2', dumbo: t.ear === 'd', ear: t.ear === 'd' ? Genes.earSize(fish) : 1,
  };
}

// 꼬리별 모양: 펼침 각, 길이, 처짐, 살 개수, 살 사이 파임
const TAIL = {
  veil:   { up: .5,   dn: .78, len: 84, bend: .75, rays: 13, cut: .05, body: 1.0 },
  plakat: { up: .95,  dn: .95, len: 40, bend: .05, rays: 13, cut: .04, body: .62 },
  delta:  { up: 1.02, dn: 1.05, len: 68, bend: .14, rays: 13, cut: .05, body: .95 },
  crown:  { up: 1.3,  dn: 1.35, len: 72, bend: .1, rays: 13, cut: .5, body: 1.0 },
  sun:    { up: 1.5, dn: 1.5, len: 71, bend: .03, rays: 13, cut: .22, body: 1.05 },
  spade:  { up: .8, dn: .85, len: 78, bend: .06, rays: 13, cut: .03, body: .9 },
  rose:   { up: 1.57, dn: 1.57, len: 72, bend: 0,  rays: 21, cut: .12, body: 1.1 },
  round:  { up: 1.05, dn: 1.1, len: 58, bend: .1,  rays: 13, cut: .03, body: .82 },
  comb:   { up: 1.1,  dn: 1.2, len: 74, bend: .3, rays: 13, cut: .16, body: 1.0 },
  hmpk:   { up: 1.57, dn: 1.57, len: 42, bend: 0,  rays: 14, cut: .02, body: .66 },
  half:   { up: 1.57, dn: 1.57, len: 70, bend: 0,  rays: 15, cut: .02, body: 1.05 },
};

// 몸 윤곽: x, 등, 배
const PROFILE = [[-50, -1.6, 1], [-47.5, -4.4, 4.2], [-42, -7.6, 8], [-34, -10.8, 11.6], [-22, -13.8, 14.6], [-6, -15.2, 16], [10, -14.6, 15.2], [26, -12.2, 13], [38, -9.8, 10.6], [49, -8.6, 9.6]];
function outline(x) {
  const P = PROFILE;
  let i = 1;
  while (i < P.length - 2 && x > P[i][0]) i++;
  const a = P[i - 1], b = P[i], k = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
  const z = P[Math.max(0, i - 2)], c = P[Math.min(P.length - 1, i + 1)];
  const cub = j => {
    const m0 = (b[j] - z[j]) / (b[0] - z[0]) * (b[0] - a[0]), m1 = (c[j] - a[j]) / (c[0] - a[0]) * (b[0] - a[0]);
    const k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * a[j] + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * b[j] + (k3 - k2) * m1;
  };
  return [cub(1), cub(2)];
}

class BettaRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('이 브라우저는 WebGL2를 지원하지 않아요');
    this.setup();
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => this.setup());
  }
  setup() {
    const gl = this.gl, pr = this.pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr); gl.useProgram(pr);
    this.loc = {};
    for (const n of ['xf', 'part', 'pat', 'finp', 'sty', 'N', 'recess', 'seed', 'shine', 'metal', 'solid', 'far', 'pig', 'irid', 'finc', 'edgec']) this.loc[n] = gl.getUniformLocation(pr, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    [['pos', 2, 0], ['uv', 2, 8], ['fold', 1, 16]].forEach(([n, c, off]) => {
      const l = gl.getAttribLocation(pr, n);
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 20, off);
    });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.grids = {};
  }
  clear() {
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  }
  // nu x nv 격자를 point(u,v 인덱스)로 채워 그린다
  grid(nu, nv, fill) {
    const gl = this.gl, key = nu + 'x' + nv;
    let g = this.grids[key];
    if (!g) {
      const idx = [];
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j, b = a + nv + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
      g = this.grids[key] = { buf: gl.createBuffer(), n: idx.length, data: new Float32Array((nu + 1) * (nv + 1) * 5) };
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.buf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    }
    fill(g.data);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.buf);
    gl.bufferData(gl.ARRAY_BUFFER, g.data, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0);
  }
  // 지느러미 한 장. base(u)->[x,y], ang(u), len(u)
  fin(o) {
    const gl = this.gl, L = this.loc, NU = o.nu || 56, NV = 16, time = this.time;
    gl.uniform1i(L.part, 0);
    gl.uniform1f(L.N, o.rays); gl.uniform1f(L.recess, o.cut || 0); gl.uniform1f(L.far, o.far || 0);
    gl.uniform1f(L.solid, o.solid);
    const amp = o.amp ?? 1, ph = o.phase || 0;
    this.grid(NU, NV, D => {
      let w = 0;
      for (let i = 0; i <= NU; i++) {
        const u = i / NU, step = o.len(u) / NV, a0 = o.ang(u), bend = o.bend ? o.bend(u) : 0;
        let [x, y] = o.base(u);
        for (let j = 0; j <= NV; j++) {
          const v = j / NV;
          const s1 = Math.sin(time * 2.1 - v * 3.2 + u * 3.4 + ph);
          const s2 = Math.sin(time * 1.5 - v * 2.2 + u * 19 + ph * 2);
          D[w++] = x; D[w++] = y; D[w++] = u; D[w++] = v;
          D[w++] = (s2 * .7 + s1 * .3) * Math.min(1, v * 1.8);
          const a = a0 + bend * v + (s1 * .2 + s2 * .045) * v * amp;
          x += Math.cos(a) * step; y += Math.sin(a) * step;
        }
      }
    });
  }
  // x,y: 캔버스 픽셀 위치, s: 배율, dir: 1 왼쪽 보기 ~ -1 오른쪽 보기, flare: 0~1
  draw(lk, { x, y, s, dir = 1, time = 0, flare = 0, sty = 0 }) {
    const gl = this.gl, L = this.loc, W = this.canvas.width, H = this.canvas.height;
    gl.useProgram(this.pr);
    this.time = time;
    const sx = s * dir;
    gl.uniform4f(L.xf, 2 * sx / W, -2 * s / H, 2 * x / W - 1, 1 - 2 * y / H);
    gl.uniform1f(L.seed, lk.seed); gl.uniform1f(L.metal, lk.metal);
    gl.uniform1i(L.sty, sty); gl.uniform1i(L.pat, lk.pat); gl.uniform1i(L.finp, lk.finp);
    gl.uniform3fv(L.pig, lk.pig); gl.uniform3fv(L.irid, lk.irid);
    gl.uniform3fv(L.finc, lk.finc); gl.uniform3fv(L.edgec, lk.edgec);
    gl.uniform1f(L.shine, lk.finShine);

    const T = TAIL[lk.t.tail], solid = lk.solid, k = lk.size * lerp(.96, 1.06, flare);
    const open = lerp(.76, 1, flare), droop = lerp(1, .35, flare);
    const sway = X => Math.sin(X * .04 - time * 3) * 1.7 * ((X + 50) / 100) ** 2;
    const at = (X, side, inset) => [X, outline(X)[side] * lk.plump + (side ? -inset : inset) + sway(X)];
    lk.plump = lk.male ? 1 : 1.08;
    const cut = T.cut * (lk.male ? 1 : .55), fl = T.body * k;

    const ear = (far) => {
      const len = (lk.dumbo ? 36 : 19) * (lk.male ? 1 : .85), flap = Math.sin(time * 6 + (far ? 1.4 : 0)) * .28;
      this.fin({ nu: 28, rays: 9, cut: .05, far: far ? 1 : 0, solid: lk.dumbo ? solid * .92 : .5, amp: .6, phase: 5,
        base: u => [-21 + u * 1.5 + (far ? -3 : 0), 2 + u * 5 + sway(-20)],
        ang: u => lerp(lk.dumbo ? -.55 : -.1, lk.dumbo ? 1.35 : .95, u) + flap,
        len: u => len * (.72 + .28 * Math.sin(Math.PI * u)) });
    };
    const ventral = (far) => this.fin({ nu: 16, rays: 3, cut: .12, far: far ? 1 : 0, solid, phase: far ? 2.2 : 1, amp: .9,
      base: u => { const p = at(-23 + u * 4 + (far ? 3 : 0), 1, 2); return p; },
      ang: u => lerp(1.72, 1.5, u) - .25 * (1 - flare) - (far ? .16 : 0), bend: () => -.35 * droop,
      len: u => (lk.male ? 44 : 27) * lerp(.82, 1, 1 - u) });

    ear(true); ventral(true);
    if (flare > .05) this.fin({ nu: 20, rays: 6, cut: .1, solid: .95, amp: .3,  // 목 아래 수염
      base: u => at(-37 + u * 10, 1, 3), ang: u => lerp(2.0, 1.2, u), len: () => 11 * flare * (lk.male ? 1 : .5) });

    const wide = lk.dbl ? 1 : 0;                                       // 등지느러미
    this.fin({ rays: wide ? 18 : 12, cut: cut * .9, solid, phase: 3, amp: .8,
      base: u => at(lerp(wide ? -8 : 5, wide ? 34 : 28, u), 0, 2.5),
      ang: u => lerp(-1.75, -.5, u) + .32 * (1 - open) * 2, bend: u => (.35 + .4 * u) * droop * (T.bend + .35),
      len: u => 52 * fl * lerp(.55, 1.05, Math.sin(u * 1.9)) });
    const A = u => lerp(-T.up * open, T.dn * open, u);                  // 꼬리
    const notch = u => lk.dbl ? 1 - .82 * Math.exp(-(((u - .5) / .055) ** 2)) : 1;
    this.fin({ nu: 90, rays: T.rays, cut, solid, phase: 0,
      base: u => [46, lerp(-7.6, 8.4, u) * lk.plump + sway(46)],
      ang: u => A(u) + (lk.dbl ? (u - .5) * .3 * Math.cos((u - .5) * Math.PI) : 0),
      bend: u => T.bend * droop * (lk.t.tail === 'veil' ? 1 : 1.2 * u),
      len: u => T.len * k * notch(u) * (lk.t.tail === 'veil' ? lerp(.72, 1.12, u) : lk.t.tail === 'plakat' ? .8 + .2 * Math.sin(Math.PI * u) : 1) });
    this.fin({ nu: 72, rays: 21, cut: cut * .9, solid, phase: 1.5, amp: .8, // 뒷지느러미
      base: u => at(lerp(-14, 45, u), 1, 2.5),
      ang: u => lerp(1.85, .82, u) - .22 * (1 - open), bend: u => -.28 * droop * (1 - T.bend * u),
      len: u => 58 * fl * lerp(.5, 1.1, u ** .8) });
    ventral(false);

    gl.uniform1i(L.part, 1); gl.uniform1f(L.shine, lk.shine);          // 몸
    this.grid(64, 10, D => {
      let w = 0;
      for (let i = 0; i <= 64; i++) {
        const X = lerp(-50, 49, (i / 64) ** 1.25), [a, b] = outline(X), off = sway(X);
        for (let j = 0; j <= 10; j++) {
          const v = j / 10, Y = lerp(a, b, v);
          D[w++] = X; D[w++] = Y * lk.plump + off; D[w++] = X; D[w++] = Y; D[w++] = v * 2 - 1;
        }
      }
    });
    gl.uniform1f(L.shine, lk.finShine);
    ear(false);
  }
}
