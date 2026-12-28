import D from './data.json';import{create,PATCH,FIN}from'./scene.js';
const $=s=>document.querySelector(s),el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
const COL=['Silver','Gold','Rose Gold','Black','Tornasol'],SW={Silver:'linear-gradient(135deg,#f3f3f3,#a9abae 55%,#dcdddf)',Gold:'linear-gradient(135deg,#f8e2a4,#c9973a 55%,#edca78)','Rose Gold':'linear-gradient(135deg,#f9d8c5,#c98a69 55%,#eebb9f)',Black:'linear-gradient(135deg,#55555a,#101012 55%,#36363a)',Tornasol:'linear-gradient(135deg,#e3d34e,#13c7a8 30%,#1a86dd 60%,#d63fd0)'};
const ZN={fuera:'Por fuera',dentro:'Por dentro',izq:'Esquina izquierda',der:'Esquina derecha'};
const vacio=()=>({tipo:'Texto',texto:'',dib:'cat',cat:null,up:null,upName:'',cancion:'',artista:''});
const st={mat:'Acero',color:'Silver',talla:null,zona:'fuera',paso:0,z:{fuera:vacio(),dentro:vacio(),izq:vacio(),der:vacio()}};
const K=()=>st.mat=='Plata'?'Plata':st.color,PASOS=()=>['Material','Talla','Grabado','Resumen'];let abre=false;
const imgs={};const img=src=>imgs[src]||(imgs[src]=new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src}));
let sc=null;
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
async function grabar(k){const z=st.z[k],my=turno[k]=(turno[k]||0)+1,c='#fff',esq=k=='izq'||k=='der';let pic=null,own=false;
 if(z.tipo=='Dibujo'){if(z.dib=='cat'&&z.cat!=null)pic=await img(D.icons[z.cat][1]);if(z.dib=='up'&&z.up){pic=await recorta(z.up);own=true}}
 if(my!=turno[k]||!sc)return;let chico=false;
 sc.engrave(k,(x,W,H,mm)=>{x.fillStyle=c;x.textBaseline='middle';const g=PUNTA*mm,der=k=='izq';x.textAlign=esq?(der?'right':'left'):'center';const ax=esq?(der?W-g:g):W/2;
  if(z.tipo=='Texto'){const t=z.texto.replace(/\s+/g,' ').trim();if(!t)return;const r=lineas(x,t,esq?W-g-1.5*mm:Math.min(W-2*mm,(k=='fuera'?58:78)*mm),3.5*mm,2.1*mm);x.font=`${r.f}px Nixie`;x.strokeStyle=c;x.lineWidth=r.f*.018;r.l.forEach((s,i)=>{const y=H/2+(i-(r.l.length-1)/2)*r.f*1.18+r.f*.05;x.fillText(s,ax,y);x.strokeText(s,ax,y)});chico=r.f/mm<1.45}
  if(pic){const h=4.3*mm,s=Math.min(h/pic.height,(esq?13:26)*mm/pic.width),w=pic.width*s,q=pic.height*s,o=document.createElement('canvas');o.width=Math.ceil(w);o.height=Math.ceil(q);const y=o.getContext('2d');y.drawImage(pic,0,0,w,q);
   if(own){const d=y.getImageData(0,0,o.width,o.height);for(let i=0;i<d.data.length;i+=4){const l=(d.data[i]*.3+d.data[i+1]*.59+d.data[i+2]*.11);d.data[i+3]=d.data[i+3]*Math.max(0,Math.min(1,(225-l)/90))}y.putImageData(d,0,0)}
   y.globalCompositeOperation='source-in';y.fillStyle=c;y.fillRect(0,0,o.width,o.height);x.drawImage(o,esq?(der?W-g-w:g):(W-w)/2,(H-q)/2)}
  if(z.tipo=='Código Spotify'&&(z.cancion||z.artista)){const u=mm;let a=W/2-13*u;x.beginPath();x.arc(a,H/2,1.9*u,0,7);x.fill();x.globalCompositeOperation='destination-out';x.lineCap='round';x.lineWidth=.3*u;[2.25,1.62,1].forEach(r=>{x.beginPath();x.arc(a,H/2+1.15*u,r*u,-2.2,-.94);x.stroke()});x.globalCompositeOperation='source-over';
   let h=7;for(let i=0;i<23;i++){h=(h*31+17)%97;const q=(i==0||i==22?.7:.9+h/97*2.9)*u;x.beginPath();x.roundRect(a+(3.3+i*1.02)*u,H/2-q/2,.52*u,q,.26*u);x.fill()}}});
 const n=$('#chico');if(n&&st.zona==k)n.hidden=!chico}
