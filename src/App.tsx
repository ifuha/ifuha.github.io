import { type ReactNode, useCallback, useState } from 'react'
import { Barcode } from './Barcode.tsx'
import { Loader } from './Loader.tsx'
import { Contour, Cross, Dimension, Globe, RingCode } from './marks.tsx'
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
  no,
  note,
  children,
}: {
  id: string
  no: string
  note: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative border-b-2">
      <div className="flex items-stretch border-b-2">
        <h2 id={`${id}-title`} className="px-4 py-2 font-display text-3xl leading-none sm:px-6">
          {id}
        </h2>
        <div
          aria-hidden="true"
          className="ml-auto flex items-center gap-3 font-mono text-micro text-dim uppercase"
        >
          <span>{note}</span>
          <span className="hatch h-full w-10 border-l-2 border-ink text-ink sm:w-20" />
          <span className="w-8 pr-4 text-right text-ink sm:w-12 sm:pr-6">{no}</span>
        </div>
      </div>
      {children}
      <Cross className="-bottom-[8.5px] -left-[8.5px] max-lg:hidden" />
      <Cross className="-right-[8.5px] -bottom-[8.5px] max-lg:hidden" />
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
      <div className="relative flex items-center justify-between gap-4 px-4 py-8 sm:px-6">
        <div>
          <Dome />
          <h1 className="px-2 py-1 font-display text-7xl leading-none sm:text-8xl">IFUHA</h1>
          <Dome className="rotate-180" />
          <Dimension label="5 CHR" className="mt-3" />
        </div>
        <div aria-hidden="true" className="relative font-mono text-micro text-dim max-md:hidden">
          <Globe className="size-40 text-ink" />
          <span className="absolute -top-3 -left-6">FIG.01</span>
          <span className="absolute -right-8 -bottom-3">Ø 128</span>
        </div>
        <div className="relative shrink-0">
          <img
            src="/icon.png"
            alt="ifuhaのアイコン"
            className="size-24 rounded-full object-cover min-[360px]:size-32 sm:size-48"
          />
          <Cross className="-top-2 -left-2 max-sm:hidden" />
          <Cross className="-right-2 -bottom-2 max-sm:hidden" />
          <span
            aria-hidden="true"
            className="absolute -right-1 -bottom-5 font-mono text-micro text-dim sm:right-3"
          >
            FIG.02
          </span>
        </div>
      </div>
      <div className="flex border-t-2">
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
        <div aria-hidden="true" className="hatch w-10 border-l-2 max-sm:hidden" />
        <div aria-hidden="true" className="grid w-24 place-items-center border-l-2 max-sm:hidden">
          <Contour value={__COMMIT__} className="size-20" />
        </div>
      </div>
    </>
  )
}

/** Marks in the page margins, only where the margins are wide enough. */
function Margins() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none font-mono text-micro text-dim select-none max-xl:hidden"
    >
      <div className="absolute inset-y-0 -left-8 w-3">
        <div className="ticks-y h-full" />
      </div>
      <span className="absolute top-0 -left-16">0000</span>
      <span className="absolute top-[400px] -left-16">0400</span>
      <span className="absolute top-[800px] -left-16">0800</span>
      <span className="absolute top-24 -left-24 tracking-[0.3em] [writing-mode:vertical-rl]">
        IFUHA.GITHUB.IO — REV {__REVISION__}
      </span>
      <RingCode value="ifuha" className="absolute top-[480px] -left-32 size-16 text-ink" />
      <div className="hatch absolute bottom-24 -left-32 h-24 w-6 text-ink" />

      <Contour value={__COMMIT__} className="absolute top-14 -right-36 size-28 text-ink" />
      <span className="absolute top-44 -right-36 w-28 text-right">TERRAIN {__COMMIT__}</span>
      <Cross className="top-72 -right-20 text-ink" />
      <Cross className="top-[27rem] -right-32 text-ink" />
      <div className="absolute top-[22rem] -right-8 flex flex-col gap-1 text-ink">
        {[3, 2, 1, 4, 1, 2].map((height, i) => (
          <span key={i} className="w-3 bg-ink" style={{ height: height * 4 }} />
        ))}
      </div>
      <span className="absolute -right-12 bottom-40 tracking-[0.3em] [writing-mode:vertical-rl]">
        {works.map((work) => work.name).join(' / ').toUpperCase()}
      </span>
      <Globe className="absolute -right-36 bottom-8 size-20 text-ink" />
    </div>
  )
}

export default function App() {
  const [loading, setLoading] = useState(true)
  const finish = useCallback(() => setLoading(false), [])

  return (
    <>
      <Loader onOpen={finish} />
      <div inert={loading} className="overflow-x-clip">
        <div className="relative mx-auto max-w-4xl border-ink lg:my-14 lg:border-2">
          <Margins />
          <div
            aria-hidden="true"
            className="absolute -top-6 right-0 left-0 flex justify-between font-mono text-micro text-dim max-lg:hidden"
          >
            <span>REF {__COMMIT__.toUpperCase()}</span>
            <span>SHEET 01/01</span>
            <Readout />
          </div>
          <Cross className="-top-[8.5px] -left-[8.5px] text-signal max-lg:hidden" />
          <Cross className="-top-[8.5px] -right-[8.5px] max-lg:hidden" />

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
          <div aria-hidden="true" className="ticks-x h-2 border-b-2" />

          <main>
            <Section id="profile" no="A1" note={`REV ${__REVISION__}`}>
              <Profile />
            </Section>

            <Section id="works" no="B1" note={`QTY ${two(works.length)}`}>
              <ol className="divide-y divide-ink">
                {works.map((work, i) => (
                  <li key={work.name}>
                    <a
                      href={work.url}
                      className={`grid grid-cols-[2rem_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-4 sm:grid-cols-[1.5rem_2.5rem_1fr_1.4fr_auto] sm:gap-x-4 sm:px-6 ${invert}`}
                    >
                      <span className="font-dot font-extrabold max-sm:hidden">{two(i + 1)}</span>
                      <RingCode value={work.name} className="size-8 sm:size-10" />
                      <h3 className="font-display text-2xl leading-none">{work.name}</h3>
                      <div className="max-sm:order-last max-sm:col-span-2 max-sm:col-start-2">
                        <p className="text-sm">{work.description}</p>
                        <p className="mt-0.5 font-mono text-xs">{work.stack}</p>
                      </div>
                      <span className="font-dot font-extrabold">{work.created}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="stack" no="C1" note={`QTY ${two(stack.length)}`}>
              <ul className="grid grid-cols-2 gap-px bg-ink sm:grid-cols-4">
                {stack.map((name, i) => (
                  <li
                    key={name}
                    className="relative bg-paper px-4 pt-6 pb-4 font-display text-xl leading-none sm:px-6"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 left-4 font-mono text-micro text-dim sm:left-6"
                    >
                      C1.{two(i + 1)}
                    </span>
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
            <Contour value={__COMMIT__} className="size-14 sm:hidden" />
            <div aria-hidden="true" className="ticks-x h-3 flex-1 max-sm:hidden" />
            <a
              href={`https://github.com/ifuha/ifuha.github.io/commit/${__COMMIT__}`}
              className="underline underline-offset-4 hover:no-underline"
            >
              source
            </a>
          </footer>
        </div>
      </div>
    </>
  )
}
