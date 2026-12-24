import { execFileSync } from 'node:child_process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim()

const [commit, updated] = git('log', '-1', '--abbrev=7', '--format=%h %cs').split(' ')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __COMMIT__: JSON.stringify(commit),
    __UPDATED__: JSON.stringify(updated),
    __REVISION__: JSON.stringify(git('rev-list', '--count', 'HEAD')),
  },
})
