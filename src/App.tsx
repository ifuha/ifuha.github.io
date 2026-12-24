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
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2
        id={`${id}-title`}
        className="border-b-(length:--line) px-[calc(32*var(--u))] py-[calc(9*var(--u))] font-display text-[calc(128*var(--u))] leading-none"
      >
        {id}
      </h2>
      {children}
    </section>
  )
}

function Hero() {
  return (
    <div className="hero relative h-[calc(939*var(--u))] border-b-(length:--line)">
      <svg
        viewBox="0 0 629 479"
        aria-hidden="true"
        className="absolute top-62 left-0 w-629 overflow-visible"
        fill="none"
        stroke="currentColor"
      >
        <path
          d="M0 100A314.5 100 0 0 1 629 100zM0 379A314.5 100 0 0 0 629 379z"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <h1 className="absolute top-160 left-30 font-display text-[calc(260*var(--u))] leading-[calc(312*var(--u))]">
        IFUHA
      </h1>

      <img
        src="https://github.com/ifuha.png?size=1000"
        alt="ifuhaのアイコン"
        className="absolute top-0 right-32 size-688 rounded-full object-cover"
      />

      <svg viewBox="0 0 395 395" aria-hidden="true" className="absolute top-544 left-32 size-395">
        <path d="M0 0h395v395H0z" />
        <circle cx="197.5" cy="197.5" r="192" className="fill-paper" />
        <path d="M197.5 395V208m-20 20 20-20 20 20" fill="none" stroke="currentColor" strokeWidth="5" />
      </svg>

      <p className="absolute top-690 right-0 left-427 h-249 border-t-(length:--line) pl-38 font-dot text-[calc(64*var(--u))] leading-[1.2] font-semibold">
        update <time dateTime={__UPDATED__}>{__UPDATED__.slice(5).replace('-', '/')}</time>
      </p>
    </div>
  )
}

export default function App() {
  return (
    <div className="@container mx-auto max-w-[1920px]">
      <div className="frame">
        <nav aria-label="メイン" className="grid grid-cols-4 border-b-(length:--line)">
          {nav.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className={`flex h-[max(2.75rem,calc(92*var(--u)))] items-center justify-center border-ink font-dot text-[max(0.875rem,calc(32*var(--u)))] font-extrabold not-first:border-l-(length:--line) ${invert}`}
            >
              {label}
            </a>
          ))}
        </nav>

        <main>
          <Section id="profile">
            <Hero />
          </Section>

          <Section id="works">
            <ol>
              {works.map((work, i) => (
                <li key={work.name} className="border-b-(length:--line)">
                  <a
                    href={work.url}
                    className={`grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-3 px-[calc(32*var(--u))] py-5 md:grid-cols-[4rem_1fr_1fr_auto] md:items-center md:py-8 ${invert}`}
                  >
                    <span className="font-dot text-lg font-extrabold max-md:hidden">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-display text-4xl leading-none md:text-6xl">{work.name}</h3>
                    <div className="max-md:order-last max-md:col-span-2">
                      <p className="text-sm md:text-base">{work.description}</p>
                      <p className="mt-1 font-mono text-xs">{work.stack}</p>
                    </div>
                    <span className="font-dot text-lg font-extrabold">{work.created}</span>
                  </a>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="stack">
            <ul className="grid grid-cols-2 gap-(--line) border-b-(length:--line) bg-ink md:grid-cols-4">
              {stack.map((name) => (
                <li
                  key={name}
                  className="bg-paper px-[calc(32*var(--u))] py-6 font-display text-3xl leading-none md:py-10 md:text-4xl"
                >
                  {name}
                </li>
              ))}
            </ul>
          </Section>
        </main>

        <footer className="flex items-end justify-between gap-6 px-[calc(32*var(--u))] py-8 font-mono text-xs">
          <div>
            <Barcode value={__COMMIT__} className="h-10 w-[286px] max-w-full" />
            <p className="mt-2 tracking-[0.3em]">{__COMMIT__}</p>
          </div>
          <a
            href={`https://github.com/ifuha/ifuha.github.io/commit/${__COMMIT__}`}
            className="underline underline-offset-4 hover:no-underline"
          >
            source
          </a>
        </footer>
      </div>
    </div>
  )
}
