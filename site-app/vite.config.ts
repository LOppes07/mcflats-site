import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Build de homologação (ex.: mcflats.bkon.com.br): `VITE_NOINDEX=1 npm run build`.
 * Injeta <meta name="robots" content="noindex, nofollow"> e troca o robots.txt por um
 * "Disallow: /", para o ambiente de teste não competir com o domínio oficial na busca.
 */
function noindex(enabled: boolean): Plugin {
  return {
    name: 'mcflats-noindex',
    transformIndexHtml(html) {
      return enabled ? html.replace('<head>', '<head>\n  <meta name="robots" content="noindex, nofollow" />') : html;
    },
    generateBundle() {
      if (enabled) this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nDisallow: /\n' });
    },
  };
}

// base: './' lets the built site work both on Vercel (root) and when opened
// from a sub-path / file system.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const isNoindex = env.VITE_NOINDEX === '1' || env.VITE_NOINDEX === 'true';
  return {
    base: './',
    plugins: [react(), noindex(isNoindex)],
    // Em dev, encaminha as chamadas da API/fotos para o servidor do painel (:8092),
    // para o site já mostrar os imóveis cadastrados. Em produção o nginx faz o mesmo.
    server: {
      proxy: {
        '/api': 'http://localhost:8092',
        '/uploads': 'http://localhost:8092',
      },
    },
  };
});
