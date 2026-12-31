import D from './data.json';import{create,PATCH,FIN}from'./scene2.js';import{plano,previa}from'./plano.js';
// En la tienda (TEMA) corre dentro de un marco que abre la sección "configurador"; CFG trae precios, existencias y direcciones.
const CFG=window.__CFG||null;let FF=TEMA?null:require('./fotos.json');
const fotos=async()=>FF||(FF=await(await fetch(CFG.fotos)).json());
const $=s=>document.querySelector(s),el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
// Orden de los colores: el del producto en Shopify. En la tienda llega en CFG; esta lista es la del prototipo.
const ORDEN=['Black','Rose Gold','Gold','Tornasol','Silver'],COL=CFG?.colores?[...new Set(CFG.colores)].filter(c=>ORDEN.includes(c)):ORDEN,SW={Silver:'linear-gradient(135deg,#f3f3f3,#a9abae 55%,#dcdddf)',Gold:'linear-gradient(135deg,#f8e2a4,#c9973a 55%,#edca78)','Rose Gold':'linear-gradient(135deg,#f9d8c5,#c98a69 55%,#eebb9f)',Black:'linear-gradient(135deg,#55555a,#101012 55%,#36363a)',Tornasol:'linear-gradient(135deg,#e3d34e,#13c7a8 30%,#1a86dd 60%,#d63fd0)'};
const ZN={fuera:'Por fuera',dentro:'Por dentro',izq:'Esquina izquierda',der:'Esquina derecha'};
const vacio=()=>({tipo:'Texto',texto:'',dib:'cat',cat:null,up:null,upName:'',cancion:'',artista:''});
// Dos piezas posibles. st.mat, st.color, st.talla, st.zona y st.z leen y escriben la pieza activa (st.i).
const nueva=()=>({mat:'Acero',color:'Silver',talla:null,zona:'fuera',z:{fuera:vacio(),dentro:vacio(),izq:vacio(),der:vacio()}});
const PZ=[nueva(),nueva()],st={i:0,paso:0,par:null}; // par: null = sin decidir, 'mismo', 'otro', 'una'
for(const k of['mat','color','talla','zona','z'])Object.defineProperty(st,k,{get:()=>PZ[st.i][k],set:v=>{PZ[st.i][k]=v},enumerable:true});
const libre={color:false,talla:false}; // lo que la persona ya cambió a mano en la segunda
const K=(p=PZ[st.i])=>p.mat=='Plata'?'Plata':p.color,hayPar=()=>st.par=='mismo'||st.par=='otro';
const PASOS=()=>['Material','Talla','Grabado','Par',...(hayPar()?['Segunda']:[]),...(st.par=='otro'?['Su grabado']:[]),'Resumen'];
// Orden de las tallas: el de cada producto en Shopify (acero: Grande primero; plata: Pequeña primero).
const TALLAS=mat=>{const v=D.variants[mat=='Plata'?'Plata':COL[0]],o=CFG?.orden,b=mat=='Plata'?[14,16]:[16,14];return o?b.sort((x,y)=>o.indexOf(String(v[x]))-o.indexOf(String(v[y]))):b},NT={14:'Pequeña',16:'Grande'};
const PRECIO=CFG?.precios||{Acero:56900,Plata:290000},DESC=CFG?.desc??65; // centavos; 65% en la segunda, como el descuento automático de la tienda
const seg=()=>Math.round(PRECIO[PZ[0].mat]*(100-DESC)/100),total=()=>PRECIO[PZ[0].mat]+(hayPar()?seg():0);
const pesos=c=>'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2})+' MXN';
// La segunda sigue a la primera (mismo color, otra talla, mismo grabado) salvo en lo que la persona ya cambió.
// Existencias: sin CFG (prototipo) todo se considera disponible.
const agotada=(mat,color,t)=>!!CFG&&CFG.disp[D.variants[mat=='Plata'?'Plata':color][t]]!==true,sinColor=(mat,c)=>agotada(mat,c,14)&&agotada(mat,c,16);
function revisa(){const a=PZ[0];if(a.talla&&agotada(a.mat,a.color,a.talla))a.talla=null}
function sigue(){const[a,b]=PZ;b.mat=a.mat;if(!libre.color)b.color=a.color;if(!libre.talla)b.talla=a.talla==14?16:14;
 if(b.mat=='Acero'&&sinColor(b.mat,b.color))b.color=COL.find(c=>!sinColor('Acero',c))||b.color;if(agotada(b.mat,b.color,b.talla)&&!agotada(b.mat,b.color,30-b.talla))b.talla=30-b.talla;if(st.par!='otro')b.z=structuredClone(a.z);limpiaSpot(b)}