const todo=()=>Object.keys(ZN).forEach(grabar);
const lleno=z=>z.tipo=='Texto'?!!z.texto.trim():z.tipo=='Dibujo'?(z.dib=='cat'?z.cat!=null:!!z.up):!!(z.cancion.trim()&&z.artista.trim());
const dice=z=>!lleno(z)?'Sin grabado':z.tipo=='Texto'?`“${z.texto.trim()}”`:z.tipo=='Dibujo'?(z.dib=='cat'?'Dibujo de catálogo: '+nom(z.cat):'Dibujo propio: '+z.upName):`Spotify: ${z.cancion}, ${z.artista}`;
const nom=i=>D.icons[i][0].replace(/^(Icons|Bold|Line) /,'');
export function props(){const o={},M=D.keys[K()];for(const k in ZN){const z=st.z[k],m=M[k],ok=lleno(z);o[m.sel]=ok?z.tipo:'Texto';if(!ok)continue;
 if(z.tipo=='Texto')o[m.text]=z.texto.trim();else if(z.tipo=='Dibujo'){o[m.kind]=z.dib=='cat'?'Dibujo de catálogo':'Dibujo fuera de catálogo';if(z.dib=='cat')o[m.cat]=D.icons[z.cat][0];else o[m.up]=`(archivo) ${z.upName}`}else o[m.spot]=`Spotify+${z.cancion.trim()}+${z.artista.trim()}`}return o}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const V={
 Material(b){b.append(el('<h1>Elige el metal</h1>'));const w=el('<div class="mats" role="radiogroup" aria-label="Metal"></div>');
  [['Acero','Acero inoxidable 316L','Cinco acabados. Resistente al agua y al sudor.','$569'],['Plata','Plata esterlina 925','Plata de ley, para un regalo que se conserva.','$2,900']].forEach(([k,t,d,p])=>{const ac=k=='Acero'&&st.mat=='Acero',x=el(`<button role="radio" class="mat${ac?' con-acab':''}" aria-checked="${st.mat==k}"><span><b>${t}</b><small>${d}</small></span><i>${p}</i></button>`);x.onclick=()=>{if(st.mat==k)return;abre=k=='Acero';st.mat=k;limpiaSpot();pinta();aplica()};w.append(x);
   // Con acero elegido, los acabados aparecen ahí mismo (antes era un paso aparte).
   if(ac){const a=el(`<div class="acab${abre?' abre':''}"><p>Acabado <b>${st.color}</b></p><div class="cols" role="radiogroup" aria-label="Acabado"></div></div>`);abre=false;COL.forEach(c=>{const y=el(`<button role="radio" class="col" aria-checked="${st.color==c}" aria-label="${c}"><span style="background:${SW[c]}"></span></button>`);y.onclick=()=>{if(st.color==c)return;st.color=c;limpiaSpot();pinta();aplica()};a.querySelector('.cols').append(y)});a.append(el('<p class="nota">Exterior pulido, interior cepillado.</p>'));w.append(a)}});b.append(w)},
 Talla(b){b.append(el('<h1>Elige la talla</h1>'));const w=el('<div class="mats" role="radiogroup" aria-label="Talla"></div>');[[14,'Pequeña'],[16,'Grande']].forEach(([n,t])=>{const x=el(`<button role="radio" class="mat" aria-checked="${st.talla==n}"><span><b>${t}</b><small>Ajustable</small></span><i>${n} cm</i></button>`);x.onclick=()=>{st.talla=n;pinta();sc?.length(n*10);todo()};w.append(x)});b.append(w)},
 Grabado(b){b.append(el('<h1>Hazla tuya</h1>'));const t=el('<div class="tabs" role="tablist" aria-label="Lugar del grabado"></div>');Object.entries(ZN).forEach(([k,n])=>{const x=el(`<button role="tab" aria-selected="${st.zona==k}">${n}${lleno(st.z[k])?'<em aria-label="con grabado"></em>':''}</button>`);x.onclick=()=>{st.zona=k;pinta();sc?.go(k)};t.append(x)});b.append(t);
  const k=st.zona,z=st.z[k],m=D.keys[K()][k],op=['Texto','Dibujo'];if(m.spot&&K()=='Black')op.push('Código Spotify');
  const s=el('<div class="seg" role="radiogroup" aria-label="Tipo de grabado"></div>');op.forEach(o=>{const x=el(`<button role="radio" aria-checked="${z.tipo==o}">${o}</button>`);x.onclick=()=>{z.tipo=o;pinta();grabar(k)};s.append(x)});b.append(s);
  if(z.tipo=='Texto'){const f=el(`<div class="campo"><label for="tx">Tu mensaje</label><textarea id="tx" rows="2" maxlength="${m.max}" placeholder="Escribe aquí"></textarea><div class="pie"><span id="chico" hidden>Es un texto largo: se verá muy pequeño en la pieza.</span><span id="cta"></span></div><p id="emo" class="nota" hidden>Los emojis no se graban como texto. <button class="lk">Elegir un dibujo</button></p></div>`),a=f.querySelector('textarea');a.value=z.texto;const n=()=>f.querySelector('#cta').textContent=`${a.value.length} / ${m.max}`;n();
   a.oninput=()=>{const c=a.value.replace(EMO,'').replace(/\n/g,' ');if(c!=a.value.replace(/\n/g,' '))f.querySelector('#emo').hidden=false;if(c!=a.value)a.value=c;z.texto=c;n();grabar(k);marca()};f.querySelector('.lk').onclick=()=>{z.tipo='Dibujo';pinta();grabar(k)};b.append(f)}
  if(z.tipo=='Dibujo'){const q=el(`<div class="sub"><button aria-pressed="${z.dib=='cat'}">Del catálogo</button><button aria-pressed="${z.dib=='up'}">Subir el mío</button></div>`);[...q.children].forEach((x,i)=>x.onclick=()=>{z.dib=i?'up':'cat';pinta();grabar(k)});b.append(q);
   if(z.dib=='cat'){const g=el('<div class="grid" role="radiogroup" aria-label="Dibujos"></div>');D.icons.forEach((c,i)=>{const x=el(`<button role="radio" aria-checked="${z.cat==i}" aria-label="${esc(nom(i))}" title="${esc(nom(i))}"><span style="-webkit-mask-image:url(${c[1]});mask-image:url(${c[1]})"></span></button>`);x.onclick=()=>{z.cat=z.cat==i?null:i;[...g.children].forEach((y,j)=>y.setAttribute('aria-checked',z.cat==j));grabar(k);marca()};g.append(x)});b.append(g)}
   else{const u=el(`<div class="campo"><label class="file">${z.upName?esc(z.upName):'Elegir imagen'}<input type="file" accept=".jpg,.jpeg,.png,.webp,.svg"></label><p class="nota">Usa un dibujo de trazo sencillo y oscuro. El fondo blanco lo quitamos nosotros. Máximo 10 MB.</p><p class="err" role="alert" hidden></p></div>`);u.querySelector('input').onchange=e=>{const f=e.target.files[0],er=u.querySelector('.err');if(!f)return;if(f.size>10485760){er.hidden=false;er.textContent='La imagen pesa más de 10 MB. Elige una más ligera.';return}const r=new FileReader;r.onload=async()=>{if(!await img(r.result)){er.hidden=false;er.textContent='No pudimos abrir esa imagen. Prueba con JPG o PNG.';return}z.up=r.result;z.upName=f.name;pinta();grabar(k)};r.readAsDataURL(f)};b.append(u)}}
  if(z.tipo=='Código Spotify'){const f=el('<div class="campo dos"><div><label for="so">Canción</label><input id="so" maxlength="90" autocomplete="off"></div><div><label for="ar">Artista</label><input id="ar" maxlength="90" autocomplete="off"></div><p class="nota">El código que ves es ilustrativo. El real se genera con tu canción.</p></div>');[['#so','cancion'],['#ar','artista']].forEach(([q,p])=>{const i=f.querySelector(q);i.value=z[p];i.oninput=()=>{z[p]=i.value;grabar(k);marca()}});b.append(f)}
  grabar(k)},
 Resumen(b){b.append(el('<h1>Tu Silvertag</h1>'));const f=[['Metal',st.mat=='Plata'?'Plata esterlina 925':'Acero inoxidable 316L']];if(st.mat!='Plata')f.push(['Acabado',st.color]);f.push(['Talla',st.talla+' cm']);for(const k in ZN)f.push([ZN[k],dice(st.z[k])]);
  const d=el('<dl></dl>');f.forEach(([a,c])=>d.append(el(`<div><dt>${a}</dt><dd>${esc(c)}</dd></div>`)));b.append(d);
  const p=el('<details><summary>Datos que llegarían al pedido</summary><table></table></details>');p.querySelector('table').innerHTML=`<tr><th>Variante</th><td>${D.variants[K()][st.talla]}</td></tr>`+Object.entries(props()).map(([a,c])=>`<tr><th>${esc(a).replace(/ $/,'␠')}</th><td>${esc(c)}</td></tr>`).join('');b.append(p)}};
