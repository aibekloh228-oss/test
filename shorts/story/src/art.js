// Персонажи (плоский 2D). Внешность — из config/characters.json.
// Слои персонажа (снизу вверх): тень → задняя рука → туловище → шея → голова → передняя рука/кисть → реквизит.
// Руки растут из точки ВНУТРИ туловища и рисуются цельной «трубкой» (контур только снаружи) — без швов и торчащих плеч.
// Виды: bust (по пояс, анфас или со спины) и drawFull (в полный рост: сбоку, анфас, со спины, ходьба, переноска коробки).
import {S,OUT,rng,layer} from './util.js';

export const CH={}; const IMG={};
export function setCharacters(cfg,imgs={}){
  Object.keys(CH).forEach(k=>delete CH[k]);
  for(const [id,c] of Object.entries(cfg.characters)){ if(c.visible===false) continue;
    CH[id]={g:c.gender==='f'?'f':'m',skin:c.skin,skin2:c.skin2||c.skin,hair:c.hair,hair2:c.hair2||c.hair,hs:c.hairStyle||'short',brow:c.brow||'#222',eye:c.eye||'#3a2a20',
      kind:c.outfit||'tee',top:c.top||'#888',top2:c.top2||'#666',pants:c.pants||'#2b2f45',shoes:c.shoes||'#e8e8ee',acc:c.accessories||[],build:c.build||'slim',...(c.face||{})}; }
  Object.assign(IMG,imgs);
}
const L={}; const lay=()=>L.a||(L.a=layer(S.W,S.H));
const mixn=(a,b,t)=>a+(b-a)*t, c01=v=>Math.min(1,Math.max(0,v)), eio=t=>{t=c01(t);return t*t*(3-2*t)};

// ------------------------------------------------------------------ примитивы
// цельная конечность: сначала контур по всей длине, потом заливка — стыки сегментов не видны
function limb(c,pts,ws,fills,ol=4.5){
  c.lineCap='round'; c.lineJoin='round';
  for(let i=0;i<pts.length-1;i++){ c.strokeStyle=OUT; c.lineWidth=ws[i]+ol*2; c.beginPath(); c.moveTo(pts[i][0],pts[i][1]); c.lineTo(pts[i+1][0],pts[i+1][1]); c.stroke(); }
  for(let i=0;i<pts.length-1;i++){ c.strokeStyle=fills[i]; c.lineWidth=ws[i]; c.beginPath(); c.moveTo(pts[i][0],pts[i][1]); c.lineTo(pts[i+1][0],pts[i+1][1]); c.stroke(); }
}
function hand(c,x,y,ang,type,skin,sc=1){ // ang — направление предплечья (рад, 0 = вниз)
  c.save(); c.translate(x,y); c.rotate(-ang); c.scale(sc,sc); c.fillStyle=skin; c.strokeStyle=OUT; c.lineWidth=4; c.lineJoin='round';
  if(type==='fist'){ c.beginPath(); c.roundRect(-14,-4,28,28,9); c.fill(); c.stroke(); c.strokeStyle='rgba(120,60,50,.5)'; c.lineWidth=2.4; [-5,3].forEach(k=>{ c.beginPath(); c.moveTo(k,4); c.lineTo(k,16); c.stroke(); }); }
  else if(type==='point'){ c.beginPath(); c.roundRect(-13,-2,26,24,9); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-4,18,9,30,4.5); c.fill(); c.stroke(); }
  else if(type==='palm'){ c.beginPath(); c.roundRect(-14,-2,28,24,8); c.fill(); c.stroke(); [-9,-3,3,9].forEach((k,i)=>{ c.beginPath(); c.roundRect(k-3.4,16,7,24-Math.abs(i-1.5)*3,3.5); c.fill(); c.stroke(); }); c.beginPath(); c.ellipse(-15,8,6,10,.5,0,6.3); c.fill(); c.stroke(); }
  else { c.beginPath(); c.roundRect(-12,-2,24,26,9); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-13,8,5.5,9,.4,0,6.3); c.fill(); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ голова (анфас / со спины)
