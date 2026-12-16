(function () {
  'use strict';
  var cfg = typeof GLOBAL_CONFIG !== 'undefined' ? GLOBAL_CONFIG : {};
  var start = cfg.siteStart ? new Date(cfg.siteStart) : new Date();
  var days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
  var title = cfg.siteTitle || '我的博客';
  console.log(
    '%c ' + title + ' %c 已经运行了 ' + days + ' 天啦 ~ ',
    'color:#fff;background:linear-gradient(90deg,#8ec5ff,#b79bff,#ffb3c8);padding:4px 10px;border-radius:10px 0 0 10px;font-weight:bold;',
    'color:#8a6cff;background:#f4f1ff;padding:4px 10px;border-radius:0 10px 10px 0;'
  );
  console.log('%c 欢迎常来逛逛 ✨', 'color:#49b1f5;font-size:13px;');
})();