const imgs={};const img=src=>imgs[src]||(imgs[src]=new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src}));
let sc=null;
// ===== Medición (Analytics de pruebas). Nunca manda lo que la persona escribe ni el nombre de sus archivos. =====
// Todo va marcado con version B y entorno prototipo. Al abrir el archivo desde la computadora (file:) no mide.
const GA='G-VG0XYH53MS',mide=!CFG&&/^http/.test(location.protocol)&&!/[?&]sinmedir/.test(location.search);
window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments)}
if(mide){const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.append(s);gtag('js',new Date());gtag('config',GA,{version_prueba:'B',entorno:'prototipo',debug_mode:true,allow_google_signals:false,allow_ad_personalization_signals:false})}
const medir=(n,p={})=>{if(CFG)return CFG.medir?.(n,p);if(mide)gtag('event','st_'+n,{send_to:GA,version_prueba:'B',entorno:'prototipo',...p})};
const resumenZonas=p=>({zonas:Object.keys(ZN).filter(k=>lleno(p.z[k])).join(',')||'ninguna',tipos:[...new Set(Object.values(p.z).filter(lleno).map(z=>z.tipo=='Dibujo'?(z.dib=='up'?'dibujo propio':'dibujo catalogo'):z.tipo=='Texto'?'texto':'spotify'))].join(',')||'ninguno'});
const EMO=/\p{Extended_Pictographic}|\uFE0F|\u200D/gu;
function lineas(x,t,maxW,big,small){ // prueba 1 línea, luego 2
 const w=(s,f)=>{x.font=`${f}px Nixie`;return x.measureText(s).width};let f=big;while(f>small&&w(t,f)>maxW)f*=.97;if(w(t,f)<=maxW)return{f,l:[t]};
 const p=t.split(' ');let best=[t,''],bd=1e9;for(let i=1;i<p.length;i++){const a=p.slice(0,i).join(' '),b=p.slice(i).join(' '),d=Math.max(w(a,10),w(b,10));if(d<bd){bd=d;best=[a,b]}}
 f=big*.56;const l=best.filter(Boolean);while(f>1&&Math.max(...l.map(s=>w(s,f)))>maxW)f*=.97;return{f,l}}
let turno={};const rec={};
async function recorta(u){if(rec[u])return rec[u];const i=await img(u);if(!i)return null;const s=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,i.width*s|0);c.height=Math.max(1,i.height*s|0);const x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,e=-1,f=-1;
 for(let y=0;y<c.height;y++)for(let q=0;q<c.width;q++){const p=(y*c.width+q)*4;if(d[p+3]>40&&d[p]*.3+d[p+1]*.59+d[p+2]*.11<215){if(q<a)a=q;if(q>e)e=q;if(y<b)b=y;if(y>f)f=y}}
 if(e<a)return rec[u]=c;const o=document.createElement('canvas');o.width=e-a+1;o.height=f-b+1;o.getContext('2d').drawImage(c,-a,-b);return rec[u]=o}
// El grabado se pinta en blanco; el color lo pone la escena (cambia con el barrido del metal).
// Esquinas: alineado hacia la punta, a ~4 mm de ella, como en las piezas reales (el parche termina a 2.5 mm de la punta).
// En el parche de 'izq' la punta queda a la derecha del lienzo; en el de 'der', a la izquierda.
const PUNTA=1.5;
async function trazo(z,k){const c='#fff',esq=k=='izq'||k=='der';let pic=null,own=false;
 if(z.tipo=='Dibujo'){if(z.dib=='cat'&&z.cat!=null)pic=await img(D.icons[z.cat][1]);if(z.dib=='up'&&z.up){pic=await recorta(z.up);own=true}}
 return(x,W,H,mm)=>{let chico=false;x.fillStyle=c;x.textBaseline='middle';const g=PUNTA*mm,der=k=='izq';x.textAlign=esq?(der?'right':'left'):'center';const ax=esq?(der?W-g:g):W/2;
  if(z.tipo=='Texto'){const t=z.texto.replace(/\s+/g,' ').trim();if(!t)return;const r=lineas(x,t,esq?W-g-1.5*mm:Math.min(W-2*mm,(k=='fuera'?58:78)*mm),3.5*mm,2.1*mm);x.font=`${r.f}px Nixie`;x.strokeStyle=c;x.lineWidth=r.f*.018;r.l.forEach((s,i)=>{const y=H/2+(i-(r.l.length-1)/2)*r.f*1.18+r.f*.05;x.fillText(s,ax,y);x.strokeText(s,ax,y)});chico=r.f/mm<1.45}
  if(pic){const h=4.3*mm,s=Math.min(h/pic.height,(esq?13:26)*mm/pic.width),w=pic.width*s,q=pic.height*s,o=document.createElement('canvas');o.width=Math.ceil(w);o.height=Math.ceil(q);const y=o.getContext('2d');y.drawImage(pic,0,0,w,q);
   if(own){const d=y.getImageData(0,0,o.width,o.height);for(let i=0;i<d.data.length;i+=4){const l=(d.data[i]*.3+d.data[i+1]*.59+d.data[i+2]*.11);d.data[i+3]=d.data[i+3]*Math.max(0,Math.min(1,(225-l)/90))}y.putImageData(d,0,0)}
   y.globalCompositeOperation='source-in';y.fillStyle=c;y.fillRect(0,0,o.width,o.height);x.drawImage(o,esq?(der?W-g-w:g):(W-w)/2,(H-q)/2)}
  if(z.tipo=='Código Spotify'&&(z.cancion||z.artista)){const u=mm;let a=W/2-13*u;x.beginPath();x.arc(a,H/2,1.9*u,0,7);x.fill();x.globalCompositeOperation='destination-out';x.lineCap='round';x.lineWidth=.3*u;[2.25,1.62,1].forEach(r=>{x.beginPath();x.arc(a,H/2+1.15*u,r*u,-2.2,-.94);x.stroke()});x.globalCompositeOperation='source-over';
   let h=7;for(let i=0;i<23;i++){h=(h*31+17)%97;const q=(i==0||i==22?.7:.9+h/97*2.9)*u;x.beginPath();x.roundRect(a+(3.3+i*1.02)*u,H/2-q/2,.52*u,q,.26*u);x.fill()}}return chico}}
