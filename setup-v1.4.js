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
 if(/^#(step-|login|codes|bind-|download|resume)/.test(parent.location.hash))parent.history.replaceState(null,'','#v1.4')
 exit()
}
function wizard(step,name,content,prev=finishSetup){
 show(name,content,prev)
 parent.describe(step,name)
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
 show(label(k),()=>'<div class="qrLead"><strong>'+(k==='app'?'使用手机扫码下载':code({id}))+'</strong></div>'+qr(k,id)+hint(k==='app'?'扫码下载智慧林 App。':'请在智慧林 App 中扫码绑定。')+wide('返回双码页',()=>codes(fresh)),()=>codes(fresh))
 setupPage='qr'
 }
 const card=k=>btn(label(k),()=>zoom(k)).replace('>'+label(k)+'</button>',' aria-label="'+label(k)+'"><strong>'+label(k)+'</strong>'+qr(k,id)+hint('点击放大')+'</button>')
 show('欢迎使用小林',()=>'<div class="qrLead"><strong>扫码绑定小林</strong>'+hint('下载智慧林 App，登录后扫描设备绑定码。')+'</div><div class="codes">'+card('app')+card('robot')+'</div><div class="readout">设备编号<b>'+code({id})+'</b></div>'+
 wide('下一步',()=>{
 const p=ready&&D.people.find(v=>v.id===D.setup.pid)
 if(!p)return err('请先在智慧林 App 中绑定此设备并添加被监护人。')
 networkStep({id:p.dev,pid:p.id,preview:!ready,number:code({id})},()=>codes(fresh))
 })+
 hint(ready?'已绑定被监护人。':'请在手机端完成绑定。'))
 parent.describe(0,'扫码绑定小林','先用手机扫描下载码，再在 App 中扫描设备码。可在底部操作流程中选择配网或登录。')
 setupPage='qr'
}
window.downloadCode=()=>qr('app')
function phoneStart(){parent.scanGuide(window.downloadCode(),1)}
function adminLogin(){
 const a=art('ref3',finishSetup)
 const input=a.field('管理员手机号','13900000001',26,34.3,60,5.5)
 parent.describe(3,'管理员登录')
 const otp=a.field('验证码','123456',10,42.4,54,5.5,6)
 a.text('✓',8.1,51,5,2.5,'check')
 const submit=a.hit('登录',7,55,86,8,()=>{D.demoInstalled=true;save();scanRobot()})
 const login=submit.onclick
 submit.onclick=()=>/^1\d{10}$/.test(input.value)?otp.value==='123456'?login():a.text('验证码错误',14,68,72,5,'warn'):a.text('请填写 11 位手机号',14,68,72,5,'warn')
}
function scanRobot(){
 parent.describe(4,'绑定机器人')
 const id=requested||nextRobot()
 const a=art('ref6',adminLogin)
 a.hit('扫码绑定',9,65,82,8,scanner)
 a.hit('如何获取二维码',17,73,66,7,help)
 function help(){
 parent.describe(4,'如何获取二维码')
 const b=art('ref7',scanRobot);b.arrow()
 b.place('div',33,64,34,16).innerHTML=qr('robot',id)
 b.hit('扫码绑定',4,88,92,9,()=>scanner(help))
 }
 function scanner(prev=scanRobot){
 parent.describe(4,'扫描设备码')
 const b=art('ref8',prev);b.arrow()
 b.hit('扫描设备码',7,19,86,50,()=>confirmDevice(prev))
 b.hit('下一步',9,78,82,6.5,()=>confirmDevice(prev),'下一步')
 }
 function confirmDevice(prev){
 wizard(4,'确认绑定',()=>box(info('小林机器人',code({id})))+wide('绑定小林',()=>{
 if(D.devs.some(d=>d.id===id)||D.removed.some(d=>d.id===id))return err('该设备已绑定或已移除，请返回双码页选择新设备。')
 preview=null;D.devs.push({id,name:'小林 '+id,admin:true});D.app=id;D.setup={id};save();enroll()
 }),()=>scanner(prev))
 }
}
function enroll(){
 let i=6;while(D.people.some(p=>p.phone===String(13800000000+i)))i++
 addPerson(false,true,String(13800000000+i))
}
function handoff(){
 const p=D.people.find(v=>v.id===D.setup?.pid)
 if(!p)return enroll()
 wizard(5,'被监护人已添加',()=>box(info(p.name,p.phone+' · '+(p.face?'已录入人脸':'待录入人脸'))+line('已绑定 '+short(owner(p))))+wide('完成',finishSetup),users)
 parent.describe(5,'被监护人已添加','点击第 6 步转到小林平板，为已绑定的机器人配网。')
}
function startSetup(){
 if(!pad)return adminLogin()
 const d=D.devs.find(d=>d.id===D.setup?.id),p=members(d).find(v=>v.id===D.setup?.pid)
 if(!d||!p)return codes()
 if(D.setup.online)return tabletLogin(D.setup)
 networkStep(D.setup,()=>codes())
}
function networkStep(session,prev){
 parent.describe(6,'连接无线网络')
 setupPage=6
 const a=art('ref29',prev);a.arrow()
 const status=a.text('已连接 ZHL',7,78,86,7,'note')
 const next=a.hit('下一步',5,86,90,7,()=>{
 session.online=network;if(!session.preview){D.setup=session;save()}tabletLogin(session)
 },'下一步')
 let network='ZHL',on=true
 function choose(name,x,y,w,h,action){
 const button=a.hit(name,x,y,w,h);button.onclick=action
 }
 function select(v){on=true;network=v;status.textContent='已连接 '+v+'';next.disabled=false}
 ;['ZHL','zhihuilin','ZHL','zhihuilin','FC505F_A201'].forEach((v,i)=>choose(v,4,[25,34,49,58,67][i],92,8,()=>select(v)))
 choose('刷新',34,79,32,6,()=>select(network))
 choose('开启 WLAN',80,11,16,9,()=>{on=!on;next.disabled=!on;status.textContent=on?'已连接 '+network:'请开启 WLAN'})
}
function tabletLogin(session){
 const d=D.devs.find(v=>v.id===session?.id)
 if(!d||!session.online)return startSetup()

 setupPage=7
 const p=members(d).find(v=>v.id===session.pid)||members(d)[0]
 const a=art('ref33',session.settings?repaint:()=>networkStep(session,()=>codes()))
 a.text('手机号登录',6,18,87,5,'welcome')
 a.text(session.number||code(d),16,54.2,68,6.2,'grey')
 const phone=a.field('被监护人手机号',p?.phone||'',19,62.1,62,6.1);phone.id='loginPhone';phone.className='grey'
 if(session.settings){
 const list=a.place('select',17,69.8,66,6.6)
 list.setAttribute('aria-label','登录账号')
 for(const member of members(d))list.add(new Option(member.name+' · '+member.phone,member.phone,false,member===p))
 list.onchange=()=>{phone.value=list.value;phone.oninput()}
 }else{const otp=a.field('验证码','123456',19,70.1,39,6,6);otp.className='grey';otp.id='loginOtp'}
 let simulation=null
 const account=()=>members(d).find(v=>v.phone===phone.value.trim())
 function explain(){
  const user=account()
  const known=simulation??user?.face
  const status=user?(simulation===null?'当前账号':'临时预览')+' · '+user.name+' · '+(known?'已绑定面容':'未绑定面容'):'请输入本机已绑定的手机号'
  parent.describe(7,'手机号登录','点击「下一步」后，小林核对手机号和验证码，再根据该账号的面容记录自动进入对应页面。')
  const choices=[true,false].map(bound=>{
   const target=members(d).find(v=>Boolean(v.face)===bound)
   return {bound,active:!!user&&Boolean(known)===bound,preview:!target,select(){
    const selected=target||user||p
    if(!selected)return
    phone.value=selected.phone
    const list=a.layer.querySelector('select')
    if(list)list.value=phone.value
    simulation=target?null:bound
    explain()
   }}
  })
  parent.loginPaths(status,choices)
 }
 phone.oninput=()=>{simulation=null;explain()}
 explain()
 a.text('✓',18.5,90.8,5,3,'check')
 const step=a.hit('下一步',15,80.9,70,7.2,null,'下一步')
 const back=a.hit('返回上级',85,4,15,11,session.settings?repaint:()=>networkStep(session,()=>codes()),'‹')
 back.style.cssText+=';background:#eaf3ff;color:#142b50;top:5%;height:8%;width:11%'
 step.onclick=()=>{
 if(!session.settings&&a.layer.querySelector('#loginOtp').value!=='123456')return a.text('验证码错误',4,89,92,6,'warn')
 const who=account()
 if(!who)return a.text('该手机号未绑定此小林，请核对后重新输入。',4,89,92,6,'warn')
 a.layer.remove();faceStep(who,session,simulation)
 }
}
function faceStep(p,session,simulation=null){
 setupPage=8
 const known=simulation??p.face
 parent.describe(8,known?'面容登录':'首次添加面容',(simulation===null?'':'临时预览，不修改账号资料。')+(known?'该账号已绑定面容，无需再次录入。正对镜头，点击「刷脸登录」，验证通过后进入首页。':'该账号尚未绑定面容。点击「开始添加」，正对镜头拍照，录入成功后点击「立即体验」进入首页。下次使用该账号时直接刷脸登录。')+'|查看另一条路径|返回第 7 步，在底部选择另一种示例。')
 const back=()=>tabletLogin(session)
 const done=()=>{ if(p.dev!==session?.id||!session.online)return startSetup()
 if(simulation!==null)return finishSetup()
 p.face=true;D.pad=p.dev;D.login[p.dev]=p.id;if(!session.preview){session.pid=p.id;session.completed=true;D.setup=session}save();finishSetup();say('登录成功 · '+p.name)
 }
 if(known)capture(p.name,true,done,back)
 else addFace(p.name,done,back)
}
window.visitStep=step=>{
 if(pad&&step===8&&setupPage===8)return
 if(pad&&step===8&&setupPage===7)return root.querySelector('.artboard button[aria-label=下一步]')?.click()
 const dest=step<6?'app':'tablet'
 if(pad!==(dest==='tablet')){
  const u=new URL(demoUrl(dest));u.hash='step-'+step;parent.location.href=u.href;return
 }
 if(step<=2)return parent.scanGuide(window.downloadCode(),step)
 close()
 if(step<=4)return step===3?adminLogin():scanRobot()
 if(step===5){
  if(!admin())return show('添加被监护人',()=>box('请使用设备管理员账号绑定小林。')+wide('绑定小林',scanRobot),finishSetup)
  return enroll()
 }
 const user=D.people.find(p=>p.dev&&p.dev===D.setup?.id&&p.id===D.setup.pid)||person()||D.people.find(p=>owner(p))
 if(!user)return codes()
 const session={id:user.dev,pid:user.id,online:step>6?'ZHL':null,preview:user.id!==D.setup?.pid}
 if(step===6)return networkStep(session,()=>codes())
 if(step===7)return tabletLogin(session)
 faceStep(user,session)
}
window.addEventListener('load',()=>{
 if(!pad&&/^#step-[12]$/.test(hash))adminLogin()
 if(/^#step-[1-8]$/.test(hash))return window.visitStep(Number(hash.at(-1)))
if(pad&&hash==='#codes')return codes()
 if(!pad&&hash==='#resume'&&D.setup?.id===D.app&&admin())return enroll()
 if(!pad&&hash==='#download'){adminLogin();return window.visitStep(2)}
 if(!pad&&requested)return D.demoInstalled?scanRobot():adminLogin()
 if(hash==='#login')return startSetup()
 if(pad)return codes(!!D.setup?.completed)
 adminLogin()
})
