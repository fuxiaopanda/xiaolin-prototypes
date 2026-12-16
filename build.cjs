const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const switchBar=product=>read('switch.html').replace('ENDPOINT',product)
const versions=JSON.parse(read('versions.json'))
if(new Set(versions.map(v=>v.id)).size!==versions.length) throw Error('重复版本号')
for(const product of ['app','tablet']){
 const data={product,flow:read("login-flow.svg"),versions,pics:JSON.parse(read(product+'/pictures.json')),screens:{}}
 for(const v of versions){
  const html=read(product+'/v'+v.id+'.html').replace('<!--CARE14-->',()=>read('care-v1.4.html').replace('</style>',()=>read('zhl-v1.4.css')+'</style>').replace('// SETUP_CODE',()=>'/*'+read('vendor/qrcode.LICENSE.txt')+'*/\n'+read('vendor/qrcode.js')+'\n'+read('access-v1.4.js')+'\n'+read('reference-v1.4.js')+'\n'+(product==='app'?read('app/monitor.js')+'\n'+read('app/family.js'):'')+'\n'+read('setup-v1.4.js').replace('FLOW_SVG',()=>read('login-flow.svg').replace('width="920" height="1090"','width="100%"'))))
  if(!html.includes('ASSETS')||!v[product]?.length)throw Error('检查模板和版本说明')
  data.screens[v.id]=html
 }
 const out=path.join('dist',product)
 fs.mkdirSync(out,{recursive:true})
 const html=read('shell.html').replace('<!--SCAN_GUIDE-->',()=>read('scan-guide.html')).replace('// PAGE_GUIDE',()=>read('page-guide.js')).replace('<div id="mobile">',()=>switchBar(product)+'<div id="mobile">').replace('DATA_HERE',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
 fs.writeFileSync(path.join(out,'index.html'),html)
}
fs.cpSync('admin','dist/admin',{recursive:true})
for(const file of fs.readdirSync('admin').filter(name=>name.endsWith('.html'))){
 const source=read('admin/'+file).replace('<!-- ADMIN_REGISTRY -->',()=>read('admin-registry.html').replace(/^\uFEFF/,''))
 const anchor=file==='index.html'?'<div class="bar">':'<aside class="sidebar">'
 if(!source.includes(anchor)) throw Error('缺少切换栏容器 '+file)
 fs.writeFileSync('dist/admin/'+file,source.replace(anchor,()=>anchor+switchBar('admin')))
}
fs.copyFileSync("portal.html","dist/index.html")
if(process.argv.includes("--pages")){
 fs.copyFileSync("login-flow.svg","docs/login-flow.svg")
 fs.cpSync("dist","docs",{recursive:true,filter:src=>fs.statSync(src).isDirectory()||src.endsWith(".html")})
 fs.writeFileSync("docs/.nojekyll","")
}
