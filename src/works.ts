export type Work = {
  name: string
  description: string
  stack: string
  created: string
  /** Omitted while there is no public page to link to. */
  url?: string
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
    name: 'viewRepo',
    description: 'GitHubリポジトリの技術構成を検出して見せるアプリ',
    stack: 'PHP / Laravel / React',
    created: '2026.09',
  },
]
