import { type ReactNode, use } from 'react'
import { Readout } from './Readout.tsx'
import { ReliefContext } from './relief/context.ts'

type Props = { id: string; level: 'h1' | 'h2'; children: ReactNode }

export function PageHeading({ id, level: Heading, children }: Props) {
  const openRelief = use(ReliefContext)
  return (
    <div className="flex shrink-0 items-stretch border-b-2">
      <Heading id={id} className="px-4 py-2 font-display text-3xl leading-none sm:px-6">
        {children}
      </Heading>
      <div
        aria-hidden="true"
        className="flex flex-1 items-center justify-end gap-4 pr-4 font-mono text-micro text-dim"
      >
        <span className="max-sm:hidden">
          <Readout />
        </span>
        <span>REV {__REVISION__}</span>
      </div>
      <button
        type="button"
        aria-label="ページを3Dで見る"
        onClick={openRelief}
        className="group hatch grid w-12 cursor-pointer place-items-center border-l-2 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink sm:w-32"
      >
        <span className="bg-paper px-1.5 py-0.5 font-dot text-base leading-none font-extrabold group-hover:bg-ink group-hover:text-paper">
          3D
        </span>
      </button>
    </div>
  )
}
