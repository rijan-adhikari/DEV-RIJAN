/**
 * Vercel Speed Insights Integration
 * Tracks web vitals and performance metrics for the portfolio
 * 
 * This script loads the Speed Insights tracking from Vercel's CDN.
 * The Speed Insights script will only track in production on Vercel.
 */

(function() {
  'use strict';
  
  // Initialize queue for Speed Insights
  if (window.si) return;
  
  window.si = function() {
    (window.siq = window.siq || []).push(arguments);
  };
  
  // Create and inject the Speed Insights script
  const script = document.createElement('script');
  script.src = '/_vercel/speed-insights/script.js';
  script.defer = true;
  script.dataset.sdkn = '@vercel/speed-insights';
  script.dataset.sdkv = '2.1.1';
  
  script.onerror = function() {
    console.log(
      '[Vercel Speed Insights] Failed to load script. This is normal in development. Speed Insights only works when deployed to Vercel.'
    );
  };
  
  document.head.appendChild(script);
})();
