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
function phoneStart(){
 wizard(1,'扫码下载 App',()=>box(qr('app')+info('第一步 · 扫描下载码','请先安装智慧林 App，再扫描机器人机身上的设备码。'))+wide('模拟扫描下载码',install))
}
function install(){
 wizard(2,'安装智慧林 App',()=>box(info('智慧林 App','模拟下载安装，不会在手机上安装软件。'))+wide('下载并安装',()=>wizard(2,'安装完成',()=>box(info('智慧林 App 已安装','使用设备管理员账号登录。'))+wide('打开 App',adminLogin),install)),phoneStart)
}
function adminLogin(){
 const a=art('ref3',install)
 const input=a.field('管理员手机号','13900000001',26,34.3,60,5.5)
 a.field('示例验证码','123456',10,42.4,54,5.5,6)
 a.text('✓',8.1,51,5,2.5,'check')
 a.text('模拟登录 · 使用示例账号',14,68,72,5,'plain')
 const submit=a.hit('登录',7,55,86,8,()=>{D.demoInstalled=true;save();scanRobot()})
 const login=submit.onclick
 submit.onclick=()=>/^1\d{10}$/.test(input.value)?login():a.text('请填写 11 位手机号',14,68,72,5,'warn')
}
function scanRobot(){
 const id=requested||nextRobot()
 const a=art('ref6',adminLogin)
 a.hit('扫码绑定',9,65,82,8,scanner)
 a.hit('如何获取二维码',17,73,66,7,()=>{
 const b=art('ref7',scanRobot);b.arrow()
 b.place('div',33,64,34,16).innerHTML=qr('robot',id)
 b.hit('扫码绑定',4,88,92,9,scanner)
 })
 function scanner(){
 const b=art('ref8',scanRobot);b.arrow()
 b.hit('模拟扫描设备码',7,19,86,50,confirmDevice)
 b.hit('下一步',9,78,82,6.5,confirmDevice,'下一步')
 }
 function confirmDevice(){
 wizard(4,'确认绑定',()=>box(info('小林机器人',code({id})))+wide('绑定小林',()=>{
 if(D.devs.some(d=>d.id===id)||D.removed.some(d=>d.id===id))return err('该设备已绑定或已移除，请返回双码页选择新设备。')
 D.devs.push({id,name:'小林 '+id,admin:true});D.app=id;D.setup={id};save();enroll()
 }),scanRobot)
 }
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
 setupPage=6
 const a=art('ref29',prev);a.arrow()
 const status=a.text('已连接 ZHL · 模拟网络',7,78,86,7,'note')
 const next=a.hit('下一步',5,86,90,7,()=>{
 session.online=network;if(!session.preview){D.setup=session;save()}tabletLogin(session)
 },'下一步')
 let network='ZHL',on=true
 function choose(name,x,y,w,h,action){
 const button=a.hit(name,x,y,w,h);button.onclick=action
 }
 function select(v){on=true;network=v;status.textContent='已连接 '+v+' · 模拟网络';next.disabled=false}
 ;['ZHL','zhihuilin','ZHL','zhihuilin','FC505F_A201'].forEach((v,i)=>choose(v,4,[25,34,49,58,67][i],92,8,()=>select(v)))
 choose('刷新',34,79,32,6,()=>select(network))
 choose('开启 WLAN',80,11,16,9,()=>{on=!on;next.disabled=!on;status.textContent=on?'已连接 '+network:'请开启 WLAN'})
}
function tabletLogin(session){
 const d=D.devs.find(v=>v.id===session?.id)
 if(!d||!session.online)return startSetup()
 setupPage=7
 const p=members(d).find(v=>v.id===session.pid)
 const a=art('ref33',session.settings?repaint:()=>networkStep(session,()=>codes()))
 a.text('手机号登录 · 使用示例信息',6,18,87,5,'welcome')
 a.text(session.number||code(d),16,54.2,68,6.2,'grey')
 const phone=a.field('被监护人手机号',p?.phone||'',19,62.1,62,6.1);phone.id='loginPhone';phone.className='grey'
 if(session.settings){
 const list=a.place('select',17,69.8,66,6.6)
 list.setAttribute('aria-label','示例登录账号')
 for(const member of members(d))list.add(new Option(member.name+' · '+member.phone,member.phone,false,member===p))
 list.onchange=()=>phone.value=list.value
 }else a.text('123456',19,70.1,39,6,'grey')
 a.text('✓',18.5,90.8,5,3,'check')
 const step=a.hit('下一步',15,80.9,70,7.2,null,'下一步')
 const back=a.hit('返回上级',85,4,15,11,session.settings?repaint:()=>networkStep(session,()=>codes()),'‹')
 back.style.cssText+=';background:#eaf3ff;color:#142b50;top:5%;height:8%;width:11%'
 step.onclick=()=>{
 const who=members(d).find(v=>v.phone===phone.value.trim())
 if(!who)return a.text('该手机号未绑定此小林，请核对后重新输入。',4,89,92,6,'warn')
 a.layer.remove();faceStep(who,session)
 }
}
function faceStep(p,session){
 const back=()=>tabletLogin(session)
 const done=()=>{ if(p.dev!==session?.id||!session.online)return startSetup()
 p.face=true;D.pad=p.dev;D.login[p.dev]=p.id;if(!session.preview){session.pid=p.id;session.completed=true;D.setup=session}save();finishSetup();say('登录成功 · '+p.name)
 }
 if(p.face)capture(p.name,true,done,back)
 else addFace(p.name,done,back)
}
window.addEventListener('load',()=>{if(pad&&hash==='#codes')return codes()
 if(!pad&&hash==='#resume'&&D.setup?.id===D.app&&admin())return enroll()
 if(!pad&&hash==='#download')return install()
 if(!pad&&requested)return D.demoInstalled?scanRobot():phoneStart()
 if(hash==='#login')return startSetup()
 if(pad)return codes(!!D.setup?.completed)
 phoneStart()
})
