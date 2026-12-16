#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const CONTENT = path.join(ROOT, 'content');
const STATIC = path.join(ROOT, 'theme', 'static');

const ARGS = process.argv.slice(2);
const SERVE = ARGS.includes('--serve');

// 站点配置与模板模块。预览监听模式下每次重建都会重新加载，
// 这样改了 site.config.js 或 theme/*.js 也能直接生效（不需要重启服务）。
let site, pages, renderMarkdown, formatDate, safeName, parseDate, iso, escapeHtml, slugify;

function loadModules() {
  const configPath = require.resolve('./site.config.js');
  const themeDir = path.join(ROOT, 'theme') + path.sep;
  for (const key of Object.keys(require.cache)) {
    if (key === configPath || key.startsWith(themeDir)) delete require.cache[key];
  }
  site = require('./site.config.js');
  pages = require('./theme/pages');
  ({ renderMarkdown } = require('./theme/markdown'));
  ({ formatDate, safeName, parseDate, iso, escapeHtml, slugify } = require('./theme/helpers'));
}
loadModules();


function write(rel, content) {
  const full = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  written.push(rel);
}
let written = [];

function unquote(v) {
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  return v;
}

function parseValue(v) {
  if (/^\[.*\]$/.test(v)) {
    return v.slice(1, -1).split(',').map((s) => unquote(s.trim())).filter(Boolean);
  }
  v = unquote(v);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^\d+$/.test(v)) return parseInt(v, 10);
  return v;
}

function parseFrontMatter(raw) {
  const m = raw.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: raw };
  const data = {};
  m[1].split(/\r?\n/).forEach((line) => {
    if (!line.trim() || line.trim().startsWith('#')) return;
    const idx = line.indexOf(':');
    if (idx < 0) return;
    data[line.slice(0, idx).trim()] = parseValue(line.slice(idx + 1).trim());
  });
  return { data, body: raw.slice(m[0].length) };
}

function listMd(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.md'));
}

