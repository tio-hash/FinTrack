import { defineConfig, mergeConfig } from 'vite'
import base from '../vite.config'

// Only the Playwright server loads this entry. It connects before the React tree mounts.
export default mergeConfig(base, defineConfig({
  envDir: 'tests',
  define: {
    'import.meta.env.VITE_FIREBASE_API_KEY': JSON.stringify('demo-only'),
    'import.meta.env.VITE_FIREBASE_AUTH_DOMAIN': JSON.stringify('localhost'),
    'import.meta.env.VITE_FIREBASE_PROJECT_ID': JSON.stringify('demo-fintrack'),
    'import.meta.env.VITE_FIREBASE_STORAGE_BUCKET': JSON.stringify('demo-fintrack.invalid'),
    'import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID': JSON.stringify('000000'),
    'import.meta.env.VITE_FIREBASE_APP_ID': JSON.stringify('demo-fintrack-web'),
  },
  plugins: [{
    name: 'fintrack-auth-emulator',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace('/src/main.tsx', '/tests/emulator.ts'),
    },
  }],
}))
