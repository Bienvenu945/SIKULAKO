import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const pkgJson = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8')) as {
  version?: string;
};
const appVersion = typeof pkgJson.version === 'string' && pkgJson.version ? pkgJson.version : '1.0.0';
const buildTime = new Date().toISOString();
const rawSha =
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.GITHUB_SHA ||
  process.env.COMMIT_REF ||
  '';
const shortSha = rawSha ? rawSha.slice(0, 7) : '';
const buildId = shortSha || buildTime.replace(/[-:TZ.]/g, '').slice(0, 14);

export default defineConfig(() => {
  return {
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
      __APP_BUILD_ID__: JSON.stringify(buildId),
      __APP_BUILD_TIME__: JSON.stringify(buildTime),
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        // Prompt mode ensures returning users never get silently reloaded mid-form
        registerType: 'prompt',
        injectRegister: false,
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'og-cover.png',
        ],
        manifest: {
          id: '/',
          name: 'SIKU LAKO — Your day. Your moment.',
          short_name: 'SIKU LAKO',
          description:
            'Compte à rebours personnalisé, galerie de souvenirs privée et partage sécurisé en français, anglais et swahili.',
          theme_color: '#071426',
          background_color: '#071426',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: '/',
          scope: '/',
          lang: 'fr',
          categories: ['lifestyle', 'photo', 'social'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          // Clean stale precaches from earlier deployments automatically
          cleanupOutdatedCaches: true,
          // Activate only after user confirms ("Mettre à jour" sends SKIP_WAITING)
          skipWaiting: false,
          // Once activated, take control of all open tabs cleanly
          clientsClaim: true,
          // Precache hashed app assets & local woff2 fonts; never precache version.json
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          globIgnores: ['assets/aistudio/**', 'version.json', 'sw.js', 'workbox-*.js'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/version\.json/, /^\/sw\.js$/, /^\/workbox-/],
          runtimeCaching: [
            {
              urlPattern: ({url}) => url.pathname === '/version.json',
              handler: 'NetworkOnly',
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
      {
        name: 'emit-version-and-copy-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          const versionPayload = {
            app: 'SIKU_LAKO',
            version: appVersion,
            buildId,
            builtAt: buildTime,
          };
          fs.writeFileSync(
            path.join(distDir, 'version.json'),
            JSON.stringify(versionPayload, null, 2),
            'utf8',
          );

          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
