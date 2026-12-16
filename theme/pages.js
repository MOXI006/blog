'use strict';

const { escapeHtml, attr, join, iso, formatDate, hashCode } = require('./helpers');
const layout = require('./layout');
const P = require('./partials');

const TAG_PALETTE = ['#ef50a8', '#fb7061', '#ffbf00', '#57c850', '#5ec1e0', '#8a6cff', '#12a594', '#d16ba5', '#f08a24', '#3f6fd8'];


function sortItem(post, root) {
  const date = formatDate(post.date, 'YYYY-MM-DD');
  const dateFull = formatDate(post.date, 'YYYY-MM-DD HH:mm:ss');
  return `<div class="article-sort-item"><a class="article-sort-item-img" href="${attr(join(root, post.url))}" title="${attr(post.title)}"><img src="${attr(join(root, post.cover))}" alt="${attr(post.title)}" onerror='this.onerror=null,this.src="${join(root, 'img/404.jpg')}"'/></a><div class="article-sort-item-info"><div class="article-sort-item-time"><i class="far fa-calendar-alt"></i><time class="post-meta-date-created" datetime="${iso(post.date)}" title="发表于 ${dateFull}">${date}</time></div><a class="article-sort-item-title" href="${attr(join(root, post.url))}" title="${attr(post.title)}">${escapeHtml(post.title)}</a></div></div>`;
}

/** Posts grouped by year, newest first. `withAnchor` adds id="yYYYY" on year rows. */
function sortList(posts, root, withAnchor) {
  const groups = [];
  posts.forEach((p) => {
    const y = new Date(p.date).getFullYear();
    let g = groups.find((x) => x.year === y);
    if (!g) {
      g = { year: y, posts: [] };
      groups.push(g);
    }
    g.posts.push(p);
  });
  return groups
    .map((g) => `<div class="article-sort-item year"${withAnchor ? ` id="y${g.year}"` : ''}>${g.year}</div>${g.posts.map((p) => sortItem(p, root)).join('')}`)
    .join('');
}


function homePage(site, ctx, opts) {
  const root = opts.root || '';
  const aside = P.renderAside(site, ctx, root, { mode: 'home' });
  // 分页条位于 #recent-posts 内部（主题样式 .layout > .recent-posts .pagination 依赖这个层级）
  const main = `<div class="recent-posts" id="recent-posts">${P.postList(opts.posts, root)}${P.pagination(opts.pageNo, opts.totalPages, root)}</div>`;
  return layout.renderDocument(site, {
    root,
    title: opts.pageNo > 1 ? `第 ${opts.pageNo} 页 | ${site.title}` : `${site.title} - ${site.description}`,
    description: site.description,
    isHome: true,
    isPost: false,
    headerClass: 'full_page',
    heroBg: site.bg,
    headerInner: P.homeHero(site, root),
    main,
    aside,
    stats: ctx.stats
  });
}


function copyrightBox(site, post, root) {
  const base = (site.url || '').replace(/\/+$/, '');
  const link = base ? base + '/' + post.url : join(root, post.url);
  return `<div class="post-copyright"><div class="post-copyright__author"><span class="post-copyright-meta">文章作者: </span><span class="post-copyright-info">${site.url ? `<a href="${attr(site.url)}" target="_blank">${escapeHtml(site.author)}</a>` : escapeHtml(site.author)}</span></div><div class="post-copyright__type"><span class="post-copyright-meta">文章链接: </span><span class="post-copyright-info"><a href="${attr(link)}">${escapeHtml(link)}</a></span></div><div class="post-copyright__notice"><span class="post-copyright-meta">版权声明: </span><span class="post-copyright-info">本博客所有文章除特别声明外，均采用 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank">CC BY-NC-SA 4.0</a> 许可协议。转载请注明来自 <a href="${attr(site.url || join(root, 'index.html'))}" target="_blank">${escapeHtml(site.title)}</a>！</span></div></div>`;
}

