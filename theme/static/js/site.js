(function () {
  'use strict';

  // 注意：模板用 const GLOBAL_CONFIG 声明配置，它不会挂到 window 上
  var CFG = typeof GLOBAL_CONFIG !== 'undefined' ? GLOBAL_CONFIG : {};

  function endLoading() {
    var box = document.getElementById('loading-box');
    if (box) box.classList.add('loaded');
    document.body.style.overflow = 'auto';
  }
  window.addEventListener('load', endLoading);
  if (document.readyState === 'complete') endLoading();
  // 兜底：图片加载缓慢时也不让加载层一直挡着页面
  setTimeout(endLoading, 4000);

  function initSubtitle() {
    var el = document.getElementById('subtitle');
    if (!el || typeof Typed === 'undefined') return;
    var strings = (CFG.subtitle || []).filter(Boolean);
    if (!strings.length) return;
    new Typed('#subtitle', {
      strings: strings,
      startDelay: 300,
      typeSpeed: 110,
      backSpeed: 55,
      backDelay: 2200,
      smartBackspace: true,
      loop: true
    });
  }

  // Giscus：根据 GLOBAL_CONFIG.comments.giscus 动态创建官方 client.js，
  // 并跟随站点的深浅色切换（main.js 改的是 <html data-theme>）同步 iframe 主题。
  function initGiscus(g) {
    var wrap = document.getElementById('giscus-wrap');
    if (!wrap || !g.repo || !g.repoId || !g.categoryId) return;

    var GISCUS_ORIGIN = 'https://giscus.app';
    var isDark = function () {
      return document.documentElement.getAttribute('data-theme') === 'dark';
    };
    var themeFor = function (dark) {
      return dark ? g.darkTheme || 'dark' : g.theme || 'light';
    };

    var s = document.createElement('script');
    s.src = g.src || GISCUS_ORIGIN + '/client.js';
    s.async = true;
    s.crossOrigin = 'anonymous';
    var attrs = {
      'data-repo': g.repo,
      'data-repo-id': g.repoId,
      'data-category': g.category || 'Announcements',
      'data-category-id': g.categoryId,
      'data-mapping': g.mapping || 'pathname',
      'data-strict': g.strict ? '1' : '0',
      'data-reactions-enabled': g.reactionsEnabled === false ? '0' : '1',
      'data-emit-metadata': '0',
      'data-input-position': g.inputPosition || 'top',
      'data-theme': themeFor(isDark()),
      'data-lang': g.lang || 'zh-CN',
      'data-loading': g.loading || 'lazy'
    };
    Object.keys(attrs).forEach(function (k) {
      s.setAttribute(k, attrs[k]);
    });
    wrap.appendChild(s);

    // 向 giscus iframe 发送消息，切换它的主题
    var syncTheme = function () {
      var iframe = wrap.querySelector('iframe.giscus-frame');
      if (!iframe || !iframe.contentWindow) return;
      iframe.contentWindow.postMessage({ giscus: { setConfig: { theme: themeFor(isDark()) } } }, GISCUS_ORIGIN);
    };

    // 站点切换深浅色时（<html data-theme> 变化）同步给 giscus
    new MutationObserver(syncTheme).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    // iframe 插入后再同步一次，避免初始主题与站点当前主题不一致
    var waitFrame = new MutationObserver(function () {
      if (wrap.querySelector('iframe.giscus-frame')) {
        syncTheme();
        waitFrame.disconnect();
      }
    });
    waitFrame.observe(wrap, { childList: true, subtree: true });
  }

  // Twikoo（备用，provider: 'twikoo' 时使用）
  function initTwikoo(c) {
    var wrap = document.getElementById('twikoo-wrap');
    if (!wrap || !c.envId) return;
    var s = document.createElement('script');
    s.src = c.cdn || 'https://cdn.staticfile.org/twikoo/1.6.8/twikoo.all.min.js';
    s.onload = function () {
      if (window.twikoo) {
        window.twikoo.init({ envId: c.envId, el: '#twikoo-wrap' });
      }
    };
    document.body.appendChild(s);
  }

  function initComments() {
    var c = CFG.comments;
    if (!c || !c.enabled) return;
    if (c.provider === 'twikoo') initTwikoo(c);
    else initGiscus(c.giscus || {});
  }

  function init() {
    initSubtitle();
    initComments();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
