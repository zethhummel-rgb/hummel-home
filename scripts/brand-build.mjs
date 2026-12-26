import fs from 'node:fs';
if(process.env.VITE_APP_ENV==='test'){
 const redirect=fs.readFileSync('dist/admin.html','utf8');
 const script=redirect.match(/src="\.\/(assets\/admin-[\w-]+\.js)"/)?.[1];
 if(!script || !fs.readFileSync('dist/'+script,'utf8').includes('https://app.hhfamily.ca/admin')
    || redirect.includes('admin.webmanifest') || fs.existsSync('dist/admin.webmanifest')
    || fs.readdirSync('dist/assets').some(file=>file.endsWith('.js')&&fs.readFileSync('dist/assets/'+file,'utf8').includes('hh_admin_status'))){
   throw Error('Only the link to the single HH Admin page may be published on TEST.');
 }
 const path='dist/manifest.webmanifest',manifest=JSON.parse(fs.readFileSync(path,'utf8'));
 manifest.name='HH Test — Humble Home App';manifest.short_name='HH Test';manifest.description='Fictional household for testing HH changes.';manifest.id='./';manifest.start_url='./';manifest.scope='./';
 fs.writeFileSync(path,JSON.stringify(manifest,null,2));
 const index='dist/index.html';fs.writeFileSync(index,fs.readFileSync(index,'utf8').replace(/<title>.*?<\/title>/,'<title>HH Test — Humble Home App</title>'));
 fs.copyFileSync('test-support/about.html','dist/about.html');
 fs.copyFileSync('test-support/_headers','dist/_headers');
}else{
 // Test-only instructions and fixtures must never appear in a production build.
 fs.rmSync('dist/test-guide.html',{force:true});
 for(const page of ['home.html','request-invitation.html','about-hh.html'])fs.rmSync('dist/'+page,{force:true});
 fs.rmSync('dist/homepage',{force:true,recursive:true});
}

// Cache only assets reachable from the family app, never Admin-only chunks.
const graph=JSON.parse(fs.readFileSync('dist/.vite/manifest.json','utf8'));
const visited=new Set(), familyFiles=new Set();
function visit(key){
 if(visited.has(key))return;
 visited.add(key);
 const entry=graph[key];
 for(const file of [entry.file,...(entry.css??[])])familyFiles.add(file);
 for(const dep of [...(entry.imports??[]),...(entry.dynamicImports??[])])visit(dep);
}
visit('index.html');
const assets=[...familyFiles].sort();
fs.unlinkSync('dist/.vite/manifest.json');
const files=['index.html','icon.svg','favicon.svg','manifest.webmanifest','icons/hh-180.png','icons/hh-192.png','icons/hh-512.png','icons/hh-apple-touch-v2.png',...assets];
const {createHash}=await import('node:crypto');
const hash=createHash('sha256');
for(const file of files)hash.update(fs.readFileSync('dist/'+file));
const version=hash.digest('hex').slice(0,16);
const worker=fs.readFileSync('dist/sw.js','utf8').replace("/* shopping-shell */ {version:'dev',files:[]}",JSON.stringify({version,files}));
fs.writeFileSync('dist/sw.js',worker);
