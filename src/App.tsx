import type { ReactNode } from 'react'
import { Barcode } from './Barcode.tsx'
import { works } from './works.ts'

const nav = [
  { label: 'profile', href: '#profile' },
  { label: 'works', href: '#works' },
  { label: 'stack', href: '#stack' },
  { label: 'github', href: 'https://github.com/ifuha' },
]

const stack = ['.NET', 'C#', 'React', 'TypeScript']

const invert =
  'hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper focus-visible:outline-none'

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-b-2">
      <h2 id={`${id}-title`} className="border-b-2 px-4 py-2 font-display text-3xl leading-none sm:px-6">
        {id}
      </h2>
      {children}
    </section>
  )
}

function Dome({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`h-6 w-full overflow-visible sm:h-8 ${className}`}
    >
      <path
        d="M0 32A100 32 0 0 1 200 32z"
        fill="none"
        stroke="currentColor"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

function Profile() {
  return (
    <>
      <div className="flex items-center justify-between gap-4 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <Dome />
          <h1 className="px-2 py-1 font-display text-7xl leading-none sm:text-8xl">IFUHA</h1>
          <Dome className="rotate-180" />
        </div>
        <img
          src="/icon.png"
          alt="ifuhaのアイコン"
          className="size-24 shrink-0 rounded-full object-cover min-[360px]:size-32 sm:size-48"
        />
      </div>
      <div className="flex border-t-2">
        <svg viewBox="0 0 96 96" aria-hidden="true" className="size-20 shrink-0 sm:size-24">
          <path d="M0 0h96v96H0z" />
          <circle cx="48" cy="48" r="46" className="fill-paper" />
          <path d="M48 96V46m-7 7 7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <div className="flex flex-col justify-center gap-1 px-4">
          <p className="font-dot text-xl leading-none font-extrabold">
            update <time dateTime={__UPDATED__}>{__UPDATED__.slice(5).replace('-', '/')}</time>
          </p>
          <p className="font-mono text-xs">Sometimes there's a “u” sometimes there isn't</p>
        </div>
      </div>
    </>
  )
}

export default function App() {
  return (
    <div className="mx-auto max-w-4xl border-ink lg:my-10 lg:border-2">
      <nav aria-label="メイン" className="grid grid-cols-4 border-b-2">
        {nav.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            className={`flex h-11 items-center justify-center border-ink font-dot text-base font-extrabold not-first:border-l-2 ${invert}`}
          >
            {label}
          </a>
        ))}
      </nav>

      <main>
        <Section id="profile">
          <Profile />
        </Section>

        <Section id="works">
          <ol className="divide-y divide-ink">
            {works.map((work, i) => (
              <li key={work.name}>
                <a
                  href={work.url}
                  className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-4 sm:grid-cols-[2rem_1fr_1.4fr_auto] sm:px-6 ${invert}`}
                >
                  <span className="font-dot font-extrabold max-sm:hidden">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-2xl leading-none">{work.name}</h3>
                  <div className="max-sm:order-last max-sm:col-span-2">
                    <p className="text-sm">{work.description}</p>
                    <p className="mt-0.5 font-mono text-xs">{work.stack}</p>
                  </div>
                  <span className="font-dot font-extrabold">{work.created}</span>
                </a>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="stack">
          <ul className="grid grid-cols-2 gap-px bg-ink sm:grid-cols-4">
            {stack.map((name) => (
              <li key={name} className="bg-paper px-4 py-4 font-display text-xl leading-none sm:px-6">
                {name}
              </li>
            ))}
          </ul>
        </Section>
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
  )
}
