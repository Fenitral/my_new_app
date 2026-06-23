import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
      proxy: {
        // API GLPI
        '/glpi-11.0.7': {
          target: 'http://localhost',
          changeOrigin: true,
        },
        // ✅ API PHP reset — proxifier pour éviter CORS
        '/S6/my_new_app/api': {
          target: 'http://localhost',
          changeOrigin: true,
        }
      }
    }
})
