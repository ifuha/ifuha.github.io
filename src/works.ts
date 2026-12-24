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
    name: 'Tsugite',
    description: '日本の職人と応援する人をつなぐマップ',
    stack: 'C# / .NET / Next.js',
    created: '2026.08',
    url: 'https://tsugite26.vercel.app',
  },
]