function head(c,d,id,o,t){
  const f=d.g==='f', K=1.45, fw=d.fw||1, back=o.view==='back'; c.save(); c.scale(K*fw,K*(d.fh||1)); c.lineJoin='round'; c.strokeStyle=OUT; c.lineWidth=3.4/fw; c.fillStyle=d.hair;
  const ch=d.chin||0, turn=o.turn||0;
  const hairBack=()=>{ if(d.hs==='long'){ c.beginPath(); c.moveTo(-40,-8); c.quadraticCurveTo(-60,70,-44,128); c.lineTo(44,128); c.quadraticCurveTo(60,70,40,-8); c.quadraticCurveTo(0,-72,-40,-8); c.fill(); c.stroke(); }
    if(d.hs==='bob'){ c.beginPath(); c.roundRect(-48,-50,96,104,36); c.fill(); c.stroke(); }
    if(['swoop','quiff','short','shag'].includes(d.hs)){ c.beginPath(); c.ellipse(0,-14,46,47,0,0,6.3); c.fill(); c.stroke(); }
    if(d.hs==='curly'){ const r=rng(4); for(let i=0;i<18;i++){ const a=i/18*6.3,rr=35+r()*5; c.beginPath(); c.arc(Math.cos(a)*rr,-14+Math.sin(a)*rr*.9,9+r()*3.5,0,6.3); c.fill(); c.stroke(); } } };
  if(d.hs==='pony'){ c.save(); c.translate(32,-38); c.rotate(.55+Math.sin(t*4)*.12); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(48,22,30,104); c.quadraticCurveTo(10,46,-6,12); c.fill(); c.stroke(); c.restore(); }
  hairBack();
  if(back){ // вид со спины: форма головы, волосы, уши
    c.fillStyle=d.skin; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.ellipse(s*36,8,6,10,0,0,6.3); c.fill(); c.stroke(); });
    if(d.hs==='bald'){ c.fillStyle=d.skin; c.beginPath(); c.moveTo(-36,-10); c.quadraticCurveTo(-36,40,-12,46); c.lineTo(12,46); c.quadraticCurveTo(36,40,36,-10); c.quadraticCurveTo(30,-44,0,-46); c.quadraticCurveTo(-30,-44,-36,-10); c.fill(); c.stroke(); c.fillStyle='rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-10,-30,14,6,-.4,0,6.3); c.fill(); }
    else { c.fillStyle=d.hair; c.beginPath(); c.moveTo(-38,-6); c.quadraticCurveTo(-44,-50,0,-52); c.quadraticCurveTo(44,-50,38,-6); c.quadraticCurveTo(38,34,14,44); c.lineTo(-14,44); c.quadraticCurveTo(-38,34,-38,-6); c.fill(); c.stroke(); c.strokeStyle=d.hair2; c.lineWidth=2.4; for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(-20+i*10,-40); c.quadraticCurveTo(-24+i*12,-10,-18+i*9,26); c.stroke(); } }
    c.restore(); return; }
  // лицо (чуть сдвигаем черты при повороте головы — «три четверти»)
  c.fillStyle=d.skin; c.beginPath(); c.moveTo(-34,-12); c.quadraticCurveTo(-36,30,-15,42+ch); c.quadraticCurveTo(0,49+ch,15,42+ch); c.quadraticCurveTo(36,30,34,-12); c.quadraticCurveTo(30,-43,0,-45); c.quadraticCurveTo(-30,-43,-34,-12); c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle=d.skin2; c.beginPath(); c.moveTo(34,-30); c.lineTo(34,50); c.lineTo(19,50); c.quadraticCurveTo(26,10,17,-30); c.closePath(); c.fill(); c.restore();
  // уши (аккуратные, у лысого — крупнее)
  [[-1],[1]].forEach(([s])=>{ c.fillStyle=d.skin; c.beginPath(); c.ellipse(s*35.5,6,5.5,9.5,0,0,6.3); c.fill(); c.stroke(); c.strokeStyle='rgba(120,70,60,.55)'; c.lineWidth=2; c.beginPath(); c.arc(s*36.5,6,3,-1.2,1.6); c.stroke(); c.strokeStyle=OUT; c.lineWidth=3.4/fw; });
  if(d.acc.includes('stubble')){ c.fillStyle='rgba(50,35,35,.24)'; c.beginPath(); c.moveTo(-33,10); c.quadraticCurveTo(-36,30,-15,42+ch); c.quadraticCurveTo(0,49+ch,15,42+ch); c.quadraticCurveTo(36,30,33,10); c.quadraticCurveTo(20,18,0,20); c.quadraticCurveTo(-20,18,-33,10); c.fill(); }
  if(d.cheek){ c.fillStyle=`rgba(120,70,70,${d.cheek})`; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*33,2); c.quadraticCurveTo(s*14,16,s*20,34); c.quadraticCurveTo(s*30,26,s*33,2); c.fill(); }); }
  if(f||d.blush){ c.fillStyle=`rgba(255,110,140,${d.blush||.3})`; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.ellipse(s*19,22,10,6,0,0,6.3); c.fill(); }); }
  c.save(); c.translate(turn*9,0);
  const blink=(Math.sin(t*1.6+id.length*2)>.982)?.12:1, lk=(o.look||0), ly=(d.lookY||0)+(o.lookY||0), lid=c01((d.lid||0)+(o.lidAdd||0)), big=o.eyeBig||0;
  [[-1],[1]].forEach(([s])=>{ c.save(); c.translate(s*15,3); const ry=((f?6.6:5.4)+big*2.4)*blink, rx=(f?9:8.4)+big; c.fillStyle='#fff'; c.beginPath(); c.ellipse(0,0,rx,ry,0,0,6.3); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(0,0,rx,ry,0,0,6.3); c.clip(); c.fillStyle=d.eye; c.beginPath(); c.arc(lk,ly,4.9-big*.6,0,6.3); c.fill(); c.fillStyle='#0b0b10'; c.beginPath(); c.arc(lk,ly,2.5-big*.4,0,6.3); c.fill(); c.fillStyle='#fff'; c.fillRect(lk+1,ly-3,2,2); c.fillStyle=d.skin; c.fillRect(-12,-9,24,lid*10); c.restore();
    c.strokeStyle=OUT; c.lineWidth=(f?2.8:3.6); c.beginPath(); c.moveTo(-9,-3+lid*5); c.quadraticCurveTo(0,-9+lid*5,9,-3+lid*5); c.stroke();
    if(f){ c.lineWidth=2.8; c.beginPath(); c.moveTo(s*9,-3); c.lineTo(s*15,-8); c.moveTo(s*6,-6); c.lineTo(s*11,-12); c.stroke(); }
    c.restore(); c.lineWidth=3.4/fw; });
  c.strokeStyle=d.brow; c.lineWidth=(d.bw||(f?3:4.6)); const bk=o.brow||0, sc=o.scowl||0, ba=d.browAng||0;
  [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*6,-12+sc*8-bk*.2); c.quadraticCurveTo(s*16,-18-bk-sc*3-ba,s*26,-12+(f?1:2)-bk*.4-sc*4+ba*2); c.stroke(); }); c.strokeStyle=OUT; c.lineWidth=3.4;
  c.strokeStyle='rgba(130,75,62,.8)'; c.lineWidth=2.8; c.beginPath(); c.moveTo(1,12); c.quadraticCurveTo(5,22,-2,24); c.stroke(); c.strokeStyle=OUT; c.lineWidth=3.4;
  const m=o.mouth||0, sm=(o.smile||0)+(d.smile0||0);
  if(m>.08){ const rw=o.round?7+m*2:10+m*3; c.fillStyle='#3a1620'; c.beginPath(); c.ellipse(0,32,rw,3+m*(o.round?12:9),0,0,6.3); c.fill(); c.stroke(); if(!o.round){ c.fillStyle='#fff'; c.fillRect(-7,29.5,14,3.4); } if(m>.5){ c.fillStyle='#e0707a'; c.beginPath(); c.ellipse(0,38,6,3,0,0,6.3); c.fill(); } }
  else { c.strokeStyle=f?'#d03a58':'#9a5048'; c.lineWidth=f?5:3.6; c.beginPath(); c.moveTo(-9,32); c.quadraticCurveTo(0,35+sm*5,9+sm*1.5,31-sm*3.2); c.stroke(); }
  if(d.acc.includes('sunglasses')&&!o.glassesUp){ c.fillStyle='#0b0b10'; c.strokeStyle='#000'; c.lineWidth=3; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.roundRect(s*16-14,-9,28,17,6); c.fill(); c.stroke(); c.fillStyle='rgba(255,255,255,.28)'; c.fillRect(s*16-10,-6,8,3); c.fillStyle='#0b0b10'; }); c.beginPath(); c.moveTo(-3,-3); c.lineTo(3,-3); c.stroke(); c.strokeStyle=OUT; }
  c.restore();
  // передние волосы
  c.strokeStyle=OUT; c.lineWidth=3.4; c.fillStyle=d.hair;
  if(d.hs==='bald'){ c.fillStyle='rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(-12,-30,16,7,-.4,0,6.3); c.fill(); }
  if(d.hs==='swoop'){ const r=rng(9); c.beginPath(); c.moveTo(-42,2); c.quadraticCurveTo(-48,-50,-2,-52); c.quadraticCurveTo(46,-52,44,0); c.lineTo(36,-10); c.quadraticCurveTo(30,-26,8,-24); c.quadraticCurveTo(-10,-18,-20,-4); c.quadraticCurveTo(-26,-14,-33,-8); c.quadraticCurveTo(-38,-2,-42,2); c.closePath(); c.fill(); c.stroke(); c.strokeStyle=d.hair2; c.lineWidth=2.2; for(let i=0;i<7;i++){ c.beginPath(); c.moveTo(-30+i*9,-44+r()*4); c.quadraticCurveTo(-6+i*6,-36,-14+i*8,-14+r()*5); c.stroke(); } }
  if(d.hs==='quiff'){ const r=rng(12); c.beginPath(); c.moveTo(-40,-4); c.quadraticCurveTo(-46,-48,-8,-58); c.quadraticCurveTo(30,-64,46,-34); c.quadraticCurveTo(48,-18,40,-4); c.quadraticCurveTo(30,-24,6,-26); c.quadraticCurveTo(-18,-24,-34,-10); c.closePath(); c.fill(); c.stroke(); c.strokeStyle=d.hair2; c.lineWidth=2.2; for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(-26+i*10,-50+r()*3); c.quadraticCurveTo(-14+i*9,-42,-8+i*9,-30+r()*3); c.stroke(); } }
  if(d.hs==='short'){ c.beginPath(); c.moveTo(-42,-2); c.quadraticCurveTo(-46,-48,0,-50); c.quadraticCurveTo(46,-48,42,-2); c.quadraticCurveTo(30,-24,0,-24); c.quadraticCurveTo(-30,-24,-42,-2); c.closePath(); c.fill(); c.stroke(); }
  if(d.hs==='curly'){ const r=rng(15); for(let i=0;i<12;i++){ const a=Math.PI+.45+i/11*(Math.PI-.9), rr=36+r()*5; c.beginPath(); c.arc(Math.cos(a)*rr,-14+Math.sin(a)*rr*.92,8.5+r()*3,0,6.3); c.fill(); c.stroke(); } }
  if(d.hs==='shag'){ c.beginPath(); c.moveTo(-46,-6); c.quadraticCurveTo(-52,-52,-6,-56); c.quadraticCurveTo(46,-56,46,-4); c.lineTo(38,-8); c.lineTo(33,-17); c.lineTo(28,-9); c.lineTo(20,-21); c.lineTo(14,-11); c.lineTo(6,-23); c.lineTo(-2,-10); c.lineTo(-10,-22); c.lineTo(-18,-10); c.lineTo(-26,-21); c.lineTo(-33,-9); c.lineTo(-40,-15); c.closePath(); c.fill(); c.stroke(); }
  if(d.hs==='long'){ c.beginPath(); c.moveTo(-39,2); c.quadraticCurveTo(-45,-45,0,-47); c.quadraticCurveTo(45,-45,39,2); c.quadraticCurveTo(34,-26,10,-30); c.quadraticCurveTo(-18,-26,-39,2); c.fill(); c.stroke(); }
  if(d.hs==='pony'){ c.beginPath(); c.moveTo(-38,-2); c.quadraticCurveTo(-45,-49,0,-49); c.quadraticCurveTo(45,-49,38,-2); c.quadraticCurveTo(30,-28,6,-30); c.quadraticCurveTo(-20,-24,-38,-2); c.fill(); c.stroke(); }
  if(d.hs==='bob'){ c.beginPath(); c.moveTo(-45,10); c.quadraticCurveTo(-49,-51,0,-51); c.quadraticCurveTo(49,-51,45,10); c.lineTo(34,6); c.quadraticCurveTo(20,-26,-4,-24); c.quadraticCurveTo(-30,-22,-34,6); c.closePath(); c.fill(); c.stroke(); }
  if(d.acc.includes('sunglasses')&&o.glassesUp){ c.fillStyle='#0b0b10'; c.strokeStyle='#000'; c.lineWidth=3; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.roundRect(s*18-14,-62,28,16,6); c.fill(); c.stroke(); }); }
  c.restore();
}

