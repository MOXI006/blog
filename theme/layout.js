'use strict';

const { escapeHtml, attr, join, iso, formatDate } = require('./helpers');


// Runs before first paint to restore theme / aside state inline,
// avoiding a flash of the wrong theme.
const THEME_INIT_SCRIPT = `(e=>{e.saveToLocal={set:function(e,t,o){if(0===o)return;const n=864e5*o,a={value:t,expiry:(new Date).getTime()+n};localStorage.setItem(e,JSON.stringify(a))},get:function(e){const t=localStorage.getItem(e);if(!t)return;const o=JSON.parse(t);if(!((new Date).getTime()>o.expiry))return o.value;localStorage.removeItem(e)}},e.getScript=e=>new Promise((t,o)=>{const n=document.createElement("script");n.src=e,n.async=!0,n.onerror=o,n.onload=n.onreadystatechange=function(){const e=this.readyState;e&&"loaded"!==e&&"complete"!==e||(n.onload=n.onreadystatechange=null,t())},document.head.appendChild(n)}),e.activateDarkMode=function(){document.documentElement.setAttribute("data-theme","dark"),null!==document.querySelector('meta[name="theme-color"]')&&document.querySelector('meta[name="theme-color"]').setAttribute("content","#0d0d0d")},e.activateLightMode=function(){document.documentElement.setAttribute("data-theme","light"),null!==document.querySelector('meta[name="theme-color"]')&&document.querySelector('meta[name="theme-color"]').setAttribute("content","#ffffff")};const t=saveToLocal.get("theme");"dark"===t?activateDarkMode():"light"===t&&activateLightMode();const o=saveToLocal.get("aside-status");void 0!==o&&("hide"===o?document.documentElement.classList.add("hide-aside"):document.documentElement.classList.remove("hide-aside"));/iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent)&&document.documentElement.classList.add("apple")})(window)`;

function loadingBox() {
  return `<div id="loading-box"><div class="loading-left-bg"></div><div class="loading-right-bg"></div><div class="spinner-box"><div class="configure-border-1"><div class="configure-core"></div></div><div class="configure-border-2"><div class="configure-core"></div></div><div class="loading-word">加载中...</div></div></div>`;
}


function renderMenuItem(site, item, root, isChild) {
  const icon = item.icon ? `<i class="fa-fw ${item.icon}"></i>` : '';
  const name = `<span>${escapeHtml(item.name)}</span>`;
  const target = item.target ? ` target="${item.target}" rel="noopener"` : '';
  const cls = isChild ? 'site-page child' : 'site-page';
  const href = item.link ? join(root, item.link) : 'javascript:void(0);';

  if (item.children && item.children.length) {
    const children = item.children
      .map((c) => `<li><a class="${cls}"${c.target ? ` target="${c.target}" rel="noopener"` : ''} href="${attr(join(root, c.link))}">${c.icon ? `<i class="fa-fw ${c.icon}"></i> ` : ''}<span>${escapeHtml(c.name)}</span></a></li>`)
      .join('');
    return `<div class="menus_item"><a class="${cls} group" href="javascript:void(0);">${icon} ${name}<i class="fas fa-chevron-down"></i></a><ul class="menus_item_child">${children}</ul></div>`;
  }
  return `<div class="menus_item"><a class="${cls}"${target} href="${attr(href)}">${icon} ${name}</a></div>`;
}

function renderMenuItems(site, root) {
  return (site.menu || []).map((item) => renderMenuItem(site, item, root, false)).join('');
}

function renderNav(site, root, current) {
  const menus = renderMenuItems(site, root);
  return `<nav id="nav"><span id="blog_name"><a id="site-name" href="${attr(join(root, 'index.html'))}">${escapeHtml(site.title)}</a></span><div id="menus"><div id="search-button"><a class="site-page social-icon search"><i class="fas fa-search fa-fw"></i> <span>搜索</span></a></div><div class="menus_items">${menus}</div></div><div id="toggle-menu"><a class="site-page"><i class="fas fa-bars fa-fw"></i></a></div></nav>`;
}

