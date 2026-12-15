let setupPage=null
const demoUrl=dest=>{
 const u=new URL(parent.location.href)
 if(['8788','8789'].includes(u.port)){u.port=dest==='app'?'8788':'8789';u.pathname='/'}
 else u.pathname=u.pathname.replace(/\/(app|tablet)\/(index.html)?$/, '/'+dest+'/')
 u.hash='login';return u.href
}
function jump(dest){parent.location.href=demoUrl(dest)}
function finishSetup(){
 setupPage=null
 if(/^#(login|codes|bind-|download|resume)/.test(parent.location.hash))parent.history.replaceState(null,'','#v1.4')
 exit()
}
function wizard(step,name,content,prev=finishSetup){
 const total=pad?4:8,index=pad?step-4:step
 show(name,()=>'<div class="progress">'+Array.from({length:total},(_,i)=>'<i class="'+(i<index?'done':'')+'"></i>').join('')+'</div>'+hint((pad?'小林平板':'手机 App')+'　·　'+index+' / '+total+'　　模拟体验')+content()+hint('请使用示例信息，演示不会调用摄像头或保存照片。')+btn('查看登录流程图',()=>{const fields=[...document.querySelectorAll('#care input,#care select')].map(v=>[v.id,v.value]);diagram(()=>{wizard(step,name,content,prev);for(const [id,val] of fields)if(q('#'+id))q('#'+id).value=val})},'wide'),prev)
 setupPage=step
}
function diagram(prev=finishSetup){
 show('首次使用流程',()=>'<div style="overflow:auto;background:white;border-radius:3cqw"><div style="width:100%" id="flowchart">FLOW_SVG</div></div>'+flex(btn('放大 / 还原',()=>{let e=q('#flowchart');e.style.width=e.style.width==='100%'?'190%':'100%'})+(pad?btn('返回',prev,'primary'):btn('开始手机流程',phoneStart,'primary'))),prev)
}
const hash=parent.location.hash
const requested=Number(/^#bind-XL-2026-(\d{4,8})$/.exec(hash)?.[1])||0
const nextRobot=()=>Math.max(3,...D.devs.concat(D.removed).map(d=>d.id))+1
function qrTarget(kind,id){
 const u=new URL(demoUrl('app'))
 u.search=''
 if(['127.0.0.1','localhost'].includes(u.hostname))u.hostname='192.168.30.5'
 u.hash=kind==='app'?'download':'bind-'+code({id})
 return u.href
}
function qr(kind,id){
 const matrix=qrcode(0,'M')
 matrix.addData(qrTarget(kind,id));matrix.make()
 return '<span class="qr" data-value="'+esc(qrTarget(kind,id))+'">'+matrix.createSvgTag({cellSize:6,margin:24,scalable:true})+'</span>'
}
function codes(fresh=false){
 const bound=!fresh&&D.devs.find(v=>v.id===D.setup?.id),id=bound?bound.id:nextRobot()
 const ready=bound&&members(bound).some(v=>v.id===D.setup.pid)
 const label=k=>k==='app'?'App 下载码':'设备绑定码'
 function zoom(k){
 show(label(k),()=>'<div class="qrLead"><strong>'+(k==='app'?'使用手机扫码下载':code({id}))+'</strong></div>'+qr(k,id)+hint(k==='app'?'此码打开网页安装演示。':'请先在手机端完成模拟安装和登录。')+wide('返回双码页',()=>codes(fresh)),()=>codes(fresh))
 setupPage='qr'
 }
 const card=k=>btn(label(k),()=>zoom(k)).replace('>'+label(k)+'</button>',' aria-label="'+label(k)+'"><strong>'+label(k)+'</strong>'+qr(k,id)+hint('点击放大')+'</button>')
 show('欢迎使用小林',()=>'<div class="qrLead"><strong>扫码绑定小林</strong>'+hint('演示无需扫码，点击「下一步」即可体验')+'</div><div class="codes">'+card('app')+card('robot')+'</div><div class="readout">设备编号<b>'+code({id})+'</b></div>'+
 wide('下一步',()=>{
 const p=(ready&&D.people.find(v=>v.id===D.setup.pid))||person()||D.people.find(v=>owner(v))
 if(!p)return finishSetup()
 networkStep({id:p.dev,pid:p.id,preview:!ready,number:code({id})},()=>codes(fresh))
 })+
 hint(ready?'已使用手机端添加的被监护人。':'已为你准备好示例用户和网络，无需手动填写。')+btn('查看登录流程图',()=>diagram(()=>codes(fresh)),'wide subtle'))
 setupPage='qr'
}
function illustration(kind){
 if(kind!=='face')return qr(kind,requested||nextRobot())
 const marks='<g stroke="#2a77de" stroke-width="3.5" fill="none" stroke-linecap="round"><ellipse cx="60" cy="60" rx="31" ry="39"/><path d="M48 51v6m24-6v6M49 73Q60 84 71 73"/></g>'
 return '<svg viewBox="0 0 120 120" style="display:block;margin:4cqw auto;width:43cqw;max-height:24vh" fill="#174576"><rect width="120" height="120" rx="16" fill="#f1f7ff"/>'+marks+'<path d="M8 28V8H28M92 8H112V28M8 92V112H28M92 112H112V92" fill="none" stroke="#3281ff" stroke-width="3"/></svg>'
}
function phoneStart(){
 wizard(1,'扫码下载 App',()=>box(illustration('app')+info('第一步 · 扫描下载码','请先安装智慧林 App，再扫描机器人机身上的设备码。'))+wide('模拟扫描下载码',install))
}
function install(){
 wizard(2,'安装智慧林 App',()=>box(info('智慧林 App','模拟下载安装，不会在手机上安装软件。'))+wide('下载并安装',()=>wizard(2,'安装完成',()=>box(info('智慧林 App 已安装','使用设备管理员账号登录。'))+wide('打开 App',adminLogin),install)),phoneStart)
}
function adminLogin(){
 wizard(3,'管理员登录',()=>box(input('manager','管理员手机号','13900000001',11)+hint('管理员手机号用于登录手机端，稍后另填被监护人手机号。'))+wide('模拟登录',()=>{
 if(!/^1\d{10}$/.test(value('manager')))return err('请输入 11 位手机号')
 D.demoInstalled=true;save();scanRobot()
 }),install)
}
function scanRobot(){
 const id=requested||nextRobot()
 wizard(4,'绑定小林',()=>box(illustration('robot')+info('第二步 · 扫描小林设备码','请对准小林机身上的设备码。'))+wide('模拟扫描设备码',()=>{
 wizard(4,'确认绑定',()=>box(info('小林机器人',code({id})))+wide('绑定小林',()=>{
 if(D.devs.some(d=>d.id===id)||D.removed.some(d=>d.id===id))return err('该设备已绑定或已移除，请返回双码页选择新设备。')
 D.devs.push({id,name:'小林 '+id,admin:true});D.app=id;D.setup={id};save();enroll()
 }),scanRobot)
 }),adminLogin)
}
function enroll(){
 let i=6;while(D.people.some(p=>p.phone===String(13800000000+i)))i++
 addPerson(false,true,String(13800000000+i))
}
function handoff(){
 const p=D.people.find(v=>v.id===D.setup?.pid)
 if(!p)return enroll()
 wizard(5,'被监护人已添加',()=>box(info(p.name,p.phone+' · '+(p.face?'已录入人脸':'将在平板录入人脸'))+line('请在 '+short(owner(p))+' 上连接 Wi-Fi，再使用上方手机号登录。'))+wide('转到小林平板',()=>jump('tablet'))+btn('返回 App 首页',finishSetup,'wide'))
}
function startSetup(){
 if(!pad)return phoneStart()
 const d=D.devs.find(d=>d.id===D.setup?.id),p=members(d).find(v=>v.id===D.setup?.pid)
 if(!d||!p)return codes()
 if(D.setup.online)return tabletLogin(D.setup)
 networkStep(D.setup,()=>codes())
}
function networkStep(session,prev){
 const d=D.devs.find(v=>v.id===session.id)
 wizard(6,'配置平板网络',()=>box(info(d.name,session.number||code(d))+'<label>选择 Wi-Fi<select id="network"><option>小林家庭网络</option><option>客厅 Wi-Fi</option></select></label>'+hint('演示网络免密，无需输入真实密码。'))+wide('下一步',()=>{session.online=value('network');if(!session.preview){D.setup=session;save()}tabletLogin(session)}),prev)
}
function tabletLogin(session){
 const d=D.devs.find(v=>v.id===session?.id)
 if(!d||!session.online)return startSetup()
 const p=members(d).find(v=>v.id===session.pid)
 wizard(7,'手机号登录',()=>box(info(d.name,'已连接 · '+session.online)+input('loginPhone','被监护人手机号',p?.phone||'',11)+hint('已填入被监护人手机号，可直接继续。'))+wide('下一步',()=>{
 const who=members(d).find(v=>v.phone===value('loginPhone'))
 if(!who)return err('该手机号未绑定此小林，请核对后重新输入。')
 faceStep(who,session)
 }),()=>networkStep(session,()=>codes()))
}
function faceStep(p,session){
 const known=p.face
 wizard(8,known?'刷脸登录':'录入人脸',()=>box(illustration('face')+info(p.name,known?'已有人脸信息，请正对屏幕完成验证。':'手机端尚未录入人脸。请面向屏幕，保持光线充足并露出完整面部。'))+
 wide('完成并进入首页',()=>{
 if(p.dev!==session?.id||!session.online)return startSetup()
 p.face=true;D.pad=p.dev;D.login[p.dev]=p.id;if(!session.preview){session.pid=p.id;session.completed=true;D.setup=session}save();finishSetup();say('登录成功 · '+p.name)
 }),()=>tabletLogin(session))
}
window.addEventListener('load',()=>{if(pad&&hash==='#codes')return codes()
 if(!pad&&hash==='#resume'&&D.setup?.id===D.app&&admin())return enroll()
 if(!pad&&hash==='#download')return install()
 if(!pad&&requested)return D.demoInstalled?scanRobot():phoneStart()
 if(hash==='#login')return startSetup()
 if(pad)return codes(!!D.setup?.completed)
 phoneStart()
})
