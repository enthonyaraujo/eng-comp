import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  site: 'https://enthonyaraujo.github.io',
  base: '/eng-comp',
  trailingSlash: 'always',
  output: 'static',
  vite: { plugins: [tailwindcss()] }
});
