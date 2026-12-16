/**
 * 站点配置文件 —— 想改博客的名字、头像、背景、导航、公告…… 改这里就够了
 * 修改后运行 `node build.js` 重新生成 dist/
 */
module.exports = {
  /* ------------------------------ 基本信息 ------------------------------ */
  title: '拾光笔记',
  // 首页打字机副标题，可以写多句
  subtitle: ['在这里，记录生活的光', '慢慢来，比较快', '写点自己想写的东西'],
  description: '一个安静的个人博客，记录技术、生活与思考',
  author: '站长',
  authorDesc: '热爱生活，记录成长',
  avatar: 'img/avatar.svg', // 头像（换成自己的图片路径，如 img/avatar.jpg）
  favicon: 'img/favicon.svg', // 浏览器标签页图标
  // 部署后的网站地址（如 https://example.com），用于文章版权链接；留空则使用相对链接
  url: '',

  /* ------------------------------ 图片素材 ------------------------------ */
  bg: 'img/bg.svg', // 首页大图 / 页面头部背景图
  webBg: 'img/web-bg.svg', // 页面底层背景（半透明卡片透出来的那张图，也支持直接写图片 URL）
  cover: 'img/cover-1.svg', // 文章默认封面（文章 front matter 里可用 cover 单独指定）

  /* ------------------------------ 页脚 / 运行 --------------------------- */
  since: 2026, // 页脚版权起始年份
  sinceDate: '2026-12-15', // 站点开始运行的日期（"已运行时间" 从这里算起）
  footerText: '愿你走出半生，归来仍是少年',

  /* ------------------------------ 侧边栏 ------------------------------- */
  announcement: '欢迎来到我的博客！这里记录着我的学习笔记与生活碎片。', // 公告（支持 HTML）
  follow: { text: 'Follow Me', href: 'https://github.com/', icon: 'fab fa-github' }, // 留空可去掉按钮：follow: null
  social: [
    { name: 'GitHub', icon: 'fab fa-github', href: 'https://github.com/' },
    { name: 'Email', icon: 'fas fa-envelope', href: 'mailto:hello@example.com' },
    { name: 'Bilibili', icon: 'fa-brands fa-bilibili', href: 'https://www.bilibili.com/' }
  ],

  /* ------------------------------ 导航菜单 ------------------------------ */
  // children 表示下拉子菜单；link 为 javascript:toRandomPost() 时点击会随机跳转一篇文章
  menu: [
    { name: '首页', icon: 'fas fa-home', link: 'index.html' },
    { name: '随便逛逛', icon: 'fas fa-bus', link: 'javascript:toRandomPost()' },
    {
      name: '归档',
      icon: 'fas fa-archive',
      children: [
        { name: '文章归档', icon: 'fas fa-list', link: 'archives.html' },
        { name: '文章分类', icon: 'fas fa-folder-open', link: 'categories.html' },
        { name: '文章标签', icon: 'fas fa-tags', link: 'tags.html' }
      ]
    },
    { name: '友链', icon: 'fas fa-link', link: 'links.html' },
    { name: '关于', icon: 'fas fa-heart', link: 'about.html' }
  ],

  /* ------------------------------ 首页 / 侧栏组件 ------------------------ */
  pageSize: 4, // 首页每页文章数
  excerptLength: 140, // 首页文章摘要长度
  aside: {
    announcement: true, // 公告卡片
    recent: 5, // 最新文章条数，设为 0 关闭
    categories: 8, // 分类卡片显示条数，设为 0 关闭
    tags: true, // 标签云卡片
    archives: true, // 归档卡片
    webinfo: true // 网站资讯卡片
  },

  /* ------------------------------ 评论系统 ------------------------------ */
  // 使用 Giscus：基于 GitHub Discussions 的评论系统，免费、不需要自己的服务器。
  // 启用步骤：
  //   1. 博客代码托管在 GitHub 公开仓库，并在仓库 Settings → General → Features 里勾选 Discussions；
  //   2. 打开 https://giscus.app/zh-CN ，填入仓库名，按提示安装 Giscus App 并选择 Discussion 分类；
  //   3. 把页面下方生成的 repo / repoId / category / categoryId 填进来，重新 build 即可。
  // 注意：Giscus 需要访客用 GitHub 账号登录后评论，且页面必须通过 http(s) 访问（file:// 不行）。
  comments: {
    enabled: true,
    provider: 'giscus', // 'giscus'（默认）或 'twikoo'
    giscus: {
      repo: '', // GitHub 仓库，格式 "用户名/仓库名"，如 'octocat/my-blog'
      repoId: '', // 仓库 ID，在 giscus.app 填好仓库后自动生成（R_kgDOxxxxxx）
      category: 'Announcements', // Discussions 分类名
      categoryId: '', // 分类 ID（DIC_kwDOxxxxxx）
      mapping: 'pathname', // 文章与 discussion 的映射方式：pathname / url / title / og:title / specific
      strict: false, // 是否只匹配完全一致的标题（mapping 为 title 时有用）
      reactionsEnabled: true, // 是否显示表情回应
      inputPosition: 'top', // 评论输入框位置：top（在上方）或 bottom（在下方）
      lang: 'zh-CN', // 界面语言
      theme: 'light', // 浅色模式下的 giscus 主题（如 light / light_tritanopia / preferred_color_scheme）
      darkTheme: 'dark', // 深色模式下的 giscus 主题（如 dark / dark_dimmed / transparent_dark）
      loading: 'lazy' // 加载方式：lazy（滚动到评论区再加载）或 eager
    },
    // 旧版 Twikoo 配置（provider 设为 'twikoo' 时使用，可忽略）
    envId: '',
    cdn: ''
  },

  /* ------------------------------ 友链页面 ------------------------------ */
  links: [
    {
      title: '常用站点',
      desc: '平时常逛的一些地方',
      items: [
        { name: 'GitHub', url: 'https://github.com/', desc: '全球最大的代码托管平台', avatar: 'img/friend_404.gif', cover: 'img/cover-4.svg' },
        { name: 'MDN Web Docs', url: 'https://developer.mozilla.org/zh-CN/', desc: 'Web 开发者的百科全书', avatar: 'img/friend_404.gif', cover: 'img/cover-2.svg' },
        { name: 'Can I use', url: 'https://caniuse.com/', desc: '浏览器特性兼容性查询', avatar: 'img/friend_404.gif', cover: 'img/cover-3.svg' }
      ]
    }
  ],
  // 友链页底部补充内容（支持 HTML）
  linksNote:
    '<div class="flink"><h2>申请友链</h2><div class="flink-desc">欢迎交换友链，请在评论区留言或邮件联系我</div><div class="flink-desc" style="text-align:left">格式：<br>名称：你的博客名<br>地址：https://your-blog.com<br>头像：https://your-blog.com/avatar.png<br>简介：一句话介绍</div></div>'
};

