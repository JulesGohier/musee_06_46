// https://nuxt.com/docs/api/configuration/nuxt-config
import { statSync } from 'node:fs'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  hooks: {
    'pages:extend'(pages) {
      // The team will restore this route by adding the P3 scene.
      const draft = pages.findIndex(page => page.path === '/p3'
        && page.file && statSync(page.file).size === 0)
      if (draft !== -1) pages.splice(draft, 1)
    },
  },
})
