// Движок. Иерархия слоёв кадра: фон (медленный параллакс) → дальний план → персонажи (кто в кадре) → средний реквизит → передний план (быстрый параллакс) → эффекты → субтитры.
import {S,mix,cl,ss,eo,rng,layer} from './util.js';
import {drawChar,drawFull,setCharacters} from './art.js';
import {BG,PROP} from './bg.js';
import {drawSubs} from './subs.js';

const P=new URLSearchParams(location.search), W=+(P.get('w')||1080), H=+(P.get('h')||1920), K=W/540, FPS=30;
const J=async(u,opt)=>{ const r=await fetch(u); if(!r.ok){ if(opt) return null; throw new Error('нет файла '+u); } return r.json(); };
const CHR=await J('config/characters.json'), SCR=await J('config/script.json'), SCN=await J('config/scenes.json'), TIM=await J('out/timing.json',true);
const imgs={}; await Promise.all(Object.entries(CHR.characters).filter(([,c])=>c.sprite).map(([id,c])=>new Promise(res=>{ const im=new Image(); im.onload=()=>{imgs[id]=im;res();}; im.onerror=()=>res(); im.src=c.sprite; })));
setCharacters(CHR,imgs);
// ---- тайминги реплик
const A=SCR.audio, lines=SCR.lines, LT={};
if(A.mode==='tts'){ if(!TIM) throw new Error('нет out/timing.json — сначала python3 tools/tts.py'); lines.forEach(l=>{ LT[l.id]=TIM.lines[l.id]; }); } else lines.forEach(l=>{ LT[l.id]={start:l.start,end:l.end}; });
const TOTAL=(A.mode==='tts'&&TIM)?TIM.total:(SCR.total||Math.max(...lines.map(l=>LT[l.id].end))+A.tail); window.TOTAL=TOTAL;
const cv=document.createElement('canvas'); cv.width=W; cv.height=H; document.body.appendChild(cv); S.W=W; S.H=H; S.BEAT=.5;
const mainC=cv.getContext('2d'), PA=layer(W,H), PB=layer(W,H), cA=PA.getContext('2d'), cB=PB.getContext('2d');
const SUBS=lines.map(l=>{ const ws=l.text.trim().split(/\s+/), wt=ws.map(w=>w.length+1), sum=wt.reduce((x,y)=>x+y,0), t0=LT[l.id].start, t1=LT[l.id].end; let acc=t0; return {id:l.id,s:t0,e:t1,words:ws.map((w,i)=>{ const d=(t1-t0)*wt[i]/sum, o={t:w,s:acc,e:acc+d}; acc+=d; return o; })}; });
const byId=Object.fromEntries(lines.map(l=>[l.id,LT[l.id]]));
const SC=SCN.scenes.map(s=>{ const ids=s.lines||[], a=Math.min(...ids.map(i=>byId[i].start)), b=Math.max(...ids.map(i=>byId[i].end)), lead=s.lead??0; return {...s,t0:(a-lead)+(b-a+lead)*(s.from??0),t1:(a-lead)+(b-a+lead)*(s.to??1)}; });
SC.sort((x,y)=>x.t0-y.t0); SC[0].t0=0; SC[SC.length-1].t1=TOTAL; for(let i=0;i<SC.length-1;i++) SC[i].t1=SC[i+1].t0;
window.SCENES=SC.map(s=>({t0:+s.t0.toFixed(2),t1:+s.t1.toFixed(2),note:s.note}));

function camera(cam,u,t,seed){ let z=1,x=0,y=0,rot=0,a=cam.amt??.12; const sg=seed%2?-1:1;
  switch(cam.move){ case 'push': z=1+a*u; break; case 'pull': z=1+a*(1-u); break; case 'panL': x=-a*100*u; z=1.1; break; case 'panR': x=a*100*u; z=1.1; break; case 'rise': y=70-140*u; z=1.06; break;
    case 'dutch': rot=(.05-.025*u)*sg; z=1.06+a*u; break; case 'shake': z=1.06; x=Math.sin(t*61)*4*a; y=Math.cos(t*53)*3*a; break; case 'punch': z=1+.22*Math.exp(-t*7)+a*u; break; case 'orbit': rot=(-.04+.08*u)*sg; x=-30*u*sg; z=1.08; break; }
  x+=Math.sin(t*1.1)*1.8; y+=Math.cos(t*.9)*1.8; return {z,x,y,rot}; }
// настроение → параметры лица; плавно «включается» за ~0.3 с
const MOOD={angry:{scowl:1,lidAdd:.2,smile:-1},scared:{brow:5,eyeBig:1,scowl:-.5},sad:{scowl:-1,smile:-1.2,lidAdd:.15},happy:{smile:1.4,brow:1},shock:{brow:6,eyeBig:1.3,round:true},plead:{scowl:-1,eyeBig:.6,smile:-.6},proud:{smile:1,brow:1,lidAdd:.08},soft:{scowl:-.6,smile:.5,brow:2},neutral:{}};
function speechAmp(T,ln){ if(!ln) return 0; const L=LT[ln]; return ss((T-L.start)/.12)*(1-ss((T-L.end)/.18)); }
function flap(T,amp){ if(amp<.05) return 0; return amp*(.12+.8*Math.abs(Math.sin(T*15.7))*(.6+.4*Math.sin(T*5.1))); }

