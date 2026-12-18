import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const PRODUCTION_CSP =
  "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' https://cdn.jsdelivr.net https://storage.googleapis.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self';";

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    {
      name: 'inject-production-csp',
      transformIndexHtml(html) {
        if (command !== 'build') return html;
        return html.replace(
          '</head>',
          `    <meta http-equiv="Content-Security-Policy" content="${PRODUCTION_CSP}" />\n  </head>`
        );
      },
    },
  ],
  server: {
    port: 5173,
    host: true,
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=(), payment=()',
    },
  },
  build: {
    sourcemap: false,
    target: 'es2022',
  },
  esbuild: {
    drop: command === 'build' ? ['debugger'] : [],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/engines/**', 'src/security/**', 'src/storage/**', 'src/i18n/translations.ts'],
      exclude: ['src/engines/visionEngine.ts'],
      thresholds: {
        lines: 80,
        functions: 80,
        statements: 80,
      },
    },
  },
}));