// ------------------------------------------------------------------ позы по пояс (точки: локоть, кисть) — каждая поза = цель для плавного перехода
const POSE={
 idle   :{L:[[-90,-146],[-80,-72]], R:[[90,-146],[80,-72]]},
 plead  :{L:[[-80,-164],[-18,-150]], R:[[80,-164],[18,-150]], hand:'fist2'},
 fist   :{L:[[-92,-146],[-84,-70]], R:[[112,-214],[96,-300]], hr:'fist'},
 point  :{L:[[-92,-142],[-76,-70]], R:[[116,-206],[156,-296]], hr:'point'},
 present:{L:[[-92,-146],[-84,-70]], R:[[118,-190],[170,-232]], hr:'palm'},
 talk   :{L:[[-92,-146],[-82,-80]], R:[[104,-176],[96,-222]]},
 cross  :{L:[[-96,-132],[56,-170]], R:[[96,-132],[-56,-150]]},
 shock  :{L:[[-90,-190],[-52,-250]], R:[[90,-190],[52,-250]], hl:'palm',hr:'palm'},
 dslr   :{L:[[-90,-196],[-40,-220]], R:[[90,-196],[40,-220]], prop:'dslr'},
 wave   :{L:[[-92,-146],[-84,-70]], R:[[112,-236],[130,-336]], hr:'palm'},
 hip    :{L:[[-98,-136],[-60,-104]], R:[[98,-136],[60,-104]]},
 cheer  :{L:[[-108,-250],[-132,-340]], R:[[108,-250],[132,-340]], hl:'fist',hr:'fist'},
};
export function propDSLR(c,x,y,s){ c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle='#1d1d24'; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(-46,-26,92,52,10); c.fill(); c.stroke(); c.fillStyle='#34343e'; c.beginPath(); c.roundRect(-30,-36,30,14,4); c.fill(); c.stroke(); c.fillStyle='#0a0a10'; c.beginPath(); c.arc(8,2,25,0,6.3); c.fill(); c.stroke(); c.fillStyle='#3a4670'; c.beginPath(); c.arc(8,2,15,0,6.3); c.fill(); c.fillStyle='#14182a'; c.beginPath(); c.arc(8,2,8,0,6.3); c.fill(); c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(0,-8,6,4,-.5,0,6.3); c.fill(); c.restore(); }