function drawProps(list,u){ list.forEach(p=>PROP[p.type]&&PROP[p.type]({...p,u})); }
function renderScene(ctx,sc,T,idx){
  const t=Math.max(0,T-sc.t0), u=cl(t/(sc.t1-sc.t0)); S.c=ctx; ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,W,H); S.T=t; S.BP=Math.exp(-((T%.5)/.5)*5);
  const cm=camera(sc.camera||{},u,t,idx); S.camx=cm.x*2; const enter=ss(t/.35);
  ctx.save(); ctx.scale(K,K); ctx.beginPath(); ctx.rect(0,0,540,960); ctx.clip(); ctx.lineJoin='round';
  const lay=(f)=>{ ctx.save(); ctx.translate(270+cm.x*.5*f,540+cm.y*f); ctx.rotate(cm.rot*f); const z=1+(cm.z-1)*f; ctx.scale(z,z); ctx.translate(-270,-540); };
  const props=sc.props||[], layerOf=p=>p.layer||((p.z||0)<0?'far':'mid');
  lay(.55); BG[sc.bg]({...(sc.bgp||{}),u}); ctx.restore();                                  // 1) фон
  lay(.8);  drawProps(props.filter(p=>layerOf(p)==='far'),u); ctx.restore();                // 2) дальний план
  lay(1);                                                                                      // 3) персонажи
  (sc.cast||[]).forEach((c0,i)=>{ const c={...c0}; if(c0.x2!==undefined) c.x=mix(c0.x,c0.x2,eo(u*(c0.slideK||1.3))); if(c0.y2!==undefined) c.y=mix(c0.y,c0.y2,eo(u*1.3));
    if(c0.kind==='full'){ drawFull(c.char,c.action||'stand',{...c,t:T+i*.37,enter,smile:c.smile||0}); return; }
    const m=MOOD[c.mood||'neutral']||{}, amp=speechAmp(T,c.say), e=enter;
    drawChar(c.char,c.pose||'idle',{...c,scowl:(c.scowl??m.scowl??0)*e,brow:(c.brow??m.brow??0)*e,smile:(c.smile??m.smile??0)*e,lidAdd:(m.lidAdd||0)*e,eyeBig:(m.eyeBig||0)*e,round:m.round&&amp>0,
      mouth:flap(T,amp),amp,look:c.look||0,turn:c.turn||0,t:T+i*.37,enter}); });
  drawProps(props.filter(p=>layerOf(p)==='mid'),u); ctx.restore();                           // 4) средний реквизит
  lay(1.28); drawProps(props.filter(p=>layerOf(p)==='near'),u); ctx.restore();             // 5) передний план
  (sc.fx||[]).forEach(fx=>{ if(fx==='speed'){ const r=rng(31); ctx.save(); ctx.translate(270,500); for(let i=0;i<34;i++){ const a=r()*6.3,r0=210+r()*80,r1=r0+90+r()*260; ctx.strokeStyle=`rgba(255,255,255,${.1+.14*r()})`; ctx.lineWidth=1+r()*2.5; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1); ctx.stroke(); } ctx.restore(); }
    if(fx==='flash'&&t<.14){ ctx.fillStyle=`rgba(255,255,255,${(1-t/.14)*.85})`; ctx.fillRect(0,0,540,960); }
    if(fx==='confetti'){ const r=rng(77); for(let i=0;i<46;i++){ const x=r()*540,sp=90+r()*140,y=((r()*1100)+t*sp)%1100-80; ctx.save(); ctx.translate(x+Math.sin(t*3+i)*10,y); ctx.rotate(t*(2+r()*3)+i); ctx.fillStyle=['#ffd24a','#ff5a7a','#4ad0ff','#8aff7a','#ffffff'][i%5]; ctx.fillRect(-5,-3,10,6); ctx.restore(); } } });
  ctx.restore();
}
window.renderFrame=(f)=>{
  const T=Math.min(f/FPS,TOTAL-1e-4); let k=0; for(let i=0;i<SC.length;i++) if(T>=SC[i].t0-1e-6) k=i; const sc=SC[k], t=T-sc.t0, c=mainC;
  c.setTransform(1,0,0,1,0,0); c.globalAlpha=1; c.globalCompositeOperation='source-over';
  const tr=sc.tr||'cut', XT=tr==='whip'?.16:tr==='flash'?.1:tr==='dissolve'?.28:0;
  if(k>0&&XT>0&&t<XT){ const p=t/XT; renderScene(cA,SC[k-1],T,k-1); renderScene(cB,sc,T,k); c.fillStyle='#000'; c.fillRect(0,0,W,H);
    if(tr==='whip'){ const e=p*p*(3-2*p); c.drawImage(PA,-e*W,0); c.drawImage(PB,(1-e)*W,0); }      // 2D-wipe: кадр уезжает за край
    else if(tr==='dissolve'){ c.drawImage(PA,0,0); c.globalAlpha=ss(p); c.drawImage(PB,0,0); c.globalAlpha=1; }
    else { c.drawImage(PA,0,0); c.globalAlpha=p; c.drawImage(PB,0,0); c.globalAlpha=1; c.fillStyle=`rgba(255,255,255,${(1-Math.abs(p-.5)*2)*.7})`; c.fillRect(0,0,W,H); }
  } else renderScene(mainC,sc,T,k);
  drawSubs(c,T,SUBS,SCN.style&&SCN.style.subtitles||{},W,H);
  if(SCN.style&&SCN.style.fadeOut){ const fo=cl((T-(TOTAL-SCN.style.fadeOut))/SCN.style.fadeOut); if(fo>0){ c.fillStyle=`rgba(0,0,0,${ss(fo)})`; c.fillRect(0,0,W,H); } }
  return cv.toDataURL('image/jpeg',.94).split(',')[1];
};
window.READY=true;
