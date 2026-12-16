'use strict';

const { escapeHtml, attr, join, iso, formatDate, hashCode } = require('./helpers');


const MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];


function homeHero(site, root) {
  const socials = (site.social || [])
    .map((s) => `<a class="social-icon" href="${attr(s.href)}" target="_blank" title="${attr(s.name)}"><i class="${s.icon}"></i></a>`)
    .join('');
  return `<div id="site-info"><h1 id="site-title">${escapeHtml(site.title)}</h1><div id="site-subtitle"><span id="subtitle"></span></div>${socials ? `<div id="site_social_icons">${socials}</div>` : ''}</div><div id="scroll-down"><i class="fas fa-angle-down scroll-down-effects"></i></div>`;
}

function pageHero(title) {
  return `<div id="page-site-info"><h1 id="site-title">${escapeHtml(title)}</h1></div>`;
}

function postHero(post, root) {
  const date = formatDate(post.date, 'YYYY-MM-DD');
  const dateFull = formatDate(post.date, 'YYYY-MM-DD HH:mm:ss');
  const cat = post.category
    ? `<span class="post-meta-categories"><span class="post-meta-separator">|</span><i class="fas fa-inbox fa-fw post-meta-icon"></i><a class="post-meta-categories" href="${attr(join(root, post.categoryUrl))}">${escapeHtml(post.category)}</a></span>`
    : '';
  return `<div id="post-info"><h1 class="post-title">${escapeHtml(post.title)}</h1><div id="post-meta"><div class="meta-firstline"><span class="post-meta-date"><i class="fa-fw post-meta-icon far fa-calendar-alt"></i><span class="post-meta-label">发表于</span><time datetime="${iso(post.date)}" title="发表于 ${dateFull}">${date}</time></span>${cat}</div><div class="meta-secondline"><span class="post-meta-separator">|</span><span class="post-meta-wordcount"><i class="far fa-file-word fa-fw post-meta-icon"></i><span class="post-meta-label">字数总计:</span><span class="word-count">${post.words}</span><span class="post-meta-separator">|</span><i class="far fa-clock fa-fw post-meta-icon"></i><span class="post-meta-label">阅读时长:</span><span>${post.minutes}分钟</span></span></div></div></div>`;
}


function tagLinks(tags, root) {
  return (tags || [])
    .map((t) => `<a class="article-meta__tags" href="${attr(join(root, t.url))}">${escapeHtml(t.name)}</a>`)
    .join('<span class="article-meta-link">•</span>');
}

function postCard(post, index, root) {
  const side = index % 2 === 0 ? 'left' : 'right';
  const sticky = post.sticky
    ? `<span class="article-meta"><i class="fas fa-thumbtack sticky"></i><span class="sticky">置顶</span><span class="article-meta-separator">|</span></span>`
    : '';
  const date = formatDate(post.date, 'YYYY-MM-DD');
  const dateFull = formatDate(post.date, 'YYYY-MM-DD HH:mm:ss');
  const tags = post.tags && post.tags.length
    ? `<span class="article-meta tags"><span class="article-meta-separator">|</span><i class="fas fa-tag"></i>${tagLinks(post.tags, root)}</span>`
    : '';
  return `<div class="recent-post-item"><div class="post_cover ${side}"><a href="${attr(join(root, post.url))}" title="${attr(post.title)}"><img class="post_bg" src="${attr(join(root, post.cover))}" onerror='this.onerror=null,this.src="${join(root, 'img/404.jpg')}"' alt="${attr(post.title)}"></a></div><div class="recent-post-info"><a class="article-title" href="${attr(join(root, post.url))}" title="${attr(post.title)}">${escapeHtml(post.title)}</a><div class="article-meta-wrap">${sticky}<span class="post-meta-date"><i class="far fa-calendar-alt"></i><span class="article-meta-label">发表于</span><time datetime="${iso(post.date)}" title="发表于 ${dateFull}">${date}</time></span>${tags}</div><div class="content">${escapeHtml(post.excerpt)}</div></div></div>`;
}

function postList(posts, root) {
  return posts.map((p, i) => postCard(p, i, root)).join('');
}