function postPagination(site, ctx, post, root) {
  const idx = ctx.posts.findIndex((p) => p.slug === post.slug);
  const prev = idx > 0 ? ctx.posts[idx - 1] : null; // newer
  const next = idx >= 0 && idx < ctx.posts.length - 1 ? ctx.posts[idx + 1] : null; // older
  if (!prev && !next) return '';
  const single = !prev || !next ? ' pull-full' : '';
  const block = (p, kind, extra) => `<div class="${kind}-post${extra}"><a href="${attr(join(root, p.url))}"><img class="${kind}-cover" src="${attr(join(root, p.cover))}" onerror='onerror=null;src="${join(root, 'img/404.jpg')}"' alt="cover of ${kind} post"><div class="pagination-info"><div class="label">${kind === 'prev' ? '上一篇' : '下一篇'}</div><div class="${kind}_info">${escapeHtml(p.title)}</div></div></a></div>`;
  const html = [];
  if (prev) html.push(block(prev, 'prev', next ? ' pull-left' : single));
  if (next) html.push(block(next, 'next', prev ? ' pull-right' : single));
  return `<nav class="pagination-post" id="pagination">${html.join('')}</nav>`;
}

function relatedPosts(ctx, post, root) {
  const tags = new Set((post.tags || []).map((t) => t.name));
  const scored = ctx.posts
    .filter((p) => p.slug !== post.slug)
    .map((p) => {
      let score = 0;
      if (post.category && p.category === post.category) score += 2;
      (p.tags || []).forEach((t) => { if (tags.has(t.name)) score += 1; });
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || new Date(b.p.date) - new Date(a.p.date))
    .slice(0, 3);
  if (!scored.length) return '';
  const items = scored.map(({ p }) => `<div><a href="${attr(join(root, p.url))}" title="${attr(p.title)}"><img class="cover" src="${attr(join(root, p.cover))}" alt="cover"><div class="content is-center"><div class="date"><i class="far fa-calendar-alt fa-fw"></i> ${formatDate(p.date, 'YYYY-MM-DD')}</div><div class="title">${escapeHtml(p.title)}</div></div></a></div>`).join('');
  return `<div class="relatedPosts"><div class="headline"><i class="fas fa-thumbs-up fa-fw"></i><span>相关推荐</span></div><div class="relatedPosts-list">${items}</div></div>`;
}

function commentBlock(site) {
  const c = site.comments || {};
  const head = '<div class="comment-head"><div class="comment-headline"><i class="fas fa-comments fa-fw"></i><span> 评论</span></div></div>';
  // 统一的评论区外壳：.comment-wrap 下只放一个直接子 div（index.css 会隐藏第 2 个子 div）
  const wrap = (inner) => `<div id="post-comment">${head}<div class="comment-wrap"><div>${inner}</div></div></div>`;
  const placeholder = (title, text) =>
    wrap(`<div class="comment-placeholder"><i class="fas fa-comment-dots"></i><p>${title}</p><span>${text}</span></div>`);

  if (!c.enabled) {
    return placeholder(
      '评论功能尚未开启',
      '在 <code>site.config.js</code> 的 <code>comments</code> 中把 <code>enabled</code> 设为 <code>true</code>，并填好 Giscus 配置即可启用'
    );
  }

  // Giscus（默认）：基于 GitHub Discussions
  if (c.provider !== 'twikoo') {
    const g = c.giscus || {};
    if (!g.repo || !g.repoId || !g.categoryId) {
      return placeholder(
        'Giscus 评论尚未配置完成',
        '在 <code>site.config.js</code> 的 <code>comments.giscus</code> 中填入 <code>repo</code>、<code>repoId</code>、<code>category</code>、<code>categoryId</code>（可在 <a href="https://giscus.app/zh-CN" target="_blank" rel="noopener">giscus.app</a> 生成），然后重新运行 <code>node build.js</code>'
      );
    }
    // 具体参数由 theme/static/js/site.js 读取 GLOBAL_CONFIG 后创建 script 注入
    return wrap('<div id="giscus-wrap" class="giscus"></div>');
  }

  // Twikoo（备用）
  if (!c.envId) {
    return placeholder('Twikoo 评论尚未配置完成', '在 <code>site.config.js</code> 的 <code>comments</code> 中填入 Twikoo 的 <code>envId</code>，然后重新运行 <code>node build.js</code>');
  }
  return wrap('<div id="twikoo-wrap"></div>');
}

function postPage(site, ctx, post, root) {
  const aside = P.renderAside(site, ctx, root, { mode: 'post', toc: post.tocHtml });
  const tags = (post.tags || []).map((t) => `<a class="post-meta__tags" href="${attr(join(root, t.url))}">${escapeHtml(t.name)}</a>`).join('');
  const main = `<div id="post"><article class="post-content" id="article-container">${post.html}</article>${copyrightBox(site, post, root)}<div class="tag_share"><div class="post-meta__tag-list">${tags}</div></div>${postPagination(site, ctx, post, root)}${relatedPosts(ctx, post, root)}<hr/>${commentBlock(site)}</div>`;
  return layout.renderDocument(site, {
    root,
    title: `${post.title} | ${site.title}`,
    description: post.excerpt,
    isPost: true,
    isHome: false,
    isToc: !!post.tocHtml,
    postUpdate: iso(post.updated || post.date),
    headerClass: 'post-bg',
    heroBg: post.cover || site.bg,
    headerInner: P.postHero(post, root),
    main,
    aside,
    stats: ctx.stats,
    scripts: post.extraScripts || ''
  });
}


function archivePage(site, ctx, root) {
  const aside = P.renderAside(site, ctx, root, { mode: 'home' });
  const main = `<div id="archive"><div class="article-sort-title">文章总览 - ${ctx.posts.length}</div><div class="article-sort">${sortList(ctx.posts, root, true)}</div></div>`;
  return layout.renderDocument(site, {
    root,
    title: `归档 | ${site.title}`,
    description: site.description,
    isPost: false,
    headerClass: 'not-home-page',
    heroBg: site.bg,
    headerInner: P.pageHero('归档'),
    main,
    aside,
    stats: ctx.stats
  });
}


function tagsPage(site, ctx, root) {
  const max = ctx.tags.reduce((m, t) => Math.max(m, t.count), 1);
  const min = ctx.tags.reduce((m, t) => Math.min(m, t.count), max);
  const links = ctx.tags.map((t) => {
    const ratio = max === min ? 1 : (t.count - min) / (max - min);
    const size = (1.1 + ratio * 0.9).toFixed(2);
    const color = TAG_PALETTE[hashCode(t.name) % TAG_PALETTE.length];
    return `<a href="${attr(join(root, t.url))}" style="font-size:${size}em;color:${color}">${escapeHtml(t.name)}</a>`;
  }).join('');
  const main = `<div id="page"><div class="tag-cloud-title is-center">标签 - <span class="tag-cloud-amount">${ctx.tags.length}</span></div><div class="tag-cloud-list is-center">${links}</div></div>`;
  return layout.renderDocument(site, {
    root,
    title: `标签 | ${site.title}`,
    description: site.description,
    isPost: false,
    headerClass: 'not-home-page',
    heroBg: site.bg,
    headerInner: P.pageHero('标签'),
    mainClass: 'layout hide-aside',
    main,
    stats: ctx.stats
  });
}

function taxonomyPage(site, ctx, opts) {
  const root = opts.root;
  const posts = opts.posts;
  const aside = P.renderAside(site, ctx, root, { mode: 'home' });
  const main = `<div id="${opts.kind}"><div class="article-sort-title">${escapeHtml(opts.label)} - ${posts.length}</div><div class="article-sort">${sortList(posts, root, false)}</div></div>`;
  return layout.renderDocument(site, {
    root,
    title: `${opts.name} | ${site.title}`,
    description: site.description,
    isPost: false,
    headerClass: 'not-home-page',
    heroBg: site.bg,
    headerInner: P.pageHero(opts.name),
    main,
    aside,
    stats: ctx.stats
  });
}


function categoriesPage(site, ctx, root) {
  const items = ctx.categories.map((c) => `<li class="category-list-item"><a class="category-list-link" href="${attr(join(root, c.url))}">${escapeHtml(c.name)}</a><span class="category-list-count">${c.count}</span></li>`).join('');
  const main = `<div id="page"><div class="category-lists"><div class="category-title is-center">分类 - <span class="category-amount">${ctx.categories.length}</span></div><div><ul class="category-list">${items}</ul></div></div></div>`;
  return layout.renderDocument(site, {
    root,
    title: `分类 | ${site.title}`,
    description: site.description,
    isPost: false,
    headerClass: 'not-home-page',
    heroBg: site.bg,
    headerInner: P.pageHero('分类'),
    mainClass: 'layout hide-aside',
    main,
    stats: ctx.stats
  });
}


function contentPage(site, ctx, opts) {
  const root = opts.root;
  const aside = opts.withAside ? P.renderAside(site, ctx, root, { mode: 'home' }) : '';
  const main = `<div id="page"><div id="article-container">${opts.html}</div></div>`;
  return layout.renderDocument(site, {
    root,
    title: `${opts.title} | ${site.title}`,
    description: opts.description || site.description,
    isPost: false,
    headerClass: 'not-home-page',
    heroBg: opts.cover || site.bg,
    headerInner: P.pageHero(opts.title),
    mainClass: opts.withAside ? 'layout' : 'layout hide-aside',
    main,
    aside,
    stats: ctx.stats,
    scripts: opts.scripts || ''
  });
}


function linksPage(site, ctx, root) {
  const groups = (site.links || []).map((g) => {
    const cards = (g.items || []).map((l) => `<a class="flink-list-card" href="${attr(l.url)}" target="_blank" data-title="${attr(l.desc || l.name)}"><div class="wrapper cover"><img class="cover fadeIn" src="${attr(l.cover || site.cover)}" onerror='this.onerror=null,this.src="${join(root, 'img/404.jpg')}"' alt=""></div><div class="info"><img class="flink-avatar" src="${attr(l.avatar || 'img/friend_404.gif')}" onerror='this.onerror=null,this.src="${join(root, 'img/friend_404.gif')}"' alt=""><span class="flink-sitename">${escapeHtml(l.name)}</span></div></a>`).join('');
    return `<div class="flink">${g.title ? `<h2>${escapeHtml(g.title)}</h2>` : ''}${g.desc ? `<div class="flink-desc">${escapeHtml(g.desc)}</div>` : ''}<div class="flink-list">${cards}</div></div>`;
  }).join('');
  return contentPage(site, ctx, {
    root,
    title: '友链',
    html: groups + (site.linksNote || ''),
    withAside: true
  });
}


function notFoundPage(site, ctx, root) {
  const main = `<div id="error-wrap"><div class="error-content"><div class="error-img"><img src="${attr(join(root, 'img/404.jpg'))}" alt="Page not found"></div><div class="error-info"><h1 class="error_title">404</h1><div class="error_subtitle">页面走丢了，去别处逛逛吧</div><div class="error-actions"><a class="error-btn" href="${attr(join(root, 'index.html'))}"><i class="fas fa-home fa-fw"></i>返回首页</a><a class="error-btn ghost" href="javascript:history.back()"><i class="fas fa-arrow-left fa-fw"></i>返回上一页</a></div></div></div></div>`;
  return layout.renderDocument(site, {
    root,
    title: `404 | ${site.title}`,
    description: 'Page Not Found',
    isPost: false,
    headerClass: 'not-top-img',
    bodyClass: 'error404',
    mainClass: 'layout hide-aside',
    main,
    stats: ctx.stats
  });
}

module.exports = {
  homePage,
  postPage,
  archivePage,
  tagsPage,
  categoriesPage,
  taxonomyPage,
  contentPage,
  linksPage,
  notFoundPage
};
