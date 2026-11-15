# 部署：GitHub → Cloudflare Pages

网站是纯静态站点（`npm run build` 输出到 `dist/`），不需要后端和数据库，在 Cloudflare Pages 免费额度内运行。

## 目标流程

```
本地修改 → git push 到 GitHub → Cloudflare Pages 自动构建 → 预览地址 / 正式域名更新
```

- 推送到 `main` 分支：更新正式环境。
- 推送到其他分支或开 PR：Cloudflare 自动生成独立的预览地址，审核后再合并。
- GitHub Actions 在每次推送时跑类型检查、lint、单元测试和构建（`.github/workflows/ci.yml`），不通过就不要合并。

## 第一次设置（需要本人操作的步骤）

1. **GitHub 仓库**：在 GitHub 新建仓库（建议名 `viscore`，可以设为私有，Cloudflare 同样能读取），然后在项目目录执行：

   ```bash
   git remote add origin https://github.com/liuyede447/viscore.git
   git push -u origin main
   ```

2. **连接 Cloudflare**：Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git，选择这个仓库，授权只给这一个仓库即可。

3. **构建配置**：

   | 项 | 值 |
   |---|---|
   | Framework preset | Astro |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | 留空（仓库根目录就是项目） |
   | 环境变量 | `NODE_VERSION` = `22`（仓库里也有 `.nvmrc`） |

4. **先用预览地址验收**：第一次构建完成后会得到 `xxx.pages.dev`。在这个地址上检查所有页面。

5. **绑定域名（需要确认后再做）**：项目 → Custom domains → 添加 `viscore.top`。域名 DNS 已在 Cloudflare，会自动创建记录并签发证书。
   - 资料里记录过一个已有的 Pages 项目 `viscore-site`。如果 `viscore.top` 现在绑在它上面，需要先在旧项目里解绑，再绑到新项目。**这一步会替换正式网站，执行前请确认。**

整个过程不需要把任何 API Token 交给别人，也不需要写进仓库。

## 日常更新

```bash
npm run verify        # 类型检查 + lint + 单元测试 + 构建
git add -A && git commit -m "..."
git push              # Cloudflare 自动部署
```

## 体积限制

Cloudflare Pages 单个文件上限 25 MiB。原始人物模型（80 MB 级）已被 `.gitignore` 排除，只提交压缩后的 `public/models/*.glb`。
