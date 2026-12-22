import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({ plugins: [sveltekit({
  preprocess: vitePreprocess(),
  adapter: adapter(),
  // Vite's development client needs inline styles and a local WebSocket for HMR.
  csp: command === 'serve' ? undefined : { mode: 'hash', directives: {
    'default-src': ['self'], 'script-src': ['self'], 'style-src': ['self'],
    // The pinned SvelteKit runtime inserts this exact style on its route announcer.
    'style-src-attr': ['unsafe-hashes', 'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo='],
    'img-src': ['self'], 'connect-src': ['none'], 'form-action': ['none'],
    'base-uri': ['none'], 'object-src': ['none']
  } }
})] }));
