import { Barcode } from './Barcode.tsx'
import { two } from './format.ts'
import { RingCode } from './marks.tsx'
import { Printed } from './Printed.tsx'
import type { Work } from './works.ts'

/** How each card lies, in degrees. */
const TILTS = [-1.8, 1.2, -0.9, 1.6]

export function WorkCard({ work, index }: { work: Work; index: number }) {
  return (
    <Printed index={index} tilt={TILTS[index % TILTS.length]}>
      <a
        href={work.url}
        className="group flex flex-1 flex-col border-2 paper-sheet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <div className="flex items-center justify-between border-b-2 px-4 py-2 font-dot text-base font-extrabold">
          <span>No.{two(index + 1)}</span>
          <span aria-hidden="true" className="size-3 rounded-full border-2 bg-paper" />
          <span>{work.created}</span>
        </div>

        <div className="grid place-items-center border-b-2 py-6">
          <RingCode
            value={work.name}
            className="size-32 [filter:url(#ink)] motion-safe:group-hover:animate-turn-fast xl:size-40"
          />
        </div>

        <div className="flex-1 px-4 py-5">
          <h2 className="font-display text-4xl leading-none [filter:url(#ink)] xl:text-5xl">
            {work.name}
          </h2>
          <p className="mt-3 text-sm">{work.description}</p>
        </div>

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t px-4 py-3 font-mono text-xs">
          <dt>STACK</dt>
          <dd>{work.stack}</dd>
          <dt>LINK</dt>
          <dd className="truncate">{new URL(work.url).host}</dd>
        </dl>

        <div className="flex items-stretch border-t-2 border-dashed">
          <div className="min-w-0 flex-1 px-4 py-3">
            <Barcode value={work.name} className="h-9 w-full" />
          </div>
          <span
            aria-hidden="true"
            className="grid w-14 place-items-center border-l-2 border-dashed text-2xl group-hover:bg-ink group-hover:text-card"
          >
            ↗
          </span>
        </div>
      </a>
    </Printed>
  )
}
