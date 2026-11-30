'use strict';

const { getPool } = require('../../lib/db');
const { recordIntent } = require('../../lib/intent-analytics');

const attempts = new Map();
const json = (res, status, payload) => res.status(status).setHeader('Cache-Control', 'no-store').json(payload);

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed.' });
  }

  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== String(req.headers.host || '')) {
        return json(res, 403, { error: 'Invalid request origin.' });
      }
    } catch {
      return json(res, 403, { error: 'Invalid request origin.' });
    }
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (body.eventName !== 'cv_download') {
    return json(res, 400, { error: 'Unsupported event.' });
  }

  // Short-lived in-memory throttling only; the IP is never written to the database.
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((time) => now - time < 15 * 60 * 1000);
  if (recent.length >= 20) return json(res, 429, { error: 'Too many requests.' });
  recent.push(now);
  attempts.set(ip, recent);

  try {
    await recordIntent(getPool(), req, 'cv_download', '/');
    return json(res, 202, { success: true });
  } catch (error) {
    console.error('CV intent event failed:', error.message);
    return json(res, 503, { error: 'Analytics is temporarily unavailable.' });
  }
};
