import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // Consult https://svelte.dev/docs/kit/integrations
  // for more information about preprocessors
  preprocess: vitePreprocess(),

  kit: {
    // Appwrite Sites runs a Node.js server directly, so adapter-auto (which
    // doesn't recognize Appwrite as a platform) must not be used here - it
    // builds without error but produces output that never starts listening,
    // so every request hangs until Appwrite's 30s timeout kills it.
    // See https://appwrite.io/blog/post/host-ssr-web-apps-sites
    adapter: adapter()
  }
};

export default config;
