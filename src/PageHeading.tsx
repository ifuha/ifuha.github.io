import type { ReactNode } from 'react'
import { Readout } from './Readout.tsx'

type Props = { id: string; level: 'h1' | 'h2'; children: ReactNode }

export function PageHeading({ id, level: Heading, children }: Props) {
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
      <div aria-hidden="true" className="hatch w-12 border-l-2 sm:w-32" />
    </div>
  )
}
