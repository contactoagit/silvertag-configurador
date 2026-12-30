# Genera los archivos del tema de Shopify en tema/dist: el código, las fotos de respaldo y la sección.
cd "$(dirname "$0")" && mkdir -p tema/dist && ./node_modules/.bin/esbuild main2.js --bundle --minify --format=iife --charset=utf8 --define:TEMA=true --outfile=tema/dist/configurador.js --log-level=warning && cp fotos.json tema/dist/configurador-fotos.json && node -e '
const fs=require("fs"),t=fs.readFileSync("tpl2.html","utf8");const m=t.replace("<script>/*JS*/</script>","<!--CODIGO-->").replace(/<title>.*?<\/title>/,"<title>Silvertag</title>");
if(m==t||/<\/script|\{\{|\{%/.test(m))throw Error("marco no apto para Liquid");
fs.writeFileSync("tema/dist/configurador.liquid",fs.readFileSync("tema/configurador.base.liquid","utf8").replace("/*MARCO*/",()=>m));for(const f of fs.readdirSync("tema/dist"))console.log(f,fs.statSync("tema/dist/"+f).size)'
