// Generate the main-world content script from the exact Chrome modules checked by prepare.py.
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
if(ts.version!=='6.0.3') throw Error('Install TypeScript 6.0.3 with npm install');
const files=fs.readdirSync('assets').filter(f=>f.endsWith('.js'));
let out=`(()=>{const StartupWorker=window.Worker;const modules=Object.create(null),cache=Object.create(null);
function load(id){if(cache[id])return cache[id].exports;const mod=cache[id]={exports:{}};modules[id](mod,mod.exports,load);return mod.exports}
`;
for(const file of files){
 let src=fs.readFileSync('assets/'+file,'utf8').replaceAll('import.meta.url','location.href');
 if(file.includes('preload-helper'))src='export const _=fn=>fn()';
 let code=ts.transpileModule(src,{fileName:file,compilerOptions:{allowJs:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
 // Replace after transpilation to preserve the tested Safari initializer byte for byte.
 if(file.includes('GearsIcon')){
   const start=code.indexOf('async function ta(n) {');
   const end=code.indexOf('function ks(n, e) {',start);
   if(start<0||end<0) throw Error('Worker initializer changed');
   code=code.slice(0,start)+fs.readFileSync(path.join(__dirname,'worker-init.js'),'utf8')+code.slice(end);
 }
 out+='modules['+JSON.stringify('./'+file)+']=function(module,exports,require){\n'+code+'\n};\n';
}
out+='const ATTACHED_WORKER='+JSON.stringify(fs.readFileSync('worker.js','utf8'))+';\n';
out+=`function start(){const m=document.getElementById('seventv-extension');if(!m)return;
if(m.dataset.stage||document.getElementById('seventv-root'))return;
m.dataset.stage='Loading page modules';
try{load('./seventv.site.app.3.1.27.js')}catch(err){m.dataset.stage=String(err).slice(0,160);console.error(err)}}
if(document.getElementById('seventv-extension'))start();else{const observer=new MutationObserver(()=>{if(document.getElementById('seventv-extension')){observer.disconnect();start()}});observer.observe(document,{childList:true,subtree:true});window.addEventListener("load",()=>setTimeout(()=>observer.disconnect(),15000),{once:true})}
})();`;
fs.writeFileSync('chat.js','// 7TV Safari r5: 7TV 3.1.27 modules bundled and modified for Safari worker startup and recovery.\n'+out);
