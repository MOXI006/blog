# 个人博客模板

## 自定义博客

- **站点信息**：`title`、`subtitle`（首页打字机副标题，可写多句）、`description`、`author`、`authorDesc`、`avatar`。头像图片放进 `theme/static/img/`，再把 `avatar` 改成对应文件名
- **图片**：`bg` 是首页大图和各页面头部背景，`webBg` 是页面最底层背景（构建时自动生成 `css/site.css`，也可以直接填图片 URL），`cover` 是文章默认封面
- **导航**：`menu` 是数组，每一项要么有 `link` 直接跳转，要么有 `children` 下拉菜单；图标用 Font Awesome 6
- **侧边栏**：`announcement` 是公告，支持 HTML；`aside` 里可以开关公告、最新文章、分类、标签云、归档和网站资讯
- **友链**：`links` 支持多个分组，每组有标题、描述和站点列表；`linksNote` 里可以写申请友链的说明
- **评论**：用的是 [Giscus](https://giscus.app/zh-CN)，默认已开启，但还没填仓库信息，所以文章底部会提示“尚未配置完成”。

### 文章字段

| 字段 | 说明 |
| --- | --- |
| `title` | 文章标题（必填） |
| `slug` | 文章链接里的文件名，不写则用文件名 |
| `date` | 发布日期，如 `2026-12-06 15:40` |
| `updated` | 更新日期（可选） |
| `category` | 分类，一个字符串 |
| `tags` | 标签，数组或逗号分隔 |
| `cover` | 封面图，不写用默认封面 |
| `sticky: true` | 置顶到首页最前 |
| `excerpt` | 首页摘要，不写会自动截取正文 |
| `draft: true` | 草稿，不会生成页面 |

## 内置功能

- 首页文章卡片：封面左右交错、置顶、摘要、分页
- 文章页：目录自动生成并跟随滚动高亮、代码高亮与一键复制、版权声明、上一篇 / 下一篇、相关推荐
- 归档、分类、标签：根据文章自动生成
- 本地搜索：点击导航栏放大镜搜索标题和正文
- 深浅色切换：右上角设置按钮里切换，并记住选择
- 右键菜单、简繁切换、阅读模式、阅读进度
- 响应式：手机上自动收起为侧滑菜单

## 目录结构

| 路径 | 作用 |
| --- | --- |
| `site.config.js` | 站点配置：名字、头像、导航、公告、友链…… |
| `content/posts/` | 文章（Markdown） |
| `content/pages/` | 独立页面，如「关于」 |
| `theme/` | 模板：页面结构、样式、脚本、图片素材 |
| `build.js` | 生成脚本，把上面这些变成静态网页 |
| `dist/` | 生成结果，部署时上传这个目录即可 |

## 部署

`dist/` 目录里就是完整的静态网站，任何静态托管服务都能放。所有链接和资源都是相对路径，放在域名根目录或子目录（比如 `username.github.io/blog/`）都能正常访问。

部署前确认 `dist/` 下有 `index.html`、`posts/`、`css/`、`js/`、`img/` 等文件。

### GitHub Pages

在 GitHub 新建一个仓库，把 `dist/` 里的内容推送到仓库：

```bash
cd dist
git init
git add .
git commit -m "first deploy"
git branch -M main
git remote add origin https://github.com/你的用户名/my-blog.git
git push -u origin main
```

然后到仓库 **Settings → Pages**，Source 选 `main` 分支的 `/ (root)`，等一两分钟就能访问 `https://你的用户名.github.io/my-blog/`。想用 `https://你的用户名.github.io/` 作为根地址，把仓库名改成 `你的用户名.github.io` 即可。

### Vercel

用 GitHub 账号登录 [vercel.com](https://vercel.com/)，点击 **Add New → Project** 选择博客仓库，Framework Preset 选 **Other**，Root Directory 填 `dist`（仓库里放的是整个项目时），点击 **Deploy**。不想用 Git 的话，在项目根目录执行 `npx vercel dist --prod` 也可以。

### Netlify

打开 [app.netlify.com/drop](https://app.netlify.com/drop)，把 `dist` 文件夹拖进去，几秒就能得到一个 `xxx.netlify.app` 域名。想自动部署就把仓库连到 Netlify，Build command 填 `npm run build`，Publish directory 填 `dist`。


Markdown 写作速查、配置示例和更多说明见 [新博客使用指南：写作、自定义与部署](content/posts/2026-12-15-welcome.md)。
