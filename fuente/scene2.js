import * as T from 'three';
const H=6,TH=1.5,BV=.32;
export const FIN={
 Silver:{c:0xd3d4d6,e:'#4c4c4e'},Plata:{c:0xdcdddf,e:'#4a4a4d'},Gold:{c:0xe9bd62,e:'#6b4c17'},'Rose Gold':{c:0xe8ab90,e:'#713f2a'},Black:{c:0x3b3b3f,e:'#d2d0cb'},Tornasol:{c:0xffffff,e:'#20222b',map:1}};
export const PATCH={fuera:{w:88,px:4096},dentro:{w:112,px:4096},izq:{w:24,px:1024},der:{w:24,px:1024}};
const POSE={hero:{p:[-.55,.42,1],l:[0,-1,0],w:92},fuera:{p:[-.12,.2,1],l:[0,0,22],w:72},dentro:{p:[.05,.42,-1],l:[0,0,8],w:78},izq:{p:[.32,.22,-1],l:[17,0,-20],w:46},der:{p:[-.32,.22,-1],l:[-17,0,-20],w:46},full:{p:[.45,.5,1],l:[0,-1,0],w:96}};
function oval(L){ // curva por longitud de arco; s=0 al frente
 const gap=24,N=4000,per=L+gap;let a=1.2,b=1,acc=[0];
 const pt=(t,k)=>[a*k*Math.sin(t),b*k*Math.cos(t)];
 for(let i=1;i<=N;i++){const p=pt((i-1)/N*2*Math.PI,1),q=pt(i/N*2*Math.PI,1);acc.push(acc[i-1]+Math.hypot(p[0]-q[0],p[1]-q[1]))}
 const k=per/acc[N];
 return s=>{let u=((s%per)+per)%per/k,lo=0,hi=N;while(hi-lo>1){const m=lo+hi>>1;acc[m]<=u?lo=m:hi=m}
  const t=(lo+(u-acc[lo])/(acc[hi]-acc[lo]))/N*2*Math.PI,[x,z]=pt(t,k);let nx=Math.sin(t)/a,nz=Math.cos(t)/b,n=Math.hypot(nx,nz);return[x,z,nx/n,nz/n]}}
function mesh(rows,cols,f,mat,flip){const pos=[],nor=[],uv=[],ix=[];
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const v=f(i/(rows-1),j/(cols-1));pos.push(...v.p);nor.push(...v.n);uv.push(...v.uv)}
 for(let i=0;i<rows-1;i++)for(let j=0;j<cols-1;j++){const a=i*cols+j,b=a+1,c=a+cols,d=c+1;flip?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return new T.Mesh(g,mat)}
function brushed(){const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');x.fillStyle='#999';x.fillRect(0,0,1024,128);
 for(let i=0;i<2600;i++){const v=110+Math.random()*110|0;x.fillStyle=`rgba(${v},${v},${v},.35)`;x.fillRect(Math.random()*1024-100,Math.random()*128,60+Math.random()*300,1)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,1);return t}
function studio(r){const s=new T.Scene();
 // cielo y mesa claros, con franjas suaves que dan el contraste del metal pulido
 const g=new T.SphereGeometry(50,64,32),c=[];const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/50,v=y>0?.75+y*.9:.82-y*.55;c.push(v,v*.995,v*.985)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
 const col=(deg,w,i,h=46,y=-6)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide})),t=deg*Math.PI/180;m.position.set(Math.sin(t)*36,y,Math.cos(t)*36);m.lookAt(0,y,0);s.add(m)};
 col(-18,15,1.75);col(22,9,1.45);col(-52,8,.2);col(58,7,.24);col(-88,16,1.9);col(92,14,1.7);col(-128,7,.22);col(130,8,.2);col(160,13,1.7);col(-162,14,1.8);
 const top=new T.Mesh(new T.PlaneGeometry(44,20),new T.MeshBasicMaterial({color:new T.Color(3,3,3),side:T.DoubleSide}));top.position.y=36;top.rotation.x=Math.PI/2;s.add(top);
 const q=new T.PMREMGenerator(r),e=q.fromScene(s,.035).texture;q.dispose();return e}
