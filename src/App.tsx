import { type ReactNode, useCallback, useState } from 'react'
import { Barcode } from './Barcode.tsx'
import { Loader } from './Loader.tsx'
import { Contour, Cross, Dimension, Globe, Levels, RingCode } from './marks.tsx'
import { Readout } from './Readout.tsx'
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

const two = (n: number) => String(n).padStart(2, '0')

function Section({
  id,
  note,
  children,
}: {
  id: string
  note: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-b-2">
      <div className="flex items-center justify-between border-b-2 px-4 py-2 sm:px-6">
        <h2 id={`${id}-title`} className="font-display text-3xl leading-none">
          {id}
        </h2>
        <span aria-hidden="true" className="font-mono text-micro text-dim">
          {note}
        </span>
      </div>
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
      className={`h-[max(1.25rem,4svh)] w-full overflow-visible ${className}`}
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

function Cell({
  no,
  className = '',
  children,
}: {
  no: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`relative grid min-h-0 min-w-0 place-items-center overflow-hidden ${className}`}>
      <span
        aria-hidden="true"
        className="absolute top-1.5 left-2 font-mono text-micro text-dim"
      >
        {no}
      </span>
      {children}
    </div>
  )
}

/** Fills exactly one screen: menu, name, icon and update strip. */
function Profile() {
  return (
    <section
      id="profile"
      aria-labelledby="profile-title"
      className="flex h-svh min-h-[560px] flex-col border-b-2"
    >
      <nav aria-label="メイン" className="grid shrink-0 grid-cols-4 border-b-2">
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
      <div aria-hidden="true" className="ticks-x h-2 shrink-0 border-b-2" />

      <div className="flex shrink-0 items-stretch border-b-2">
        <h2 id="profile-title" className="px-4 py-2 font-display text-3xl leading-none sm:px-6">
          profile
        </h2>
        <div
          aria-hidden="true"
          className="flex flex-1 items-center justify-end gap-4 pr-4 font-mono text-micro text-dim"
        >
          <span className="max-lg:hidden">SHEET 01/01</span>
          <span className="max-sm:hidden">
            <Readout />
          </span>
          <span>REV {__REVISION__}</span>
        </div>
        <div aria-hidden="true" className="hatch w-12 border-l-2 sm:w-32" />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[2fr_3fr] grid-rows-[1fr_1fr_1fr_1fr] lg:grid-cols-[5fr_2fr_4fr] lg:grid-rows-3">
        <Cell no="A1" className="col-span-2 row-span-2 border-b-2 lg:col-span-1 lg:row-span-3 lg:border-r-2 lg:border-b-0">
          <div>
            <Dome />
            <h1 className="px-2 py-1 font-display text-[min(26vw,16svh)] leading-none lg:text-[min(11vw,23svh)]">
              IFUHA
            </h1>
            <Dome className="rotate-180" />
            <Dimension label="5 CHR" className="mt-3" />
          </div>
          <Cross className="top-3 right-3" />
          <Cross className="bottom-3 left-3" />
          <Cross className="top-[22%] left-[8%] max-lg:hidden" />
          <Cross className="right-[7%] bottom-[18%] text-signal max-lg:hidden" />
          <span
            aria-hidden="true"
            className="absolute top-12 left-3 font-mono text-micro tracking-[0.3em] text-dim [writing-mode:vertical-rl] max-lg:hidden"
          >
            IFUHA.GITHUB.IO
          </span>
          <div aria-hidden="true" className="hatch absolute right-0 bottom-0 h-3 w-1/3 max-lg:hidden" />
          <Levels className="absolute top-4 right-10 h-8 w-16 max-lg:hidden" />
          <RingCode value="ifuha" className="absolute bottom-6 left-10 size-14 max-lg:hidden" />
        </Cell>

        <Cell no="B1" className="border-r-2 border-b-2">
          <Globe className="size-[min(26vw,13svh)] lg:size-[min(12vw,22svh)]" />
        </Cell>
        <Cell no="C1" className="row-span-2 lg:col-start-3 lg:row-span-3 lg:row-start-1">
          <div className="relative grid size-[min(52vw,34svh)] place-items-center lg:size-[min(25vw,46svh)]">
            <RingCode
              value={`ifuha${__COMMIT__}`}
              className="absolute inset-0 motion-safe:animate-turn"
            />
            <img
              src="/icon.png"
              alt="ifuhaのアイコン"
              className="relative size-[70%] rounded-full object-cover"
            />
          </div>
          <Cross className="top-3 right-3" />
          <Cross className="bottom-3 left-3" />
          <span
            aria-hidden="true"
            className="absolute right-3 bottom-2 font-mono text-micro text-dim"
          >
            FIG.01
          </span>
          <div aria-hidden="true" className="hatch absolute top-0 left-10 h-3 w-1/4 max-lg:hidden" />
        </Cell>
        <Cell no="B2" className="border-r-2 lg:border-b-2">
          <Contour value={__COMMIT__} className="size-[min(28vw,14svh)] lg:size-[min(12vw,22svh)]" />
        </Cell>
        <Cell no="B3" className="border-r-2 max-lg:hidden">
          <div className="w-3/4">
            <Barcode value={__COMMIT__} className="h-[8svh] w-full" />
            <p aria-hidden="true" className="mt-2 text-center font-mono text-micro tracking-[0.4em]">
              {__COMMIT__}
            </p>
          </div>
        </Cell>
      </div>

      <div className="flex shrink-0 border-t-2">
        <svg viewBox="0 0 96 96" aria-hidden="true" className="size-20 shrink-0 sm:size-24">
          <path d="M0 0h96v96H0z" />
          <circle cx="48" cy="48" r="46" className="fill-paper" />
          <path d="M48 96V46m-7 7 7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <div className="flex flex-1 flex-col justify-center gap-1 px-4">
          <p className="flex items-center gap-2 font-dot text-xl leading-none font-extrabold">
            <span>
              update <time dateTime={__UPDATED__}>{__UPDATED__.slice(5).replace('-', '/')}</time>
            </span>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
          </p>
          <p className="font-mono text-xs">Sometimes there's a “u” sometimes there isn't</p>
        </div>
        <div aria-hidden="true" className="hatch w-24 border-l-2 max-sm:hidden" />
        <div
          aria-hidden="true"
          className="flex w-56 flex-col justify-center gap-0.5 border-l-2 px-4 font-mono text-micro text-dim max-lg:hidden"
        >
          {works.map((work, i) => (
            <span key={work.name} className="flex justify-between">
              <span>
                {two(i + 1)} {work.name.toUpperCase()}
              </span>
              {work.created}
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="flex items-center gap-2 border-l-2 px-3 max-lg:hidden">
          {works.map((work) => (
            <RingCode key={work.name} value={work.name} className="size-12" />
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [loading, setLoading] = useState(true)
  const finish = useCallback(() => setLoading(false), [])

  return (
    <>
      <Loader onOpen={finish} />
      <div inert={loading}>
        <main>
          <Profile />

          <div className="mx-auto max-w-4xl border-ink lg:my-20 lg:border-2">
            <Section id="works" note={`QTY ${two(works.length)}`}>
              <ol className="divide-y divide-ink">
                {works.map((work, i) => {
                  const Row = work.url ? 'a' : 'div'
                  return (
                    <li key={work.name}>
                      <Row
                        href={work.url}
                        className={`grid grid-cols-[2rem_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-4 sm:grid-cols-[1.5rem_2.5rem_1fr_1.4fr_auto] sm:gap-x-4 sm:px-6 ${work.url ? invert : ''}`}
                      >
                        <span className="font-dot font-extrabold max-sm:hidden">{two(i + 1)}</span>
                        <RingCode value={work.name} className="size-8 sm:size-10" />
                        <h3 className="font-display text-2xl leading-none">{work.name}</h3>
                        <div className="max-sm:order-last max-sm:col-span-2 max-sm:col-start-2">
                          <p className="text-sm">{work.description}</p>
                          <p className="mt-0.5 font-mono text-xs">
                            {work.stack}
                            {!work.url && <span className="text-dim"> / 非公開</span>}
                          </p>
                        </div>
                        <span className="font-dot font-extrabold">{work.created}</span>
                      </Row>
                    </li>
                  )
                })}
              </ol>
            </Section>

            <Section id="stack" note={`QTY ${two(stack.length)}`}>
              <ul className="grid grid-cols-2 gap-px bg-ink sm:grid-cols-4">
                {stack.map((name) => (
                  <li key={name} className="bg-paper px-4 py-4 font-display text-xl leading-none sm:px-6">
                    {name}
                  </li>
                ))}
              </ul>
            </Section>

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
        </main>
      </div>
    </>
  )
}
