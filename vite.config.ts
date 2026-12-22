import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [sveltekit({
  preprocess: vitePreprocess(),
  adapter: adapter(),
  csp: { mode: 'hash', directives: {
    'default-src': ['self'], 'script-src': ['self'], 'style-src': ['self'],
    'img-src': ['self'], 'connect-src': ['none'], 'form-action': ['none'],
    'base-uri': ['none'], 'object-src': ['none']
  } }
})] });