// Barrido de color (tipo Cartier): el metal nuevo entra desde la izquierda de la pantalla con un borde suave.
// uA/uB = color anterior/nuevo (con textura opcional), uP = posición del borde. Reposo: uP alto => solo uB.
const RES=new T.Vector2(1,1),SWS=.16;
function sweep(m){const u={uA:{value:new T.Color(1,1,1)},uB:{value:new T.Color(1,1,1)},uMA:{value:0},uMB:{value:0},uTA:{value:null},uTB:{value:null},uP:{value:9},uS:{value:SWS},uRes:{value:RES}};m.userData.sw=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vSU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSU=uv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vSU;uniform vec3 uA,uB;uniform float uMA,uMB,uP,uS;uniform sampler2D uTA,uTB;uniform vec2 uRes;')
   .replace('#include <map_fragment>',`#include <map_fragment>
 vec3 swA=uA,swB=uB;if(uMA>.5)swA*=texture2D(uTA,vSU).rgb;if(uMB>.5)swB*=texture2D(uTB,vSU).rgb;
 vec2 fq=gl_FragCoord.xy/uRes;float sq=(fq.x+.3*(1.-fq.y))/1.3;
 diffuseColor.rgb*=mix(swB,swA,smoothstep(uP-uS,uP+uS,sq));`)};return m}
