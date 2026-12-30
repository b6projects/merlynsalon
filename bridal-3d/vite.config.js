import { defineConfig } from 'vite';
// One self-contained HTML file, so the preview opens with a double-click.
const inline = {
  name: 'inline', enforce: 'post',
  generateBundle(_, out) {
    const js = Object.values(out).find(f => f.type === 'chunk'), html = out['index.html'];
    html.source = html.source.replace(/<script type="module"[^>]*><\/script>/, '').replace('</body>', () => `<script type="module">${js.code.replaceAll('</script', '<\\/script')}</script></body>`);
    delete out[js.fileName];
  },
};
export default defineConfig({ base: './', plugins: [inline], build: { outDir: 'preview', chunkSizeWarningLimit: 2000 } });
