# ONYX 免费部署（Render）

目标是：把 `onyx-auth-web` 放到公网，得到一个免费地址，例如 `https://onyx-auth.onrender.com`，手机、朋友都能访问。

## 准备：你需要一个 GitHub 账号

Render 是通过 GitHub 拉代码的。没有的话先去 https://github.com 注册（邮箱就行）。

## 第一步：上传代码到 GitHub

1. 登录 GitHub，右上角 `+` → **New repository**
2. 名称填 `onyx-auth-web`，选 **Public** 或 Private 都行
3. 创建后，点 **uploading an existing file**
4. 把 `onyx-auth-web-deploy.zip` 解压出来的内容**全部拖进去**（含 `public` 文件夹）
5. 点 **Commit changes**

## 第二步：在 Render 建服务

1. 打开 https://render.com ，点 **Get Started**，用 GitHub 登录
2. 点 **New +** → **Web Service**
3. 选刚才的 `onyx-auth-web` 仓库
4. 配置：
   - Runtime：`Node`
   - Build Command：`npm install --omit=dev`
   - Start Command：`npm start`
   - Instance Type：`Free`
5. 点 **Create Web Service**
6. 等它构建完成（几分钟），顶部会出现地址，类似 `https://onyx-auth.onrender.com`

这个地址就是你的公网官网，发给谁都能打开。

## 注意事项

- **免费实例 15 分钟没访问会休眠**，再访问需要等十几秒唤醒
- **免费实例磁盘不持久**：重新部署或重启后 `data/users.json` 里的账号会丢，需要让用户重新注册
- 想长期保存账号，后面要接数据库（比如 Supabase / Neon 免费 Postgres）

## 启动命令（本地验证）

```powershell
cd onyx-auth-web
node server.js
# 浏览器打开 http://localhost:3000
```

## 文件说明

| 文件 | 作用 |
|---|---|
| `server.js` | 服务器 + API（零依赖） |
| `package.json` | `npm start` 入口 |
| `render.yaml` | Render 蓝图配置 |
| `public/` | 所有页面（首页、菜单、下载、登录、控制台、设置） |
| `data/users.json` | 账号数据 |
