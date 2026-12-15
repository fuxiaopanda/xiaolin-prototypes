# 小林机器人交互原型

手机 App、机器人平板与管理后台共用一个私有仓库。界面中包含演示数据和设计素材，请勿公开发布。

## 本地运行

安装 Node.js 18 或更新版本，在仓库根目录运行 `node build.cjs`，随后用浏览器打开对应入口。构建无需安装第三方依赖。

| 项目 | 生成入口 | 源码 |
|---|---|---|
| 手机 App | dist/app/index.html | app |
| 机器人平板 | dist/tablet/index.html | tablet |
| 机器人后台 | dist/admin/index.html | admin |

可选用 Python 在本机预览，在三个终端分别运行以下命令。

```sh
python -m http.server 8787 --bind 127.0.0.1 --directory dist/admin
python -m http.server 8788 --bind 127.0.0.1 --directory dist/app
python -m http.server 8789 --bind 127.0.0.1 --directory dist/tablet
```

## 发布新版本

1. 将 app 与 tablet 中最近的页面模板各复制一份，例如 v1.2.html。未变更的一端沿用上一版内容。保留 ASSETS 占位符。
2. 每端的 pictures.json 按图片编号共用。新增画面时使用新编号，保留历史编号及其内容。
3. 将版本号、日期、标题和两端各自的更新说明加到 versions.json 首位。第一条是默认版本。
4. 运行 `node build.cjs`，测试左右栏、窄屏入口、历史版本和原型交互。版本链接使用 #v1.0 这样的片段。
5. 由维护者将生成的三个目录分别部署到对应的静态服务。提交代码不会自动覆盖正在演示的页面。

## 协作

仅仓库所有者邀请的协作者参与开发。接受邀请后从 main 创建功能分支，推送分支并提交 Pull Request，写明影响端、变更和验证结果。合并前由仓库所有者审阅。请勿提交访问密钥、客户数据、服务日志、原始设计文档和个人环境配置。
