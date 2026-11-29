// Субтитры: одна фраза за раз, максимум 2 ряда, без плашки — чистый шрифт с контуром и тенью внизу кадра.
// Слова плавно появляются строго по таймингам реплики из config/script.json (старая фраза полностью гаснет до новой).
import {cl,ss} from './util.js';
export function drawSubs(ctx,T,SUBS,opt,W,H){
  let li=-1; for(let i=0;i<SUBS.length;i++){ if(T>=SUBS[i].s-.08&&T<=SUBS[i].e+.35&&(i===SUBS.length-1||T<SUBS[i+1].s-.12)) li=i; } if(li<0) return;
  const ln=SUBS[li], yc=(opt.y??.885)*H; let fs=Math.round(W*(opt.size||.064)); const font=s=>`800 ${s}px Inter, "DejaVu Sans", sans-serif`; ctx.save(); ctx.font=font(fs);
  const all=ln.words, wOf=ws=>ws.reduce((x,w)=>x+ctx.measureText(w.t+' ').width,0), maxW=W*.9;
  const split=(sz)=>{ ctx.font=font(sz); if(wOf(all)<=maxW) return [all]; let best=[all]; let bd=1e9; for(let i=1;i<all.length;i++){ const a=all.slice(0,i), b=all.slice(i), d=Math.abs(wOf(a)-wOf(b)); if(wOf(a)<=maxW&&wOf(b)<=maxW&&d<bd){ bd=d; best=[a,b]; } } return best; };
  let rows=split(fs); while((rows.length===1&&wOf(all)>maxW||rows.some(r=>wOf(r)>maxW))&&fs>24){ fs-=2; rows=split(fs); } ctx.font=font(fs);
  const lh=fs*1.18, y0=yc-(rows.length-1)*lh/2, outA=1-ss((T-(ln.e+.12))/.22); ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.textAlign='center';
  rows.forEach((row,ri)=>{ const ws=row.map(w=>ctx.measureText(w.t+' ').width), tot=ws.reduce((x,y)=>x+y,0); let x=(W-tot)/2; const y=y0+ri*lh;
    row.forEach((w,wi)=>{ const k=ss((T-w.s)/.12), a=outA*k; if(a>.01){ ctx.save(); ctx.translate(x+ws[wi]/2,y+(1-k)*6); ctx.globalAlpha=a; ctx.lineWidth=fs*.2; ctx.strokeStyle='rgba(10,6,22,.95)'; ctx.strokeText(w.t,0,0); ctx.fillStyle='#fff'; ctx.fillText(w.t,0,0); ctx.restore(); } x+=ws[wi]; }); });
  ctx.restore();
}
