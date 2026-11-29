'use strict';

const { getPool } = require('../lib/db');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ status: 'method_not_allowed' });
  }
  try {
    await getPool().query('SELECT 1');
    return res.status(200).setHeader('Cache-Control', 'no-store').json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check failed:', error.message);
    return res.status(503).setHeader('Cache-Control', 'no-store').json({ status: 'degraded', database: 'unavailable' });
  }
};
