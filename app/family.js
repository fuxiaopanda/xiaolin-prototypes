function addFamily(p,prev,listBack){
 const d={name:'',fullName:'',phone:'',gender:'男',style:'温柔亲切',voice:'系统默认音色',memory:'',phrases:['','','','']}
 let a,leave,existing
 function page(id,back,height){
  a=art('ref'+id,back,height);a.arrow()
  leave=a.leave
 }
 function control(label,x,y,w,h,fn){
  const b=a.place('button',x,y,w,h);b.setAttribute('aria-label',label);b.onclick=fn;return b
 }
 function field(label,key,x,y,w,h,max,source=d){
  const e=a.field(label,source[key],x,y,w,h,max)
  e.style.cssText+=';background:#edf5fc;font-size:3.6cqw;border-radius:0;padding:0 1cqw'
  e.placeholder='请输入'+label;e.oninput=()=>source[key]=e.value
  return e
 }
 function basic(){
  parent.describe(0,'添加紧急联系人','为'+p.name+'添加联系人。手机号无需注册。填写基础信息后设置音色和常用语，提交后等待审核。')
  page(29,prev)
  const photo=control('修改照片',32,18,36,18,()=>file.click())
  control('选择照片',39,31,22,5,()=>file.click())
  const file=a.place('input',0,0,0,0);file.type='file';file.accept='image/*';file.hidden=true
  function paint(){if(d.photo)photo.style.cssText+=';background:center/cover url('+d.photo+');border-radius:50%'}
  paint()
  file.onchange=async()=>{
   if(!file.files[0])return
   try{
    const img=await createImageBitmap(file.files[0]),s=Math.min(img.width,img.height)
    const canvas=document.createElement('canvas');canvas.width=canvas.height=180
    canvas.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,180,180)
    img.close();d.photo=canvas.toDataURL('image/jpeg',.85);paint()
   }catch{say('请选择有效图片')}
  }
  const choices=['男','女'].map((g,i)=>control(g,35+i*16,35.5,15,4,()=>{d.gender=g;sync()}))
  function sync(){choices.forEach((b,i)=>{const g=['男','女'][i];b.textContent=(d.gender===g?'● ':'○ ')+g;b.style.background='white';b.style.fontSize='3.6cqw';b.style.color=d.gender===g?'#217afa':'#33405b'})}
  sync()
  field('昵称','name',24,49,65,4.8,10)
  field('姓名','fullName',24,55.4,65,4.8,20)
  field('手机号','phone',26,61.8,63,4.8,11).inputMode='tel'
  control('下一步',4,90,92,8,()=>{
   for(const k of ['name','fullName','phone'])d[k]=d[k].trim()
   if(!d.name||!d.fullName)return say('请填写昵称和姓名')
   if(!/^1[3-9]\d{9}$/.test(d.phone))return say('请输入正确的手机号')
   if(p.phone===d.phone)return say('不能添加本人号码')
   existing=D.contacts.find(c=>c.phone===d.phone)
   if(existing&&p.contacts.includes(existing.id))return say('该手机号已在联系人列表中')
   if(existing)return leave(()=>confirmIt('关联已有联系人','该手机号已有联系人资料，确认沿用并关联到'+short(p)+'？',submit,basic))
   leave(settings)
  })
 }
 function settings(){
  const custom=d.voice==='自定义音色'
  parent.describe(0,'添加紧急联系人 · 人设','选择系统音色和说话风格，或创建自定义音色。可生成并修改常用语，补充希望记住的事。')
  page(custom?31:30,basic,120.8)
  function select(label,items,key,y){
   const e=a.place('select',52,y,40,5);e.setAttribute('aria-label',label)
   e.style.cssText+=';background:white;color:#50617e;border:none;text-align:right;font-size:3.6cqw'
   items.forEach(v=>e.add(new Option(v,v,false,v===d[key])))
   e.onchange=()=>{d[key]=e.value;if(key==='voice')leave(settings)}
  }
  select('IP音色选择',['系统默认音色','自定义音色'],'voice',24.2)
  if(custom){
   const b=control('前往创建',55,30,38,5.5,()=>leave(()=>voice(false)))
   if(d.audio){b.style.background='white';b.style.color='#217afa';b.textContent='已创建 · 修改'}
  }else select('说话风格',['温柔亲切','活泼开朗','沉稳耐心'],'style',30.2)
  const fields=d.phrases.map((_,i)=>field(['问安','随机一','随机二','通知'][i],i,20,42.6+i*4.3-(custom ? .45 : 0),i===2?61:70,3,60,d.phrases))
  function fill(i,text){fields[i].value=d.phrases[i]=text}
  control('生成',74,16,19,5,()=>['早上好，我是'+d.name+'。','今天过得怎么样？','有空一起散散步吧。','早点休息，明天再聊。'].forEach((s,i)=>{if(!d.phrases[i])fill(i,s)}))
  function extra(){
   const i=d.phrases.length
   if(i>=6)return say('最多添加两条额外常用语')
   d.phrases.push('')
   extraField(i).focus()
  }
  function extraField(i){return field('补充常用语'+(i-3),i,9,76+(i-4)*5,82,4,60,d.phrases)}
  for(let i=4;i<d.phrases.length;i++)extraField(i)
  control('添加常用语',82,50,10,5,extra)
  const memo=a.place('textarea',9,66,82,9);memo.setAttribute('aria-label','希望它记住的事');memo.maxLength=300;memo.value=d.memory;memo.placeholder='写下您想让它记住的事…'
  memo.style.cssText+=';background:#edf5fc;border:none;resize:none;font:3.6cqw sans-serif'
  memo.oninput=()=>d.memory=memo.value
  a.hit('上一步',4,88,39,8,basic)
  control('提交',44,88,52,8,()=>{
   if(custom&&!d.audio)return say('请先创建自定义音色')
   if(!d.phrases.some(s=>s.trim()))return say('请填写或生成家人常说的话')
   leave(submit)
  })
 }
 function voice(record){
  parent.describe(0,'自定义音色克隆','原型使用示例音频展示导入、录制和保存流程，不采集声音，也不生成真实音色。')
  page(record?33:32,settings)
  a.hit(record?'导入音频':'录制音频',record?7:50,19,42,6,()=>voice(!record))
  let ready=false,agreed=false
  const consent=control('同意隐私合规协议',6,record?69:68,8,5,()=>{agreed=!agreed;sync()})
  const saveAudio=control('保存音频',4,90,92,8,()=>{d.audio=true;leave(settings)})
  function sync(){
   consent.style.background='white';consent.style.color='#217afa';consent.textContent=agreed?'☑':'☐'
   saveAudio.disabled=!ready||!agreed;saveAudio.style.background=saveAudio.disabled?'#adb9cd':'#217afa';saveAudio.style.borderRadius='10cqw';saveAudio.style.color='white';saveAudio.textContent='保存音频'
  }
  sync()
  control(record?'添加录制':'导入',record?7:68,record?51:30,record?86:25,7,e=>{ready=true;e.target.textContent=record?'已录制':'已导入';e.target.style.background='#edf5fc';e.target.style.color='#217afa';sync()})
 }
 function submit(){
  let c=existing
  if(!c){
   c={...d,id:Date.now(),creator:p.id,status:'审核中',word:d.phrases.filter(Boolean).join(' / ')}
   if(d.voice!=='自定义音色')delete c.audio
   D.contacts.push(c)
  }
  if(!p.contacts.includes(c.id))p.contacts.push(c.id)
  save();contacts(c.status!=='已通过',listBack)
 }
 basic()
}
