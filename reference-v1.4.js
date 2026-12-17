// PDF artboards use percentages so the same controls follow the device viewport.
function art(id,back,height=100){
 const layer=document.createElement('section')
 const oldRoute=route,base=document.getElementById('care')
 if(base)base.hidden=true
 layer.className='artboard'
 const panel=height===100?layer:document.createElement('div')
 if(panel!==layer){
  layer.style.overflowY='auto'
  panel.style.cssText='position:relative;height:'+height+'%;background:center/100% 100% no-repeat'
  layer.append(panel)
 }
 panel.style.backgroundImage='url("'+pics[id]+'")'
 root.append(layer)
 layer.onpointerdown=layer.onpointerup=e=>e.stopPropagation()
 function leave(fn){
  layer.remove();if(base)base.hidden=false
  route=oldRoute;fn?.()
 }
 route=()=>leave(back)
 function place(tag,x,y,w,h){
  const el=document.createElement(tag)
  el.style.cssText='position:absolute;left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
  panel.append(el);return el
 }
 function hit(name,x,y,w,h,fn,label=''){
  const el=place('button',x,y,w,h)
  el.setAttribute('aria-label',name);el.textContent=label
  el.onclick=()=>leave(fn)
  if(label)el.className='paint'
  return el
 }
 function text(str,x,y,w,h,cls=''){
  const el=place('div',x,y,w,h);el.className='value '+cls;el.textContent=str;return el
 }
 function field(name,v,x,y,w,h,max=11){
  const el=place('input',x,y,w,h);el.value=v;el.maxLength=max;el.setAttribute('aria-label',name);return el
 }
 function arrow(){hit('返回上级',0,2,16,11,back)}
 return {hit,text,field,place,arrow,layer,leave}
}
function addFace(name,done,cancel,profile=false){
 if(profile)parent.describe(0,'添加面容','点击开始添加，正对镜头拍照，确认后保存用户资料。')
 const screen=art(pad?(profile?'face83':'face35'):'face68',cancel)
 screen.arrow()
 const take=()=>capture(name,false,done,()=>addFace(name,done,cancel,profile))
 if(pad){
  screen.text(name,5,53.2,90,6)
  screen.hit('点击添加面容照片',4,17,92,30,take)
  screen.hit('开始添加',3.5,89.1,93,7,take,'开始添加')
 }else{
  screen.text(name,16.5,53.8,77,5.3)
  screen.hit('点击添加照片',19,21,62,28,take)
  screen.hit('开始添加',4,85,92,9,take)
 }
}
function capture(name,known,done,back){
 const screen=art('face36',back)
 screen.arrow()
 if(known)screen.text('刷脸登录',29,3.8,42,6.1,'heading')
 screen.text('请正对镜头',15,85.6,70,5,'note')
 const finish=()=>{
  if(known||!pad)return done()
  const success=art('face38',back)
  success.hit('立即体验',7,79,86,12,done)
  success.hit('返回上一步',68,54,31,11,back)
 }
 const label=known?'刷脸登录':'拍照'
 screen.hit(label,6.4,78.2,87.2,7.2,finish,known?label:'')
}
function referenceHeader(el,name,prev){
 const appPages={'用户管理':66,'紧急联系人':26,'智能硬件管理':55,'健康监测':41,'智能提醒':61,'告警记录':15,'呼叫记录':75,'用户信息':69,'体征阈值':70,'联系人详情':38,'添加紧急联系人':29}
 const tabletPages={'切换登录用户':82,'紧急联系人':6,'通话聊天':76,'呼叫记录':81,'用户信息':84,'联系人详情':78}
 const id=(pad?tabletPages:appPages)[name]
 if(!id)return
 const asset=pics['ref'+id]||pics[id]
 const head=el.querySelector('header')
 el.classList.add('reference')
 el.dataset.art=name
 if(name==='用户管理'||name==='切换登录用户'){
  for(const icon of el.querySelectorAll('.box .avatar')){
   icon.textContent=''
   icon.style.backgroundImage='url("'+asset+'")'
   icon.style.backgroundSize=pad?'900% auto':'771% auto'
   icon.style.backgroundPosition=pad?'10.3% 30.8%':'8.8% 24.32%'
  }
 }
 if(name==='智能硬件管理'&&!pad){
  head.classList.add('hardwareHeader')
  for(const icon of el.querySelectorAll('.box .avatar')){
   const kind=icon.nextElementSibling.querySelector('strong').textContent.split(' ')[0]
   const index=['毫米波雷达','血压计','血氧仪','跌倒摄像头','智能手表','蓝牙耳机'].indexOf(kind)
   if(index<0)continue
   icon.textContent=''
   icon.style.cssText='width:14cqw;height:16cqw;border-radius:0;background:white url("'+pics[57]+'") '+(index%2?83:17)+'% '+[29,59.3,89.2][Math.floor(index/2)]+'%/400% auto no-repeat'
  }
 }
 if(['紧急联系人','呼叫记录'].includes(name)){
  const tabs=[...el.querySelectorAll(':scope > .flex')].find(e=>e.textContent.includes(name==='紧急联系人'?'已通过':'日常通话'))
  tabs?.classList.add('segmented')
 }
 head.style.backgroundImage='url("'+asset+'")'
 head.querySelector('span').style.visibility='hidden'
 head.querySelector('button').classList.add('artBack')

 if(name==='体征阈值'){
  const tab=document.createElement('button')
  tab.className='artBack'
  tab.setAttribute('aria-label','用户信息')
  tab.style.cssText='position:absolute;left:22%;width:29%;top:35%;height:65%;background:none'
  tab.onclick=()=>prev()
  head.append(tab)
 }
 if(!['用户管理','切换登录用户','紧急联系人','智能硬件管理','智能提醒','告警记录','呼叫记录','通话聊天'].includes(name)||el.querySelector('input'))return
 const row=document.createElement('div')
 row.className='refSearch'
 const search=document.createElement('input');search.type='search'
 search.placeholder='搜索'+({'用户管理':'用户','切换登录用户':'用户','紧急联系人':'联系人','通话聊天':'联系人','智能硬件管理':'智能硬件'}[name]||name)
 search.setAttribute('aria-label',search.placeholder)
 row.append(search)
 const more=[...el.querySelectorAll('[data-act]')].find(b=>['添加被监护人','＋ 添加','＋ 添加智能硬件','添加提醒'].includes(b.textContent))
 if(more){more.setAttribute('aria-label',more.textContent);more.className='primary';more.textContent=pad?'＋ 添加':'＋';row.append(more)}
 head.after(row)
 const empty=document.createElement('small');empty.hidden=true;empty.textContent='未找到匹配的记录';row.after(empty)
 const cards=[...el.querySelectorAll(':scope > .box')].filter(b=>!b.textContent.startsWith('自动呼叫'))
 search.oninput=()=>{for(const c of cards)c.hidden=!c.textContent.includes(search.value.trim());empty.hidden=!search.value||cards.some(c=>!c.hidden)}
}
