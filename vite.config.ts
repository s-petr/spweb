import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import path from 'node:path'

const UI_CHUNKS = new Set([
  '@tanstack/react-router',
  '@radix-ui/react-dialog',
  '@radix-ui/react-label',
  '@radix-ui/react-navigation-menu',
  '@radix-ui/react-popover',
  '@radix-ui/react-select',
  '@radix-ui/react-separator',
  '@radix-ui/react-slot',
  '@radix-ui/react-switch',
  '@radix-ui/react-tooltip',
  'cmdk',
  'class-variance-authority',
  'clsx',
  'lucide-react'
])

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss()
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'ui',
              test(id) {
                const match = id.match(/\/node_modules\/((?:@[^/]+\/)?[^/]+)\//)
                return match !== null && UI_CHUNKS.has(match[1])
              }
            }
          ]
        }
      }
    }
  },
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } }
})
