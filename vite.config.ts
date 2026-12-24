import { execFileSync } from 'node:child_process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const [commit, updated] = execFileSync(
  'git',
  ['log', '-1', '--abbrev=7', '--format=%h %cs'],
  { encoding: 'utf8' },
)
  .trim()
  .split(' ')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __COMMIT__: JSON.stringify(commit),
    __UPDATED__: JSON.stringify(updated),
  },
})
