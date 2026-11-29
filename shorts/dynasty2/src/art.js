// Иллюстрации персонажей: полупортрет (по пояс), фиксированные позы + «дыхание», моргание, мимика.
// Герои вдохновлены референсами (светлый растрёпанный / тёмные кудри в кожанке) — это стилизованные мультяшные образы.
import {S,OUT,rng,tapered,layer,glow} from './util.js';

export const CH={
 A :{g:'m',fw:1.08,fh:.98,chin:-1,blush:.28,lid:.12,lookY:.4,smile0:.9,bw:3.4,skin:'#f3d0bb',skin2:'#dba98f',hair:'#eeeae3',hair2:'#c4beb4',hs:'shag', brow:'#b4ad9f',eye:'#5a4a3a',top:'#d9d1c0',top2:'#b8b0a0',acc:['septum','phones','strap']},
 B :{g:'m',skin:'#f1d3bf',skin2:'#d8a78f',hair:'#2d211c',hair2:'#4a3a32',hs:'curly',brow:'#241a16',eye:'#3a2a20',top:'#16151b',top2:'#0b0a0f',stripe:'#d12b33',acc:['glasses','tat']},
 G1:{g:'f',skin:'#f4d2ba',skin2:'#e2ab92',hair:'#7d4b30',hair2:'#a56a46',hs:'long', brow:'#4a2f20',eye:'#3f6a4a',top:'#f7f7fa',top2:'#cfcfdc',kind:'crop'},
 G2:{g:'f',skin:'#f6d6c1',skin2:'#e4b199',hair:'#f2d27e',hair2:'#fff0b0',hs:'pony', brow:'#a58a3a',eye:'#3a5a9a',top:'#db2a40',top2:'#a81c30',kind:'dress'},
 G3:{g:'f',skin:'#ecc7ae',skin2:'#d4a088',hair:'#17141c',hair2:'#3a3446',hs:'bob',  brow:'#17141c',eye:'#2a2420',top:'#2b2a35',top2:'#14131a',kind:'jacket'},
 G4:{g:'f',skin:'#f5d8c4',skin2:'#e1b49e',hair:'#ff7ac8',hair2:'#ffb0e2',hs:'long', brow:'#c0509a',eye:'#5a3a8a',top:'#c9cfe8',top2:'#9aa2c8',kind:'skirt'},
};
const L={};   // кэш слоёв
function lay(){ if(!L.a) L.a=layer(S.W,S.H); return L.a; }