async function grabar(k,i=st.i){const t0=k+i,my=turno[t0]=(turno[t0]||0)+1,fn=await trazo(PZ[i].z[k],k);if(my!=turno[t0]||!sc)return;let chico=false;sc.engrave(k,(...a)=>{chico=fn(...a)},i);
 const n=$('#chico');if(n&&i==st.i&&st.zona==k)n.hidden=!chico}
const todo=(i=st.i)=>Object.keys(ZN).forEach(k=>grabar(k,i));
const lleno=z=>z.tipo=='Texto'?!!z.texto.trim():z.tipo=='Dibujo'?(z.dib=='cat'?z.cat!=null:!!z.up):!!(z.cancion.trim()&&z.artista.trim());
const dice=z=>!lleno(z)?'Sin grabado':z.tipo=='Texto'?`“${z.texto.trim()}”`:z.tipo=='Dibujo'?(z.dib=='cat'?'Dibujo de catálogo: '+nom(z.cat):'Dibujo propio: '+z.upName):`Spotify: ${z.cancion}, ${z.artista}`;
const nom=i=>D.icons[i][0].replace(/^(Icons|Bold|Line) /,'');
export function props(p=PZ[0],real){const o={},M=D.keys[K(p)];for(const k in ZN){const z=p.z[k],m=M[k],ok=lleno(z);o[m.sel]=ok?z.tipo:'Texto';if(!ok)continue;
 if(z.tipo=='Texto')o[m.text]=z.texto.trim();else if(z.tipo=='Dibujo'){o[m.kind]=z.dib=='cat'?'Dibujo de catálogo':'Dibujo fuera de catálogo';if(z.dib=='cat')o[m.cat]=D.icons[z.cat][0];else o[m.up]=real?z.file:`(archivo) ${z.upName}`}else o[m.spot]=`Spotify+${z.cancion.trim()}+${z.artista.trim()}`}return o}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ===== Versión 2: diseño más cercano a Cartier (pantalla completa, controles abajo, al centro) =====
const ZC={fuera:'Por fuera',dentro:'Por dentro',izq:'Esquina izq.',der:'Esquina der.'};
const radios=(lab,items,cur,fn,cls='')=>{const w=el(`<div class="opts ${cls}" role="radiogroup" aria-label="${lab}"></div>`);items.forEach(([v,t,extra,no])=>{const x=el(`<button role="radio" class="opt" aria-checked="${cur==v}" ${no?'disabled':''}>${t}${no?' · Agotada':''}${extra||''}</button>`);x.onclick=()=>{if(cur!=v)fn(v)};w.append(x)});return w};
// Resumen del par: una columna por pulsera, debajo de cada una. Si el grabado es igual se dice una sola vez.
const valor=z=>{if(!lleno(z))return'<span class="nada">Sin grabado</span>';if(z.tipo!='Dibujo')return esc(z.tipo=='Texto'?`“${z.texto.trim()}”`:`Spotify: ${z.cancion}, ${z.artista}`);
 return z.dib=='up'?`<img class="mini" src="${z.up}" alt=""> Tu dibujo`:`<span class="mini" style="-webkit-mask-image:url(${D.icons[z.cat][1]});mask-image:url(${D.icons[z.cat][1]})"></span> ${esc(nom(z.cat).replace(/^./,c=>c.toUpperCase()))}`};
function comparado(){const w=el('<div class="comp"></div>'),h=el('<div class="dos cab"></div>');PZ.forEach((p,i)=>{const s=el(`<section><h2><span class="pt" style="background:${SW[p.mat=='Plata'?'Silver':p.color]}"></span>${i?'Segunda':'Primera'}</h2><p>${p.mat=='Plata'?'Plata 925':p.color} · ${p.talla} cm</p><p class="pr">${pesos(i?seg():PRECIO[p.mat])}</p><button class="lk" aria-label="Editar la ${i?'segunda':'primera'}">Editar</button></section>`);s.querySelector('button').onclick=()=>{medir('editar',{pieza:i+1});if(!i){st.edita=true;PZ[0].zona=Object.keys(ZN).find(k=>lleno(PZ[0].z[k]))||'fuera'}ir(PASOS().indexOf(i?'Segunda':'Grabado'))};h.append(s)});w.append(h);
 const zs=Object.keys(ZN).filter(k=>PZ.some(p=>lleno(p.z[k]))),igual=zs.every(k=>valor(PZ[0].z[k])==valor(PZ[1].z[k]));
 if(!zs.length)w.append(el('<p class="leyenda">Las dos sin grabado</p>'));else if(igual){const d=el('<dl class="mismo"></dl>');zs.forEach(k=>d.append(el(`<div><dt>${ZN[k]}</dt><dd>${valor(PZ[0].z[k])}</dd></div>`)));w.append(el('<p class="rot tit">Mismo grabado en las dos</p>'),d)}
 else zs.forEach(k=>w.append(el(`<div class="zona"><p class="rot">${ZN[k]}</p><div class="dos">${PZ.map((p,i)=>`<p><span class="oculto">${i?'Segunda':'Primera'}: </span>${valor(p.z[k])}</p>`).join('')}</div></div>`)));return w}
