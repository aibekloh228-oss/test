// Общие утилиты: математика, ГСЧ, контекст рисования, свечение
export const mix=(a,b,t)=>a+(b-a)*t, cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ss=t=>{t=cl(t);return t*t*(3-2*t)};
export const eo=t=>1-Math.pow(1-cl(t),3), ei=t=>Math.pow(cl(t),3);
export function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const OUT='#120f1a';
// глобальное состояние кадра (задаёт engine)
export const S={c:null,T:0,t:0,BP:0,BEAT:.395,W:1080,H:1920,DW:540,DH:960};
export const gradV=(y0,y1,st)=>{const g=S.c.createLinearGradient(0,y0,0,y1);st.forEach(([p,col])=>g.addColorStop(p,col));return g;};
export function glow(x,y,r,col,a){const c=S.c,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col.replace('A',a));g.addColorStop(1,col.replace('A',0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.3);c.fill();}
export function tapered(c,x0,y0,x1,y1,w0,w1,fill,line=OUT,lw=4){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;c.fillStyle=fill;c.strokeStyle=line;c.lineWidth=lw;c.lineJoin='round';c.beginPath();c.moveTo(x0+nx*w0/2,y0+ny*w0/2);c.lineTo(x1+nx*w1/2,y1+ny*w1/2);c.arc(x1,y1,w1/2,Math.atan2(ny,nx),Math.atan2(-ny,-nx),false);c.lineTo(x0-nx*w0/2,y0-ny*w0/2);c.arc(x0,y0,w0/2,Math.atan2(-ny,-nx),Math.atan2(ny,nx),false);c.closePath();c.fill();c.stroke();}
export function layer(w,h){const o=document.createElement('canvas');o.width=w;o.height=h;return o;}
