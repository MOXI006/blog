'use strict';


function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Escape text placed inside a double-quoted HTML attribute. */
function attr(str) {
  return escapeHtml(str).replace(/\n/g, ' ');
}

/** Parse "YYYY-MM-DD[ HH:mm[:ss]]" or Date into a local Date object. */
function parseDate(value) {
  if (value instanceof Date) return value;
  const m = String(value || '').trim().match(
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (m) {
    return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  }
  const d = new Date(value);
  return isNaN(d.getTime()) ? new Date() : d;
}

function pad(n) {
  return n < 10 ? '0' + n : '' + n;
}

/** formatDate(date, 'YYYY-MM-DD HH:mm:ss') */
function formatDate(date, pattern) {
  const d = parseDate(date);
  const map = {
    YYYY: d.getFullYear(),
    MM: pad(d.getMonth() + 1),
    M: d.getMonth() + 1,
    DD: pad(d.getDate()),
    D: d.getDate(),
    HH: pad(d.getHours()),
    mm: pad(d.getMinutes()),
    ss: pad(d.getSeconds())
  };
  return (pattern || 'YYYY-MM-DD').replace(/YYYY|MM|DD|HH|mm|ss|M|D/g, (k) => map[k]);
}

/** GitHub-like heading id that keeps CJK characters and letter case. */
function slugify(text) {
  return String(text || '')
    .trim()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\w\u4e00-\u9fff\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section';
}

/** File-system / URL safe name for tags and categories. */
function safeName(name) {
  return String(name || '')
    .trim()
    .replace(/[\\/:*?"<>|#%]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/** Join a path to the site root prefix ("", "../", "../../"). */
function join(root, p) {
  if (!p) return root || './';
  if (/^(https?:)?\/\/|^mailto:|^javascript:|^#/.test(p)) return p;
  return (root || '') + String(p).replace(/^\/+/, '');
}

/** "2026-05-03T02:00:00.000Z" style ISO string used in <time datetime>. */
function iso(date) {
  return parseDate(date).toISOString();
}

/** Hash a string into a stable integer (used for tag colors). */
function hashCode(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

module.exports = {
  escapeHtml,
  attr,
  parseDate,
  formatDate,
  slugify,
  safeName,
  join,
  iso,
  hashCode,
  pad
};
