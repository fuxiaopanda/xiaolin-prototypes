const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const versions=JSON.parse(read('versions.json'))
if(new Set(versions.map(v=>v.id)).size!==versions.length) throw Error('重复版本号')
for(const product of ['app','tablet']){
 const data={product,versions,pics:JSON.parse(read(product+'/pictures.json')),screens:{}}
 for(const v of versions){
  const html=read(product+'/v'+v.id+'.html').replace('<!--CARE14-->',()=>read('care-v1.4.html'))
  if(!html.includes('ASSETS')||!v[product]?.length)throw Error('检查模板和版本说明')
  data.screens[v.id]=html
 }
 const out=path.join('dist',product)
 fs.mkdirSync(out,{recursive:true})
 const html=read('shell.html').replace('DATA_HERE',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
 fs.writeFileSync(path.join(out,'index.html'),html)
}
fs.cpSync('admin','dist/admin',{recursive:true})
fs.copyFileSync("portal.html","dist/index.html")
if(process.argv.includes("--pages")){
 fs.cpSync("dist","docs",{recursive:true,filter:src=>fs.statSync(src).isDirectory()||src.endsWith(".html")})
 fs.writeFileSync("docs/.nojekyll","")
}
