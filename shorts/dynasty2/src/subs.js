// Субтитры-караоке: слова из config/lyrics.json; пропетые — белые, текущее подсвечено, остальные приглушены.
import {cl,ss} from './util.js';
export function drawSubs(ctx,T,LY,W,H){
  const L=LY.lines; let li=-1; for(let i=0;i<L.length;i++){ if(T>=L[i].s-.08&&T<=L[i].e+.35&&(i===L.length-1||T<L[i+1].s-.05)) li=i; } if(li<0) return;
  const g=ctx.createLinearGradient(0,H*.6,0,H*.94); g.addColorStop(0,'rgba(8,2,20,0)'); g.addColorStop(.6,'rgba(8,2,20,.4)'); g.addColorStop(1,'rgba(8,2,20,.55)'); ctx.fillStyle=g; ctx.fillRect(0,H*.6,W,H*.36);
  const ln=L[li]; let fs=Math.round(W*.074); const font=s=>`800 ${s}px Inter, "DejaVu Sans", sans-serif`; ctx.save(); ctx.font=font(fs);
  const cz=t=>LY.censor?t.replace(/(х)у(й)/gi,'$1*$2'):t; const all=ln.words.map(w=>({...w,t:cz(w.t)})), wOf=ws=>ws.reduce((x,w)=>x+ctx.measureText(w.t+' ').width,0), maxW=W*.9; let rows=[all];
  if(wOf(all)>maxW){ rows=[]; let cur=[]; all.forEach(w=>{ if(cur.length&&wOf([...cur,w])>maxW*.82){ rows.push(cur); cur=[]; } cur.push(w); }); if(cur.length) rows.push(cur); }
  while(rows.some(r=>wOf(r)>maxW)&&fs>20){ fs-=2; ctx.font=font(fs); }
  const lh=fs*1.22, y0=H*.8-(rows.length-1)*lh/2, a=ss((T-(ln.s-.08))/.1)*(1-ss((T-(ln.e+.15))/.2)); ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.textAlign='center';
  rows.forEach((row,ri)=>{ const ws=row.map(w=>ctx.measureText(w.t+' ').width), tot=ws.reduce((x,y)=>x+y,0); let x=(W-tot)/2; const y=y0+ri*lh;
    row.forEach((w,wi)=>{ const sung=T>=w.s, cur=T>=w.s&&T<w.e+.05, pop=cur?1+.1*(1-cl((T-w.s)/.18)):1; ctx.save(); ctx.translate(x+ws[wi]/2,y); ctx.scale(pop,pop); ctx.globalAlpha=a*(sung?1:.5);
      ctx.shadowColor='rgba(0,0,0,.7)'; ctx.shadowBlur=fs*.25; ctx.strokeStyle='rgba(0,0,0,.92)'; ctx.lineWidth=fs*.2; ctx.strokeText(w.t,0,0); ctx.shadowBlur=0; ctx.fillStyle=sung?(cur?'#fff3a0':'#ffffff'):'#c9c4dc'; ctx.fillText(w.t,0,0); ctx.restore(); x+=ws[wi]; }); });
  ctx.restore();
}