// ------------------------------------------------------------------ персонаж по пояс
export function drawChar(id,pose,o={}){
  o=Object.assign({x:270,y:900,s:1.4,flip:false,mouth:0,look:0,brow:0,scowl:0,smile:0,t:S.T,enter:1,amp:0,view:'front',turn:0},o);
  const d=CH[id]; if(!d) return; const f=d.g==='f', big=d.build==='big', t=o.t, e=eio(o.enter), M=S.c.getTransform(), lc=lay().getContext('2d');
  const A=POSE.idle, B=POSE[pose]||POSE.idle, mixp=(a,b)=>[mixn(a[0],b[0],e),mixn(a[1],b[1],e)];
  // жесты под речь: кисть чуть «играет» вместе с голосом
  const g=o.amp, gx=Math.sin(t*5.1)*9*g, gy=Math.cos(t*4.3)*7*g;
  let Lp=[mixp(A.L[0],B.L[0]),mixp(A.L[1],B.L[1])], Rp=[mixp(A.R[0],B.R[0]),mixp(A.R[1],B.R[1])];
  if(g>0.05&&pose==='talk'||(g>.05&&pose==='idle')){ Rp=[[Rp[0][0]+4,Rp[0][1]-40*g],[Rp[1][0]+gx,Rp[1][1]-96*g+gy]]; }
  else { Rp=[[Rp[0][0],Rp[0][1]+Math.sin(t*2)*1.4],[Rp[1][0]+Math.sin(t*2.2)*1.6,Rp[1][1]+Math.cos(t*1.9)*1.6]]; Lp=[[Lp[0][0],Lp[0][1]+Math.sin(t*2+1)*1.4],[Lp[1][0]+Math.sin(t*2.1+1)*1.6,Lp[1][1]+Math.cos(t*1.8)*1.6]]; }
  lc.setTransform(1,0,0,1,0,0); lc.clearRect(0,0,S.W,S.H); lc.setTransform(M); const c=lc; c.save();
  // жёсткая графическая тень на полу
  c.fillStyle='rgba(20,16,40,.22)'; c.beginPath(); c.ellipse(o.x,o.y+6,150*o.s*(big?1.15:.9),16*o.s,0,0,6.3); c.fill();
  c.translate(o.x,o.y); c.scale(o.s*(o.flip?-1:1),o.s);
  const br=Math.sin(t*2.2+id.length)*.5+.5, bob=-3*br, rot=Math.sin(t*1.3+id.length)*.012; c.rotate(rot); c.translate(0,bob); c.lineJoin='round';
  const spr=IMG[id];
  if(spr){ const h=470, w=spr.width/spr.height*h; c.drawImage(spr,-w/2,-h+10,w,h); }
  else {
    const shY=-210, tw=big?104:(f?62:76), hem=big?14:8, back=o.view==='back', long=(d.kind==='sweater'||d.kind==='jacket'), wide=big?1.45:1;
    const sleeve=d.top, skin=d.skin, rootY=shY+30, rootX=tw-18;
    const arm=(side,el,ha,ty)=>{ const s0=[side*rootX,rootY], e1=[el[0]*(big?1.16:1),el[1]], h1=[ha[0]*(big?1.16:1),ha[1]];
      const upperW=(big?50:38)*(d.kind==='shirt'?.95:1), foreW=(big?40:30);
      limb(c,[s0,e1,h1],[upperW,foreW],[sleeve,long||d.kind==='sweater'?sleeve:skin]);
      if(d.kind==='shirt'){ c.strokeStyle=OUT; c.lineWidth=3.5; c.fillStyle=d.top2; const mx=e1[0]+(h1[0]-e1[0])*.22, my=e1[1]+(h1[1]-e1[1])*.22; c.beginPath(); c.arc(mx,my,foreW*.62,0,6.3); c.fill(); c.stroke(); }
      if(d.kind==='sweater'||d.kind==='jacket'){ c.strokeStyle=d.top2; c.lineWidth=9; c.lineCap='butt'; c.beginPath(); const a=Math.atan2(h1[1]-e1[1],h1[0]-e1[0]); c.moveTo(h1[0]-Math.cos(a)*16-Math.sin(a)*foreW*.5,h1[1]-Math.sin(a)*16+Math.cos(a)*foreW*.5); c.lineTo(h1[0]-Math.cos(a)*16+Math.sin(a)*foreW*.5,h1[1]-Math.sin(a)*16-Math.cos(a)*foreW*.5); c.stroke(); c.lineCap='round'; }
      c.fillStyle=sleeve; c.beginPath(); c.arc(s0[0],s0[1],upperW*.46,0,6.3); c.fill();   // заплатка: скрывает стык у плеча
      const ang=Math.atan2(h1[0]-e1[0],h1[1]-e1[1]); hand(c,h1[0],h1[1],-ang+Math.PI*0+0,ty||'open',skin,big?1.25:1); return {e1,h1}; };
    // задняя рука (для поз, где рука поднята — рисуем под туловищем)
    const fgL=(pose!=='cheer'&&pose!=='shock'&&pose!=='plead');
    if(!fgL) arm(-1,Lp[0],Lp[1],B.hl);
    // туловище: скошенные плечи, закруглённые углы
    c.fillStyle=d.top; c.strokeStyle=OUT; c.lineWidth=5; c.beginPath(); c.moveTo(-26,shY-6); c.quadraticCurveTo(-tw*.62,shY-2,-tw+6,shY+10); c.quadraticCurveTo(-tw-2,shY+22,-tw-2,shY+44); c.lineTo(-tw-hem,0); c.lineTo(tw+hem,0); c.lineTo(tw+2,shY+44); c.quadraticCurveTo(tw+2,shY+22,tw-6,shY+10); c.quadraticCurveTo(tw*.62,shY-2,26,shY-6); c.closePath(); c.fill(); c.stroke();
    if(!back){
    if(d.kind==='polo'){ c.strokeStyle='#33333c'; c.lineWidth=3; c.beginPath(); c.moveTo(0,shY+14); c.lineTo(0,shY+80); c.stroke(); c.fillStyle='#4a4a56'; [shY+36,shY+58].forEach(y=>{ c.beginPath(); c.arc(0,y,4,0,6.3); c.fill(); }); }
    if(d.kind==='sweater'){ c.strokeStyle='rgba(0,0,0,.13)'; c.lineWidth=3; [-30,-10,12,34].forEach(x=>{ c.beginPath(); c.moveTo(x,shY+30); c.quadraticCurveTo(x+6,-90,x-2,-10); c.stroke(); }); c.strokeStyle=d.top2; c.lineWidth=10; c.beginPath(); c.moveTo(-tw-hem+6,-6); c.lineTo(tw+hem-6,-6); c.stroke(); }
    if(d.kind==='shirt'){ c.fillStyle=d.skin2; c.beginPath(); c.moveTo(-22,shY-6); c.lineTo(22,shY-6); c.lineTo(0,shY+54); c.closePath(); c.fill(); c.stroke(); c.strokeStyle=d.top2; c.lineWidth=3; c.beginPath(); c.moveTo(0,shY+54); c.lineTo(0,-4); c.stroke(); c.fillStyle=d.top2; [shY+72,shY+100,shY+128].forEach(y=>{ c.beginPath(); c.arc(0,y,3.4,0,6.3); c.fill(); }); }
    if(d.kind==='jacket'){ c.fillStyle=d.top2; c.beginPath(); c.moveTo(-24,shY-6); c.lineTo(24,shY-6); c.lineTo(0,shY+60); c.closePath(); c.fill(); c.stroke(); [[-1],[1]].forEach(([s])=>{ c.fillStyle=d.top; c.beginPath(); c.moveTo(s*10,shY-6); c.lineTo(s*50,shY+6); c.lineTo(s*30,shY+60); c.lineTo(s*4,shY+50); c.closePath(); c.fill(); c.stroke(); }); }
    }
    // шея и воротник
    const nw=big?32:23; c.fillStyle=skin; c.strokeStyle=OUT; c.lineWidth=5; c.beginPath(); c.roundRect(-nw,shY-60,nw*2,60,11); c.fill(); c.stroke(); c.fillStyle=d.skin2; c.beginPath(); c.ellipse(0,shY-38,nw,8,0,0,3.14); c.fill();
    if(d.kind==='polo'&&!back){ c.fillStyle=d.top2; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*nw*.5,shY-8); c.lineTo(s*(nw+10),shY+2); c.lineTo(s*(nw-2),shY+26); c.lineTo(0,shY+18); c.closePath(); c.fill(); c.strokeStyle=OUT; c.lineWidth=4; c.stroke(); }); }
    if(d.kind==='sweater'){ c.fillStyle=d.top2; c.beginPath(); c.ellipse(0,shY-2,nw+8,12,0,0,6.3); c.fill(); c.strokeStyle=OUT; c.lineWidth=4; c.stroke(); }
    // голова: лёгкий кивок и наклон под речь
    c.save(); c.translate(0,-300+bob*.4+Math.sin(t*8)*2*g); c.rotate((o.tilt||0)+Math.sin(t*1.1+id.length)*.015+Math.sin(t*3.3)*.025*g); head(c,d,id,o,t); c.restore();
    // передняя рука и реквизит
    if(fgL) arm(-1,Lp[0],Lp[1],B.hl);
    const rr=arm(1,Rp[0],Rp[1],B.hr);
    if(d.acc.includes('watch')){ const a=Lp[1]; c.fillStyle='#c9ced8'; c.strokeStyle=OUT; c.lineWidth=3; c.beginPath(); c.roundRect(a[0]*(big?1.16:1)-13,a[1]-26,26,16,5); c.fill(); c.stroke(); c.fillStyle='#16161c'; c.beginPath(); c.arc(a[0]*(big?1.16:1),a[1]-18,5,0,6.3); c.fill(); }
    if(B.prop==='dslr') propDSLR(c,0,-216,1.35);
  }
  c.restore();
  const m=S.c; m.save(); m.setTransform(1,0,0,1,0,0); m.drawImage(L.a,0,0); m.restore();
}

