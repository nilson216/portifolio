import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'graphify-out/**', 'script.js'] },
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    languageOptions: { globals: { ...globals.browser, __APP_REV__: 'readonly' } },
    rules: {
      // Nomes de uma palavra (ex.: Marquee) sao aceitos neste projeto.
      'vue/multi-word-component-names': 'off',
    },
  },
);
