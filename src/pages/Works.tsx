import { useEffect } from 'react'
import { PageHeading } from '../PageHeading.tsx'
import { WorkCard } from '../WorkCard.tsx'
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
    <section aria-labelledby="works-title" className="min-h-(--screen) border-b-2">
      <PageHeading id="works-title" level="h1">
        works
      </PageHeading>
      <ol className="mx-auto grid max-w-7xl gap-x-12 gap-y-10 px-6 py-10 sm:grid-cols-2 sm:px-10 lg:grid-cols-3">
        {works.map((work, i) => (
          <WorkCard key={work.name} work={work} index={i} />
        ))}
      </ol>
    </section>
  )
}