function renderSidebar(site, root, stats) {
  // 侧滑菜单里的分组默认收起，点击再展开
  const menus = renderMenuItems(site, root).replace(/class="site-page group"/g, 'class="site-page group hide"');
  return `<div id="sidebar"><div id="menu-mask"></div><div id="sidebar-menus"><div class="avatar-img is-center"><img src="${attr(join(root, site.avatar))}" onerror='onerror=null,src="${join(root, 'img/friend_404.gif')}"' alt="avatar"></div><div class="sidebar-site-data site-data is-center"><a href="${attr(join(root, 'archives.html'))}"><div class="headline">文章</div><div class="length-num">${stats.posts}</div></a><a href="${attr(join(root, 'tags.html'))}"><div class="headline">标签</div><div class="length-num">${stats.tags}</div></a><a href="${attr(join(root, 'categories.html'))}"><div class="headline">分类</div><div class="length-num">${stats.categories}</div></a></div><hr><div class="menus_items">${menus}</div></div></div>`;
}


function renderRightside(isPost) {
  const hide = [];
  const show = [];
  if (isPost) hide.push(`<button id="readmode" type="button" title="阅读模式"><i class="fas fa-book-open"></i></button>`);
  hide.push(`<button id="translateLink" type="button" title="简繁转换">繁</button>`);
  hide.push(`<button id="darkmode" type="button" title="浅色和深色模式转换"><i class="fas fa-adjust"></i></button>`);
  hide.push(`<button id="hide-aside-btn" type="button" title="单栏和双栏切换"><i class="fas fa-arrows-alt-h"></i></button>`);
  show.push(`<button id="rightside_config" type="button" title="设置"><i class="fas fa-cog fa-spin"></i></button>`);
  if (isPost) {
    show.push(`<button class="close" id="mobile-toc-button" type="button" title="目录"><i class="fas fa-list-ul"></i></button>`);
    show.push(`<a id="to_comment" href="#post-comment" title="直达评论"><i class="fas fa-comments"></i></a>`);
  }
  show.push(`<button id="go-up" type="button" title="回到顶部"><i class="fas fa-arrow-up"></i><span id="percent">0</span></button>`);
  return `<div id="rightside"><div id="rightside-config-hide">${hide.join('')}</div><div id="rightside-config-show">${show.join('')}</div></div>`;
}

function renderSearchDialog() {
  return `<div id="local-search"><div class="search-dialog"><nav class="search-nav"><span class="search-dialog-title">搜索</span><span id="loading-status"></span><button class="search-close-button"><i class="fas fa-times"></i></button></nav><div class="is-center" id="loading-database"><i class="fas fa-spinner fa-pulse"></i> <span>数据库加载中</span></div><div class="search-wrap"><div id="local-search-input"><div class="local-search-box"><input class="local-search-box--input" placeholder="搜索文章" type="text"></div></div><hr><div id="local-search-results"></div></div></div><div id="search-mask"></div></div>`;
}