function formatK(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

function plainText(html) {
  return String(html)
    .replace(/<figure class="highlight[\s\S]*?<\/figure>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}


function loadPosts() {
  const dir = path.join(CONTENT, 'posts');
  const posts = listMd(dir).map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const { data, body } = parseFrontMatter(raw);
    const slug = safeName(data.slug || file.replace(/\.md$/i, ''));
    const date = parseDate(data.date || new Date());
    const updated = data.updated ? parseDate(data.updated) : date;
    const tags = Array.isArray(data.tags) ? data.tags : data.tags ? String(data.tags).split(',').map((s) => s.trim()).filter(Boolean) : [];
    const category = Array.isArray(data.category) ? data.category[0] : data.category || '';
    return {
      file,
      slug,
      url: 'posts/' + encodeURIComponent(slug) + '.html',
      title: data.title || slug,
      date,
      updated,
      sticky: !!data.sticky,
      draft: !!data.draft,
      cover: data.cover || site.cover,
      category: category || '',
      tagNames: tags,
      excerptText: data.excerpt || '',
      tocLevels: data.tocLevels,
      body
    };
  }).filter((p) => !p.draft);

  if (!posts.length) {
    console.warn('[warn] content/posts 中没有找到文章');
  }

  // --- render markdown (posts live one folder deep -> root prefix "../")
  posts.forEach((p) => {
    const r = renderMarkdown(p.body, { root: '../', title: p.title, excerptLength: site.excerptLength });
    p.html = r.html;
    p.tocHtml = r.tocHtml;
    p.words = r.words;
    p.minutes = r.minutes;
    p.excerpt = p.excerptText || r.excerpt;
    p.searchText = plainText(r.html).slice(0, 3000);
  });

  // --- taxonomies
  const tagMap = new Map();
  const catMap = new Map();
  posts.forEach((p) => {
    p.tagNames.forEach((name) => tagMap.set(name, (tagMap.get(name) || 0) + 1));
    if (p.category) catMap.set(p.category, (catMap.get(p.category) || 0) + 1);
  });
  const tags = Array.from(tagMap.entries())
    .map(([name, count]) => ({ name, count, url: 'tags/' + encodeURIComponent(safeName(name)) + '.html', file: 'tags/' + safeName(name) + '.html' }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh'));
  const categories = Array.from(catMap.entries())
    .map(([name, count]) => ({ name, count, url: 'categories/' + encodeURIComponent(safeName(name)) + '.html', file: 'categories/' + safeName(name) + '.html' }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh'));

  const tagIndex = new Map(tags.map((t) => [t.name, t]));
  const catIndex = new Map(categories.map((c) => [c.name, c]));

  posts.forEach((p) => {
    p.tags = p.tagNames.map((n) => ({ name: n, url: tagIndex.get(n).url }));
    p.categoryUrl = p.category ? catIndex.get(p.category).url : '';
  });

  const byDate = posts.slice().sort((a, b) => b.date - a.date);
  const homePosts = posts.slice().sort((a, b) => (Number(b.sticky) - Number(a.sticky)) || (b.date - a.date));

  // months for the "归档" aside widget
  const monthMap = new Map();
  byDate.forEach((p) => {
    const key = p.date.getFullYear() + '-' + (p.date.getMonth() + 1);
    const cur = monthMap.get(key) || { year: p.date.getFullYear(), month: p.date.getMonth() + 1, count: 0 };
    cur.count += 1;
    monthMap.set(key, cur);
  });

  const totalWords = posts.reduce((s, p) => s + p.words, 0);
  const lastUpdate = posts.reduce((d, p) => (p.updated > d ? p.updated : d), posts[0] ? posts[0].date : new Date());

  return {
    posts: homePosts,
    byDate,
    tags,
    categories,
    months: Array.from(monthMap.values()),
    stats: { posts: posts.length, tags: tags.length, categories: categories.length },
    totalWords: formatK(totalWords),
    lastUpdate
  };
}

function loadPages() {
  const dir = path.join(CONTENT, 'pages');
  return listMd(dir).map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const { data, body } = parseFrontMatter(raw);
    const slug = safeName(data.slug || file.replace(/\.md$/i, ''));
    const r = renderMarkdown(body, { root: '', excerptLength: 160 });
    return {
      slug,
      url: slug + '.html',
      title: data.title || slug,
      description: data.description || '',
      cover: data.cover || '',
      withAside: data.aside === true,
      html: r.html
    };
  });
}


function build() {
  written = [];
  const t0 = Date.now();

  // 1. fresh dist + static assets
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  fs.cpSync(STATIC, DIST, { recursive: true });

  // 根据 site.config.js 的 webBg 生成页面底层背景样式（改配置即可换背景图）
  if (site.webBg) {
    const bg = /^https?:\/\//.test(site.webBg) ? site.webBg : '../' + String(site.webBg).replace(/^\/+/, '');
    write('css/site.css', `/* 由 build.js 根据 site.config.js 的 webBg 自动生成 */\n#web_bg{background-image:url('${bg}') !important;}\n`);
  }

  const ctx = loadPosts();
  const pageList = loadPages();

  // 2. home + pagination
  const pageSize = site.pageSize || 6;
  const totalPages = Math.max(1, Math.ceil(ctx.posts.length / pageSize));
  for (let n = 1; n <= totalPages; n++) {
    const slice = ctx.posts.slice((n - 1) * pageSize, n * pageSize);
    const root = n === 1 ? '' : '../';
    const html = pages.homePage(site, ctx, { root, posts: slice, pageNo: n, totalPages });
    write(n === 1 ? 'index.html' : `page/${n}.html`, html);
  }

  // 3. posts
  ctx.posts.forEach((post) => {
    write('posts/' + post.slug + '.html', pages.postPage(site, ctx, post, '../'));
  });

  // 4. archives / tags / categories
  write('archives.html', pages.archivePage(site, ctx, ''));
  write('tags.html', pages.tagsPage(site, ctx, ''));
  write('categories.html', pages.categoriesPage(site, ctx, ''));

  ctx.tags.forEach((t) => {
    const posts = ctx.byDate.filter((p) => p.tagNames.includes(t.name));
    write(t.file, pages.taxonomyPage(site, ctx, { root: '../', kind: 'tag', label: '标签 - ' + t.name, name: t.name, posts }));
  });
  ctx.categories.forEach((c) => {
    const posts = ctx.byDate.filter((p) => p.category === c.name);
    write(c.file, pages.taxonomyPage(site, ctx, { root: '../', kind: 'category', label: '分类 - ' + c.name, name: c.name, posts }));
  });

  // 5. custom pages (about.md, ...), links, 404
  pageList.forEach((p) => {
    write(p.url, pages.contentPage(site, ctx, { root: '', title: p.title, description: p.description, cover: p.cover, html: p.html, withAside: p.withAside }));
  });
  write('links.html', pages.linksPage(site, ctx, ''));
  write('404.html', pages.notFoundPage(site, ctx, ''));

  // 6. search index + random post list
  const searchIndex = ctx.posts
    .map((p) => ({ title: p.title, content: p.searchText, url: p.url }))
    .concat(pageList.map((p) => ({ title: p.title, content: plainText(p.html).slice(0, 3000), url: p.url })));
  write('search.json', JSON.stringify(searchIndex));

  const randomList = ctx.posts.map((p) => p.url);
  write(
    'js/random.js',
    'var posts=' + JSON.stringify(randomList) + ';function toRandomPost(){if(!posts.length)return;window.location.href=GLOBAL_CONFIG.root+posts[Math.floor(Math.random()*posts.length)];}\n'
  );

  console.log(`\n  构建完成  ${written.length} 个页面  ${Date.now() - t0}ms`);
  console.log(`  文章 ${ctx.stats.posts} 篇 · 标签 ${ctx.stats.tags} 个 · 分类 ${ctx.stats.categories} 个 · 共 ${ctx.totalWords} 字`);
  console.log(`  输出目录：${DIST}\n`);
}


const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function serve(port) {
  http
    .createServer((req, res) => {
      let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath.endsWith('/')) urlPath += 'index.html';
      let file = path.normalize(path.join(DIST, urlPath));
      if (!file.startsWith(DIST)) {
        res.writeHead(403).end('Forbidden');
        return;
      }
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        const notFound = path.join(DIST, '404.html');
        res.writeHead(404, { 'Content-Type': MIME['.html'] });
        res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : 'Not Found');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      fs.createReadStream(file).pipe(res);
    })
    .listen(port, () => {
      console.log(`  预览地址：http://localhost:${port}\n`);
    });
}

// 预览模式下监听源文件改动：保存后自动重新生成 dist，刷新浏览器即可看到
function watch() {
  let timer = null;
  let pending = '';

  const schedule = (label) => {
    pending = label;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const t = new Date().toTimeString().slice(0, 8);
      console.log(`\n  [${t}] 检测到改动：${pending}，正在重新生成…`);
      try {
        loadModules();
        build();
        console.log(`  [${t}] 已更新，刷新浏览器即可看到。\n`);
      } catch (err) {
        // 常见于文件保存到一半或 Markdown/front matter 写错，服务继续运行等待下次改动
        console.error(`  [${t}] 重新生成失败：${err.message}\n`);
      }
    }, 120);
  };

  const contentDir = path.join(ROOT, 'content');
  const themeDir = path.join(ROOT, 'theme');

  // content/：文章与独立页面（只关心 .md）
  fs.watch(contentDir, { recursive: true }, (ev, file) => {
    if (file && /\.md$/i.test(String(file))) schedule(path.join('content', String(file)));
  });
  // site.config.js：站点配置
  fs.watch(ROOT, (ev, file) => {
    if (file === 'site.config.js') schedule('site.config.js');
  });
  // theme/：模板与静态资源（静态资源由 build 整目录复制）
  fs.watch(themeDir, { recursive: true }, (ev, file) => {
    const rel = String(file || '');
    if (!rel || /node_modules/.test(rel)) return;
    schedule(path.join('theme', rel));
  });

  console.log('  已开启自动重建：修改文章、site.config.js 或 theme/ 下的文件后保存，刷新浏览器即可看到\n');
}


build();
if (SERVE) {
  serve(Number(process.env.PORT) || 4000);
  watch();
}