const tr=h=>[...el(`<div>${h}</div>`).childNodes];
const V={
 Material(b){b.h.textContent='Elige tu material';
  b.c.append(radios('Metal',[['Acero','Acero 316L'],['Plata','Plata 925']],st.mat,v=>{st.mat=v;revisa();medir('material',{material:v});limpiaSpot();pinta();aplica()}));
  if(st.mat=='Acero'){const a=el(`<div class="acab"><div class="cols" role="radiogroup" aria-label="Acabado"></div><p class="leyenda">Acabado <i>${st.color}</i></p></div>`);
   COL.forEach(c=>{const y=el(`<button role="radio" class="col" aria-checked="${st.color==c}" aria-label="${c}" title="${c}" ${sinColor('Acero',c)?'disabled':''}><span style="background:${SW[c]}"></span></button>`);y.onclick=()=>{if(st.color==c)return;st.color=c;revisa();medir('color',{color:c});limpiaSpot();pinta();aplica()};a.firstChild.append(y)});b.c.append(a)}
  else b.c.append(el('<p class="leyenda">Plata de ley, para un regalo que se conserva.</p>'))},
 Talla(b){b.h.textContent='Elige tu talla';
  b.c.append(radios('Talla',TALLAS(st.mat).map(v=>[v,`${NT[v]} · ${v} cm`,'',agotada(st.mat,st.color,v)]),st.talla,v=>{st.talla=v;medir('talla',{talla:v+' cm'});pinta();sc?.length(v*10,st.i);todo()}));
  b.c.append(el('<p class="leyenda">Ambas son ajustables.</p>'))},
 Grabado(b){b.h.textContent=st.i?'Graba la segunda':'Graba tu Silvertag';const k=st.zona,z=st.z[k],m=D.keys[K()][k];
  // Recuerda qué pulsera es: la página ya trae un color y una talla marcados y la persona pudo no notarlo.
  if(!st.i&&st.talla){const e=el(`<p class="leyenda elegida"><b>${st.mat=='Plata'?'Plata 925':st.color}</b> · <b>${NT[st.talla]} ${st.talla} cm</b> · <button class="lk" aria-label="Cambiar material, color o talla">Cambiar</button></p>`);e.querySelector('button').onclick=()=>{medir('cambiar');ir(0)};b.c.append(e)}
  b.c.append(radios('Lugar del grabado',Object.keys(ZC).map(q=>[q,ZC[q],lleno(st.z[q])?'<em aria-label="con grabado"></em>':'']),k,v=>{st.zona=v;pinta();sc?.go(v,false,st.i)},'chicas zonas'));
  const op=['Texto','Dibujo'];if(m.spot&&K()=='Black')op.push('Código Spotify');
  const t=el('<div class="tipos" role="radiogroup" aria-label="Tipo de grabado"></div>');op.forEach((o,i)=>{if(i)t.append(el('<span aria-hidden="true">·</span>'));const x=el(`<button role="radio" aria-checked="${z.tipo==o}">${o}</button>`);x.onclick=()=>{z.tipo=o;pinta();grabar(k)};t.append(x)});b.c.append(t);
  if(z.tipo=='Texto'){const f=el(`<div class="campo"><input id="tx" maxlength="${m.max}" placeholder="Escribe tu mensaje" autocomplete="off" aria-label="Tu mensaje"><div class="pie"><span id="chico" hidden>Texto largo: se verá pequeño en la pieza.</span><span id="emo" hidden>Los emojis no se graban. <button class="lk">Elige un dibujo</button></span><span id="cta"></span></div></div>`),a=f.querySelector('input');a.value=z.texto;const n=()=>f.querySelector('#cta').textContent=`${a.value.length} / ${m.max}`;n();
   a.oninput=()=>{const c=a.value.replace(EMO,'');if(c!=a.value){f.querySelector('#emo').hidden=false;a.value=c}z.texto=c;n();grabar(k);marca()};f.querySelector('.lk').onclick=()=>{z.tipo='Dibujo';pinta();grabar(k)};b.c.append(f)}
  if(z.tipo=='Dibujo'){const g=el('<div class="tira" role="radiogroup" aria-label="Dibujos"></div>');
   const up=el(`<label class="subir${z.dib=='up'&&z.up?' on':''}" title="Sube tu propio dibujo (trazo sencillo y oscuro, máx. 10 MB)"><input type="file" accept=".jpg,.jpeg,.png,.webp,.svg" aria-label="Subir mi dibujo">${z.dib=='up'&&z.up?'<b>Tuyo</b>':'<b>+</b>Subir'}</label>`);
   up.querySelector('input').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>10485760)return aviso('La imagen pesa más de 10 MB. Elige una más ligera.');const r=new FileReader;r.onload=async()=>{if(!await img(r.result))return aviso('No pudimos abrir esa imagen. Prueba con JPG o PNG.');z.up=r.result;z.upName=f.name;z.file=f;z.dib='up';pinta();grabar(k);marca()};r.readAsDataURL(f)};g.append(up);
   D.icons.forEach((c,i)=>{const x=el(`<button role="radio" aria-checked="${z.dib=='cat'&&z.cat==i}" aria-label="${esc(nom(i))}" title="${esc(nom(i))}"><span style="-webkit-mask-image:url(${c[1]});mask-image:url(${c[1]})"></span></button>`);x.onclick=()=>{const on=!(z.dib=='cat'&&z.cat==i);z.dib='cat';z.cat=on?i:null;up.classList.remove('on');[...g.querySelectorAll('button')].forEach((y,j)=>y.setAttribute('aria-checked',on&&j==i));grabar(k);marca()};g.append(x)});
   b.c.append(g);b.c.append(el(`<p class="leyenda">${z.dib=='up'&&z.up?'Tu dibujo: '+esc(z.upName)+'. El fondo blanco lo quitamos nosotros.':'Elige un dibujo o sube el tuyo.'}</p>`));
   requestAnimationFrame(()=>{const s=g.querySelector('[aria-checked=true]');if(s)g.scrollLeft=s.offsetLeft-g.clientWidth/2+s.clientWidth/2})}
  if(z.tipo=='Código Spotify'){const f=el('<div class="campo dos"><input id="so" maxlength="90" placeholder="Canción" autocomplete="off" aria-label="Canción"><input id="ar" maxlength="90" placeholder="Artista" autocomplete="off" aria-label="Artista"></div>');[['#so','cancion'],['#ar','artista']].forEach(([q,p])=>{const i=f.querySelector(q);i.value=z[p];i.oninput=()=>{z[p]=i.value;grabar(k);marca()}});b.c.append(f);b.c.append(el('<p class="leyenda">El código que ves es ilustrativo; el real se genera con tu canción.</p>'))}
  grabar(k)},
 // Una decisión a la vez: primero si quiere la segunda; color, talla y grabado solo después de decir que sí.
 Par(b){b.h.textContent='Hazla en par';
  b.c.append(el(`<p class="leyenda">La segunda por <b>${pesos(seg())}</b> en lugar de ${pesos(PRECIO[PZ[0].mat])}</p>`));
  const si=el(`<button class="si">${hayPar()?'Continuar con el par':'Agregar la segunda'}</button>`),no=el('<button class="lk">Solo quiero una</button>');
  si.onclick=()=>{if(!hayPar()){st.par='mismo';medir('par',{opcion:'si'})}ir(PASOS().indexOf('Segunda'))};
  no.onclick=()=>{st.par='una';medir('par',{opcion:'una'});ir(PASOS().indexOf('Resumen'))};b.c.append(si,no)},
 Segunda(b){b.h.textContent='Tu segunda pulsera';const p=PZ[1],a=el('<div class="ajustes"></div>'),fila=(t,...x)=>{const f=el(`<div><span class="rot">${t}</span></div>`),v=el('<div class="val"></div>');v.append(...x);f.append(v);a.append(f)};
  if(p.mat=='Acero'){const w=el('<div class="cols" role="radiogroup" aria-label="Color de la segunda"></div>');COL.forEach(c=>{const y=el(`<button role="radio" class="col" aria-checked="${p.color==c}" aria-label="${c}" title="${c}" ${sinColor('Acero',c)?'disabled':''}><span style="background:${SW[c]}"></span></button>`);y.onclick=()=>{if(p.color==c)return;const q=Object.values(p.z).some(z=>z.tipo=='Código Spotify'&&lleno(z));p.color=c;libre.color=true;medir('segunda',{cambio:'color',color:c});if(q&&c!='Black')aviso('El código Spotify solo se graba en Black. Quedó sin ese grabado en la segunda.');segunda();pinta()};w.append(y)});fila('Color',w)}
  const t=el('<div class="tipos" role="radiogroup" aria-label="Talla de la segunda"></div>');TALLAS(p.mat).map(v=>[v,v+' cm']).forEach(([v,n],i)=>{if(i)t.append(el('<span aria-hidden="true">·</span>'));const x=el(`<button role="radio" aria-checked="${p.talla==v}" ${agotada(p.mat,p.color,v)?'disabled title="Agotada"':''}>${n}</button>`);x.onclick=()=>{if(p.talla==v)return;p.talla=v;libre.talla=true;medir('segunda',{cambio:'talla',talla:v+' cm'});segunda();pinta()};t.append(x)});fila('Talla',t);
  const txt=q=>Object.values(q.z).map(dice).join('|'),hay=Object.values(p.z).some(lleno),igual=txt(p)==txt(PZ[0]);
  const c=el(`<button class="lk">${hay?'Cambiar':'Agregar'}</button>`);c.onclick=()=>{st.par='otro';medir('segunda',{cambio:'grabado'});ir(PASOS().indexOf('Su grabado'))};
  const g=[el(`<span>${!hay?'Sin grabado':igual?'Igual a la primera':'Distinto'}</span>`),c];
  if(st.par=='otro'&&!igual){const m=el('<button class="lk">Usar el mismo</button>');m.onclick=()=>{st.par='mismo';medir('segunda',{cambio:'mismo grabado'});segunda();pinta()};g.push(m)}
  fila('Grabado',...g);b.c.append(a)},
 'Su grabado'(b){V.Grabado(b)},
 Resumen(b){const n=hayPar()?2:1;b.h.textContent=n>1?'Tu par de Silvertags':'Tu Silvertag';
  const w=n>1&&movil()?comparado():el(`<div class="piezas n${n}"></div>`);if(!w.matches('.comp'))PZ.slice(0,n).forEach((p,i)=>{const mt=p.mat=='Plata'?'Plata esterlina 925':'Acero 316L · '+p.color,f=n>1?[]:[['Material',mt],['Talla',p.talla+' cm']];for(const k in ZN)if(n<2||lleno(p.z[k]))f.push([ZN[k],dice(p.z[k])]);if(!f.length)f.push(['Grabado','Sin grabado']);
   const s=el('<section></section>');if(n>1)s.append(...tr(`<h2>${i?'Segunda':'Primera'} <span>${pesos(i?seg():PRECIO[p.mat])}</span></h2><p class="leyenda">${mt} · ${p.talla} cm</p>`));const d=el('<dl class="res"></dl>');f.forEach(([a,c])=>d.append(el(`<div><dt>${a}</dt><dd>${esc(c)}</dd></div>`)));s.append(d);w.append(s)});b.c.append(w);
  const l=el(`<button class="lk">${n>1?'Quitar la segunda':'Agregar una segunda por '+pesos(seg())}</button>`);l.onclick=()=>{if(n>1){st.par='una';medir('par',{opcion:'quitar'});ir(PASOS().length-1)}else{st.par=null;ir(PASOS().indexOf('Par'))}};b.c.append(l);if(CFG)return;
  const p=el('<details><summary>Datos que llegarían al pedido</summary></details>');PZ.slice(0,n).forEach((q,i)=>{if(n>1)p.append(el(`<p>${i?'Segunda':'Primera'} pulsera</p>`));const t=el('<table></table>');t.innerHTML=`<tr><th>Variante</th><td>${D.variants[K(q)][q.talla]}</td></tr>`+Object.entries(props(q)).map(([a,c])=>`<tr><th>${esc(a).replace(/ $/,'␠')}</th><td>${esc(c)}</td></tr>`).join('');p.append(t)});b.c.append(p)}};
