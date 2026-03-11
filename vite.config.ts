import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'
import { viagen } from 'viagen'

export default defineConfig({
  plugins: [solid(), viagen()],
})
