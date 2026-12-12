import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
const port = existsSync('../.env') ? parseEnv(readFileSync('../.env', 'utf8')).PORT : undefined
const proxy = {
  '/api': {
    target: 'http://127.0.0.1:' + (process.env.PORT || port || 3000),
  },
}
export default defineConfig({
  plugins: [react(), tailwind()],
  server: { proxy, strictPort: true },
  preview: { proxy, port: 5173, strictPort: true },
})