// Pone la segunda pulsera al día en la escena; solo redibuja lo que cambió.
let visto={};function segunda(){sigue();if(!sc)return;const p=PZ[1],n=K(p);if(!visto.n){sc.segunda(p.talla*10,n);visto={n,t:p.talla}}
 if(visto.t!=p.talla){sc.length(p.talla*10,1);visto.t=p.talla}if(visto.n!=n){sc.finish(n,1);visto.n=n}todo(1)}
let avT=0;function aviso(t){const a=$('#aviso');a.textContent=t;a.hidden=false;clearTimeout(avT);avT=setTimeout(()=>a.hidden=true,5000)}
function limpiaSpot(p=PZ[st.i]){if(K(p)!='Black')Object.values(p.z).forEach(z=>{if(z.tipo=='Código Spotify')z.tipo='Texto'})}
function marca(){document.querySelectorAll('.zonas .opt').forEach((t,i)=>{const k=Object.keys(ZC)[i],h=lleno(st.z[k]),e=t.querySelector('em');if(h&&!e)t.append(el('<em aria-label="con grabado"></em>'));if(!h&&e)e.remove()})}
function aplica(){sc?.finish(K(),st.i);todo();precio()}
// Carrito: manda las pulseras juntas, con los nombres exactos de Zepto, el dibujo del cliente y las cuatro fotos.
// Usa el fetch de la página (no el del marco) para que Shopify, los píxeles y el cajón del carrito se enteren.
const FOTO={fuera:'Preview',dentro:'Preview1',izq:'Preview2',der:'Preview3'};let ocupado=false;
// Fotos del pedido: se preparan al llegar al resumen y se guardan por color y grabado, para que el botón del carrito no espere.
const listas=new Map;function fotoPedido(p,k){const z={...p.z[k]},id=JSON.stringify([K(p),k,z.tipo,z.texto,z.dib,z.cat,z.upName,z.up?.length,z.up?.slice(-60),z.cancion,z.artista]);if(!listas.has(id)){if(listas.size>24)listas.clear();const n=K(p),h=(async()=>previa(await fotos(),n,k,await trazo(z,k)))();listas.set(id,h);h.catch(()=>listas.delete(id))}return listas.get(id)}
async function prepara(){try{for(const p of PZ.slice(0,hayPar()?2:1))for(const k in FOTO){if(PASOS()[st.paso]!='Resumen'||ocupado)return;await fotoPedido(p,k);await new Promise(r=>setTimeout(r,30))}}catch(e){console.warn('Fotos del pedido:',e.message)}}

