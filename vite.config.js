import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const SITE_NAME = 'Call Break';
const TITLE = 'Call Break Online | Play Lakdi and Turap With Friends';
const DESCRIPTION = 'Play Call Break (Lakdi or Turap) online. Invite friends to a private table with a WhatsApp link or practice solo against bots. No signup needed.';
const IMAGE_ALT = 'Call Break title with an ace of spades and a king of hearts on green felt';

const PAGES = {
  '': { title: TITLE, description: DESCRIPTION },
  privacy: {
    alternate: 'hi/privacy',
    title: 'Privacy Policy | Call Break Online',
    description: 'How Call Break Online handles browser profiles, private tables, group standings, and web analytics.'
  },
  terms: {
    alternate: 'hi/terms',
    title: 'Terms of Use | Call Break Online',
    description: 'Rules for using Call Break Online, sharing private table links, and playing fairly.'
  },
  'hi/privacy': {
    alternate: 'privacy',
    title: 'गोपनीयता नीति | कॉल ब्रेक ऑनलाइन',
    description: 'कॉल ब्रेक ऑनलाइन में ब्राउज़र प्रोफ़ाइल, निजी टेबल, ग्रुप स्कोर और वेब ऐनालिटिक्स की जानकारी।'
  },
  'hi/terms': {
    alternate: 'terms',
    title: 'उपयोग की शर्तें | कॉल ब्रेक ऑनलाइन',
    description: 'कॉल ब्रेक ऑनलाइन में खेलने, निजी टेबल का लिंक भेजने और निष्पक्ष खेल के नियम।'
  }
};

function siteMetadata(home, contactEmail) {
  const image = new URL('call-break-preview.jpg', home).href;
  const sitemap = new URL('sitemap.xml', home).href;
  const meta = (attribute, name, content) => ({ tag: 'meta', attrs: { [attribute]: name, content } });

  return {
    name: 'call-break-site-metadata',
    transformIndexHtml(html, context) {
      const path = context.path.replace(/\/index\.html$/, '').replace(/^\/|\/$/g, '');
      const page = Object.hasOwn(PAGES, path) ? path : '';
      const isLegal = Boolean(page);
      const isHindi = page.startsWith('hi/');
      const { title, description, alternate } = PAGES[page];
      const canonical = isLegal ? new URL(page + '/', home).href : home;
      const tags = [
        { tag: 'title', children: title },
        meta('name', 'description', description),
        { tag: 'link', attrs: { rel: 'canonical', href: canonical } },
        meta('property', 'og:type', 'website'),
        meta('property', 'og:site_name', SITE_NAME),
        meta('property', 'og:url', canonical),
        meta('property', 'og:title', title),
        meta('property', 'og:description', description),
        meta('property', 'og:image', image),
        meta('property', 'og:image:type', 'image/jpeg'),
        meta('property', 'og:image:width', '1200'),
        meta('property', 'og:image:height', '630'),
        meta('property', 'og:image:alt', IMAGE_ALT),
        meta('name', 'twitter:card', 'summary_large_image'),
        meta('name', 'twitter:title', title),
        meta('name', 'twitter:description', description),
        meta('name', 'twitter:image', image),
        meta('name', 'twitter:image:alt', IMAGE_ALT)
      ];
      if (alternate) {
        tags.push(
          { tag: 'link', attrs: { rel: 'alternate', hreflang: isHindi ? 'hi' : 'en', href: canonical } },
          { tag: 'link', attrs: { rel: 'alternate', hreflang: isHindi ? 'en' : 'hi', href: new URL(alternate + '/', home).href } }
        );
      }
      if (!isLegal) {
        tags.push({
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          children: JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: home })
        });
      }

      const contact = contactEmail
        ? `<section><h2>${isHindi ? 'संपर्क' : 'Contact'}</h2><p>${isHindi
          ? 'गोपनीयता से जुड़े अनुरोध या इन नीतियों के बारे में सवाल भेजने के लिए ईमेल करें'
          : 'For privacy requests or questions about these policies, email'} <a href="mailto:${encodeURIComponent(contactEmail).replace('%40', '@')}">${contactEmail}</a>.</p></section>`
        : '';
      return {
        html: html.replace('<!-- legal-contact -->', contact),
        tags: tags.map(tag => ({ ...tag, injectTo: 'head' }))
      };
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...Object.keys(PAGES).map(page => `  <url><loc>${new URL(page + '/', home).href}</loc></url>`),
          '</urlset>',
          ''
        ].join('\n')
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  const {
    VITE_SITE_URL = 'https://call-break-client.vercel.app',
    VITE_LEGAL_CONTACT_EMAIL = ''
  } = loadEnv(mode, process.cwd());
  const home = new URL('/', VITE_SITE_URL);
  if (!['https:', 'http:'].includes(home.protocol) || home.username || home.password) {
    throw new Error('VITE_SITE_URL must be an HTTP(S) site URL without credentials');
  }
  if (VITE_LEGAL_CONTACT_EMAIL && !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(VITE_LEGAL_CONTACT_EMAIL)) {
    throw new Error('VITE_LEGAL_CONTACT_EMAIL must be a valid email address');
  }

  return {
    plugins: [react(), tailwindcss(), siteMetadata(home.href, VITE_LEGAL_CONTACT_EMAIL)],
    build: {
      rolldownOptions: {
        input: {
          game: fileURLToPath(new URL('./index.html', import.meta.url)),
          privacy: fileURLToPath(new URL('./privacy/index.html', import.meta.url)),
          terms: fileURLToPath(new URL('./terms/index.html', import.meta.url)),
          hindiPrivacy: fileURLToPath(new URL('./hi/privacy/index.html', import.meta.url)),
          hindiTerms: fileURLToPath(new URL('./hi/terms/index.html', import.meta.url))
        }
      }
    },
    server: {
      port: 3000,
      proxy: {
        '/socket.io': {
          target: 'http://localhost:4000',
          ws: true
        }
      }
    }
  };
});
