function loginBoard(id,step,title,tip,back){
 close()
 setupPage=step||'qr'
 const a=art('login'+id,back)
 a.layer.dataset.loginStep=step
 if(back)a.arrow()
 parent.describe(step,title,tip)
 return a
}
function codes(fresh=false){
 const bound=!fresh&&D.devs.find(v=>v.id===D.setup?.id)
 const id=bound?bound.id:nextRobot()
 const ready=bound&&members(bound).find(v=>v.id===D.setup.pid)
 const a=loginBoard(27,0,'扫码绑定小林','先扫描左侧下载码安装小林智伴 App，再在 App 内扫描右侧设备绑定码并添加被监护人。完成后点击下一步配网。演示可直接继续。')
 a.text('下载小林智伴 App，登录后扫描\n设备绑定码。',6.8,20.6,56,7.8).style.cssText+=';white-space:pre-line;border-radius:0;justify-content:flex-start;background:linear-gradient(90deg,#ebf7ff,#e0f1ff);font-size:3.65cqw;line-height:1.5;color:#425671'
 for(const [i,k] of ['app','robot'].entries()){
  const label=i?'设备绑定码':'App 下载码'
  const el=a.hit(label,4+i*48,40,44,25,()=>{
   show(label,()=>'<div class="qrLead"><strong>'+label+'</strong></div>'+qr(k,id)+wide('返回双码页',()=>codes(fresh)),()=>codes(fresh))
  })
  el.innerHTML=qr(k,id)
  el.style.background='white'
  a.hit('放大'+label,5+i*48,65,42,6).onclick=()=>el.click()
 }
 a.text(code({id}),48,74.3,46,5.7).style.cssText+=';background:#eaf2fd;justify-content:flex-end;color:#1266e5;font-weight:bold'
 a.hit('下一步',3,83,94,10,()=>{
  const user=ready||person()||D.people.find(p=>owner(p))
  if(!user)return codes(fresh)
  networkStep({id:user.dev,pid:user.id,number:code({id}),preview:!ready},()=>codes(fresh))
 })
}
function networkStep(session,prev){
 const again=()=>networkStep(session,prev)
 const a=loginBoard(28,6,'连接无线网络','选择 WLAN，输入密码后点连接。已连接的网络可查看或忘记。演示中可直接点击下一步。',prev)
 let network=session.online??'ZHL'
 const status=a.text(network?'已连接 '+network:'请选择网络',6,74.5,88,5,'note')
 const next=a.hit('下一步',6,87,88,8,()=>{
  session.online=network
  if(!session.preview){D.setup=session;save()}
  tabletLogin(session)
 },'下一步')
 next.disabled=!network
 function choose(name){
  const linked=name===network
  const modal=loginBoard(linked?30:29,6,linked?'已连接的网络':'连接 '+name,linked?'取消可返回配网页，忘记网络后需要重新连接。':'输入网络密码后连接。仿真可直接点击连接。',again)
  modal.text(linked?name:'输入“'+name+'”密码',16,linked?36:34,68,6,'note')
  modal.hit('取消',8,linked?56:54,34,9,again)
  if(!linked){
   const input=modal.field('无线网络密码','',12,43,62,6,64)
   input.type='password';input.style.background='#f3f7fb'
   modal.hit('显示密码',77,42,12,8).onclick=()=>input.type=input.type==='password'?'text':'password'
  }
  modal.hit(linked?'忘记此网络':'连接',49,linked?56:54,42,9,()=>{session.online=linked?'':name;again()})
 }
 ;['ZHL','zhihuilin','ZHL','zhihuilin','FC505F_A201'].forEach((name,i)=>{
  const y=[25,34,49,58,67][i]
  if((name===network)!==(name==='ZHL')){
   a.text(name+(name===network?'   ✓ 已连接':'   · 已保存'),5,y,90,8,'note')
  }
  a.hit(name,4,y,92,8,()=>choose(name))
 })
 a.hit('刷新',32,80,36,6,again)
 const toggle=a.hit('开启 WLAN',80,11,16,9)
 toggle.onclick=()=>{
  const off=toggle.getAttribute('aria-pressed')!=='false'
  toggle.setAttribute('aria-pressed',String(!off))
  toggle.style.filter=off?'grayscale(1)':''
  toggle.style.background=off?'#b9c4d6':''
  status.textContent=off?'请开启 WLAN':network?'已连接 '+network:'请选择网络'
  next.disabled=off||!network
  for(const b of a.layer.querySelectorAll('button'))if(b!==toggle&&b!==next&&b.getAttribute('aria-label')!=='返回上级')b.disabled=off
 }
}
function tabletLogin(session,mode=7,simulation=null){
 const d=D.devs.find(v=>v.id===session.id)
 const users=members(d)
 let user=users.find(p=>p.id===session.pid)||users[0]
 if(!user||!session.online)return startSetup()
 const face=mode===8
 const back=session.settings?repaint:()=>networkStep(session,()=>codes())
 const a=loginBoard(face?32:31,mode,face?'面容 ID 登录':'手机号登录',face?
 '点击「面容 ID 登录」直接识别，无需短信验证码。识别成功进入首页，可取消识别。未录入或未匹配时可改用手机号。':
 '使用被监护人的手机号与短信验证码登录。已录入面容的账号直接进入首页，无需再刷脸。未录入时，登录后可选择取消或去录入。',back)
 a.text('欢迎使用小林智伴',10,35,80,5).style.cssText+=';justify-content:center;background:linear-gradient(90deg,#f8faf4,#edf1f4,#e6eaf7);font-size:4.7cqw;font-weight:bold'
 const reopen=(tab=mode)=>tabletLogin({...session,pid:user.id},tab,simulation)
 a.text('当前设备号：'+(session.number||code(d)),11,40.3,78,5,'note').style.cssText+=';background:#eff3fa;font-size:3.6cqw'
 a.hit('手机号登录',7,46,42,9,()=>reopen(7))
 a.hit('面容 ID 登录',51,46,43,9,()=>reopen(8))
 let phone
 if(!face){
  phone=a.field('被监护人手机号',user.phone,9,58.8,82,5.6,11)
  phone.id='loginPhone';phone.inputMode='tel'
  const otp=a.field('验证码','123456',9,68.5,52,5.6,6)
  otp.id='loginOtp';otp.inputMode='numeric'
  a.hit('获取验证码',63,67,31,8).onclick=()=>{otp.value='123456';say('模拟验证码 123456')}
  const consent=a.hit('同意用户协议和隐私政策',18,88,9,6)
  consent.onclick=()=>{consent.textContent=consent.textContent?'':'✓';consent.style.color='#176dec'}
  phone.oninput=()=>{
   simulation=null
   const matched=users.find(p=>p.phone===phone.value.trim())
   if(matched)user=matched
   examples(matched)
  }
 }
 function examples(selected){
  const known=simulation??selected?.face
  parent.loginPaths(selected?(simulation===null?'当前账号':'临时预览')+' · '+selected.name:'请使用本机已绑定的手机号',[true,false].map(bound=>{
   const target=users.find(p=>Boolean(p.face)===bound)
   return {bound,active:!!selected&&!!known===bound,preview:!target,select(){
    if(target)user=target
    simulation=target?null:bound
    reopen()
   }}
  }))
  if(!face)parent.phoneBranch(Boolean(known))
 }
 examples(user)
 const submit=a.hit(face?'开始面容 ID 登录':'登录',6,face?85:77,88,10)
 submit.onclick=()=>{
  if(!face){
   const matched=users.find(p=>p.phone===phone.value.trim())
   if(phone.value.trim()&&!matched)return say('该手机号未绑定本机')
   if(matched)user=matched
  }
  const ctx={...session,pid:user.id,simulation}
  if(face)return recognize(ctx)
  if(simulation??user.face)return finishLogin(ctx)
  offerFace(ctx)
 }
}
function finishLogin(ctx,draft){
 const p=D.people.find(v=>v.id===ctx.pid&&v.dev===ctx.id)
 if(!p)return startSetup()
 if(ctx.simulation==null){
  if(draft){p.face=true;p.nickname=draft}
  D.pad=p.dev;D.login[p.dev]=p.id
  if(!ctx.preview)D.setup={id:p.dev,pid:p.id,online:ctx.online,completed:true}
  save()
 }
 finishSetup()
}
function recognize(ctx){
 const cancel=()=>tabletLogin(ctx,8,ctx.simulation)
 const a=loginBoard(33,9,'正在识别面容','正对镜头并保持不动。匹配成功后进入首页。点击取消识别可返回登录页。此处使用示例照片。',cancel)
 a.hit('取消识别',6,84,88,9,cancel)
 callTimer=setTimeout(()=>{
  if(!a.layer.isConnected)return
  const p=D.people.find(v=>v.id===ctx.pid&&v.dev===ctx.id)
  if(ctx.simulation??p?.face)return finishLogin(ctx)
  tabletLogin(ctx,7,ctx.simulation)
  say('未匹配到面容，请使用手机号登录')
 },2400)
}
function offerFace(ctx){
 const cancel=()=>finishLogin(ctx)
 const a=loginBoard(34,10,'现在录入面容 ID 吗？','手机号登录已成功。取消可直接使用首页，去录入可添加面容 ID。下次可以直接使用面容 ID 登录。',cancel)
 a.hit('取消',12,61,37,9,cancel)
 a.hit('去录入',51,61,37,9,()=>enrollFace(ctx))
}
function enrollFace(ctx,step=11,draft=''){
 const p=D.people.find(v=>v.id===ctx.pid&&v.dev===ctx.id)
 if(!p)return startSetup()
 const name=draft||p.nickname||p.name
 if(step===11){
  const a=loginBoard(35,11,'添加面容 ID','填写昵称，光线充足时正视镜头。点击添加面容照片或开始添加。',()=>offerFace(ctx))
  const nick=a.field('昵称',name,6,53.5,88,5.5,12)
  const take=()=>enrollFace(ctx,12,nick.value.trim()||name)
  a.hit('点击添加面容照片',25,17,50,30,take)
  a.hit('开始添加',4,89,92,7,take,'开始添加')
 }else if(step===12){
  const a=loginBoard(36,12,'拍摄面容','将脸部对准取景框，点击拍照。仿真使用示例照片，不调用摄像头。',()=>enrollFace(ctx,11,name))
  a.hit('拍照',6,78,88,9,()=>enrollFace(ctx,13,name))
 }else{
  const retry=()=>enrollFace(ctx,12,name)
  const a=loginBoard(37,13,'确认面容信息','核对昵称、姓名和手机号。可修改照片重新拍摄，点击确定后保存面容 ID 并进入首页。',retry)
  a.hit('修改照片',24,18,52,31,retry)
  ;[name,p.name,p.phone].forEach((v,i)=>a.text(v,26,51.4+i*7.9,67,5.8))
  a.hit('确定',6,83,88,10,()=>finishLogin(ctx,name))
 }
}
