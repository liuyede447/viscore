# 部署到 viscore.top

VISCORE 的源码保存在私有 GitHub 仓库 [liuyede447/viscore](https://github.com/liuyede447/viscore)。Cloudflare Pages 项目 `viscore` 通过 Direct Upload 发布静态产物，现有域名是 `viscore.top` 和 `www.viscore.top`。GitHub `main` 记录源码；Pages `production` 接收生产部署。推送 GitHub 不会自动更新网站。

## 更新生产

1. 在项目根目录运行 `npm run verify` 和 `npm run test:e2e`。确认 `dist/` 中只有要公开发布的文件。
2. 如本机没有有效的 Wrangler 登录，用 `npx wrangler@4.162.0 login --device --scopes account:read user:read pages:write` 走浏览器授权。
3. 用 `npx wrangler@4.162.0 pages project list` 核对项目及域名，再上传：

   ```sh
   npx wrangler@4.162.0 pages deploy dist --project-name viscore --branch production
   ```

4. 到 [viscore.top](https://viscore.top) 验证首页、作品、关于页及公开版 PDF。用 `pages deployment list --project-name viscore --environment production` 核对生产记录。

域名已经绑定，更新静态文件无需修改 DNS。需要回滚时，在 Cloudflare Pages 项目部署历史中选中前一个成功生产版本。
