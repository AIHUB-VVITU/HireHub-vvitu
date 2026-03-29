import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      jsxImportSource: '@emotion/react',
    }),
  ],
  optimizeDeps: {
    include: [
      '@emotion/react',
      '@emotion/styled',
      '@mui/material',
      '@mui/lab',
      '@mui/material/Tooltip',
    ],
  },
  resolve: {
    dedupe: ['@emotion/react', '@emotion/styled'],
  },
  server: {
    port: 5173,
    strictPort: false, // Allow fallback ports if 5173 is in use
  },
})
