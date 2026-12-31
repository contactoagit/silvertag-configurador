// Vista de respaldo cuando el teléfono no puede mostrar el 3D: una foto por acabado y zona,
// con el grabado dibujado encima columna por columna para que siga la curva de la pulsera.
// Tiene los mismos métodos que la escena 3D, así el resto del configurador no cambia.
import{PATCH,FIN}from'./scene2.js';
// Pega el grabado (lienzo g) sobre la foto siguiendo las columnas proyectadas c.
function pega(x,i,c,g,X,Y,W){const A=W*i.height/i.width;x.drawImage(i,X,Y,W,A);if(!c||!g)return;
  const H=g.height,n=c.length-1;
  for(let j=0;j<n;j++){const a=c[j],b=c[j+1],N=6;for(let q=0;q<N;q++){const m=(r,t)=>r+(t-r)*(q/N),e=(r,t)=>r+(t-r)*((q+1)/N),x0=X+m(a[0],b[0])*W,x1=X+e(a[0],b[0])*W,b0=Y+m(a[1],b[1])*A,t0=Y+m(a[3],b[3])*A,t1x=X+m(a[2],b[2])*W;
   const u=(j+q/N)*7/119,du=7/119/N,inv=.053*H,h=H-2*inv;x.save();x.transform((x1-x0)/(du*g.width),(Y+e(a[3],b[3])*A-t0)/(du*g.width),(x0-t1x)/h,(b0-t0)/h,t1x,t0);x.drawImage(g,u*g.width,inv,du*g.width+1,h,0,0,du*g.width+1,h);x.restore()}}}
// 1536 px bastan para una foto de 1000 px; con el tamaño completo cada foto tardaba más de un segundo.
const lienzo=(k,fn,n)=>{const c=document.createElement('canvas');c.width=Math.min(1536,PATCH[k].px);c.height=Math.round(c.width*6/PATCH[k].w);const y=c.getContext('2d');fn(y,c.width,c.height,c.width/PATCH[k].w);y.globalCompositeOperation='source-in';y.fillStyle=FIN[n].e;y.fillRect(0,0,c.width,c.height);return c};
// Foto cuadrada de una zona, con fondo blanco, para mandarla con el pedido (como las "Preview" de Zepto).
export async function previa(F,n,k,fn){const i=new Image;i.src=F.fotos[n][k];await i.decode();const c=document.createElement('canvas');c.width=c.height=1000;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1000,1000);x.imageSmoothingQuality='high';pega(x,i,F.proy[k],lienzo(k,fn,n),0,500-500*i.height/i.width,1000);return new Promise(r=>c.toBlob(r,'image/jpeg',.9))}
export function plano(cv,F){const x=cv.getContext('2d'),PZ=[],im={};let vista='stand',foco=0,raf=0;
 const nueva=()=>({n:'Silver',L:160,g:{}});PZ.push(nueva());
 const foto=(n,k)=>{const u=F.fotos[n][k];if(!im[u]){const i=im[u]=new Image;i.onload=pide;i.src=u}return im[u]};
 const pide=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(pinta)};
 function pieza(p,k,X,Y,W){const i=foto(p.n,k);if(i.complete&&i.width)pega(x,i,F.proy[k],p.g[k],X,Y,W)}
 function pinta(){const r=Math.min(devicePixelRatio||1,2),b=cv.parentElement.getBoundingClientRect(),ancha=innerWidth>900,W=b.width,H=b.height-(ancha?document.querySelector('#panel').offsetHeight:0);cv.width=b.width*r;cv.height=b.height*r;x.setTransform(r,0,0,r,0,0);x.imageSmoothingQuality='high';
  const R=F.alto/F.ancho,caja=(w,h)=>Math.min(w,h/R);
  if(vista=='par'&&PZ[1]){const lado=W/H>1.1,w=lado?caja(W*.48,H):caja(W,H*.5);PZ.forEach((p,i)=>{const e=p.L<160?.89:1;lado?pieza(p,'fuera',W/2+(i?0:-w)+w*(1-e)/2,(H-w*R)/2+w*R*(1-e)/2,w*e):pieza(p,'fuera',(W-w*e)/2,H/2+(i?0:-w*R)+w*R*(1-e)/2,w*e)});return}
  const k=vista=='par'||vista=='full'?'fuera':vista,w=caja(W,H);pieza(PZ[Math.min(foco,PZ.length-1)],k,(W-w)/2,(H-w*R)/2,w)}
 new ResizeObserver(pide).observe(cv.parentElement);
 return{go(k,_,i=foco){vista=k;foco=i;pide()},length(L,i=0){PZ[i].L=L;pide()},finish(n,i=0){PZ[i].n=n;for(const k in PZ[i].g)tinta(PZ[i],k);pide()},
  engrave(k,fn,i=0){const p=PZ[i],c=p.g[k]||(p.g[k]=document.createElement('canvas'));c.width=PATCH[k].px;c.height=Math.round(c.width*6/PATCH[k].w);fn(c.getContext('2d'),c.width,c.height,c.width/PATCH[k].w);tinta(p,k);pide()},
  segunda(L,n){if(!PZ[1]){PZ.push(nueva());PZ[1].L=L;PZ[1].n=n;pide()}}};
 function tinta(p,k){const c=p.g[k],y=c.getContext('2d');y.save();y.globalCompositeOperation='source-in';y.fillStyle=FIN[p.n].e;y.fillRect(0,0,c.width,c.height);y.restore()}}
