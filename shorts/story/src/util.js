// Общие утилиты: математика, ГСЧ, контекст рисования, свечение
export const mix=(a,b,t)=>a+(b-a)*t, cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ss=t=>{t=cl(t);return t*t*(3-2*t)};
export const eo=t=>1-Math.pow(1-cl(t),3), ei=t=>Math.pow(cl(t),3);
export function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const OUT='#120f1a';
// глобальное состояние кадра (задаёт engine)
export const S={c:null,T:0,t:0,BP:0,BEAT:.395,W:1080,H:1920,DW:540,DH:960};
// Строго 2D: «градиент» = несколько плоских полос (постеризация), без плавных переходов
export const gradV=(y0,y1,st)=>{const g=S.c.createLinearGradient(0,y0,0,y1);const N=4;const cols=[];const at=p=>{let a=st[0],b=st[st.length-1];for(let i=0;i<st.length-1;i++){if(p>=st[i][0]&&p<=st[i+1][0]){a=st[i];b=st[i+1];break;}}const k=(p-a[0])/Math.max(1e-6,b[0]-a[0]);return mixHex(a[1],b[1],k);};
  for(let i=0;i<N;i++){const col=at((i+.5)/N);g.addColorStop(i/N,col);g.addColorStop((i+1)/N-1e-4,col);}return g;};
function hexRGB(h){if(h[0]==='#'){if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}const m=h.match(/[\d.]+/g).map(Number);return[m[0],m[1],m[2]];}
function mixHex(a,b,k){const A=hexRGB(a),B=hexRGB(b);return`rgb(${Math.round(A[0]+(B[0]-A[0])*k)},${Math.round(A[1]+(B[1]-A[1])*k)},${Math.round(A[2]+(B[2]-A[2])*k)})`;}
// плоский «ореол»: 3 жёстких кольца вместо размытого свечения
export function glow(x,y,r,col,a){const c=S.c;[[1,.35],[.66,.55],[.34,.8]].forEach(([k,m])=>{c.fillStyle=col.replace('A',(a*m*.5).toFixed(3));c.beginPath();c.arc(x,y,r*k,0,6.3);c.fill();});}
export function tapered(c,x0,y0,x1,y1,w0,w1,fill,line=OUT,lw=4){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;c.fillStyle=fill;c.strokeStyle=line;c.lineWidth=lw;c.lineJoin='round';c.beginPath();c.moveTo(x0+nx*w0/2,y0+ny*w0/2);c.lineTo(x1+nx*w1/2,y1+ny*w1/2);c.arc(x1,y1,w1/2,Math.atan2(ny,nx),Math.atan2(-ny,-nx),false);c.lineTo(x0-nx*w0/2,y0-ny*w0/2);c.arc(x0,y0,w0/2,Math.atan2(-ny,-nx),Math.atan2(ny,nx),false);c.closePath();c.fill();c.stroke();}
export function layer(w,h){const o=document.createElement('canvas');o.width=w;o.height=h;return o;}
