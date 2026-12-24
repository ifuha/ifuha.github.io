import { Link, Outlet } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { Barcode } from './Barcode.tsx'
import { Loader } from './Loader.tsx'

const item =
  'flex h-11 items-center justify-center border-ink font-dot text-base font-extrabold not-first:border-l-2 hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper focus-visible:outline-none aria-[current=page]:bg-ink aria-[current=page]:text-paper'

const exact = { exact: true, includeHash: true }

export function Layout() {
  const [loading, setLoading] = useState(true)
  const finish = useCallback(() => setLoading(false), [])

  return (
    <>
      <Loader onOpen={finish} />
      <div inert={loading}>
        <nav aria-label="メイン" className="grid grid-cols-4 border-b-2">
          <Link to="/" activeOptions={exact} className={item}>
            profile
          </Link>
          <Link to="/works" className={item}>
            works
          </Link>
          <Link to="/" hash="stack" activeOptions={exact} className={item}>
            stack
          </Link>
          <a href="https://github.com/ifuha" className={item}>
            github
          </a>
        </nav>
        <div aria-hidden="true" className="ticks-x h-2 border-b-2" />

        <main>
          <Outlet />
        </main>

        <footer className="flex items-end justify-between gap-6 px-4 py-5 font-mono text-xs sm:px-6">
          <div>
            <Barcode value={__COMMIT__} className="h-7 w-[143px]" />
            <p className="mt-1.5 tracking-[0.3em]">{__COMMIT__}</p>
          </div>
          <a
            href={`https://github.com/ifuha/ifuha.github.io/commit/${__COMMIT__}`}
            className="underline underline-offset-4 hover:no-underline"
          >
            source
          </a>
        </footer>
      </div>
    </>
  )
}
