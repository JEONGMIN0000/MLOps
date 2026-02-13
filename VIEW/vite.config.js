import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const timeoutConnection = 3000000;

// https://vitejs.dev/config/
export default defineConfig({
  env: {
    node: true
  },

  server: {
    host: true,
    port: 9090,
    proxy: {
      "/mlops": {
        target: "http://127.0.0.1:7081",
        changeOrigin: true,
        timeout: timeoutConnection,
        proxyTimeout: timeoutConnection,
        rewrite: (path) => path.replace(/^\/mlops/, "/"),
      },

    }
  },

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },

  plugins: [
    vue(),
  ],
})
