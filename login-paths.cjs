const paths={
 app:[
  [1,'扫码下载','用手机相机扫描小林的 App 下载码。'],
  [2,'安装应用','下载并安装智慧林 App，安装完成后打开应用。'],
  [3,'管理员登录','使用管理员手机号和验证码登录智慧林 App。'],
  [4,'绑定机器人','使用 App 扫描设备绑定码，核对设备编号并绑定。'],
  [5,'添加被监护人','填写姓名和手机号，可选录入面容。保存后完成安卓端设置。']
 ],
 tablet:[
  [0,'展示双码','显示 App 下载码和设备绑定码，核对设备编号。'],
  [6,'连接无线网络','选择无线网络，连接成功后继续。'],
  [7,'手机号登录','使用本机已绑定的被监护人手机号登录。'],
  [8,'面容登录或录入','已绑定面容时直接刷脸登录，未绑定时先按引导录入面容。']
 ]
}
module.exports=product=>{
 const nodes=paths[product].map(([step,label,tip])=>({step,label,tip}))
 const name=product==='app'?'安卓':'平板'
 const height=nodes.length*130+112
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 ${height}" font-family="Microsoft YaHei,sans-serif" fill="#142e51">
 <rect width="100%" height="100%" fill="#f2f7ff"/>
 <text x="35" y="56" font-size="27" font-weight="bold">${name}端首次使用流程</text>
 ${nodes.map(({label,tip},i)=>`<g transform="translate(30 ${88+i*130})">
 <rect width="590" height="100" rx="18" fill="white"/>
 <circle cx="38" cy="49" r="20" fill="#2476ef"/>
 <text x="38" y="56" fill="white" font-size="19" text-anchor="middle">${i+1}</text>
 <text x="79" y="40" font-size="20" font-weight="bold">${label}</text>
 <text x="79" y="72" font-size="15" fill="#38516d">${tip}</text>
 ${i<nodes.length-1?'<path d="M295 103v22m-7-7 7 7 7-7" stroke="#2476ef" stroke-width="3" fill="none"/>':''}</g>`).join('')}</svg>`
 return {nodes,name,svg:svg.replace(/\n/g,'')}
}
