// Иллюстрации персонажей (по пояс). Внешность берётся из config/characters.json (setCharacters).
// Причёски: swoop, quiff, bald, short, curly, shag, long, pony, bob. Комплекция: slim | big. Одежда: sweater, polo, shirt, tee, jacket, crop, dress, skirt.
import {S,OUT,rng,tapered,layer,glow} from './util.js';

export const CH={};
const IMG={};   // загруженные PNG-спрайты (если заданы в characters.json)
export function setCharacters(cfg,imgs={}){
  Object.keys(CH).forEach(k=>delete CH[k]);
  for(const [id,c] of Object.entries(cfg.characters)){ if(c.visible===false) continue;
    CH[id]={g:c.gender==='f'?'f':'m',skin:c.skin,skin2:c.skin2||c.skin,hair:c.hair,hair2:c.hair2||c.hair,hs:c.hairStyle||'short',brow:c.brow||'#222',eye:c.eye||'#3a2a20',
      kind:c.outfit||'tee',top:c.top||'#888',top2:c.top2||'#666',acc:c.accessories||[],build:c.build||'slim',...(c.face||{})}; }
  Object.assign(IMG,imgs);
}
const L={}; function lay(){ if(!L.a) L.a=layer(S.W,S.H); return L.a; }

// ---------------------------------------------------------------- голова
function head(c,d,id,o,t){
  const f=d.g==='f', K=1.45, sw=Math.sin(t*3+id.length)*.03, fw=d.fw||1; c.save(); c.scale(K*fw,K*(d.fh||1)); c.lineJoin='round'; c.strokeStyle=OUT; c.lineWidth=3.4/fw; c.fillStyle=d.hair;
  // задние волосы
  if(d.hs==='long'){ c.beginPath(); c.moveTo(-40,-8); c.quadraticCurveTo(-60,70,-44+sw*60,128); c.lineTo(44+sw*60,128); c.quadraticCurveTo(60,70,40,-8); c.quadraticCurveTo(0,-72,-40,-8); c.fill(); c.stroke(); }
  if(d.hs==='pony'){ c.save(); c.translate(32,-38); c.rotate(.55+Math.sin(t*4)*.12); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(48,22,30,104); c.quadraticCurveTo(10,46,-6,12); c.fill(); c.stroke(); c.restore(); }
  if(d.hs==='bob'){ c.beginPath(); c.roundRect(-48,-50,96,104,36); c.fill(); c.stroke(); }
  if(d.hs==='shag'){ c.beginPath(); c.ellipse(0,-12,55,57,0,0,6.3); c.fill(); c.stroke(); }
  if(d.hs==='curly'){ const r=rng(4); for(let i=0;i<18;i++){ const a=i/18*6.3,rr=35+r()*5; c.beginPath(); c.arc(Math.cos(a)*rr,-14+Math.sin(a)*rr*.9,9+r()*3.5,0,6.3); c.fill(); c.stroke(); } }
  if(d.hs==='swoop'||d.hs==='quiff'||d.hs==='short'){ c.beginPath(); c.ellipse(0,-14,45,46,0,0,6.3); c.fill(); c.stroke(); }
  // лицо
  const ch=d.chin||0; c.fillStyle=d.skin; c.beginPath(); c.moveTo(-34,-12); c.quadraticCurveTo(-36,30,-15,42+ch); c.quadraticCurveTo(0,49+ch,15,42+ch); c.quadraticCurveTo(36,30,34,-12); c.quadraticCurveTo(30,-43,0,-45); c.quadraticCurveTo(-30,-43,-34,-12); c.fill(); c.stroke();
  c.save(); c.beginPath(); c.moveTo(-34,-12); c.quadraticCurveTo(-36,30,-15,42+ch); c.quadraticCurveTo(0,49+ch,15,42+ch); c.quadraticCurveTo(36,30,34,-12); c.quadraticCurveTo(30,-43,0,-45); c.quadraticCurveTo(-30,-43,-34,-12); c.clip(); c.fillStyle=d.skin2; c.beginPath(); c.moveTo(34,-30); c.lineTo(34,50); c.lineTo(18,50); c.quadraticCurveTo(26,10,16,-30); c.closePath(); c.fill(); c.restore();
  [[-1],[1]].forEach(([s])=>{ c.fillStyle=d.skin; c.beginPath(); c.ellipse(s*35,6,6.5,10.5,0,0,6.3); c.fill(); c.stroke(); });
  if(d.acc.includes('stubble')){ c.fillStyle='rgba(50,35,35,.24)'; c.beginPath(); c.moveTo(-33,10); c.quadraticCurveTo(-36,30,-15,42+ch); c.quadraticCurveTo(0,49+ch,15,42+ch); c.quadraticCurveTo(36,30,33,10); c.quadraticCurveTo(20,18,0,20); c.quadraticCurveTo(-20,18,-33,10); c.fill(); }
  if(d.cheek){ c.fillStyle=`rgba(120,70,70,${d.cheek})`; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*33,2); c.quadraticCurveTo(s*14,16,s*20,34); c.quadraticCurveTo(s*30,26,s*33,2); c.fill(); }); }
  if(f||d.blush){ c.fillStyle=`rgba(255,110,140,${d.blush||.3})`; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.ellipse(s*19,22,10,6,0,0,6.3); c.fill(); }); }
  // глаза
  const blink=(Math.sin(t*1.6+id.length*2)>.982)?.12:1, lk=(o.look||0), ly=d.lookY||0, lid=cl01((d.lid||0)+(o.lidAdd||0)), big=o.eyeBig||0;
  [[-1],[1]].forEach(([s])=>{ c.save(); c.translate(s*15,3); const ry=((f?6.6:5.4)+big*2.4)*blink, rx=(f?9:8.4)+big; c.fillStyle='#fff'; c.beginPath(); c.ellipse(0,0,rx,ry,0,0,6.3); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(0,0,rx,ry,0,0,6.3); c.clip(); c.fillStyle=d.eye; c.beginPath(); c.arc(lk,ly,4.9-big*.6,0,6.3); c.fill(); c.fillStyle='#0b0b10'; c.beginPath(); c.arc(lk,ly,2.5-big*.4,0,6.3); c.fill(); c.fillStyle='#fff'; c.fillRect(lk+1,ly-3,2,2); c.fillStyle=d.skin; c.fillRect(-12,-9,24,lid*10); c.restore();
    c.strokeStyle=OUT; c.lineWidth=(f?2.8:3.6); c.beginPath(); c.moveTo(-9,-3+lid*5); c.quadraticCurveTo(0,-9+lid*5,9,-3+lid*5); c.stroke();
    if(f){ c.lineWidth=2.8; c.beginPath(); c.moveTo(s*9,-3); c.lineTo(s*15,-8); c.moveTo(s*6,-6); c.lineTo(s*11,-12); c.stroke(); }
    c.restore(); c.lineWidth=3.4/fw; });
  // брови: scowl>0 — нахмуренные, bk>0 — вскинутые
  c.strokeStyle=d.brow; c.lineWidth=(d.bw||(f?3:4.6)); const bk=o.brow||0, sc=o.scowl||0, ba=d.browAng||0;
  [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*6,-12+sc*8-bk*.2); c.quadraticCurveTo(s*16,-18-bk-sc*3-ba,s*26,-12+(f?1:2)-bk*.4-sc*4+ba*2); c.stroke(); }); c.strokeStyle=OUT; c.lineWidth=3.4;
  c.strokeStyle='rgba(130,75,62,.8)'; c.lineWidth=2.8; c.beginPath(); c.moveTo(1,12); c.quadraticCurveTo(5,22,-2,24); c.stroke(); c.strokeStyle=OUT; c.lineWidth=3.4;
  // рот
  const m=o.mouth||0, sm=(o.smile||0)+(d.smile0||0);
  if(m>.08){ const rw=o.round?7+m*2:10+m*3; c.fillStyle='#3a1620'; c.beginPath(); c.ellipse(0,32,rw,3+m*(o.round?12:9),0,0,6.3); c.fill(); c.stroke(); if(!o.round){ c.fillStyle='#fff'; c.fillRect(-7,29.5,14,3.4); } if(m>.5){ c.fillStyle='#e0707a'; c.beginPath(); c.ellipse(0,38,6,3,0,0,6.3); c.fill(); } }
  else { c.strokeStyle=f?'#d03a58':'#9a5048'; c.lineWidth=f?5:3.6; c.beginPath(); c.moveTo(-9,32); c.quadraticCurveTo(0,35+sm*5,9+sm*1.5,31-sm*3.2); c.stroke(); }
  // передние волосы
  c.strokeStyle=OUT; c.lineWidth=3.4; c.fillStyle=d.hair;
  if(d.hs==='bald'){ c.fillStyle='rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(-12,-30,16,7,-.4,0,6.3); c.fill(); }
  if(d.hs==='swoop'){ const r=rng(9); c.beginPath(); c.moveTo(-42,2); c.quadraticCurveTo(-48,-50,-2,-52); c.quadraticCurveTo(46,-52,44,0); c.lineTo(36,-10); c.quadraticCurveTo(30,-26,8,-24); c.quadraticCurveTo(-10,-18,-20,-4); c.quadraticCurveTo(-26,-14,-33,-8); c.quadraticCurveTo(-38,-2,-42,2); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle=d.hair2; c.lineWidth=2.2; for(let i=0;i<7;i++){ c.beginPath(); c.moveTo(-30+i*9,-44+r()*4); c.quadraticCurveTo(-6+i*6,-36,-14+i*8,-14+r()*5); c.stroke(); } }
  if(d.hs==='quiff'){ const r=rng(12); c.beginPath(); c.moveTo(-40,-4); c.quadraticCurveTo(-46,-48,-8,-58); c.quadraticCurveTo(30,-64,46,-34); c.quadraticCurveTo(48,-18,40,-4); c.quadraticCurveTo(30,-24,6,-26); c.quadraticCurveTo(-18,-24,-34,-10); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle=d.hair2; c.lineWidth=2.2; for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(-26+i*10,-50+r()*3); c.quadraticCurveTo(-14+i*9,-42,-8+i*9,-30+r()*3); c.stroke(); } }
  if(d.hs==='short'){ c.beginPath(); c.moveTo(-42,-2); c.quadraticCurveTo(-46,-48,0,-50); c.quadraticCurveTo(46,-48,42,-2); c.quadraticCurveTo(30,-24,0,-24); c.quadraticCurveTo(-30,-24,-42,-2); c.closePath(); c.fill(); c.stroke(); }
  if(d.hs==='curly'){ const r=rng(15); [[-1],[1]].forEach(([s])=>{ for(let k=0;k<3;k++){ c.beginPath(); c.arc(s*(37+r()*3),-16+k*11,7.5+r()*2.5,0,6.3); c.fill(); c.stroke(); } }); for(let i=0;i<12;i++){ const a=Math.PI+.45+i/11*(Math.PI-.9), rr=36+r()*5; c.beginPath(); c.arc(Math.cos(a)*rr,-14+Math.sin(a)*rr*.92,8.5+r()*3,0,6.3); c.fill(); c.stroke(); } }
  if(d.hs==='shag'){ const r=rng(8); c.beginPath(); c.moveTo(-46,-6); c.quadraticCurveTo(-52,-52,-6,-56); c.quadraticCurveTo(46,-56,46,-4); c.lineTo(38,-8); c.lineTo(33,-17); c.lineTo(28,-9); c.lineTo(20,-21); c.lineTo(14,-11); c.lineTo(6,-23); c.lineTo(-2,-10); c.lineTo(-10,-22); c.lineTo(-18,-10); c.lineTo(-26,-21); c.lineTo(-33,-9); c.lineTo(-40,-15); c.closePath(); c.fill(); c.stroke(); }
  if(d.hs==='long'){ c.beginPath(); c.moveTo(-39,2); c.quadraticCurveTo(-45,-45,0,-47); c.quadraticCurveTo(45,-45,39,2); c.quadraticCurveTo(34,-26,10,-30); c.quadraticCurveTo(-18,-26,-39,2); c.fill(); c.stroke(); }
  if(d.hs==='pony'){ c.beginPath(); c.moveTo(-38,-2); c.quadraticCurveTo(-45,-49,0,-49); c.quadraticCurveTo(45,-49,38,-2); c.quadraticCurveTo(30,-28,6,-30); c.quadraticCurveTo(-20,-24,-38,-2); c.fill(); c.stroke(); }
  if(d.hs==='bob'){ c.beginPath(); c.moveTo(-45,10); c.quadraticCurveTo(-49,-51,0,-51); c.quadraticCurveTo(49,-51,45,10); c.lineTo(34,6); c.quadraticCurveTo(20,-26,-4,-24); c.quadraticCurveTo(-30,-22,-34,6); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
const cl01=v=>Math.min(1,Math.max(0,v));

// ---------------------------------------------------------------- рука
function arm(c,d,sh,el,ha,sleeve,long,wide=1){
  tapered(c,sh[0],sh[1],el[0],el[1],42*wide,34*wide,sleeve);
  tapered(c,el[0],el[1],ha[0],ha[1],32*wide,26*wide,long?sleeve:d.skin);
  if(d.kind==='shirt'&&!long){ c.strokeStyle=OUT; c.lineWidth=4; c.fillStyle=sleeve; const mx=(sh[0]+el[0])/2+ (el[0]-sh[0])*.45, my=(sh[1]+el[1])/2+(el[1]-sh[1])*.45; c.beginPath(); c.arc(el[0],el[1],17*wide,0,6.3); c.fill(); c.stroke(); }
  c.fillStyle=d.skin; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.arc(ha[0],ha[1],16*(wide>1.2?1.25:1),0,6.3); c.fill(); c.stroke();
  return ha;
}
const POSE={
 idle :{L:[[-92,-150],[-86,-60]], R:[[92,-150],[86,-60]]},
 plead:{L:[[-84,-168],[-20,-158]], R:[[84,-168],[20,-158]]},
 fist :{L:[[-96,-146],[-88,-60]], R:[[118,-204],[98,-300]], prop:'fist'},
 point:{L:[[-96,-140],[-70,-70]], R:[[116,-210],[156,-304]], prop:'point'},
 present:{L:[[-96,-146],[-88,-60]], R:[[124,-190],[176,-236]], prop:'palm'},
 talk :{L:[[-96,-146],[-88,-60]], R:[[108,-170],[98,-218]]},
 cross:{L:[[-100,-130],[58,-172]], R:[[100,-130],[-58,-150]]},
 shock:{L:[[-92,-190],[-52,-252]], R:[[92,-190],[52,-252]]},
 dslr :{L:[[-92,-196],[-40,-222]], R:[[92,-196],[40,-222]], prop:'dslr'},
 wave :{L:[[-96,-146],[-88,-60]], R:[[112,-236],[130,-336]]},
 hip  :{L:[[-100,-140],[-62,-100]], R:[[100,-140],[62,-100]]},
};
export function propDSLR(c,x,y,s){ c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle='#1d1d24'; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(-46,-26,92,52,10); c.fill(); c.stroke(); c.fillStyle='#34343e'; c.beginPath(); c.roundRect(-30,-36,30,14,4); c.fill(); c.stroke();
  c.fillStyle='#0a0a10'; c.beginPath(); c.arc(8,2,25,0,6.3); c.fill(); c.stroke(); c.fillStyle='#3a4670'; c.beginPath(); c.arc(8,2,15,0,6.3); c.fill(); c.fillStyle='#14182a'; c.beginPath(); c.arc(8,2,8,0,6.3); c.fill(); c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(0,-8,6,4,-.5,0,6.3); c.fill(); c.restore(); }

// ---------------------------------------------------------------- персонаж
export function drawChar(id,pose,o={}){
  o=Object.assign({x:270,y:900,s:1.4,flip:false,mouth:0,look:0,brow:0,scowl:0,smile:0,t:S.T,sway:1},o);
  const d=CH[id]; if(!d) return; const f=d.g==='f', big=d.build==='big', P=POSE[pose]||POSE.idle, t=o.t, M=S.c.getTransform(), lc=lay().getContext('2d');
  lc.setTransform(1,0,0,1,0,0); lc.clearRect(0,0,S.W,S.H); lc.setTransform(M); const c=lc; c.save(); c.translate(o.x,o.y); c.fillStyle='rgba(20,16,40,.22)'; c.beginPath(); c.ellipse(0,6,150*o.s*(big?1.15:.9),16*o.s,0,0,6.3); c.fill(); c.scale(o.s*(o.flip?-1:1),o.s);
  const br=Math.sin(t*2.2+id.length)*.5+.5, bob=-3*br*o.sway, rot=Math.sin(t*1.3+id.length)*.012*o.sway; c.rotate(rot); c.translate(0,bob); c.lineJoin='round';
  const spr=IMG[id];
  if(spr){ const h=470, w=spr.width/spr.height*h; c.drawImage(spr,-w/2,-h+10,w,h); }
  else {
  const shY=-210, tw=big?112:(f?64:80), top=d.top; c.fillStyle=top; c.strokeStyle=OUT; c.lineWidth=5;
  const hem=(big?16:8);
  c.beginPath(); c.moveTo(-tw,shY+6); c.quadraticCurveTo(0,shY-10,tw,shY+6); c.lineTo(tw+hem,0); c.lineTo(-tw-hem,0); c.closePath(); c.fill(); c.stroke();
  // детали одежды
  if(d.kind==='polo'){ c.fillStyle=d.top2; c.beginPath(); c.moveTo(-34,shY+2); c.lineTo(-8,shY+28); c.lineTo(-30,shY+34); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(34,shY+2); c.lineTo(8,shY+28); c.lineTo(30,shY+34); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle='#33333c'; c.lineWidth=3; c.beginPath(); c.moveTo(0,shY+22); c.lineTo(0,shY+86); c.stroke(); c.fillStyle='#4a4a56'; [shY+40,shY+62].forEach(y=>{ c.beginPath(); c.arc(0,y,4,0,6.3); c.fill(); }); c.strokeStyle='rgba(255,255,255,.07)'; c.lineWidth=14; c.beginPath(); c.moveTo(-70,shY+30); c.quadraticCurveTo(-60,shY+80,-70,-30); c.stroke(); }
  if(d.kind==='sweater'){ c.fillStyle=d.top2; c.beginPath(); c.ellipse(0,shY+4,34,14,0,0,6.3); c.fill(); c.stroke(); c.strokeStyle='rgba(0,0,0,.14)'; c.lineWidth=3; [-30,-10,12,34].forEach(x=>{ c.beginPath(); c.moveTo(x,shY+30); c.quadraticCurveTo(x+6,-90,x-2,-10); c.stroke(); }); c.strokeStyle=d.top2; c.lineWidth=10; c.beginPath(); c.moveTo(-tw-hem+4,-6); c.lineTo(tw+hem-4,-6); c.stroke(); }
  if(d.kind==='shirt'){ c.fillStyle=d.skin2; c.beginPath(); c.moveTo(-24,shY+2); c.lineTo(24,shY+2); c.lineTo(0,shY+60); c.closePath(); c.fill(); c.stroke(); c.fillStyle=d.top; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*10,shY+2); c.lineTo(s*44,shY+8); c.lineTo(s*26,shY+52); c.lineTo(s*2,shY+44); c.closePath(); c.fill(); c.stroke(); });
    c.strokeStyle=d.top2; c.lineWidth=3; c.beginPath(); c.moveTo(0,shY+56); c.lineTo(0,-4); c.stroke(); c.fillStyle=d.top2; [shY+76,shY+104,shY+132].forEach(y=>{ c.beginPath(); c.arc(0,y,3.4,0,6.3); c.fill(); }); }
  // шея
  const nw=big?34:24; c.fillStyle=d.skin; c.strokeStyle=OUT; c.lineWidth=5; c.beginPath(); c.roundRect(-nw,shY-56,nw*2,66,12); c.fill(); c.stroke();
  c.fillStyle=d.skin2; c.beginPath(); c.ellipse(0,shY-34,nw,9,0,0,3.14); c.fill();
  if(d.kind==='polo'||d.kind==='shirt'||d.kind==='sweater'){ /* воротник поверх шеи */ if(d.kind==='polo'){ c.fillStyle=d.top2; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*nw*.5,shY-4); c.lineTo(s*(nw+8),shY+4); c.lineTo(s*(nw-4),shY+26); c.lineTo(0,shY+18); c.closePath(); c.fill(); c.strokeStyle=OUT; c.lineWidth=4; c.stroke(); }); } }
  // голова
  c.save(); c.translate(0,-300+bob*.4); c.rotate((o.tilt||0)+Math.sin(t*1.1+id.length)*.015*o.sway); head(c,d,id,o,t); c.restore();
  // руки
  const long=(d.kind==='sweater'||d.kind==='jacket'), wide=big?1.55:1, shL=[-tw+8,shY+18], shR=[tw-8,shY+18], k=(p)=>[p[0]*(big?1.18:1),p[1]+Math.sin(t*2+p[0])*1.5*o.sway];
  const sl=d.top;
  const hl=arm(c,d,shL,k(P.L[0]),k(P.L[1]),sl,long,wide), hr=arm(c,d,shR,k(P.R[0]),k(P.R[1]),sl,long,wide);
  if(d.acc.includes('watch')){ c.fillStyle='#c9ced8'; c.strokeStyle=OUT; c.lineWidth=3; const px=k(P.L[1])[0]*.9+k(P.L[0])[0]*.1, py=k(P.L[1])[1]*.9+k(P.L[0])[1]*.1; c.beginPath(); c.roundRect(px-12,py-9,24,18,6); c.fill(); c.stroke(); c.fillStyle='#16161c'; c.beginPath(); c.arc(px,py,6,0,6.3); c.fill(); }
  if(P.prop==='fist'){ c.fillStyle=d.skin; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(hr[0]-22,hr[1]-24,44,40,12); c.fill(); c.stroke(); c.strokeStyle='rgba(120,60,50,.5)'; c.lineWidth=2.5; [-8,0,8].forEach(x=>{ c.beginPath(); c.moveTo(hr[0]+x,hr[1]-20); c.lineTo(hr[0]+x,hr[1]-4); c.stroke(); }); }
  if(P.prop==='point'){ c.fillStyle=d.skin; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(hr[0]-7,hr[1]-58,14,52,7); c.fill(); c.stroke(); }
  if(P.prop==='palm'){ c.fillStyle=d.skin; c.strokeStyle=OUT; c.lineWidth=4; for(let i=-2;i<=2;i++){ c.beginPath(); c.roundRect(hr[0]+6+Math.abs(i)*-2,hr[1]+i*9-4,34,8,4); c.fill(); c.stroke(); } }
  if(P.prop==='dslr') propDSLR(c,0,-216,1.35);
  }
  c.restore();
  const m=S.c; m.save(); m.setTransform(1,0,0,1,0,0); m.drawImage(L.a,0,0); m.restore();
}