function renderRightMenu(root) {
  return `<div id="rightMenu"><div class="rightMenu-group rightMenu-small"><div class="rightMenu-item" id="menu-backward"><i class="fa-solid fa-arrow-left"></i></div><div class="rightMenu-item" id="menu-forward"><i class="fa-solid fa-arrow-right"></i></div><div class="rightMenu-item" id="menu-refresh"><i class="fa-solid fa-arrow-rotate-right"></i></div><div class="rightMenu-item" id="menu-home"><i class="fa-solid fa-house"></i></div></div><div class="rightMenu-group rightMenu-line rightMenuOther"><a class="rightMenu-item menu-link" href="${attr(join(root, 'archives.html'))}"><i class="fa-solid fa-archive"></i><span>文章归档</span></a><a class="rightMenu-item menu-link" href="${attr(join(root, 'categories.html'))}"><i class="fa-solid fa-folder-open"></i><span>文章分类</span></a><a class="rightMenu-item menu-link" href="${attr(join(root, 'tags.html'))}"><i class="fa-solid fa-tags"></i><span>文章标签</span></a></div><div class="rightMenu-group rightMenu-line rightMenuNormal"><a class="rightMenu-item menu-link" id="menu-radompage" onclick="toRandomPost()"><i class="fa-solid fa-shoe-prints"></i><span>随便逛逛</span></a><div class="rightMenu-item" id="menu-translate"><i class="fa-solid fa-earth-asia"></i><span>繁简切换</span></div><div class="rightMenu-item" id="menu-darkmode"><i class="fa-solid fa-moon"></i><span>切换模式</span></div></div></div><div id="rightmenu-mask"></div>`;
}

function renderFooter(site) {
  const year = new Date().getFullYear();
  const since = site.since || year;
  const range = since === year ? `${year}` : `${since} - ${year}`;
  return `<footer id="footer"><div id="footer-wrap"><div class="copyright">&copy;${range} By ${escapeHtml(site.author)}</div>${site.footerText ? `<div class="footer_custom_text">${site.footerText}</div>` : ''}</div></footer>`;
}


function renderScripts(site, root, page) {
  const s = (p) => `<script src="${attr(join(root, p))}"></script>`;
  return [
    s('js/utils.js'),
    s('js/main.js'),
    s('js/tw_cn.js'),
    s('lib/fancybox/fancybox.umd.js'),
    s('lib/lazyload/lazyload.iife.min.js'),
    s('lib/snackbar/snackbar.min.js'),
    s('js/search.js'),
    s('lib/typed/typed.min.js'),
    s('js/site.js'),
    s('js/blogTitile.js'),
    s('lib/jquery/jquery.min.js'),
    s('js/rightMenu.js'),
    s('js/readPercent.js'),
    s('js/console.js'),
    s('js/random.js'),
    page.scripts || ''
  ].join('');
}