export function create(canvas,D,O={}){ // O.stand: pulsera de pie con sombra real y leve movimiento al pasar el mouse (v2)
 const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=O.expo??.92;
 const S=new T.Scene(),cam=new T.PerspectiveCamera(24,1,5,1500);S.environment=studio(R);
 const br=brushed(),load=u=>{const t=new T.TextureLoader().load(u,()=>draw());t.colorSpace=T.SRGBColorSpace;return t};const tor=D.tornasol.map(load);
 const FLOOR=-H/2-.02;
 if(O.stand){R.shadowMap.enabled=true;R.shadowMap.type=T.VSMShadowMap;const L=new T.DirectionalLight(0xffffff,O.sun??.25);L.position.set(...(O.luz||[-330,420,160]));L.castShadow=true;const c=L.shadow.camera;c.left=c.bottom=-330;c.right=c.top=330;c.near=100;c.far=1400;L.shadow.mapSize.set(4096,4096);L.shadow.radius=O.blur??22;L.shadow.blurSamples=25;L.shadow.bias=-.004;S.add(L,L.target);
  const fl=new T.Mesh(new T.CircleGeometry(300,64),new T.ShadowMaterial({opacity:O.shade??.16}));fl.rotation.x=-Math.PI/2;fl.position.y=FLOOR;fl.receiveShadow=true;S.add(fl)}
 let cur=null,goal='hero',yaw=0,pit=0,raf=0;const V3=(a)=>new T.Vector3(...a);
 // Una pulsera completa: geometría, materiales, grabado, pose de pie y barrido de color.
 const st=O.stand||{};
 function pieza(){const W=new T.Group(),G=new T.Group();S.add(W);W.add(G);let shadow,shB=.5;
 const mo=sweep(new T.MeshStandardMaterial({metalness:1,roughness:.17,side:T.DoubleSide})),mi=sweep(new T.MeshStandardMaterial({metalness:1,roughness:.5,roughnessMap:br,bumpMap:br,bumpScale:.12,side:T.DoubleSide})),me=sweep(new T.MeshStandardMaterial({metalness:1,roughness:.12,side:T.DoubleSide}));
 const pm={};for(const k in PATCH){const c=document.createElement('canvas');c.width=PATCH[k].px;c.height=Math.round(PATCH[k].px*H/PATCH[k].w);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();
  pm[k]={c,t,m:sweep(new T.MeshStandardMaterial({map:t,transparent:true,roughness:.75,metalness:.25,envMapIntensity:.7,side:O.patchSide??T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))}}
 // De pie: el aro se levanta (eje horizontal), gira en su plano y se inclina; se apoya en el piso.
 const QF=new T.Quaternion(),PF=new T.Vector3(),QS=new T.Quaternion(),PS=new T.Vector3(),SC=new T.Vector3();
function standing(){const E=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
  QS.copy(E(0,st.ry??.75,0)).multiply(E(0,0,st.rz??.12)).multiply(E(Math.PI/2,0,0)).multiply(E(0,st.spin??0,0));
  const q0=W.quaternion.clone(),p0=W.position.clone();W.quaternion.copy(QS);W.position.set(0,0,0);W.updateMatrixWorld(true);
  const b=new T.Box3();G.children.forEach(m=>{if(m!==shadow)b.expandByObject(m,true)});const c=b.getCenter(new T.Vector3());
  PS.set(-c.x,FLOOR-b.min.y,-c.z);SC.set(0,FLOOR+(b.max.y-b.min.y)/2,0);W.quaternion.copy(q0);W.position.copy(p0)}
 function build(L){this.L=L;G.children.slice().forEach(m=>{G.remove(m);m.geometry.dispose()});const C=oval(L),P=(s,y,n)=>{const[x,z,nx,nz]=C(s);return[x+nx*n,y,z+nz*n]};
  const face=(sg,mat)=>mesh(360,9,(u,v)=>{const l=L/2-BV,r=H/2-BV,s=-l*Math.cos(u*Math.PI)*1,d=l-Math.abs(s),hh=d<r?Math.sqrt(Math.max(0,r*r-(r-d)**2)):r,y=(v*2-1)*hh,c=C(s);
   return{p:P(s,y,sg*TH/2),n:[c[2]*sg,0,c[3]*sg],uv:[.5+sg*s/L,.5+y/H]}},mat,sg<0);
  G.add(face(1,mo),face(-1,mi));
  // canto redondeado
  const r=H/2,st=L-2*r,arc=Math.PI*r,per=2*st+2*arc;
  const out=q=>{let d=q*per;if(d<st)return[-st/2+d,r,0,1];d-=st;if(d<arc){const a=d/r;return[st/2+r*Math.sin(a),r*Math.cos(a),Math.sin(a),Math.cos(a)]}d-=arc;if(d<st)return[st/2-d,-r,0,-1];d-=st;const a=d/r;return[-st/2-r*Math.sin(a),-r*Math.cos(a),-Math.sin(a),-Math.cos(a)]};
  G.add(mesh(900,15,(u,v)=>{const[s,y,ds,dy]=out(Math.min(u,.999999));let ins,n,no,nn;const a=v<.4?v/.4*Math.PI/2:v>.6?Math.PI/2+(v-.6)/.4*Math.PI/2:Math.PI/2;nn=Math.cos(a);no=Math.sin(a);ins=BV*(1-no);n=(v<=.5?1:-1)*(TH/2-BV)+BV*nn;
   const ss=s-ds*ins,yy=y-dy*ins,c=C(ss),tx=c[3],tz=-c[2];return{p:P(ss,yy,n),n:[c[2]*nn+tx*ds*no,dy*no,c[3]*nn+tz*ds*no],uv:[.5+s/L,.5]}},me));
  const patch=(k,s0,sg)=>{const w=PATCH[k].w;const m=mesh(120,2,(u,v)=>{const s=s0+sg*(u-.5)*w,y=(v-.5)*(H-2*BV),c=C(s);return{p:P(s,y,sg*(TH/2+.012)),n:[c[2]*sg,0,c[3]*sg],uv:[u,.5+y/H]}},pm[k].m);m.renderOrder=2;m.name=k;G.add(m)};
  patch('fuera',0,1);patch('dentro',0,-1);patch('izq',L/2-14.5,1);patch('der',-L/2+14.5,1);
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.filter='blur(9px)';x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=11;x.beginPath();for(let i=0;i<=200;i++){const q=C(-L/2+L*i/200),X=256+q[0]*5,Y=256+q[1]*5;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke();
  shadow=new T.Mesh(new T.PlaneGeometry(102.4,102.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.55}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-H/2-.15;G.add(shadow);
  if(O.stand){G.children.forEach(m=>{if(m!==shadow&&m.renderOrder!==2)m.castShadow=true});standing()}}
 // El grabado se dibuja en blanco y toma su color del barrido, así cambia junto con el metal.
 const todos=()=>[mo,mi,me,...Object.values(pm).map(p=>p.m)];let swr=0,prim=true;
 function finish(n){const f=FIN[n],pon=(m,c,t)=>{const u=m.userData.sw;u.uA.value.copy(u.uB.value);u.uMA.value=u.uMB.value;u.uTA.value=u.uTB.value;u.uB.value.set(c);u.uMB.value=t?1:0;u.uTB.value=t||null};
  pon(mo,f.map?0xffffff:f.c,f.map&&tor[0]);pon(mi,f.map?0xffffff:f.c,f.map&&tor[1]);pon(me,f.map?0x5fb7a0:f.c,null);Object.values(pm).forEach(p=>pon(p.m,f.e,null));
  shB=n=='Plata'?.9:.5;shadow.material.opacity=shB;cancelAnimationFrame(swr);const P=v=>todos().forEach(m=>m.userData.sw.uP.value=v);
  if(prim||still){prim=false;P(9);return draw()}
  const t0=performance.now(),DUR=1900,f2=t=>{const u=Math.min(1,(t-t0)/DUR),e=(1-Math.cos(Math.PI*u))/2;P(.06-SWS+(.88+2*SWS)*e);draw();if(u<1)swr=requestAnimationFrame(f2);else P(9)};swr=requestAnimationFrame(f2)}
 return{W,QF,PF,QS,PS,SC,build,finish,x:0,sombra(){const f=1-Math.min(1,Math.acos(Math.min(1,Math.abs(new T.Vector3(0,1,0).applyQuaternion(W.quaternion).y)))/.18);shadow.material.opacity=shB*f},
  engrave(k,fn){const p=pm[k],x=p.c.getContext('2d');x.clearRect(0,0,p.c.width,p.c.height);fn(x,p.c.width,p.c.height,p.c.width/PATCH[k].w);p.t.needsUpdate=true;draw()}}}
 // Una o dos pulseras. La que no se mira espera fuera de cuadro; en 'par' las dos quedan de pie, lado a lado.
 const PZ=[pieza()],LEJOS=260;let foco=0;
 const isStand=k=>O.stand&&(k=='stand'||k=='par');
 // Enlazadas: acostadas, una inclinada hacia adelante y la otra hacia atrás, así cada aro pasa por dentro del otro sin tocarse
 // y los dos grabados quedan de frente. O.cara(j)=1 gira la pieza para mostrar el interior y las esquinas.
 const EN={d:29,a:.2,giro:.12,...(O.enlace||{})},enl=k=>k=='par'&&PZ.length>1&&!!O.enlaza?.(),alto=()=>FLOOR+EN.y0+28*Math.sin(EN.a)+3;EN.y0??=0;
 const eje=(x,y)=>new T.Quaternion().setFromEuler(new T.Euler(x,0,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,y,0)));
 const lugar=(j,k,i)=>{if(enl(k))return{q:eje(j?EN.a:-EN.a,O.cara?.(j)?Math.PI+(j?-.2:.62):(j?1:-1)*EN.giro),p:V3([(j?.5:-.5)*EN.d,alto(),(j?1:-1)*(EN.z||0)]),ve:true};const p=PZ[j],pie=isStand(k)||j!=i,x=k=='par'?(PZ.length>1?(j?1:-1)*(st.dx||40):0):j==i?0:(j>i?LEJOS:-LEJOS);return{q:pie?p.QS:p.QF,p:(pie?p.PS:p.PF).clone().add(V3([x,0,0])),ve:k=='par'||j==i}};
 // O.libre() (computadora) = alto del panel que tapa la parte baja del lienzo. El lienzo no cambia de tamaño entre pasos: el hueco libre
 // se resuelve con zoom (z) y desplazamiento (off), que se animan junto con la cámara y así la pulsera no brinca.
 const LZ={w:1,h:1},encuadre=(k,i)=>{const p=O.libre?.()||0;if(!p)return{...target(k,i,cam.aspect),z:1,off:0};const fr=Math.max(120,LZ.h-p),t=target(k,i,LZ.w/fr);return{...t,z:(t.z||1)*fr/LZ.h,off:p/2}};
 const target=(k,i,asp)=>{const TF=Math.tan(cam.fov*Math.PI/360);if(enl(k)){const hf=2*Math.atan(TF*asp),w=EN.w||101;return{l:V3([0,alto(),0]),o:new T.Spherical().setFromVector3(V3(EN.cam||[0,.44,1])),d:Math.max(w/2/Math.tan(hf/2),w*(EN.v||.27)/Math.tan(cam.fov*Math.PI/360))*(O.aire?O.aire():1)}}
  const c0=O.cerca?.()?.[k],cer=c0&&{...c0,w:c0.w*(PZ[i].L+24)/184};if(c0?.hh){const e=(PZ[i].L+24)/184,V=k=='stand',d=c0.w*(V?.44:.52)/TF;return{l:V?PZ[i].SC.clone():V3(c0.l),o:new T.Spherical().setFromVector3(V3(V?st.cam:POSE[k].p)),d,z:d/Math.max(c0.hh*(V?1:e)/TF,c0.hw*(V?1:e)/(TF*asp))}}const ang=asp<1,q=k=='par'?{p:st.cam||[0,.32,1],w:ang?(st.wParM||168):(st.wPar||200)}:k=='stand'?{p:st.cam||[0,.32,1],w:(st.w||88)*(ang?.6:1)}:{...POSE[k],w:POSE[k].w*(O.zoom||1),...cer},l=k=='par'?PZ.map(p=>p.SC).reduce((a,b)=>a.y>b.y?a:b).clone():k=='stand'?PZ[i].SC.clone():V3(q.l),hf=2*Math.atan(TF*asp),need=Math.max(q.w/2/Math.tan(hf/2),q.w*(q.v||.36)/Math.tan(cam.fov*Math.PI/360))*(O.aire?O.aire():1);return{l,o:new T.Spherical().setFromVector3(V3(q.p)),d:need}};
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let hx=0,hy=0,tx=0,ty=0,hr=0;function draw(){const q=cur;if(!q)return;const sp=new T.Spherical(q.d,Math.max(.25,Math.min(1.5,q.phi-pit-hy)),q.th-yaw-hx);if(O.stand)PZ.forEach(p=>p.sombra());cam.position.setFromSpherical(sp).add(q.l);cam.lookAt(q.l);if(O.libre?.()){cam.zoom=q.z;cam.setViewOffset(LZ.w,LZ.h,0,q.off,LZ.w,LZ.h)}R.render(S,cam)}
 function go(k,now,i=foco){goal=k;foco=i=Math.min(i,PZ.length-1);yaw=pit=0;const t=encuadre(k,i);let th=t.o.theta;if(cur){while(th-cur.th>Math.PI)th-=2*Math.PI;while(th-cur.th<-Math.PI)th+=2*Math.PI}
  const to={l:t.l,phi:t.o.phi,th,d:t.d,z:t.z,off:t.off},L=PZ.map((_,j)=>lugar(j,k,i)),fin=()=>PZ.forEach((p,j)=>{p.W.visible=L[j].ve});cancelAnimationFrame(raf);
  if(now||still||!cur){PZ.forEach((p,j)=>{p.W.quaternion.copy(L[j].q);p.W.position.copy(L[j].p)});fin();cur=to;return draw()}
  const fr={l:cur.l.clone(),phi:cur.phi,th:cur.th,d:cur.d,z:cur.z,off:cur.off},F=PZ.map((p,j)=>({q:p.W.quaternion.clone(),p:p.W.position.clone(),h:p.W.quaternion.angleTo(L[j].q)>.01?7:0})),t0=performance.now();PZ.forEach(p=>p.W.visible=true);
  const f=n=>{const u=Math.min(1,Math.max(0,(n-t0)/1500)),e=u<.5?4*u**3:1-(-2*u+2)**3/2;PZ.forEach((p,j)=>{p.W.quaternion.slerpQuaternions(F[j].q,L[j].q,e);p.W.position.lerpVectors(F[j].p,L[j].p,e);p.W.position.y+=Math.sin(u*Math.PI)*F[j].h});cur={l:fr.l.clone().lerp(to.l,e),phi:fr.phi+(to.phi-fr.phi)*e,th:fr.th+(to.th-fr.th)*e,d:fr.d+(to.d-fr.d)*e+Math.sin(u*Math.PI)*22,z:fr.z*Math.pow(to.z/fr.z,e),off:fr.off+(to.off-fr.off)*e};if(u==1)fin();draw();if(u<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
 let dn=null;canvas.addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);dn=[e.clientX,e.clientY,yaw,pit];canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!dn)return;yaw=dn[2]+(e.clientX-dn[0])*.008;pit=Math.max(-.5,Math.min(.8,dn[3]+(e.clientY-dn[1])*.005));draw()});['pointerup','pointercancel'].forEach(n=>canvas.addEventListener(n,()=>dn=null));
 // Al pasar el mouse la vista sigue al cursor muy ligeramente (solo v2).
 if(O.stand&&!still){const lp=()=>{hx+=(tx-hx)*.045;hy+=(ty-hy)*.045;draw();hr=Math.abs(tx-hx)+Math.abs(ty-hy)>2e-4?requestAnimationFrame(lp):0};
  const host=canvas.parentElement;host.addEventListener('pointermove',e=>{if(dn)return;const b=host.getBoundingClientRect();tx=((e.clientX-b.left)/b.width-.5)*(st.hx??.1);ty=((e.clientY-b.top)/b.height-.5)*(st.hy??.05);if(!hr)hr=requestAnimationFrame(lp)});
  host.addEventListener('pointerleave',()=>{tx=ty=0;if(!hr)hr=requestAnimationFrame(lp)})}
 function size(){const b=canvas.parentElement.getBoundingClientRect();R.setSize(b.width,b.height,false);LZ.w=b.width;LZ.h=b.height;R.getDrawingBufferSize(RES);const pd=O.pad?O.pad():0;cam.aspect=b.width/(b.height+2*pd);if(pd)cam.setViewOffset(b.width,b.height+2*pd,0,2*pd,b.width,b.height);else cam.clearViewOffset();cam.updateProjectionMatrix();if(cur){cancelAnimationFrame(raf);go(goal,true)}}
 new ResizeObserver(size).observe(canvas.parentElement);PZ[0].build(160);size();go('hero',true);
 return{go,length(L,i=0){PZ[i].build(L);if(cur)go(goal,true);draw()},finish:(n,i=0)=>PZ[i].finish(n),engrave:(k,fn,i=0)=>PZ[i].engrave(k,fn),
  // La segunda se crea solo cuando hace falta y entra desde la derecha.
  segunda(L,n){if(PZ[1])return;const p=pieza();PZ.push(p);p.build(L);p.finish(n);p.W.quaternion.copy(p.QS);p.W.position.copy(p.PS).add(V3([LEJOS,0,0]))},_O:O,_cam:cam,
  // Para generar las fotos de respaldo (fotos.mjs): dónde cae cada columna del grabado en la imagen, de 0 a 1.
  _proy(k){let m;PZ[0].W.updateMatrixWorld(true);PZ[0].W.traverse(o=>{if(o.name==k)m=o});const p=m.geometry.attributes.position,o=[];for(let i=0;i<120;i+=7)o.push([0,1].flatMap(j=>{const v=new T.Vector3().fromBufferAttribute(p,i*2+j).applyMatrix4(m.matrixWorld).project(cam);return[+(v.x/2+.5).toFixed(4),+(.5-v.y/2).toFixed(4)]}));return o}}}
