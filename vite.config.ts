import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// 锁定文件：请勿修改（npm run check 会拦截）。
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // 实时预览由 cloudflared 隧道转发到这里（技能 agenzo-preview-deploy）。
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    // Vite 默认拦截陌生域名，必须放行隧道域名，否则页面显示 Blocked request。
    allowedHosts: ['.trycloudflare.com'],
  },
})