// ---- голова (индивидуальные пропорции, веки, причёски)
function head(c,d,id,o,t){
  const f=d.g==='f', K=1.45, sw=Math.sin(t*3+id.length)*.03; c.save(); c.scale(K*(d.fw||1),K*(d.fh||1)); c.lineJoin='round'; c.strokeStyle=OUT; c.lineWidth=3.4/(d.fw||1);
  c.fillStyle=d.hair;
  // ---------- задние волосы
  if(d.hs==='long'){ c.beginPath(); c.moveTo(-40,-8); c.quadraticCurveTo(-60,70,-44+sw*60,128); c.lineTo(44+sw*60,128); c.quadraticCurveTo(60,70,40,-8); c.quadraticCurveTo(0,-72,-40,-8); c.fill(); c.stroke(); }
  if(d.hs==='pony'){ c.save(); c.translate(32,-38); c.rotate(.55+Math.sin(t*4)*.12); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(48,22,30,104); c.quadraticCurveTo(10,46,-6,12); c.fill(); c.stroke(); c.restore(); }
  if(d.hs==='bob'){ c.beginPath(); c.roundRect(-48,-50,96,104,36); c.fill(); c.stroke(); }
  if(d.hs==='shag'){ c.beginPath(); c.ellipse(0,-12,55,57,0,0,6.3); c.fill(); c.stroke(); const r=rng(21); for(let i=0;i<9;i++){ const a=2.5+i*.38; c.beginPath(); c.moveTo(Math.cos(a)*48,-10+Math.sin(a)*50); c.lineTo(Math.cos(a)*62,-6+Math.sin(a)*64+r()*6); c.lineTo(Math.cos(a+.2)*46,-8+Math.sin(a+.2)*48); c.fill(); c.stroke(); } }
  if(d.hs==='curly'){ const r=rng(4); for(let i=0;i<18;i++){ const a=i/18*6.3,rr=35+r()*5; c.beginPath(); c.arc(Math.cos(a)*rr,-14+Math.sin(a)*rr*.9,9+r()*3.5,0,6.3); c.fill(); c.stroke(); } }
  // ---------- лицо
  const g=c.createLinearGradient(-30,-40,34,48); g.addColorStop(0,d.skin); g.addColorStop(1,d.skin2);
  c.fillStyle=g; c.beginPath(); c.moveTo(-34,-12); c.quadraticCurveTo(-36,30,-15,42+(d.chin||0)); c.quadraticCurveTo(0,49+(d.chin||0),15,42+(d.chin||0)); c.quadraticCurveTo(36,30,34,-12); c.quadraticCurveTo(30,-43,0,-45); c.quadraticCurveTo(-30,-43,-34,-12); c.fill(); c.stroke();
  [[-1],[1]].forEach(([s])=>{ c.fillStyle=d.skin; c.beginPath(); c.ellipse(s*35,6,6,10,0,0,6.3); c.fill(); c.stroke(); });
  if(d.cheek){ c.fillStyle=`rgba(120,70,70,${d.cheek})`; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*33,2); c.quadraticCurveTo(s*14,16,s*20,34); c.quadraticCurveTo(s*30,26,s*33,2); c.fill(); }); }
  if(f||d.blush){ c.fillStyle=`rgba(255,110,140,${d.blush||.3})`; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.ellipse(s*19,22,10,6,0,0,6.3); c.fill(); }); }
  // ---------- глаза (веки, взгляд)
  const blink=(Math.sin(t*1.6+id.length*2)>.982)?.12:1, lk=(o.look||0)+(d.lookX||0), ly=d.lookY||0, lid=d.lid||0;
  [[-1],[1]].forEach(([s])=>{ c.save(); c.translate(s*15,3); const ry=(f?6.6:(d.eyeR||5.2))*blink; c.fillStyle='#fff'; c.beginPath(); c.ellipse(0,0,f?9:8.4,ry,0,0,6.3); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(0,0,f?9:8.4,ry,0,0,6.3); c.clip(); c.fillStyle=d.eye; c.beginPath(); c.arc(lk,ly,4.7,0,6.3); c.fill(); c.fillStyle='#0b0b10'; c.beginPath(); c.arc(lk,ly,2.4,0,6.3); c.fill(); c.fillStyle='#fff'; c.fillRect(lk+1,ly-3,2,2);
    c.fillStyle=d.skin; c.fillRect(-12,-9,24,lid*10); c.restore();   // тяжёлое веко
    c.strokeStyle=OUT; c.lineWidth=(f?2.8:3.6); c.beginPath(); c.moveTo(-9,-3+lid*5); c.quadraticCurveTo(0,-9+lid*5,9,-3+lid*5); c.stroke();
    if(f){ c.lineWidth=2.8; c.beginPath(); c.moveTo(s*9,-3); c.lineTo(s*15,-8); c.moveTo(s*6,-6); c.lineTo(s*11,-12); c.stroke(); }
    c.restore(); c.lineWidth=3.4/(d.fw||1); });
  c.strokeStyle=d.brow; c.lineWidth=(d.bw||(f?3:4.6)); const bk=o.brow||0, ba=d.browAng||0;
  [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*6,-12-ba*2*0); c.quadraticCurveTo(s*16,-18-bk-ba,s*25,-12+(f?1:2)-bk*.5+ba*2); c.stroke(); }); c.strokeStyle=OUT; c.lineWidth=3.4;
  c.strokeStyle='rgba(130,75,62,.8)'; c.lineWidth=2.8; c.beginPath(); c.moveTo(1,12); c.quadraticCurveTo(5,22,-2,24); c.stroke(); c.strokeStyle=OUT; c.lineWidth=3.4;
  if(d.acc&&d.acc.includes('septum')){ c.strokeStyle='#e0e3ec'; c.lineWidth=2.6; c.beginPath(); c.arc(0,25.5,4.2,.2,6.1); c.stroke(); c.strokeStyle=OUT; c.lineWidth=3.4; }
  const m=o.mouth||0, sm=(o.smile||0)+(d.smile0||0);
  if(m>.08){ c.fillStyle='#3a1620'; c.beginPath(); c.ellipse(0,32,10+m*3,3+m*9,0,0,6.3); c.fill(); c.stroke(); c.fillStyle='#fff'; c.fillRect(-7,29.5,14,3.4); if(m>.5){ c.fillStyle='#e0707a'; c.beginPath(); c.ellipse(0,38,6,3,0,0,6.3); c.fill(); } }
  else { c.strokeStyle=f?'#d03a58':'#9a5048'; c.lineWidth=f?5:3.4; c.beginPath(); c.moveTo(-9,32); c.quadraticCurveTo(0,35+sm*5,9+sm*1.5,31-sm*3.2); c.stroke(); }
  // ---------- передние волосы
  c.strokeStyle=OUT; c.lineWidth=3.4; c.fillStyle=d.hair;
  if(d.hs==='shag'){ const r=rng(8);
    // боковые пряди вдоль щёк (перекрывают уши)
    [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*33,-18); c.lineTo(s*56,-8); c.lineTo(s*58,14); c.lineTo(s*53,30); c.lineTo(s*49,16); c.lineTo(s*47,40); c.lineTo(s*41,22); c.lineTo(s*36,8); c.closePath(); c.fill(); c.stroke(); });
    // объём сверху + длинная чёлка, пряди разной длины
    c.beginPath(); c.moveTo(-46,-6); c.quadraticCurveTo(-52,-52,-6,-56); c.quadraticCurveTo(46,-56,46,-4); c.lineTo(38,-8); c.lineTo(33,-17); c.lineTo(28,-9); c.lineTo(20,-21); c.lineTo(14,-11); c.lineTo(6,-23); c.lineTo(-2,-10); c.lineTo(-10,-22); c.lineTo(-18,-10); c.lineTo(-26,-21); c.lineTo(-33,-9); c.lineTo(-40,-15); c.closePath(); c.fill(); c.stroke();
    c.fillStyle=d.hair; [[-22,-14,-18,-9,-14,-14],[10,-12,15,-8,19,-13]].forEach(q=>{ c.beginPath(); c.moveTo(q[0],q[1]); c.lineTo(q[2],q[3]); c.lineTo(q[4],q[5]); c.closePath(); c.fill(); c.stroke(); });
    c.strokeStyle=d.hair2; c.lineWidth=2.1; for(let i=0;i<11;i++){ c.beginPath(); c.moveTo(-34+i*7,-46+r()*8); c.quadraticCurveTo(-32+i*7,-30,-34+i*7+r()*5,-16+r()*5); c.stroke(); } }
  if(d.hs==='curly'){ const r=rng(15);
    [[-1],[1]].forEach(([s])=>{ for(let k=0;k<3;k++){ c.beginPath(); c.arc(s*(37+r()*3),-16+k*11,7.5+r()*2.5,0,6.3); c.fill(); c.stroke(); } });
    for(let i=0;i<12;i++){ const a=Math.PI+.45+i/11*(Math.PI-.9), rr=36+r()*5; c.beginPath(); c.arc(Math.cos(a)*rr*1.0,-14+Math.sin(a)*rr*.92,8.5+r()*3,0,6.3); c.fill(); c.stroke(); }
    for(let i=0;i<7;i++){ c.beginPath(); c.arc(-26+i*8.6+r()*3,-34+r()*6+(i%2)*4,6.5+r()*3,0,6.3); c.fill(); c.stroke(); }
    c.strokeStyle=d.hair2; c.lineWidth=2; for(let i=0;i<7;i++){ c.beginPath(); c.arc(-26+i*9,-36+(i%3)*3,5,3.6,5.5); c.stroke(); } }
  if(d.hs==='long'){ c.beginPath(); c.moveTo(-39,2); c.quadraticCurveTo(-45,-45,0,-47); c.quadraticCurveTo(45,-45,39,2); c.quadraticCurveTo(34,-26,10,-30); c.quadraticCurveTo(-18,-26,-39,2); c.fill(); c.stroke(); c.strokeStyle=d.hair2; c.lineWidth=2.4; c.beginPath(); c.moveTo(-20,-40); c.quadraticCurveTo(-4,-34,2,-26); c.stroke(); }
  if(d.hs==='pony'){ c.beginPath(); c.moveTo(-38,-2); c.quadraticCurveTo(-45,-49,0,-49); c.quadraticCurveTo(45,-49,38,-2); c.quadraticCurveTo(30,-28,6,-30); c.quadraticCurveTo(-20,-24,-38,-2); c.fill(); c.stroke(); }
  if(d.hs==='bob'){ c.beginPath(); c.moveTo(-45,10); c.quadraticCurveTo(-49,-51,0,-51); c.quadraticCurveTo(49,-51,45,10); c.lineTo(34,6); c.quadraticCurveTo(20,-26,-4,-24); c.quadraticCurveTo(-30,-22,-34,6); c.closePath(); c.fill(); c.stroke(); }
  if(d.acc&&d.acc.includes('glasses')){ c.fillStyle='#0b0b10'; c.strokeStyle='#000'; c.lineWidth=3; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.roundRect(s*19-15,-64,30,19,6); c.fill(); c.stroke(); c.fillStyle='rgba(255,255,255,.3)'; c.fillRect(s*19-11,-61,10,3); c.fillStyle='#0b0b10'; }); c.beginPath(); c.moveTo(-4,-56); c.lineTo(4,-56); c.stroke(); c.strokeStyle=OUT; }
  c.restore();
}
// ---- рука: плечо→локоть→кисть
function arm(c,d,id,sh,el,ha,sleeveCol,skin,wide=1){
  tapered(c,sh[0],sh[1],el[0],el[1],42*wide,34*wide,sleeveCol); tapered(c,el[0],el[1],ha[0],ha[1],32*wide,26,id==='B'?sleeveCol:skin);
  if(id==='B'){ c.strokeStyle=d.stripe; c.lineWidth=4; c.beginPath(); c.moveTo(sh[0]-4,sh[1]-8); c.lineTo(el[0]-4,el[1]-8); c.lineTo(ha[0]-3,ha[1]-6); c.stroke(); }
  c.fillStyle=skin; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.arc(ha[0],ha[1],16,0,6.3); c.fill(); c.stroke();
  if(id==='B'){ c.strokeStyle='#2c2b3a'; c.lineWidth=1.5; c.beginPath(); c.arc(ha[0],ha[1],10,0,6.3); c.arc(ha[0],ha[1],5.5,0,6.3); for(let i=0;i<8;i++){ const a=i*Math.PI/4; c.moveTo(ha[0]+Math.cos(a)*5.5,ha[1]+Math.sin(a)*5.5); c.lineTo(ha[0]+Math.cos(a)*10,ha[1]+Math.sin(a)*10); } c.stroke(); c.fillStyle='#2c2b3a'; c.beginPath(); c.arc(ha[0],ha[1],1.8,0,6.3); c.fill(); }
}
const POSE={ // точки (плечо фиксировано): [локоть,кисть] для L и R; prop рисуется отдельно
 idle :{L:[[-92,-150],[-86,-60]], R:[[92,-150],[86,-60]]},
 mic  :{L:[[-96,-146],[-88,-60]], R:[[104,-160],[46,-262]], prop:'mic'},
 film :{L:[[-100,-170],[-44,-190]], R:[[100,-170],[44,-190]], prop:'film'},
 trophy:{L:[[-104,-250],[-46,-420]], R:[[104,-250],[46,-420]], prop:'trophy'},
 cheer:{L:[[-112,-262],[-142,-430]], R:[[112,-262],[142,-430]]},
 point:{L:[[-96,-140],[-70,-70]], R:[[116,-210],[150,-300]], prop:'point'},
 cross:{L:[[-100,-130],[58,-172]], R:[[100,-130],[-58,-150]]},
 call :{L:[[-96,-146],[-88,-60]], R:[[108,-176],[66,-292]], prop:'call'},
 vsign:{L:[[-96,-146],[-88,-60]], R:[[116,-250],[130,-366]], prop:'v'},
 hairf:{L:[[-96,-146],[-88,-60]], R:[[112,-250],[58,-340]]},
};
export function propPhone(c,x,y,rot,s,kind='iphone',screen='#1b1a33',back=false){ c.save(); c.translate(x,y); c.rotate(rot); c.scale(s,s); c.fillStyle=kind==='iphone'?'#dcdce4':'#16151d'; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(-22,-40,44,80,9); c.fill(); c.stroke();
  if(!back){ c.fillStyle=screen; c.beginPath(); c.roundRect(-18,-35,36,70,6); c.fill(); } else { c.fillStyle='#0a0a10'; if(kind==='iphone'){ c.beginPath(); c.roundRect(-16,-34,22,22,6); c.fill(); [[-9,-27],[-9,-18]].forEach(p=>{c.beginPath();c.arc(p[0]+3,p[1],4,0,6.3);c.fillStyle='#2a2a40';c.fill();c.stroke();}); } else { [[-7,-26],[-7,-16],[-7,-6]].forEach(p=>{c.beginPath();c.arc(p[0]+6,p[1],3.4,0,6.3);c.fill();}); } }
  c.restore(); }
