'use strict';

const { Pool } = require('pg');

let pool;
function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  if (!pool) {
    // Make the TLS verification policy explicit and consistent with PostgreSQL's
    // standard libpq semantics. Do not disable certificate verification here.
    const databaseUrl = new URL(process.env.DATABASE_URL);
    databaseUrl.searchParams.set('sslmode', 'verify-full');

    pool = new Pool({
      connectionString: databaseUrl.toString(),
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000
    });
  }
  return pool;
}

module.exports = { getPool };
