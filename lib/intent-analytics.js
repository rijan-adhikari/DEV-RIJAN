'use strict';

function geoHeader(req, name) {
  const raw = req.headers[name];
  if (typeof raw !== 'string') return null;
  let value = raw.trim();
  try { value = decodeURIComponent(value); } catch {}
  value = value.replace(/[\\u0000-\\u001f\\u007f]/g, '').trim();
  return value ? value.slice(0, 80) : null;
}

// Store only Vercel's coarse city/region metadata. Never persist the IP address,
// GPS coordinates, browser fingerprint, or a persistent visitor identifier.
async function recordIntent(db, req, eventName, pagePath) {
  try {
    await db.query(
      `INSERT INTO public.analytics_events
        (session_id, event_type, page_path, event_name, country_code, region_code, city)
       VALUES (NULL, 'interaction', $1, $2, $3, $4, $5)`,
      [
        pagePath,
        eventName,
        geoHeader(req, 'x-vercel-ip-country'),
        geoHeader(req, 'x-vercel-ip-country-region'),
        geoHeader(req, 'x-vercel-ip-city')
      ]
    );
  } catch (error) {
    // Analytics must never prevent a valid contact enquiry from being saved.
    console.error('Intent analytics unavailable:', error.message);
  }
}

module.exports = { recordIntent };
