// Субтитры: слова плавно появляются в такт речи (mode:"reveal") или подсвечиваются (mode:"karaoke").
// Текст берётся только из config/script.json. Затемнение под текстом и контур — для читаемости; зона строго в нижней трети кадра.
import {cl,ss} from './util.js';
export function drawSubs(ctx,T,SUBS,opt,W,H){
  let li=-1; for(let i=0;i<SUBS.length;i++){ if(T>=SUBS[i].s-.1&&T<=SUBS[i].e+.45&&(i===SUBS.length-1||T<SUBS[i+1].s-.05)) li=i; } if(li<0) return;
  const ln=SUBS[li], mode=opt.mode||'reveal', yc=(opt.y??.8)*H;
  let fs=Math.round(W*(opt.size||.072)); const font=s=>`800 ${s}px Inter, "DejaVu Sans", sans-serif`; ctx.save(); ctx.font=font(fs);
  const all=ln.words, wOf=ws=>ws.reduce((x,w)=>x+ctx.measureText(w.t+' ').width,0), maxW=W*.88; let rows=[all];
  if(wOf(all)>maxW){ rows=[]; let cur=[]; all.forEach(w=>{ if(cur.length&&wOf([...cur,w])>maxW*.8){ rows.push(cur); cur=[]; } cur.push(w); }); if(cur.length) rows.push(cur); }
  while(rows.some(r=>wOf(r)>maxW)&&fs>20){ fs-=2; ctx.font=font(fs); }
  const lh=fs*1.22, y0=yc-(rows.length-1)*lh/2, outA=1-ss((T-(ln.e+.2))/.25); ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.textAlign='center';
  { const wmax=Math.max(...rows.map(wOf)); ctx.save(); ctx.globalAlpha=outA*Math.min(1,ss((T-(ln.s-.1))/.1)); ctx.fillStyle='rgba(18,12,36,.55)'; ctx.beginPath(); ctx.roundRect((W-wmax)/2-fs*.5,y0-lh*.62,wmax+fs,lh*rows.length+fs*.1,fs*.35); ctx.fill(); ctx.restore(); }
  rows.forEach((row,ri)=>{ const ws=row.map(w=>ctx.measureText(w.t+' ').width), tot=ws.reduce((x,y)=>x+y,0); let x=(W-tot)/2; const y=y0+ri*lh;
    row.forEach((w,wi)=>{ const sung=T>=w.s, cur=T>=w.s&&T<w.e+.05, k=ss((T-w.s)/.14), pop=cur?1+.08*(1-cl((T-w.s)/.18)):1; ctx.save(); ctx.translate(x+ws[wi]/2,y+(mode==='reveal'?(1-k)*8:0)); ctx.scale(pop,pop);
      ctx.globalAlpha=outA*(mode==='reveal'?k:(sung?1:.5)); if(ctx.globalAlpha>0){ ctx.strokeStyle='rgba(0,0,0,.92)'; ctx.lineWidth=fs*.2; ctx.strokeText(w.t,0,0); ctx.fillStyle=(cur&&mode==='karaoke')?'#fff3a0':'#ffffff'; ctx.fillText(w.t,0,0); } ctx.restore(); x+=ws[wi]; }); });
  ctx.restore();
}
