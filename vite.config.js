import react from '@vitejs/plugin-react';
import { createServer, defineConfig } from 'vite';

// Writes each page's content into its HTML, so Google and slow phones see the site before React starts.
const prerender = {
  name: 'prerender',
  async transformIndexHtml(html, { server }) {
    // Its own cacheDir, or a build would overwrite the running dev server's copy of React.
    const vite = server ?? await createServer({
      configFile: false, plugins: [react()], appType: 'custom', cacheDir: 'node_modules/.vite-prerender',
      server: { middlewareMode: true, ws: false }, logLevel: 'error',
    });
    try {
      const { render } = await vite.ssrLoadModule('/src/render.jsx');
      return html.replace(/(<div id="root" data-page="(\w+)">)/, (_, tag, page) => tag + render(page));
    } finally {
      if (!server) await vite.close();
    }
  },
};

export default defineConfig({
  plugins: [react(), prerender],
  server: { port: 5178, strictPort: true },
  // cssMinify is off because Vite's CSS minifier drops font-variant-numeric after a font shorthand, which changes the price digits.
  build: { cssMinify: false, rollupOptions: { input: ['index.html', 'bridal.html', 'work.html', 'before-after.html', '404.html'] } },
});
