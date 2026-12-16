'use strict';

const { marked } = require('marked');
const hljs = require('highlight.js');
const { escapeHtml, slugify } = require('./helpers');


const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'", '&#x2F;': '/', '&#x3C;': '<', '&#x3E;': '>', '&hellip;': '…' };

function decodeEntities(s) {
  return String(s).replace(/&(?:amp|lt|gt|quot|#39|#x27|#x2F|#x3C|#x3E|hellip);/g, (m) => ENTITIES[m] || m);
}

function stripTags(s) {
  return decodeEntities(String(s).replace(/<[^>]+>/g, ''));
}

/** Split highlighted HTML into lines, closing / reopening spans across newlines. */
function splitHighlightedLines(html) {
  const parts = html.split(/(<span[^>]*>|<\/span>|\n)/);
  const lines = [];
  const open = [];
  let cur = '';
  for (const part of parts) {
    if (part === '\n') {
      lines.push(cur + '</span>'.repeat(open.length));
      cur = open.join('');
    } else if (/^<span[^>]*>$/.test(part)) {
      open.push(part);
      cur += part;
    } else if (part === '</span>') {
      open.pop();
      cur += part;
    } else if (part !== '') {
      cur += part;
    }
  }
  lines.push(cur + '</span>'.repeat(open.length));
  while (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

function renderCode(code, lang) {
  const token = String(lang || '').trim().split(/\s+/)[0].toLowerCase();
  let cls = 'plain';
  let html;
  if (token && hljs.getLanguage(token)) {
    try {
      html = hljs.highlight(code, { language: token, ignoreIllegals: true }).value;
      cls = token;
    } catch (e) {
      html = escapeHtml(code);
      cls = token;
    }
  } else if (token) {
    html = escapeHtml(code);
    cls = token;
  } else {
    html = escapeHtml(code);
  }
  const lines = splitHighlightedLines(html);
  const gutter = lines.map((_, i) => `<span class="line">${i + 1}</span>`).join('<br>');
  const body = lines.map((l) => `<span class="line">${l}</span>`).join('<br>');
  return `<figure class="highlight ${escapeHtml(cls)}"><table><tr><td class="gutter"><pre>${gutter}</pre></td><td class="code"><pre>${body}</pre></td></tr></table></figure>`;
}

function buildToc(items) {
  if (!items.length) return '';
  const min = Math.min.apply(null, items.map((i) => i.level));
  const root = { children: [] };
  const stack = [{ level: min - 1, node: root }];
  items.forEach((it) => {
    while (stack.length && stack[stack.length - 1].level >= it.level) stack.pop();
    const parent = stack[stack.length - 1].node;
    const node = { item: it, children: [] };
    parent.children.push(node);
    stack.push({ level: it.level, node });
  });
  const render = (node) =>
    `<li class="toc-item toc-level-${node.item.level}"><a class="toc-link" href="#${encodeURIComponent(node.item.id)}"><span class="toc-text">${escapeHtml(node.item.text)}</span></a>${node.children.length ? `<ol class="toc-child">${node.children.map(render).join('')}</ol>` : ''}</li>`;
  return `<ol class="toc">${root.children.map(render).join('')}</ol>`;
}

function countWords(text) {
  const cjk = (text.match(/[\u3400-\u4dbf\u4e00-\u9fff]/g) || []).length;
  const latin = (text.replace(/[\u3400-\u4dbf\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  return cjk + latin;
}

/** Plain-text summary used for the home page cards and <meta description>. */
function makeExcerpt(md, html, limit) {
  const marker = md.indexOf('<!-- more -->');
  let source = marker >= 0 ? md.slice(0, marker) : html;
  if (marker < 0) {
    // strip code blocks first so the summary is not full of code
    source = source.replace(/<figure class="highlight[\s\S]*?<\/figure>/g, ' ');
  }
  const text = decodeEntities(
    source
      .replace(/<[^>]+>/g, ' ')
      .replace(/```[\s\S]*?```/g, ' ')
  )
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`_~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const max = limit || 140;
  return text.length > max ? text.slice(0, max).trim() + ' ...' : text;
}

/**
 * @param {string} md markdown body
 * @param {object} opts { root: '' | '../', excerptLength?: number, tocLevels?: [1,3] }
 * @returns {{html:string, tocHtml:string, tocItems:Array, excerpt:string, words:number, minutes:number}}
 */
function renderMarkdown(md, opts) {
  opts = opts || {};
  const root = opts.root || '';
  const tocItems = [];
  const usedIds = {};
  const tocMin = (opts.tocLevels && opts.tocLevels[0]) || 1;
  const tocMax = (opts.tocLevels && opts.tocLevels[1]) || 3;

  const resolve = (href) => {
    if (!href) return href;
    if (/^(https?:)?\/\/|^mailto:|^tel:|^#|^data:/.test(href)) return href;
    return root + href.replace(/^\/+/, '');
  };

  const renderer = new marked.Renderer();

  renderer.heading = function (text, level, raw) {
    const plain = stripTags(raw !== undefined ? raw : text);
    let id = slugify(plain);
    if (usedIds[id] !== undefined) {
      usedIds[id] += 1;
      id = id + '-' + usedIds[id];
    } else {
      usedIds[id] = 0;
    }
    if (level >= tocMin && level <= tocMax) {
      tocItems.push({ level, id, text: plain });
    }
    return `<h${level} id="${escapeHtml(id)}"><a href="#${encodeURIComponent(id)}" class="headerlink" title="${escapeHtml(plain)}"></a>${text}</h${level}>`;
  };

  renderer.code = function (code, infostring) {
    return renderCode(code, infostring);
  };

  renderer.codespan = function (text) {
    return `<code>${text}</code>`;
  };

  renderer.link = function (href, title, text) {
    const external = /^https?:\/\//.test(href || '');
    const attrs = external ? ' target="_blank" rel="noopener"' : '';
    const t = title ? ` title="${escapeHtml(title)}"` : '';
    return `<a${attrs} href="${escapeHtml(resolve(href))}"${t}>${text}</a>`;
  };

  renderer.image = function (href, title, text) {
    const t = title ? ` title="${escapeHtml(title)}"` : '';
    return `<img src="${escapeHtml(resolve(href))}" alt="${escapeHtml(text || '')}"${t}>`;
  };

  renderer.table = function (header, body) {
    return `<table><thead>${header}</thead><tbody>${body}</tbody></table>`;
  };

  let html = marked.parse(String(md || ''), {
    renderer,
    gfm: true,
    breaks: false,
    headerIds: false,
    mangle: false
  });

  // The article title is rendered as the first <h1> and also shown in the TOC,
  // which is exactly how the reference blog looks.
  if (opts.title) {
    const titleId = usedIds[slugify(opts.title)] === undefined ? slugify(opts.title) : slugify(opts.title) + '-title';
    tocItems.unshift({ level: 1, id: titleId, text: opts.title });
    html = `<h1 id="${escapeHtml(titleId)}"><a href="#${encodeURIComponent(titleId)}" class="headerlink" title="${escapeHtml(opts.title)}"></a>${escapeHtml(opts.title)}</h1>` + html;
  }

  const plain = decodeEntities(html.replace(/<[^>]+>/g, ' '));
  const words = countWords(plain);
  const minutes = Math.max(1, Math.ceil(words / 300));

  return {
    html,
    tocHtml: buildToc(tocItems),
    tocItems,
    excerpt: makeExcerpt(String(md || ''), html, opts.excerptLength),
    words,
    minutes
  };
}

module.exports = { renderMarkdown, renderCode, countWords };
