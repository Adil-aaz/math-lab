import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  build: { license: { fileName: 'licenses.txt' } },
  server: { port: 5173, strictPort: true },
})
