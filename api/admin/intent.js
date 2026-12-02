'use strict';

const { getPool } = require('../../lib/db');
const { verify } = require('../../lib/admin-auth');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, private');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  if (!verify(req)) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const result = await getPool().query(
      `SELECT id, event_name, city, region_code, created_at
         FROM public.analytics_events
        WHERE event_type = 'interaction'
          AND event_name IN ('cv_download', 'contact_submission', 'meeting_request')
        ORDER BY created_at DESC
        LIMIT 100`
    );
    return res.status(200).json({ events: result.rows });
  } catch (error) {
    console.error('Admin intent analytics:', error.message);
    return res.status(503).json({ error: 'High-intent activity is temporarily unavailable.' });
  }
};