async function agregar(){if(ocupado||!CFG)return;ocupado=true;const s=$('#sig');s.disabled=true;s.textContent='Agregando…';const n=hayPar()?2:1;
 const fin=t=>{ocupado=false;s.disabled=false;s.textContent='Agregar al carrito';if(t)aviso(t)};
 try{const V=window.parent,fd=new V.FormData(),suyos=[];
  for(let i=0;i<n;i++){const p=PZ[i],b=`items[${i}]`,pr=(k,v,nom)=>nom?fd.append(`${b}[properties][${k}]`,v,nom):fd.append(`${b}[properties][${k}]`,v);fd.append(b+'[id]',D.variants[K(p)][p.talla]);fd.append(b+'[quantity]','1');
   for(const[k,v]of Object.entries(props(p,true)))if(typeof v=='string')pr(k,v);else{pr(k,v,v.name);suyos.push([i,k])}
   for(const k in FOTO){const f=await fotoPedido(p,k);if(f)pr(FOTO[k],f,`${FOTO[k].toLowerCase()}-${i+1}.jpg`)}
   pr('_pplr_preview','Preview');pr('_experiencia','configurador-v2')}
  const c=new V.AbortController(),t=setTimeout(()=>c.abort(),60000),r=await V.fetch(CFG.agregar,{method:'POST',headers:{Accept:'application/json'},body:fd,signal:c.signal});clearTimeout(t);
  const d=await r.json().catch(()=>({}));if(!r.ok){medir('error',{motivo:'carrito '+r.status});return fin(d.description||'No pudimos agregarla. Intenta de nuevo.')}
  // Shopify puede aceptar la línea y perder el archivo: sin el dibujo no se puede grabar, así que se quita y se avisa.
  if(suyos.some(([i,k])=>!d.items?.[i]?.properties?.[k])){await V.fetch(CFG.actualizar,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({updates:Object.fromEntries((d.items||[]).map(x=>[x.key,0]))})});medir('error',{motivo:'archivo'});return fin('No pudimos guardar tu dibujo. Prueba con otra imagen JPG o PNG.')}
  medir('carrito',{piezas:n,value:total()/100,currency:'MXN'});fin();CFG.listo()
 }catch(e){console.error(e);medir('error',{motivo:'conexion'});fin('No pudimos conectar. Revisa tu internet e intenta de nuevo.')}}
