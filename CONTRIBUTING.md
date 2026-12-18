# 小林智伴协作流程

先阅读 [项目开发规范](AGENTS.md) 和 [本地运行说明](README.md)。人工开发和使用 Codex 等 Agent 时遵循相同流程。

## 成员与权限

仓库公开可读。由负责人在 GitHub 的 Settings → Collaborators 邀请直接协作者。接受邀请后使用自己的账号操作。外部用户也能从自己的 fork 提交 PR，是否合并由负责人决定。本文约定团队工作方式，实际写入权限由 GitHub 设置控制。

## 从领取任务到提交审核

1. 在任务或 Issue 中写明负责人、目标端、入口、验收结果。多人同时改共享文件时先约定改动范围和合并顺序。
2. 首次参与克隆仓库。已有本地副本则进入仓库目录，检查工作区后从最新主分支创建任务分支。

```sh
git clone https://github.com/yiqigiaogiao/xiaolin-prototypes.git
cd xiaolin-prototypes
git status -sb
git fetch origin
git switch -c fix/tablet-binding-return origin/main
```

分支用 `feat/功能`、`fix/问题`、`docs/主题` 或 `refactor/模块`，尾部用简短英文和连字符。每个任务独立建分支。示例分支名按实际任务替换。

3. 按 [开发规范](AGENTS.md) 修改并验证。网页任务运行 `node build.cjs --pages`，核对源文件及对应构建结果。纯文档任务无需重新生成网页。
4. 用 `git status --short` 核对改动，用 `git add -- 文件路径` 逐项暂存实际文件。检查后提交。以下示例适用于平板绑定返回修复。

```sh
git diff --cached --check
git diff --cached --stat
git commit -m "fix(tablet): 从设备绑定码返回设置并保留登录状态"
git push -u origin HEAD
```

5. 打开 [新建 Pull Request](https://github.com/yiqigiaogiao/xiaolin-prototypes/compare)，选择目标 main 和自己的任务分支。按模板填写验收步骤、影响范围及测试结果，邀请仓库负责人审核。界面变化附脱敏截图，注明对应版本和角色。
6. 收到意见后在原分支追加提交。若主分支已有变更，在工作区干净时执行 `git fetch origin` 和 `git merge origin/main`。先解决源码冲突，重新构建生成页并复测。无法判断业务冲突时联系对应修改人。不要强推、覆盖他人分支或自行合并未经审核的修改。

## 合并、发布与恢复

- 负责人核对变更范围、权限隔离、测试证据、生成文件及隐私，审核通过后合并。建议一个任务合并为一个提交，便于追踪和撤回。
- 网页合并后检查 [Actions](https://github.com/yiqigiaogiao/xiaolin-prototypes/actions) 并实际打开受影响的 [线上入口](https://yiqigiaogiao.github.io/xiaolin-prototypes/)，核对变更内容。局域网服务独立部署，更新后单独验收。
- 若出现回归，记录页面、版本、复现步骤和关联提交。由负责人通过已合并 PR 的 Revert 创建回退 PR，核对源码与构建结果，复测后再发布。保留历史记录。