export function propMic(c,x,y,rot,s){ c.save(); c.translate(x,y); c.rotate(rot); c.scale(s,s); c.fillStyle='#24232d'; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(-8,-6,16,70,8); c.fill(); c.stroke(); const g=c.createRadialGradient(-4,-24,2,0,-20,20); g.addColorStop(0,'#f4f4fa'); g.addColorStop(1,'#8a8a98'); c.fillStyle=g; c.beginPath(); c.arc(0,-20,17,0,6.3); c.fill(); c.stroke(); c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=1.5; for(let i=-2;i<=2;i++){ c.beginPath(); c.moveTo(i*5,-34); c.lineTo(i*5,-6); c.stroke(); } c.restore(); }
export function propTrophy(c,x,y,s,glowOn=1){ c.save(); c.translate(x,y); c.scale(s,s); if(glowOn) glow(0,-30,120,'rgba(255,210,90,A)',.45); c.fillStyle='#e8b830'; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.moveTo(-34,-70); c.lineTo(34,-70); c.quadraticCurveTo(34,-18,0,-8); c.quadraticCurveTo(-34,-18,-34,-70); c.fill(); c.stroke();
  [[-1],[1]].forEach(([q])=>{ c.beginPath(); c.arc(q*40,-52,14,q>0?-1.2:1.9,q>0?1.2:-1.9+6.28,q<0); c.stroke(); }); c.fillStyle='#d0a020'; c.fillRect(-7,-8,14,26); c.strokeRect(-7,-8,14,26); c.fillStyle='#3a2a60'; c.beginPath(); c.roundRect(-26,18,52,14,4); c.fill(); c.stroke(); c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-16,-50,5,18,.1,0,6.3); c.fill(); c.restore(); }

