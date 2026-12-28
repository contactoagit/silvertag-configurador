# Compila las dos versiones: npm install y luego sh build.sh
cd "$(dirname "$0")" && for v in "main.js tpl.html ../v1.html" "main2.js tpl2.html ../v2.html"; do set -- $v
 ./node_modules/.bin/esbuild $1 --bundle --minify --format=iife --charset=utf8 --outfile=out.js --log-level=warning &&
 node -e 'const fs=require("fs"),[,t,o]=process.argv;const j=fs.readFileSync("out.js","utf8").replace(/<\/script/g,"<\\/script");fs.writeFileSync(o,fs.readFileSync(t,"utf8").replace("/*JS*/",()=>j));console.log(o,fs.statSync(o).size)' $2 $3; done; rm -f out.js
