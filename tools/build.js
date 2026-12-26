#!/usr/bin/env node
// Release build -> dist/. The src/*.js files are inlined into dist/index.html in place of their <script src> tags,
// Small PNG sprites become data URIs, and the WebP illustrations and the music are copied to dist/assets/ (fetched after
// boot). Upload the dist/ folder as one zip with index.html at the root. Node port of build.py: byte-identical output.
const fs=require('fs'),path=require('path');
const root=path.dirname(__dirname),assets=path.join(root,'assets'),dist=path.join(root,'dist'),distAssets=path.join(dist,'assets');
const readText=file=>fs.readFileSync(file,'utf8').replace(/\r\n?/g,'\n');
let html=readText(path.join(root,'index.html'));
if(process.argv.includes('--crazygames'))html=html.replace(/<!--(<script src="https:\/\/sdk\.crazygames\.com\/[^"]+"><\/script>)-->/,'$1');
// Dropbox or an open preview can hold dist/ files: clear best-effort with retries, then overwrite in place.
try{fs.rmSync(dist,{recursive:true,force:true,maxRetries:5,retryDelay:200});}catch(e){console.warn('dist/ not fully cleared ('+e.code+'); overwriting in place');}
fs.mkdirSync(distAssets,{recursive:true});
const data={};let copied=0,copiedBytes=0;
for(const f of fs.readdirSync(assets).sort()){
  const ext=path.extname(f),full=path.join(assets,f);
  if(ext==='.png'&&fs.statSync(full).size<=16384)data[path.basename(f,ext)]='data:image/png;base64,'+fs.readFileSync(full).toString('base64');
  else{fs.copyFileSync(full,path.join(distAssets,f));copied++;copiedBytes+=fs.statSync(full).size;}
}
// Match Python json.dumps separators so both builders produce the same bytes.
const dumps=o=>'{'+Object.entries(o).map(([k,v])=>JSON.stringify(k)+': '+JSON.stringify(v)).join(', ')+'}';
html=html.replace(/<script src="(src\/[^"]+)"><\/script>/g,(m,src)=>'<script>\n'+readText(path.join(root,src))+'</script>');
html=html.replace(/const ASSET_DATA=\{[\s\S]*?\};[^\n]*\n/,()=>'const ASSET_DATA='+dumps(data)+';\n');
fs.writeFileSync(path.join(dist,'index.html'),html,'utf8');
fs.copyFileSync(path.join(root,'CREDITS.txt'),path.join(dist,'CREDITS.txt'));
const kb=n=>Math.round(n/1024);
console.log('wrote dist/index.html',kb(Buffer.byteLength(html,'utf8')),'KB (initial download); dist/assets/',copied,'files',kb(copiedBytes),'KB loaded after boot; copied CREDITS.txt');