function pagination(current, total, root) {
  if (total <= 1) return '';
  const url = (n) => join(root, n === 1 ? 'index.html' : `page/${n}.html`);
  const parts = [];
  if (current > 1) {
    parts.push(`<a class="extend prev" rel="prev" href="${attr(url(current - 1))}"><i class="fas fa-chevron-left fa-fw"></i></a>`);
  }
  for (let n = 1; n <= total; n++) {
    if (n === current) {
      parts.push(`<span class="page-number current">${n}</span>`);
    } else {
      parts.push(`<a class="page-number" href="${attr(url(n))}">${n}</a>`);
    }
  }
  if (current < total) {
    parts.push(`<a class="extend next" rel="next" href="${attr(url(current + 1))}"><i class="fas fa-chevron-right fa-fw"></i></a>`);
  }
  return `<nav id="pagination"><div class="pagination">${parts.join('')}</div></nav>`;
}


function cardInfo(site, ctx, root) {
  const socials = (site.social || [])
    .map((s) => `<a class="social-icon" href="${attr(s.href)}" target="_blank" title="${attr(s.name)}"><i class="${s.icon}"></i></a>`)
    .join('');
  const follow = site.follow
    ? `<a id="card-info-btn" target="_blank" rel="noopener" href="${attr(site.follow.href)}"><i class="${site.follow.icon || 'fab fa-github'}"></i><span>${escapeHtml(site.follow.text || 'Follow Me')}</span></a>`
    : '';
  return `<div class="card-widget card-info"><div class="is-center"><div class="avatar-img"><img src="${attr(join(root, site.avatar))}" onerror='this.onerror=null,this.src="${join(root, 'img/friend_404.gif')}"' alt="avatar"/></div><div class="author-info__name">${escapeHtml(site.author)}</div><div class="author-info__description">${escapeHtml(site.authorDesc)}</div></div><div class="card-info-data site-data is-center"><a href="${attr(join(root, 'archives.html'))}"><div class="headline">文章</div><div class="length-num">${ctx.stats.posts}</div></a><a href="${attr(join(root, 'tags.html'))}"><div class="headline">标签</div><div class="length-num">${ctx.stats.tags}</div></a><a href="${attr(join(root, 'categories.html'))}"><div class="headline">分类</div><div class="length-num">${ctx.stats.categories}</div></a></div>${follow}${socials ? `<div class="card-info-social-icons is-center">${socials}</div>` : ''}</div>`;
}

function cardAnnouncement(site) {
  if (!site.announcement) return '';
  return `<div class="card-widget card-announcement"><div class="item-headline"><i class="fas fa-bullhorn fa-shake"></i><span>公告</span></div><div class="announcement_content">${site.announcement}</div></div>`;
}

function cardRecent(ctx, root, limit) {
  const items = ctx.posts.slice(0, limit || 5).map((p) =>
    `<div class="aside-list-item"><a class="thumbnail" href="${attr(join(root, p.url))}" title="${attr(p.title)}"><img src="${attr(join(root, p.cover))}" onerror='this.onerror=null,this.src="${join(root, 'img/404.jpg')}"' alt="${attr(p.title)}"/></a><div class="content"><a class="title" href="${attr(join(root, p.url))}" title="${attr(p.title)}">${escapeHtml(p.title)}</a><time datetime="${iso(p.date)}" title="发表于 ${formatDate(p.date, 'YYYY-MM-DD HH:mm:ss')}">${formatDate(p.date, 'YYYY-MM-DD')}</time></div></div>`
  ).join('');
  return `<div class="card-widget card-recent-post"><div class="item-headline"><i class="fas fa-history"></i><span>最新文章</span></div><div class="aside-list">${items}</div></div>`;
}

function cardCategories(ctx, root, limit) {
  const items = ctx.categories.slice(0, limit || 8).map((c) =>
    `<li class="card-category-list-item"><a class="card-category-list-link" href="${attr(join(root, c.url))}"><span class="card-category-list-name">${escapeHtml(c.name)}</span><span class="card-category-list-count">${c.count}</span></a></li>`
  ).join('');
  return `<div class="card-widget card-categories"><div class="item-headline"><i class="fas fa-folder-open"></i> <span>分类</span><a class="card-more-btn" href="${attr(join(root, 'categories.html'))}" title="查看更多"><i class="fas fa-angle-right"></i></a></div><ul class="card-category-list" id="aside-cat-list">${items}</ul></div>`;
}