// Precio: el monto anterior sale hacia arriba y el nuevo entra desde abajo, como en Cartier.
function precio(){const t=pesos(total()),p=$('#monto'),c=[...p.children].filter(s=>!s.classList.contains('sale')).pop();if(c&&c.textContent==t)return;if(c){c.classList.add('sale');setTimeout(()=>c.remove(),800)}const s=document.createElement('span');s.textContent=t;if(c)s.className='entra';p.append(s)}
function ahorro(){$('#ahorro').textContent=hayPar()?`Ahorras ${pesos(PRECIO[PZ[0].mat]-seg())}`:''}
// Si el panel de abajo es alto para la ventana, la pulsera se aleja lo justo para no quedar detrás del texto.
const aire=()=>{if(movil())return 1;const h=$('#stage').clientHeight,c=h/2-108,libre=2*Math.min(c,h-$('#panel').offsetHeight-c);return Math.min(2.2,Math.max(1,.46*(h+216)/Math.max(60,libre)))};
// Toma el color y la talla marcados en la página del producto. Devuelve el paso donde conviene abrir.
let deLaPagina=null;function toma(){const v=String(CFG?.variante||''),a=PZ[0];deLaPagina=v;for(const k in D.variants)for(const t of[14,16])if(String(D.variants[k][t])==v){a.mat=k=='Plata'?'Plata':'Acero';if(k!='Plata')a.color=k;a.talla=t;revisa();return a.talla?2:agotada(a.mat,k,30-t)?0:1}return 0}
const avisaAgotada=()=>{if(deLaPagina&&!PZ[0].talla)aviso('Esa combinación está agotada. Elige otra.')};
// 'lado': diseño de computadora (el anterior se ve con ?antes): la composición del teléfono, con la pulsera grande al centro, controles debajo y barra fija.
if(!CFG?.antes&&!/[?&]antes/.test(location.search))document.body.classList.add('lado');
const movil=()=>innerWidth<=900||document.body.classList.contains('lado');
const cam=()=>({Material:'stand',Talla:'stand',Grabado:st.zona,'Su grabado':st.zona,Segunda:'par',Par:'par',Resumen:hayPar()?'par':'full'})[PASOS()[st.paso]];
function pinta(foco){const P=PASOS(),n=P[st.paso],c=$('#ctl');const sx=$('.tira')?.scrollLeft;c.innerHTML='';const h=$('#titulo');V[n]({h,c});if(foco){h.tabIndex=-1;h.focus({preventScroll:true});$('#panel').classList.remove('cambia');void $('#panel').offsetWidth;$('#panel').classList.add('cambia')}else if(sx!=null&&$('.tira'))$('.tira').scrollLeft=sx;
 const nv=$('#pasos');nv.innerHTML='';P.forEach((p,i)=>{if(p=='Su grabado')return;if(i)nv.append(el('<span aria-hidden="true">·</span>'));const x=el(`<button ${i==st.paso||p=='Segunda'&&n=='Su grabado'?'aria-current="step"':''} ${i>st.paso&&!PZ[0].talla&&i>P.indexOf('Talla')||p=='Resumen'&&!st.par&&i>st.paso?'disabled':''}>${p}</button>`);x.onclick=()=>ir(i);nv.append(x)});
 $('#atras').style.visibility=st.paso?'visible':'hidden';$('.fila').classList.toggle('uno',!st.paso);const s=$('#sig');s.textContent=n=='Resumen'?'Agregar al carrito':n=='Grabado'&&st.edita&&hayPar()?'Volver al resumen':'Siguiente';s.disabled=n=='Talla'&&!st.talla||n=='Resumen'&&!CFG;s.style.visibility=n=='Par'?'hidden':'visible';if(n=='Resumen'&&!CFG)aviso('Prototipo: todavía no agrega al carrito.');const e=$('#etq'),ver=movil()&&(n=='Segunda'||n=='Par'&&hayPar());e.hidden=!ver;if(ver)e.innerHTML=PZ.map((p,i)=>`<span>${i?'Segunda':'Primera'}<b>${p.talla} cm</b></span>`).join('');precio();ahorro();c.classList.toggle('alto',n=='Resumen');c.classList.toggle('bajo',n=='Material'||n=='Talla');document.body.style.setProperty('--p',$('#panel').offsetHeight+'px');requestAnimationFrame(()=>c.classList.toggle('corre',c.scrollHeight>c.clientHeight+4))}
