// Genera fotos.json (fotos de respaldo) a partir del propio configurador 3D. Uso: node fotos.mjs <ruta puppeteer-core> <html>
import{createRequire}from'module';import fs from'fs';const p=createRequire(process.argv[2]+'/')('puppeteer-core');
const b=await p.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--use-angle=metal','--ignore-gpu-blocklist']}),g=await b.newPage();
const W=900,H=560;await g.setViewport({width:W,height:900});await g.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await g.goto('file://'+process.argv[3]);await g.waitForFunction('window.__sc&&document.body.classList.contains("listo")');
const o=await g.evaluate(async(W,H)=>{const s=document.querySelector('#stage');s.style.cssText=`position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:9`;await new Promise(r=>setTimeout(r,900));
 const o={ancho:W,alto:H,fotos:{},proy:{}};for(const n of['Silver','Gold','Rose Gold','Black','Tornasol','Plata']){o.fotos[n]={};for(const k of['stand','fuera','dentro','izq','der']){__sc.finish(n);__sc.go(k,true,0);o.fotos[n][k]=document.querySelector('#gl').toDataURL('image/webp',.72);if(k!='stand')o.proy[k]||=__sc._proy(k)}}return o},W,H);
fs.writeFileSync('fotos.json',JSON.stringify(o));console.log(fs.statSync('fotos.json').size,o.proy.fuera.length,o.proy.fuera[0]);await b.close();
