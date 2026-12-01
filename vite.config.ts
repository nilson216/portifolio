import { execFileSync } from 'node:child_process';
import { fileURLToPath, URL } from 'node:url';
import vue from '@vitejs/plugin-vue';
import templateCompilerOptions from '@tresjs/core/template-compiler-options';
import { defineConfig } from 'vite';

/** Hash curto do commit atual, mostrado no rodape. Fora de um repositorio git vira 'dev'. */
function readRevision(): string {
  try {
    // execFile, sem shell: os argumentos vao direto para o git.
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'dev';
  }
}

export default defineConfig({
  // As opcoes do TresJS fazem o compilador tratar <TresPoints>, <primitive> etc.
  // como elementos da cena, nao como componentes Vue a resolver.
  plugins: [vue({ ...templateCompilerOptions })],
  define: {
    __APP_REV__: JSON.stringify(readRevision()),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
