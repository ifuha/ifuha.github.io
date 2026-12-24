import { useEffect } from 'react'
import { two } from '../format.ts'
import { Cross, RingCode } from '../marks.tsx'
import { PageHeading } from '../PageHeading.tsx'
import { works } from '../works.ts'

export function Works() {
  useEffect(() => {
    const title = document.title
    document.title = `works | ${title}`
    return () => {
      document.title = title
    }
  }, [])

  return (
    <section aria-labelledby="works-title" className="flex min-h-(--screen) flex-col border-b-2">
      <PageHeading id="works-title" level="h1">
        works
      </PageHeading>
      <ol className="flex flex-1 flex-col divide-y-2 divide-ink">
        {works.map((work, i) => (
          <li key={work.name} className="flex flex-1">
            <a
              href={work.url}
              className="group grid flex-1 grid-cols-[6rem_1fr] hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper focus-visible:outline-none sm:grid-cols-[10rem_1fr] lg:grid-cols-[16rem_1fr_20rem]"
            >
              <div className="relative grid place-items-center border-r-2 border-ink group-hover:border-paper group-focus-visible:border-paper">
                <span className="absolute top-2 left-3 font-dot text-lg leading-none font-extrabold">
                  {two(i + 1)}
                </span>
                <RingCode
                  value={work.name}
                  className="size-16 motion-safe:group-hover:animate-turn-fast sm:size-28 lg:size-36"
                />
              </div>
              <div className="relative flex flex-col justify-center gap-3 px-4 py-8 sm:px-8">
                <h2 className="font-display text-4xl leading-none sm:text-6xl">{work.name}</h2>
                <p className="text-sm sm:text-base">{work.description}</p>
                <Cross className="top-3 right-3" />
              </div>
              <dl className="grid grid-cols-[auto_1fr] content-center gap-x-4 gap-y-1 border-ink px-4 py-4 font-mono text-xs group-hover:border-paper group-focus-visible:border-paper max-lg:col-span-2 max-lg:border-t lg:border-l-2 lg:px-6">
                <dt>STACK</dt>
                <dd>{work.stack}</dd>
                <dt>DATE</dt>
                <dd>{work.created}</dd>
                <dt>LINK</dt>
                <dd className="break-all">{new URL(work.url).host} ↗</dd>
              </dl>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
