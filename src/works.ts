export type Work = {
  name: string
  description: string
  stack: string
  created: string
  url: string
}

export const works: Work[] = [
  {
    name: 'Kosame',
    description: 'DrizzleをベースにしたModel駆動のORM',
    stack: 'TypeScript / Drizzle',
    created: '2026.09',
    url: 'https://kosame-documents.kosame-project.workers.dev/ja/',
  },
  {
    name: 'ningyoutukai',
    description: 'チームのタスク分担を管理するアプリ',
    stack: 'TypeScript / React / Elysia',
    created: '2026.10',
    url: 'https://github.com/ifuha/ningyoutukai',
  },
  {
    name: 'MemeCells',
    description: 'ミーム専用のSNS',
    stack: 'C# / .NET / Next.js',
    created: '2026.03',
    url: 'https://meme-cells.vercel.app',
  },
]