function ir(i){const P=PASOS();if(i<0||i>=P.length)return;const de=P[st.paso];
 if(i!=st.paso){if(de=='Grabado'||de=='Su grabado')medir('grabado',{pieza:de=='Su grabado'?2:1,...resumenZonas(PZ[st.i])});medir('paso',{paso:P[i].toLowerCase(),numero:i+1})}st.paso=i;st.i=P[i]=='Su grabado'?1:0;if(P[i]=='Resumen')st.edita=false;if(P[i]=='Par'||hayPar())segunda();if(P[i]=='Su grabado')st.zona='fuera';pinta(true);sc?.go(cam(),false,st.i);
 if(P[i]=='Resumen'){if(CFG)setTimeout(prepara,1600);const[a,b]=PZ,h=hayPar();medir('resumen',{piezas:h?2:1,value:total()/100,currency:'MXN',material:a.mat,color:K(a),talla:a.talla+' cm',...(h?{color_2:K(b),talla_2:b.talla+' cm',par:st.par}:{})})}}
$('#atras').onclick=()=>ir(st.paso-1);$('#sig').onclick=()=>{const P=PASOS(),n=P[st.paso];n=='Resumen'?agregar():ir(n=='Grabado'&&st.edita&&hayPar()?P.length-1:st.paso+1)};$('#cerrar').onclick=()=>{medir('cerrar',{paso:(PASOS()[st.paso]||'').toLowerCase()});CFG?CFG.cerrar():ir(0)};
(async()=>{if(CFG){const x=$('#cerrar');x.classList.add('equis');x.setAttribute('aria-label','Cerrar');x.innerHTML='<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 1l14 14M15 1 1 15"/></svg>';st.paso=toma()}
 const f=new FontFace('Nixie',`url(${D.font})`);document.fonts.add(await f.load());pinta();const respaldo=async()=>{const F=await fotos();if(document.body.classList.contains('listo'))medir('sin3d');document.body.classList.add('sin3d');$('#gl').hidden=true;visto={};sc=plano($('#foto'),F);sc.length((PZ[0].talla||16)*10,0);aplica0();if(hayPar()||PASOS()[st.paso]=='Par')segunda();sc.go(cam(),true,st.i)};
 const aplica0=()=>{sc.finish(K(PZ[0]),0);if(PZ[0].talla)sc.length(PZ[0].talla*10,0);todo(0);precio()};
 // Al volver a abrir: si en la página marcaron otra pulsera, se pone esa y se conserva el grabado.
 if(CFG)CFG.reabre=()=>{if(String(CFG.variante||'')==deLaPagina)return;const spot=Object.values(PZ[0].z).some(z=>z.tipo=='Código Spotify'&&lleno(z)),n=toma();limpiaSpot(PZ[0]);if(spot&&K(PZ[0])!='Black')aviso('El código Spotify solo se graba en Black. Quedó sin ese grabado.');aplica0();ir(st.paso<2||n<2?n:Math.min(st.paso,PASOS().length-1));avisaAgotada()};
 try{if(CFG?.sin3d||/[?&]sin3d/.test(location.search))throw Error('respaldo pedido en la dirección');sc=create($('#gl'),D,{stand:{w:185,ry:3.59,rz:.5,spin:-.9,cam:[0,.55,1]},zoom:1.15,patchSide:0,pad:()=>movil()?0:108,aire,
  // En el teléfono la pulsera se acerca para que el grabado se lea, y el par se ve enlazado.
  libre:()=>innerWidth>900&&movil()?$('#panel').offsetHeight:0,
  // En computadora: misma distancia de cámara que el diseño anterior (hh y hw = medio alto y medio ancho visibles, en mm).
  cerca:()=>!movil()?null:innerWidth>900?{fuera:{w:59,v:.24,l:[-2.5,0,22]},dentro:{w:89.7,l:[0,-3,8],hh:17.6,hw:38},izq:{w:52.9,l:[17,3,-20],hh:13.8,hw:36.5},der:{w:52.9,l:[-17,3,-20],hh:13.8,hw:36.5},stand:{w:185,hh:34,hw:52},full:{w:84,v:.3}}:movil()?{fuera:{w:59,v:.24,l:[-2.5,0,22]},dentro:{w:76,v:.27},izq:{w:56,v:.23},der:{w:56,v:.23},full:{w:84,v:.3}}:null,enlaza:movil,cara:j=>{const z=PZ[j].z;return !lleno(z.fuera)&&Object.values(z).some(lleno)}});sc.go(cam(),true);window.__sc=sc;aplica0();
  $('#gl').addEventListener('webglcontextlost',e=>{e.preventDefault();respaldo()})}catch(e){console.warn('Sin 3D:',e.message);await respaldo()}
 window.__st=st;window.__pz=PZ;window.__props=props;document.body.classList.add('listo');medir('inicio',{paso:PASOS()[st.paso].toLowerCase(),...(PZ[0].talla?{color:K(PZ[0]),talla:PZ[0].talla+' cm'}:{}),vista:document.body.classList.contains('sin3d')?'foto':'3d',carga_ms:Math.round(performance.now())});CFG?.abierto?.();avisaAgotada();CFG?.reabre?.()})();
