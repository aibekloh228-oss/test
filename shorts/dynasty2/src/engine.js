// Движок: читает config/storyboard.json + config/lyrics.json, считает тайминги сцен от строк текста,
// рисует кадр (сцена → переход → пост-обработка → субтитры) и отдаёт JPEG.
import {S,mix,cl,ss,eo,rng,layer} from './util.js';
import {drawChar} from './art.js';
import {BG,PROP} from './bg.js';
import {drawSubs} from './subs.js';

const P=new URLSearchParams(location.search), W=+(P.get('w')||1080), H=+(P.get('h')||1920), K=W/540;
const SB=await (await fetch('config/storyboard.json')).json();
const SJ=await (await fetch('config/subtitles.json')).json();
// слова строки получают время пропорционально длине (в пределах start..end из конфига)
const LY={beat:SJ.audio.beat,dur:SJ.audio.dur,censor:!!(SJ.options&&SJ.options.censor),lines:SJ.lines.map(l=>{ const ws=l.text.trim().split(/\s+/), wt=ws.map(w=>w.length+1), sum=wt.reduce((x,y)=>x+y,0); let acc=l.start;
  const words=ws.map((w,i)=>{ const d=(l.end-l.start)*wt[i]/sum, o={t:w,s:acc,e:acc+d}; acc+=d; return o; }); return {s:l.start,e:l.end,words,text:l.text}; })};
const BEAT=LY.beat, TOTAL=LY.dur; window.TOTAL=TOTAL; S.W=W; S.H=H; S.BEAT=BEAT;
const cv=document.createElement('canvas'); cv.width=W; cv.height=H; document.body.appendChild(cv);
const mainC=cv.getContext('2d',{willReadFrequently:true}), A=layer(W,H), B=layer(W,H), cA=A.getContext('2d'), cB=B.getContext('2d');

// ---- тайминги: сцена привязана к строке текста (доля её длительности)
const L=LY.lines, ls=(i)=>i===0?0:L[i].s, le=(i)=>i+1<L.length?L[i+1].s:TOTAL;
const SC=SB.scenes.map(s=>({...s,t0:ls(s.line)+(le(s.line)-ls(s.line))*s.from,t1:ls(s.line)+(le(s.line)-ls(s.line))*s.to}));
SC.sort((a,b)=>a.t0-b.t0); SC[0].t0=0; SC[SC.length-1].t1=TOTAL; for(let i=0;i<SC.length-1;i++) SC[i].t1=SC[i+1].t0;
window.SCENES=SC.map(s=>({t0:+s.t0.toFixed(2),t1:+s.t1.toFixed(2),line:s.line,note:s.note}));

