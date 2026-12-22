# 闲历 LifeRoll

现代生活娱乐黄历，包含六个主题、择日、当面合签与本地记录。仅供娱乐，不预测胜率或出行安全。

## Docker 自托管

```sh
docker compose up -d --build --wait
```

默认 http://localhost:8080 。可复制 .env.example 为 .env 修改端口及绑定地址。跨设备使用建议配置 HTTPS 反向代理；普通局域网 HTTP 不保证 PWA 能力。

## Vercel

导入本仓库，使用 Vite 和仓库 vercel.json 配置。无需应用环境变量。正式一键部署入口待实际部署验收。

## 开发

Node.js 22，npm ci，npm run dev。测试：npm run typecheck、npm run test:unit、npm run build；启动 Docker 后 npm run test:e2e。

数据保存在浏览器本机。首次访问需要联网。升级时关闭全部闲历页面再重新打开。不要通过清空站点数据处理升级故障。

详见 SPEC.md、PLAN.md。当前开发分支尚未完成发布验收。