export function drawChar(id,pose,o={}){
  o=Object.assign({x:270,y:900,s:1.4,flip:false,mouth:0,look:0,brow:0,smile:0,t:S.T,sway:1,extra:null},o);
  const d=CH[id], f=d.g==='f', P=POSE[pose]||POSE.idle, t=o.t, M=S.c.getTransform(), lc=lay().getContext('2d');
  lc.setTransform(1,0,0,1,0,0); lc.clearRect(0,0,S.W,S.H); lc.setTransform(M); const c=lc; c.save(); c.translate(o.x,o.y); c.scale(o.s*(o.flip?-1:1),o.s);
  const br=Math.sin(t*2.2+id.length)*.5+.5, bob=-3*br*o.sway, rot=Math.sin(t*1.3+id.length)*.012*o.sway; c.rotate(rot); c.translate(0,bob); c.lineJoin='round';
  // тень от пола/подложка
  const topCol=(id==='B')?d.top:d.top, shY=-210;
  // торс
  c.fillStyle=topCol; c.strokeStyle=OUT; c.lineWidth=5;
  const tw=id==='A'?92:(f?64:78);
  if(f&&d.kind==='dress'){ c.beginPath(); c.moveTo(-tw,shY+4); c.lineTo(tw,shY+4); c.lineTo(tw-6,-60); c.lineTo(86,0); c.lineTo(-86,0); c.lineTo(-tw+6,-60); c.closePath(); c.fill(); c.stroke(); c.fillStyle=d.skin; c.beginPath(); c.moveTo(-tw+14,shY+4); c.quadraticCurveTo(0,shY+60,tw-14,shY+4); c.lineTo(tw-14,shY-4); c.lineTo(-tw+14,shY-4); c.fill(); c.stroke(); }
  else if(f&&d.kind==='crop'){ c.beginPath(); c.moveTo(-tw,shY+4); c.lineTo(tw,shY+4); c.lineTo(tw-6,shY+66); c.lineTo(-tw+6,shY+66); c.closePath(); c.fill(); c.stroke(); c.fillStyle=d.skin; c.beginPath(); c.moveTo(-tw+6,shY+66); c.lineTo(tw-6,shY+66); c.lineTo(52,0); c.lineTo(-52,0); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#17171d'; c.fillRect(-56,-26,112,26); c.strokeRect(-56,-26,112,26); }
  else { c.beginPath(); c.moveTo(-tw,shY+4); c.quadraticCurveTo(0,shY-8,tw,shY+4); c.lineTo(tw+(id==='A'?14:4),0); c.lineTo(-tw-(id==='A'?14:4),0); c.closePath(); c.fill(); c.stroke();
    if(id==='A'){ c.fillStyle='#1a1a22'; c.beginPath(); c.moveTo(-26,shY+2); c.quadraticCurveTo(0,shY+34,26,shY+2); c.fill(); c.strokeStyle='#15141b'; c.lineWidth=14; c.beginPath(); c.moveTo(-46,shY+10); c.lineTo(48,-10); c.stroke(); c.fillStyle='rgba(110,110,125,.45)'; c.beginPath(); c.ellipse(20,shY+90,34,22,.4,0,6.3); c.fill(); c.strokeStyle='rgba(0,0,0,.12)'; c.lineWidth=4; c.beginPath(); c.moveTo(-40,-60); c.quadraticCurveTo(-20,-80,-10,-40); c.stroke(); }
    if(id==='B'){ c.fillStyle='#1b1b22'; c.beginPath(); c.moveTo(-18,shY+2); c.lineTo(18,shY+2); c.lineTo(0,shY+50); c.closePath(); c.fill(); c.stroke(); c.strokeStyle=d.stripe; c.lineWidth=5; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*(tw-10),shY+14); c.lineTo(s*(tw-4),-4); c.stroke(); }); c.strokeStyle='#33333c'; c.lineWidth=4; c.beginPath(); c.moveTo(0,shY+50); c.lineTo(0,-4); c.stroke(); c.fillStyle='#0b0a10'; [[-1],[1]].forEach(([s])=>{ c.beginPath(); c.moveTo(s*14,shY+2); c.lineTo(s*50,shY+10); c.lineTo(s*32,shY+60); c.lineTo(s*4,shY+50); c.closePath(); c.fill(); c.strokeStyle=OUT; c.lineWidth=4; c.stroke(); }); }
    if(id==='G3'){ c.fillStyle='#d9d9e4'; c.beginPath(); c.moveTo(-16,shY+2); c.lineTo(16,shY+2); c.lineTo(0,shY+48); c.closePath(); c.fill(); c.stroke(); }
    if(id==='G4'){ c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=3; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(-tw+10+i*34,shY+8); c.lineTo(-tw+30+i*30,-6); c.stroke(); } } }
  // шея
  const ng=c.createLinearGradient(0,shY-50,0,shY+6); ng.addColorStop(0,d.skin); ng.addColorStop(1,d.skin2); c.fillStyle=ng; c.beginPath(); c.roundRect(-24,shY-56,48,66,12); c.fill(); c.stroke();
  c.fillStyle='rgba(60,30,40,.18)'; c.beginPath(); c.ellipse(0,shY-34,26,10,0,0,3.14); c.fill();
  // наушники A
  if(id==='A'){ c.strokeStyle='#14131a'; c.lineWidth=9; c.beginPath(); c.arc(0,shY-52,50,.2,Math.PI-.2); c.stroke(); [[-1],[1]].forEach(([s])=>{ c.fillStyle='#1b1b22'; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(s*52-14,shY-30,28,48,10); c.fill(); c.stroke(); c.fillStyle='#35353f'; c.beginPath(); c.roundRect(s*52-8,shY-22,16,32,6); c.fill(); }); }
  // голова
  c.save(); c.translate(0,-300+bob*.4); c.rotate((o.tilt||0)+Math.sin(t*1.1+id.length)*.015*o.sway); head(c,d,id,{mouth:o.mouth,look:o.look,brow:o.brow,smile:o.smile},t); c.restore();
  // руки + реквизит (поверх)
  const sleeve=(id==='B')?d.top:(id==='A'?d.top:(f&&d.kind==='jacket'?d.top:(d.kind==='dress'?d.skin:d.skin)));
  const shL=[-tw+8,shY+16], shR=[tw-8,shY+16], fl=(p)=>[p[0],p[1]+Math.sin(t*2+p[0])*1.5*o.sway];
  const k=(p)=>fl(p);
  if(pose==='trophy'){ propTrophy(c,0,-440+Math.sin(t*3)*3,1.5,1); }
  arm(c,d,id,shL,k(P.L[0]),k(P.L[1]),sleeve,d.skin,id==='A'?1.15:1); arm(c,d,id,shR,k(P.R[0]),k(P.R[1]),sleeve,d.skin,id==='A'?1.15:1);
  if(P.prop==='mic') propMic(c,P.R[1][0]+4,P.R[1][1]-8,-.5,1.1);
  if(P.prop==='film'){ propPhone(c,0,-190,0,1.9,'iphone','',true); const hh=P; }
  if(P.prop==='call') propPhone(c,P.R[1][0]+12,P.R[1][1]-20,.2,1.2,'iphone','#232048');
  if(P.prop==='v'){ c.fillStyle=d.skin; c.strokeStyle=OUT; c.lineWidth=4; [-.22,.22].forEach(a=>{ c.save(); c.translate(P.R[1][0],P.R[1][1]-10); c.rotate(a); c.beginPath(); c.roundRect(-6,-44,12,46,6); c.fill(); c.stroke(); c.restore(); }); }
  if(P.prop==='point'){ c.fillStyle=d.skin; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.roundRect(P.R[1][0]-6,P.R[1][1]-52,12,46,6); c.fill(); c.stroke(); }
  c.restore();
  if(o.sil){ lc.setTransform(1,0,0,1,0,0); lc.globalCompositeOperation='source-in'; lc.fillStyle=o.sil; lc.fillRect(0,0,S.W,S.H); lc.globalCompositeOperation='source-over'; }
  // неоновая подсветка по контуру (источник слева-циан / справа-маджента)
  const pt=M.transformPoint(new DOMPoint(o.x,o.y)), rr=210*o.s*M.a, g=lc.createLinearGradient(pt.x-rr,0,pt.x+rr,0);
  lc.setTransform(1,0,0,1,0,0); lc.globalCompositeOperation='source-atop'; g.addColorStop(0,'rgba(70,210,255,.38)'); g.addColorStop(.22,'rgba(70,210,255,0)'); g.addColorStop(.78,'rgba(255,60,190,0)'); g.addColorStop(1,'rgba(255,60,190,.42)'); if(!o.sil){ lc.fillStyle=g; lc.fillRect(0,0,S.W,S.H); } lc.globalCompositeOperation='source-over';
  const m=S.c; m.save(); m.setTransform(1,0,0,1,0,0); m.shadowColor='rgba(0,0,0,.45)'; m.shadowBlur=26*S.W/1080; m.shadowOffsetY=12*S.W/1080; m.drawImage(L.a,0,0); m.restore();
}
