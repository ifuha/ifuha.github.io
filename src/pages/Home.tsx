import type { ReactNode } from 'react'
import { Barcode } from '../Barcode.tsx'
import { two } from '../format.ts'
import { Landscape } from '../landscape/Landscape.tsx'
import { Contour, Cross, Dimension, Globe, Levels, RingCode } from '../marks.tsx'
import { reducedMotion } from '../motion.ts'
import { PageHeading } from '../PageHeading.tsx'
import { works } from '../works.ts'

const stack = ['.NET', 'C#', 'React', 'TypeScript']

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
        className="absolute top-1.5 left-2 bg-paper px-1 font-mono text-micro text-dim"
      >
        {no}
      </span>
      {children}
    </div>
  )
}

/** Fills the rest of the first screen below the menu: name, icon and update strip. */
function Profile() {
  return (
    <section
      id="profile"
      aria-labelledby="profile-title"
      className="flex h-(--screen) flex-col border-b-2"
    >
      <PageHeading id="profile-title" level="h2">
        profile
      </PageHeading>

      <div className="relative isolate grid min-h-0 flex-1 grid-cols-[2fr_3fr] grid-rows-[1fr_1fr_1fr_1fr] lg:grid-cols-[5fr_2fr_4fr] lg:grid-rows-3">
        <Landscape className="pointer-events-none absolute inset-0 -z-1 size-full font-mono select-none" />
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
            className="absolute top-12 left-3 bg-paper py-1 font-mono text-micro tracking-[0.3em] text-dim [writing-mode:vertical-rl] max-lg:hidden"
          >
            IFUHA.GITHUB.IO
          </span>
          <div aria-hidden="true" className="hatch absolute right-0 bottom-0 h-3 w-1/3 max-lg:hidden" />
          <Levels className="absolute top-4 right-10 h-8 w-16 max-lg:hidden" />
          <RingCode value="ifuha" className="absolute bottom-6 left-10 size-14 max-lg:hidden" />
        </Cell>

        <Cell no="B1" className="bg-paper border-r-2 border-b-2">
          <Globe
            spin={reducedMotion() ? undefined : 8}
            className="size-[min(26vw,13svh)] lg:size-[min(12vw,22svh)]"
          />
        </Cell>
        <Cell no="C1" className="row-span-2 lg:col-start-3 lg:row-span-3 lg:row-start-1">
          <div className="relative grid size-[min(52vw,34svh)] place-items-center lg:size-[min(25vw,46svh)]">
            <RingCode
              tick={2}
              value={`ifuha${__COMMIT__}`}
              className="absolute inset-0 motion-safe:animate-turn"
            />
            <img
              src="/icon.png"
              alt="ifuhaのアイコン"
              className="relative size-[70%] rounded-full border-2 border-ink object-cover"
            />
          </div>
          <Cross className="top-3 right-3" />
          <Cross className="bottom-3 left-3" />
          <span
            aria-hidden="true"
            className="absolute right-3 bottom-2 bg-paper px-1 font-mono text-micro text-dim"
          >
            FIG.01
          </span>
          <div aria-hidden="true" className="hatch absolute top-0 left-10 h-3 w-1/4 max-lg:hidden" />
        </Cell>
        <Cell no="B2" className="bg-paper border-r-2 lg:border-b-2">
          <Contour
            motion="sway"
            value={__COMMIT__}
            className="size-[min(28vw,14svh)] lg:size-[min(12vw,22svh)]"
          />
        </Cell>
        <Cell no="B3" className="bg-paper border-r-2 max-lg:hidden">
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

function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-title" className="border-b-2">
      <PageHeading id="stack-title" level="h2">
        stack
      </PageHeading>
      <ul className="grid grid-cols-2 gap-px bg-ink sm:grid-cols-4">
        {stack.map((name) => (
          <li
            key={name}
            className="bg-paper px-4 py-6 font-display text-2xl leading-none sm:px-6 sm:py-10"
          >
            {name}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Home() {
  return (
    <>
      <Profile />
      <Stack />
    </>
  )
}
