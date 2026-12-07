import React from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';

function redactPageUrl(event) {
  const url = new URL(event.url, window.location.origin);
  return { ...event, url: url.origin + url.pathname };
}

if (import.meta.env.PROD) {
  createRoot(document.getElementById('site-analytics')).render(
    <Analytics beforeSend={redactPageUrl} />
  );
}