// ------------------------------------------------------------------ персонаж в полный рост (мелкий/средний план)
// view: 'side' (идёт вправо; flip — влево), 'front', 'back'. action: stand | walk | carry | cross | cheer | fist | pocket | point
export function drawFull(id,action,o={}){
  o=Object.assign({x:270,y:800,s:1,flip:false,view:'side',t:S.T,enter:1,box:false,glassesUp:false},o);
  const d=CH[id]; if(!d) return; const big=d.build==='big', t=o.t, M=S.c.getTransform(), lc=lay().getContext('2d'), v=o.view;
  lc.setTransform(1,0,0,1,0,0); lc.clearRect(0,0,S.W,S.H); lc.setTransform(M); const c=lc;
  c.fillStyle='rgba(20,16,40,.22)'; c.beginPath(); c.ellipse(o.x,o.y+3,46*o.s*(big?1.3:1),8*o.s,0,0,6.3); c.fill();
  c.save(); c.translate(o.x,o.y); c.scale(o.s*(o.flip?-1:1),o.s); c.lineJoin='round'; c.lineCap='round';
  const walk=(action==='walk'||action==='carry'), ph=t*(action==='carry'?6.2:7.2), sw=Math.sin(ph), sw2=Math.sin(ph+Math.PI);
  const hipY=-140+(walk?-Math.abs(Math.sin(ph))*5:Math.sin(t*2)*1.5), shY=-236+(walk?-Math.abs(Math.sin(ph))*5:Math.sin(t*2)*1.5), sh=big?46:35, hp=big?36:27;
  const pants=d.pants, shoes=d.shoes, top=d.top, skin=d.skin;
  const dirv=(a)=>[Math.sin(a),Math.cos(a)];
  const leg=(hx,a1,a2,col)=>{ const k=[hx+dirv(a1)[0]*68,hipY+dirv(a1)[1]*68], fo=[k[0]+dirv(a2)[0]*66,k[1]+dirv(a2)[1]*66]; limb(c,[[hx,hipY],k,fo],[big?34:27,big?30:24],[col,col],4); c.fillStyle=shoes; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.ellipse(fo[0]+(v==='side'?9:0),fo[1]+4,v==='side'?17:13,8,0,0,6.3); c.fill(); c.stroke(); };
  const armSeg=(sx,sy,a1,a2,col,fcol)=>{ const e=[sx+dirv(a1)[0]*54,sy+dirv(a1)[1]*54], h=[e[0]+dirv(a2)[0]*50,e[1]+dirv(a2)[1]*50]; limb(c,[[sx,sy],e,h],[big?30:23,big?25:19],[col,fcol],4); c.fillStyle=skin; c.strokeStyle=OUT; c.lineWidth=3.5; c.beginPath(); c.arc(h[0],h[1],big?10:8,0,6.3); c.fill(); c.stroke(); return h; };
  const torso=()=>{ c.fillStyle=top; c.strokeStyle=OUT; c.lineWidth=4.5; c.beginPath(); c.moveTo(-sh*.55,shY-4); c.quadraticCurveTo(-sh,shY,-sh-2,shY+26); c.lineTo(-hp,hipY+14); c.lineTo(hp,hipY+14); c.lineTo(sh+2,shY+26); c.quadraticCurveTo(sh,shY,sh*.55,shY-4); c.closePath(); c.fill(); c.stroke();
    if(d.kind==='polo'&&v==='front'){ c.strokeStyle='#33333c'; c.lineWidth=2.5; c.beginPath(); c.moveTo(0,shY); c.lineTo(0,shY+46); c.stroke(); }
    if(d.kind==='jacket'&&v==='front'){ c.fillStyle=d.top2; c.beginPath(); c.moveTo(-14,shY-2); c.lineTo(14,shY-2); c.lineTo(0,shY+40); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle=pants; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(-hp-1,hipY+4,hp*2+2,26,8); c.fill(); c.stroke(); };
  const headSide=()=>{ c.save(); c.translate(2,shY-40); c.fillStyle=skin; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.arc(0,0,27,0,6.3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(25,2); c.lineTo(35,10); c.lineTo(25,14); c.closePath(); c.fill(); c.stroke();
    if(d.hs!=='bald'){ c.fillStyle=d.hair; c.beginPath(); c.moveTo(24,-8); c.quadraticCurveTo(22,-30,0,-30); c.quadraticCurveTo(-28,-28,-28,2); c.quadraticCurveTo(-30,18,-18,22); c.quadraticCurveTo(-12,6,-8,-4); c.quadraticCurveTo(8,-12,24,-8); c.closePath(); c.fill(); c.stroke(); if(d.hs==='swoop'||d.hs==='quiff'){ c.beginPath(); c.moveTo(10,-26); c.quadraticCurveTo(30,-30,32,-14); c.quadraticCurveTo(20,-18,6,-14); c.closePath(); c.fill(); c.stroke(); } }
    c.fillStyle='#14121b'; c.beginPath(); c.arc(14,-2,2.8,0,6.3); c.fill(); c.strokeStyle=d.brow; c.lineWidth=3.4; c.beginPath(); c.moveTo(8,-10); c.lineTo(20,-9); c.stroke(); c.strokeStyle=OUT; c.lineWidth=3; c.beginPath(); c.moveTo(16,16); c.lineTo(24,16); c.stroke();
    c.fillStyle=skin; c.strokeStyle=OUT; c.lineWidth=3.5; c.beginPath(); c.ellipse(-4,4,5,8,0,0,6.3); c.fill(); c.stroke();
    if(d.acc.includes('sunglasses')){ c.fillStyle='#0b0b10'; c.beginPath(); c.roundRect(4,-8,22,12,4); c.fill(); } c.restore(); };
  const headFront=(back)=>{ c.save(); c.translate(0,shY-42); c.scale(.46,.46); head(c,d,id,{view:back?'back':'front',mouth:0,smile:o.smile||.5,glassesUp:o.glassesUp,look:0},t); c.restore(); };
  if(v==='side'){
    const lean=walk?.06:0; c.save(); c.rotate(lean);
    const kLegA=walk?.55*sw:0.05, kLegB=walk?.55*sw2:-0.05, shA=kLegA-(walk?.55*Math.max(0,-Math.cos(ph)):0), shB=kLegB-(walk?.55*Math.max(0,Math.cos(ph)):0);
    leg(-4,kLegB,shB,mixc(pants,'#000',.15));
    armSeg(0,shY+18,walk?.5*sw2:.1,walk?.5*sw2+.5:.2,mixc(top,'#000',.12),mixc(top,'#000',.12));
    torso(); leg(4,kLegA,shA,pants);
    headSide();
    if(o.box||action==='carry'){ c.fillStyle='#c89a62'; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(6,shY+26,56,46,4); c.fill(); c.stroke(); c.fillStyle='#e8d2a8'; c.fillRect(26,shY+26,16,22); armSeg(0,shY+18,.9,1.7,top,top); }
    else armSeg(0,shY+18,walk?.5*sw:.1,walk?.5*sw+.5:.2,top,skin);
    c.restore();
  } else {
    const back=(v==='back'); const idle=Math.sin(t*2)*.03;
    let aL=[.18,.2], aR=[-.18,-.2];
    if(action==='cross'){ aL=[-.6,-1.9]; aR=[.6,1.9]; } if(action==='cheer'){ aL=[-2.5,-2.7]; aR=[2.5,2.7]; } if(action==='fist'){ aL=[.2,.2]; aR=[2.4,2.7]; } if(action==='pocket'){ aL=[-.35,.1]; aR=[.35,-.1]; } if(action==='point'){ aL=[.2,.2]; aR=[1.6,1.7]; }
    if(walk){ aL=[.5*sw,.5*sw+.3]; aR=[-.5*sw,-.5*sw-.3]; }
    const lw=walk?.45*sw:0, rw=walk?-.45*sw:0;
    leg(-hp*.55,lw,lw-(walk?.3*Math.max(0,-Math.cos(ph)):0),pants); leg(hp*.55,rw,rw-(walk?.3*Math.max(0,Math.cos(ph)):0),pants);
    armSeg(-sh+8,shY+22,aL[0]-idle,aL[1]-idle,top,(d.kind==='sweater'||d.kind==='jacket')?top:skin);
    torso(); headFront(back);
    armSeg(sh-8,shY+22,aR[0]+idle,aR[1]+idle,top,(d.kind==='sweater'||d.kind==='jacket')?top:skin);
    if(action==='carry'||o.box){ c.fillStyle='#c89a62'; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(-34,shY+24,68,50,4); c.fill(); c.stroke(); }
  }
  c.restore(); const m=S.c; m.save(); m.setTransform(1,0,0,1,0,0); m.drawImage(L.a,0,0); m.restore();
}
function mixc(a,b,k){ const p=h=>{ if(h[0]==='#'){ if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]; return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]; } return[128,128,128]; }; const A=p(a),B=p(b); return `rgb(${Math.round(A[0]+(B[0]-A[0])*k)},${Math.round(A[1]+(B[1]-A[1])*k)},${Math.round(A[2]+(B[2]-A[2])*k)})`; }