function cloudStyle(count, max, palette) {
  const ratio = max > 0 ? count / max : 0;
  const size = (1.05 + ratio * 0.45).toFixed(2);
  if (palette) {
    const color = palette[hashCode(String(count)) % palette.length];
    return `font-size:${size}em;color:${color}`;
  }
  const g = Math.round(153 + ratio * 60);
  const b = Math.round(153 + ratio * 90);
  return `font-size:${size}em;color:rgb(${g},${g + 4},${b})`;
}

function cardTags(ctx, root) {
  const max = ctx.tags.reduce((m, t) => Math.max(m, t.count), 1);
  const items = ctx.tags.map((t) => `<a href="${attr(join(root, t.url))}" style="${cloudStyle(t.count, max)}">${escapeHtml(t.name)}</a>`).join(' ');
  return `<div class="card-widget card-tags"><div class="item-headline"><i class="fas fa-tags"></i><span>标签</span></div><div class="card-tag-cloud">${items}</div></div>`;
}

function cardArchives(ctx, root) {
  const items = ctx.months.map((m) =>
    `<li class="card-archive-list-item"><a class="card-archive-list-link" href="${attr(join(root, 'archives.html'))}#y${m.year}"><span class="card-archive-list-date">${MONTHS[m.month - 1]} ${m.year}</span><span class="card-archive-list-count">${m.count}</span></a></li>`
  ).join('');
  return `<div class="card-widget card-archives"><div class="item-headline"><i class="fas fa-archive"></i><span>归档</span><a class="card-more-btn" href="${attr(join(root, 'archives.html'))}" title="查看更多"><i class="fas fa-angle-right"></i></a></div><ul class="card-archive-list">${items}</ul></div>`;
}

function cardWebinfo(site, ctx) {
  return `<div class="card-widget card-webinfo"><div class="item-headline"><i class="fas fa-chart-line"></i><span>网站资讯</span></div><div class="webinfo"><div class="webinfo-item"><div class="item-name">已运行时间 :</div><div class="item-count" id="runtimeshow" data-publishdate="${iso(site.sinceDate || new Date())}"><i class="fa-solid fa-spinner fa-spin"></i></div></div><div class="webinfo-item"><div class="item-name">本站总字数 :</div><div class="item-count">${ctx.totalWords}</div></div><div class="webinfo-item"><div class="item-name">最后更新时间 :</div><div class="item-count" id="last-push-date" data-lastpushdate="${iso(ctx.lastUpdate)}"><i class="fa-solid fa-spinner fa-spin"></i></div></div></div></div>`;
}

function cardToc(tocHtml) {
  if (!tocHtml) return '';
  return `<div class="card-widget" id="card-toc"><div class="item-headline"><i class="fas fa-stream"></i><span>目录</span><span class="toc-percentage"></span></div><div class="toc-content">${tocHtml}</div></div>`;
}

/**
 * @param {object} opts { mode: 'home' | 'post' | 'page', toc?: string }
 */
function renderAside(site, ctx, root, opts) {
  opts = opts || {};
  const cfg = Object.assign({ announcement: true, recent: 5, categories: 8, tags: true, archives: true, webinfo: true }, site.aside || {});
  const sticky = [];
  let head = cardInfo(site, ctx, root) + (cfg.announcement ? cardAnnouncement(site) : '');

  if (opts.mode === 'post') {
    if (opts.toc) sticky.push(cardToc(opts.toc));
    sticky.push(cardRecent(ctx, root, cfg.recent));
  } else {
    if (cfg.recent) sticky.push(cardRecent(ctx, root, cfg.recent));
    if (cfg.categories) sticky.push(cardCategories(ctx, root, cfg.categories));
    if (cfg.tags) sticky.push(cardTags(ctx, root));
    if (cfg.archives) sticky.push(cardArchives(ctx, root));
    if (cfg.webinfo) sticky.push(cardWebinfo(site, ctx));
  }
  return `<div class="aside-content" id="aside-content">${head}<div class="sticky_layout">${sticky.join('')}</div></div>`;
}

module.exports = {
  homeHero,
  pageHero,
  postHero,
  postCard,
  postList,
  pagination,
  renderAside,
  cloudStyle,
  tagLinks,
  MONTHS
};
