import { Link } from '@tanstack/react-router'

export function NotFound() {
  return (
    <section className="grid h-(--screen) place-content-center gap-4 border-b-2 text-center">
      <h1 className="font-display text-8xl leading-none">404</h1>
      <p className="text-sm">ページが見つかりません</p>
      <Link to="/" className="font-mono text-xs underline underline-offset-4 hover:no-underline">
        profileへ戻る
      </Link>
    </section>
  )
}