function camera(cam,u,t,seed){ let z=1,x=0,y=0,rot=0,a=cam.amt; const sg=seed%2?-1:1;
  switch(cam.move){ case 'push': z=1+a*u; break; case 'pull': z=1+a*(1-u); break; case 'panL': x=-a*100*u; z=1.1; break; case 'panR': x=a*100*u; z=1.1; break;
    case 'dutch': rot=(.07-.03*u)*sg; z=1.08+a*u; break; case 'shake': z=1.07; x=Math.sin(t*61)*5*a; y=Math.cos(t*53)*4*a; break;
    case 'punch': z=1+.3*Math.exp(-t*7)+a*u; break; case 'rise': y=60-120*u; z=1.06; break; case 'orbit': rot=(-.05+.1*u)*sg; x=-40*u*sg; z=1.1; break; }
  x+=Math.sin(t*1.3)*2.2; y+=Math.cos(t*1.1)*2.2; return {z,x,y,rot};
}
function mouthOf(m,t){ if(m==='sing') return .3+.6*Math.abs(Math.sin(t*Math.PI/BEAT*1.0)); if(m==='beat') return .6*Math.abs(Math.sin(t*Math.PI/BEAT)); return m||0; }
function renderScene(ctx,sc,T,idx){
  const t=Math.max(0,T-sc.t0), dur=sc.t1-sc.t0, u=cl(t/dur); S.c=ctx; ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,W,H);
  S.T=t; S.BP=Math.exp(-((T%BEAT)/BEAT)*5); const cm=camera(sc.camera,u,t,idx); S.camx=(cm.x||0)*2;
  ctx.save(); ctx.scale(K,K); ctx.beginPath(); ctx.rect(0,0,540,960); ctx.clip();
  const pz=cm.z*(1+.016*S.BP); ctx.translate(270+cm.x*.5,540+cm.y); ctx.rotate(cm.rot); ctx.scale(pz,pz); ctx.translate(-270,-540); ctx.lineJoin='round';
  BG[sc.bg]({...sc.bgp,u});
  const pr=(z)=>sc.props.filter(p=>(p.z||0)<0===z).forEach(p=>PROP[p.type]({...p,u}));
  pr(true);
  sc.cast.forEach(c=>drawChar(c.id,c.pose,{...c,mouth:mouthOf(c.mouth,t),t:T+idx*.37}));
  pr(false);
  sc.fx.forEach(fx=>{ if(fx==='speed'){ const r=rng(31); ctx.save(); ctx.translate(270,500); for(let i=0;i<46;i++){ const a=r()*6.3,r0=190+r()*80,r1=r0+110+r()*320; ctx.strokeStyle=`rgba(255,255,255,${.12+.2*r()*(.5+S.BP)})`; ctx.lineWidth=1+r()*3; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1); ctx.stroke(); } ctx.restore(); }
    if(fx==='flash'&&t<.14){ ctx.fillStyle=`rgba(255,255,255,${(1-t/.14)*.9})`; ctx.fillRect(0,0,540,960); }
    if(fx.startsWith('title:')&&t<1.4){ const txt=fx.slice(6),a=ss(t/.1)*(1-ss((t-1.0)/.3)); ctx.save(); ctx.translate(270,330); ctx.rotate(-.07); const sz=.85+.15*ss(t/.2); ctx.scale(sz,sz); ctx.globalAlpha=a; ctx.fillStyle='#ff4a6a'; ctx.strokeStyle='#fff'; ctx.lineWidth=6; ctx.beginPath(); ctx.roundRect(-205,-54,410,108,22); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff'; ctx.font='900 66px Inter, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt,0,4); ctx.restore(); } });
  ctx.restore();
}
// ---- пост-обработка
const grain=(()=>{ const g=layer(256,256),x=g.getContext('2d'),im=x.createImageData(256,256); for(let i=0;i<65536;i++){ const v=128+(Math.random()-.5)*110; im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v; im.data[i*4+3]=255; } x.putImageData(im,0,0); return g; })();
const small=layer(Math.round(W/8),Math.round(H/8)), sc2=small.getContext('2d');
function post(ctx,ch){
  sc2.drawImage(cv,0,0,small.width,small.height); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.3; ctx.filter='blur(6px) brightness(1.15)'; ctx.drawImage(small,0,0,W,H); ctx.filter='none'; ctx.restore();
  if(ch>.04){ const im=ctx.getImageData(0,0,W,H),d=im.data,sh=Math.round(ch*14)*4,cp=new Uint8ClampedArray(d); for(let y=0;y<H;y++){ const row=y*W*4; for(let x=sh/4;x<W-sh/4;x++){ const i=row+x*4; d[i]=cp[i+sh]; d[i+2]=cp[i-sh+2]; } } ctx.putImageData(im,0,0); }
  ctx.save(); ctx.globalCompositeOperation='overlay'; ctx.globalAlpha=.1; ctx.fillStyle=ctx.createPattern(grain,'repeat'); ctx.translate(Math.random()*128,Math.random()*128); ctx.fillRect(-128,-128,W+256,H+256); ctx.restore();
  const g=ctx.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.8); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(6,2,16,.5)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
}
window.renderFrame=(f)=>{
  const T=Math.min(f/SB.fps,TOTAL-1e-4); let k=0; for(let i=0;i<SC.length;i++) if(T>=SC[i].t0-1e-6) k=i; const sc=SC[k], t=T-sc.t0;
  const c=mainC; c.setTransform(1,0,0,1,0,0); c.globalAlpha=1; c.globalCompositeOperation='source-over';
  const XT=sc.tr==='whip'?.18:sc.tr==='flash'?.1:0; let ch=0;
  if(k>0&&XT>0&&t<XT){ const p=t/XT; renderScene(cA,SC[k-1],T,k-1); renderScene(cB,sc,T,k); c.fillStyle='#000'; c.fillRect(0,0,W,H);
    if(sc.tr==='whip'){ const e=p*p*(3-2*p),N=9; for(let q=0;q<N;q++){ const off=(q/(N-1)-.5)*W*.32*Math.sin(Math.PI*p+.2); c.globalAlpha=(1-e)/N*1.6; c.drawImage(A,-e*W*.9+off,0); c.globalAlpha=e/N*1.6; c.drawImage(B,(1-e)*W*.9+off,0); } c.globalAlpha=1; ch=.9; }
    else { c.drawImage(A,0,0); c.globalAlpha=p; c.drawImage(B,0,0); c.globalAlpha=1; c.fillStyle=`rgba(255,255,255,${(1-Math.abs(p-.5)*2)*.8})`; c.fillRect(0,0,W,H); ch=.6; }
  } else { renderScene(mainC,sc,T,k); ch=Math.exp(-((T%BEAT)/BEAT)*9)*.3; }
  post(c,ch); drawSubs(c,T,LY,W,H);
  const fl=cl((T-(TOTAL-.5))/.4); if(fl>0){ c.fillStyle=`rgba(255,240,255,${ss(fl)*.85})`; c.fillRect(0,0,W,H); }
  return cv.toDataURL('image/jpeg',.94).split(',')[1];
};
window.READY=true;