function renderDocument(site, page) {
  const root = page.root || '';
  const t = (k, d) => (site[k] === undefined ? d : site[k]);

  const globalConfig = {
    root: root,
    algolia: undefined,
    localSearch: {
      path: join(root, 'search.json'),
      preload: false,
      languages: { hits_empty: '找不到您查询的内容：${query}' }
    },
    translate: {
      defaultEncoding: 2,
      translateDelay: 0,
      msgToTraditionalChinese: '繁',
      msgToSimplifiedChinese: '簡'
    },
    noticeOutdate: undefined,
    highlight: { plugin: 'highlighjs', highlightCopy: true, highlightLang: true, highlightHeightLimit: 300 },
    copy: { success: '复制成功', error: '复制错误', noSupport: '浏览器不支持' },
    relativeDate: { homepage: false, post: false },
    runtime: '天',
    date_suffix: { just: '刚刚', min: '分钟前', hour: '小时前', day: '天前', month: '个月前' },
    copyright: {
      limitCount: 150,
      languages: {
        author: '作者: ' + site.author,
        link: '链接: ',
        source: '来源: ' + site.title,
        info: '著作权归作者所有。商业转载请联系作者获得授权，非商业转载请注明出处。'
      }
    },
    lightbox: 'fancybox',
    Snackbar: {
      chs_to_cht: '你已切换为繁体',
      cht_to_chs: '你已切换为简体',
      day_to_night: '你已切换为深色模式',
      night_to_day: '你已切换为浅色模式',
      bgLight: '#49b1f5',
      bgDark: '#1f1f1f',
      position: 'bottom-left'
    },
    source: {
      justifiedGallery: {
        js: 'https://cdn.jsdelivr.net/npm/flickr-justified-gallery@2.1.2/dist/fjGallery.min.js',
        css: 'https://cdn.jsdelivr.net/npm/flickr-justified-gallery@2.1.2/dist/fjGallery.min.css'
      }
    },
    isPhotoFigcaption: false,
    islazyload: true,
    isAnchor: true,
    subtitle: site.subtitle || [],
    comments: site.comments || { enabled: false },
    siteTitle: site.title,
    siteStart: site.sinceDate || ''
  };

  const siteConfig = {
    title: page.isPost ? site.title : page.title || site.title,
    isPost: !!page.isPost,
    isHome: !!page.isHome,
    isHighlightShrink: !!page.isHighlightShrink,
    isToc: !!page.isToc,
    postUpdate: page.postUpdate || iso(new Date())
  };

  const heroStyle = page.heroBg ? ` style="background-image:url('${attr(join(root, page.heroBg))}')"` : '';

  return `<!DOCTYPE html><html lang="zh-CN" data-theme="light"><head><meta charset="UTF-8"><meta http-equiv="X-UA-Compatible" content="IE=edge"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><title>${escapeHtml(page.title)}</title><meta name="author" content="${attr(site.author)}"><meta name="copyright" content="${attr(site.author)}"><meta name="format-detection" content="telephone=no"><meta name="theme-color" content="#ffffff"><meta name="description" content="${attr(page.description || site.description)}"><meta property="og:type" content="${page.isPost ? 'article' : 'website'}"><meta property="og:title" content="${attr(site.title)}"><meta property="og:description" content="${attr(page.description || site.description)}"><meta property="og:site_name" content="${attr(site.title)}"><meta property="og:locale" content="zh_CN"><link rel="icon" href="${attr(join(root, site.favicon || 'img/favicon.svg'))}"><link rel="stylesheet" href="${attr(join(root, 'css/index.css'))}"><link rel="stylesheet" href="${attr(join(root, 'lib/font-awesome/css/all.min.css'))}"><link rel="stylesheet" href="${attr(join(root, 'lib/snackbar/snackbar.min.css'))}"><link rel="stylesheet" href="${attr(join(root, 'lib/fancybox/fancybox.css'))}"><script>const GLOBAL_CONFIG=${JSON.stringify(globalConfig)}</script><script id="config-diff">var GLOBAL_CONFIG_SITE=${JSON.stringify(siteConfig)}</script><noscript><style>#nav{opacity:1}.justified-gallery img{opacity:1}#post-meta time,#recent-posts time{display:inline!important}</style></noscript><script>${THEME_INIT_SCRIPT}</script><link rel="stylesheet" href="${attr(join(root, 'css/custom.css'))}"><link rel="stylesheet" href="${attr(join(root, 'css/site.css'))}"><link rel="stylesheet" href="${attr(join(root, 'css/style.css'))}"><link rel="stylesheet" href="${attr(join(root, 'css/color.css'))}"><link rel="stylesheet" href="${attr(join(root, 'css/rightMenu.css'))}"><link rel="stylesheet" href="${attr(join(root, 'css/readPercent.css'))}">${page.extraHead || ''}</head><body${page.bodyClass ? ` class="${page.bodyClass}"` : ''}>${loadingBox()}<div id="web_bg"></div>${renderSidebar(site, root, page.stats)}<div class="page" id="body-wrap"><header class="${page.headerClass || 'not-home-page'}" id="page-header"${heroStyle}>${renderNav(site, root, page.current)}${page.headerInner || ''}</header><main class="${page.mainClass || 'layout'}" id="content-inner">${page.main || ''}${page.aside || ''}</main>${renderFooter(site)}</div>${renderRightside(page.isPost)}${renderSearchDialog()}${renderRightMenu(root)}<div>${renderScripts(site, root, page)}</div></body></html>`;
}

module.exports = {
  renderDocument,
  renderNav,
  renderSidebar,
  renderRightside,
  renderFooter,
  renderRightMenu,
  loadingBox
};
