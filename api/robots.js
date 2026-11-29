'use strict';

const ALLOWED_HOSTS = new Set(["adhikari-rijan.vercel.app","rijanadhikari.com.np","rijan-adhikari.dev","rijan-adhikari.vercel.app","dev-rijan.vercel.app","rijan-dev.vercel.app"]);
module.exports = function handler(req, res) {
  const raw = String(req.headers.host || '').toLowerCase().split(':')[0];
  const host = ALLOWED_HOSTS.has(raw) ? raw : 'adhikari-rijan.vercel.app';
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  res.statusCode = 200;
  res.end('User-agent: *\nAllow: /\nSitemap: https://' + host + '/sitemap.xml\n');
};
