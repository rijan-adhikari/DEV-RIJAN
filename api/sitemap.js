'use strict';

const ALLOWED_HOSTS = new Set(["adhikari-rijan.vercel.app","rijanadhikari.com.np","rijan-adhikari.dev","rijan-adhikari.vercel.app","dev-rijan.vercel.app","rijan-dev.vercel.app"]);
module.exports = function handler(req, res) {
  const raw = String(req.headers.host || '').toLowerCase().split(':')[0];
  const host = ALLOWED_HOSTS.has(raw) ? raw : 'adhikari-rijan.vercel.app';
  const xml = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    '<url><loc>https://' + host + '/</loc></url>' +
    '<url><loc>https://' + host + '/cv.html</loc></url>' +
    '</urlset>';
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  res.statusCode = 200;
  res.end(xml);
};