function limpiaSpot(){if(K()!='Black')Object.values(st.z).forEach(z=>{if(z.tipo=='Código Spotify')z.tipo='Texto'})}
function marca(){document.querySelectorAll('.tabs button').forEach((t,i)=>{const k=Object.keys(ZN)[i],h=lleno(st.z[k]),e=t.querySelector('em');if(h&&!e)t.append(el('<em aria-label="con grabado"></em>'));if(!h&&e)e.remove()})}
function aplica(){document.body.classList.toggle('plata',st.mat=='Plata');sc?.finish(K());todo()}
const cam=()=>({Material:'hero',Talla:'full',Grabado:st.zona,Resumen:'full'})[PASOS()[st.paso]];
function pinta(foco){const P=PASOS(),n=P[st.paso],b=$('#body');const y=b.scrollTop;b.innerHTML='';V[n](b);if(foco){b.scrollTop=0;const h=b.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})}else b.scrollTop=y;
 const nv=$('#pasos');nv.innerHTML='';P.forEach((p,i)=>{const x=el(`<button ${i==st.paso?'aria-current="step"':''} ${i>st.paso&&!(st.talla||P.indexOf('Talla')>=i)?'disabled':''}>${p}</button>`);x.onclick=()=>ir(i);nv.append(x)});
 $('#precio').textContent=st.mat=='Plata'?'$2,900 MXN':'$569 MXN';$('#atras').style.visibility=st.paso?'visible':'hidden';const s=$('#sig');s.textContent=n=='Resumen'?'Agregar al carrito':'Continuar';s.disabled=n=='Talla'&&!st.talla||n=='Resumen';$('#aviso').hidden=n!='Resumen';$('#ley').hidden=st.mat!='Plata'}
function ir(i){st.paso=i;pinta(true);sc?.go(cam())}
$('#atras').onclick=()=>ir(st.paso-1);$('#sig').onclick=()=>ir(st.paso+1);
(async()=>{const f=new FontFace('Nixie',`url(${D.font})`);document.fonts.add(await f.load());pinta();try{sc=create($('#gl'),D);aplica()}catch(e){console.error(e);document.body.classList.add('sin3d')}window.__st=st;window.__props=props;document.body.classList.add('listo')})();
