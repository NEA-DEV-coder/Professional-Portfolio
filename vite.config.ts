import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const srcPath = decodeURIComponent(
  new URL('./src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
);

function isProductionDomain(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (
    trimmed.includes('YOUR_PRODUCTION_DOMAIN') ||
    trimmed.includes('your-domain') ||
    trimmed.includes('localhost') ||
    trimmed.includes('127.0.0.1')
  ) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function seoDomainPlugin(siteOrigin: string | null): Plugin {
  return {
    name: 'seo-production-domain',
    transformIndexHtml(html) {
      if (!siteOrigin) return html;
      return html
        .replace(
          /<meta property="og:image" content="\/og-image\.png" \/>/,
          `<meta property="og:url" content="${siteOrigin}/" />\n    <meta property="og:image" content="${siteOrigin}/og-image.png" />`,
        )
        .replace(
          /<meta name="twitter:image" content="\/og-image\.png" \/>/,
          `<meta name="twitter:image" content="${siteOrigin}/og-image.png" />`,
        )
        .replace(
          /<link rel="icon"/,
          `<link rel="canonical" href="${siteOrigin}/" />\n    <link rel="icon"`,
        );
    },
    generateBundle() {
      if (!siteOrigin) return;
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\n\nSitemap: ${siteOrigin}/sitemap.xml\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteOrigin}/</loc>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n  </url>\n  <url>\n    <loc>${siteOrigin}/projects/propnest</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n  <url>\n    <loc>${siteOrigin}/projects/akure-housing</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n  <url>\n    <loc>${siteOrigin}/projects/linkup</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n  <url>\n    <loc>${siteOrigin}/projects/e-commerce-shopping-cart</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n  <url>\n    <loc>${siteOrigin}/cv</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const prodOrigin = isProductionDomain(env.VITE_SITE_URL);

  return {
    plugins: [react(), tailwindcss(), seoDomainPlugin(prodOrigin)],
    resolve: {
      alias: {
        '@': srcPath,
      },
    },
    build: {
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react') ||
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react-router')
            ) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/framer-motion')) {
              return 'motion';
            }
            if (id.includes('node_modules/@supabase')) {
              return 'supabase';
            }
            return undefined;
          },
        },
      },
    },
  };
});
