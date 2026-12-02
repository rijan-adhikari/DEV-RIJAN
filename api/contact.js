'use strict';

const { getPool } = require('../lib/db');
const { recordIntent } = require('../lib/intent-analytics');

const attempts = new Map();
const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const json = (res, status, payload) => res.status(status).setHeader('Cache-Control', 'no-store').json(payload);

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed.' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (clean(body.website, 100)) return json(res, 200, { success: true, message: 'Message received.' });

  const forwarded = req.headers['x-forwarded-for'];
  const ip = String(forwarded || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((time) => now - time < 60 * 60 * 1000);
  if (recent.length >= 5) return json(res, 429, { error: 'Please wait before sending another message.' });

  const name = clean(body.name, 100);
  const email = clean(body.email, 254);
  const subject = clean(body.subject, 160) || 'Portfolio enquiry';
  const message = clean(body.message, 5000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
    return json(res, 400, { error: 'Enter your name, valid email and a message of at least 10 characters.' });
  }

  try {
    const db = getPool();
    const saved = await db.query(
      'INSERT INTO public.contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, email, subject, message]
    );
    recent.push(now);
    attempts.set(ip, recent);
    await recordIntent(db, req, 'contact_submission', '/contact');

    if (process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL) {
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL,
            to: ['business.rijan.np@gmail.com'],
            reply_to: email,
            subject: '[Portfolio] ' + subject,
            text: 'From: ' + name + ' <' + email + '>\nSubject: ' + subject + '\n\n' + message
          })
        });
        if (!response.ok) console.error('Resend delivery failed:', response.status, await response.text());
      } catch (error) {
        console.error('Resend delivery failed:', error.message);
      }
    }

    return json(res, 201, {
      success: true,
      message: 'Message received and saved. Thank you for reaching out.',
      id: saved.rows[0].id
    });
  } catch (error) {
    console.error('Contact submission failed:', error.message);
    return json(res, 503, { error: 'Your message could not be saved right now. Please try again later.' });
  }
};
