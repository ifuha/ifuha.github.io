import { InkFilter } from '../InkFilter.tsx'
import { PageHeading } from '../PageHeading.tsx'
import { useTitle } from '../useTitle.ts'
import { WorkCard } from '../WorkCard.tsx'
import { works } from '../works.ts'

export function Works() {
  useTitle('works')

  return (
    <section aria-labelledby="works-title" className="min-h-(--screen) border-b-2">
      <InkFilter />
      <PageHeading id="works-title" level="h1">
        works
      </PageHeading>
      <ol className="mx-auto grid max-w-7xl gap-x-12 gap-y-10 px-6 py-10 sm:grid-cols-2 sm:px-10 lg:grid-cols-3">
        {works.map((work, i) => (
          <li key={work.name} className="flex">
            <WorkCard work={work} index={i} />
          </li>
        ))}
      </ol>
    </section>
  )
}
