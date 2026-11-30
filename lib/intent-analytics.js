'use strict';

function geoHeader(req, name) {
  const raw = req.headers[name];
  if (typeof raw !== 'string') return null;
  let value = raw.trim();
  try { value = decodeURIComponent(value); } catch {}
  value = Array.from(value).filter(char => { const code = char.charCodeAt(0); return code >= 32 && code !== 127; }).join('').trim();
  return value ? value.slice(0, 80) : null;
}

// Store city and region only. Never persist the IP address, country, GPS
// coordinates, browser fingerprint, or a persistent visitor identifier.
async function recordIntent(db, req, eventName, pagePath) {
  try {
    await db.query(
      `INSERT INTO public.analytics_events
        (session_id, event_type, page_path, event_name, region_code, city)
       VALUES (NULL, 'interaction', $1, $2, $3, $4)`,
      [
        pagePath,
        eventName,
        geoHeader(req, 'x-vercel-ip-country-region'),
        geoHeader(req, 'x-vercel-ip-city')
      ]
    );
  } catch (error) {
    console.error('Intent analytics unavailable:', error.message);
  }
}

module.exports = { recordIntent };
