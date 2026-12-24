import { Barcode } from '../Barcode.tsx'
import { Cross, Globe } from '../marks.tsx'
import { PageHeading } from '../PageHeading.tsx'
import { Printed } from '../Printed.tsx'
import { useTitle } from '../useTitle.ts'

const stack = ['.NET', 'C#', 'React', 'TypeScript']

function IdCard() {
  return (
    <div className="flex-1 border-2 bg-card">
      <div className="flex items-center justify-between bg-ink px-4 py-2 font-dot text-base font-extrabold text-card sm:px-6">
        <span>ID CARD</span>
        <span aria-hidden="true" className="h-3 w-12 rounded-full bg-paper" />
        <span>ifuha.github.io</span>
      </div>

      <div className="grid grid-cols-[7rem_1fr] sm:grid-cols-[15rem_1fr]">
        <div className="relative border-r-2 p-3 sm:p-6">
          <img
            src="/icon.png"
            alt="ifuhaのアイコン"
            className="aspect-square w-full border-2 border-ink object-cover"
          />
          <Globe className="mx-auto mt-4 size-16 sm:hidden" />
        </div>
        <div className="relative flex flex-col justify-center gap-4 px-4 py-6 sm:px-8">
          <p className="font-dot text-xl leading-none font-extrabold sm:text-2xl">hi i'm</p>
          <h2 className="font-display text-6xl leading-none sm:text-8xl">IFUHA</h2>
          <p className="font-dot text-xl leading-tight font-extrabold sm:text-2xl">
            backend developer!!
          </p>
          <Globe className="absolute top-4 right-4 size-20 max-sm:hidden" />
          <Cross className="right-3 bottom-3" />
        </div>
      </div>

      <dl className="grid grid-cols-2 border-t-2 font-mono text-xs *:px-4 *:py-3 sm:*:px-6">
        <div className="border-r">
          <dt className="text-dim">GITHUB</dt>
          <dd className="mt-1">
            <a
              href="https://github.com/ifuha"
              className="underline underline-offset-4 hover:no-underline"
            >
              @ifuha
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-dim">GITHUB SINCE</dt>
          <dd className="mt-1">2025.07</dd>
        </div>
      </dl>

      <div className="flex items-stretch border-t-2 border-dashed">
        <div className="flex-1 px-4 py-3 sm:px-6">
          <Barcode value="ifuha" className="h-10 w-full max-w-72" />
        </div>
        <div aria-hidden="true" className="hatch w-20 border-l-2 sm:w-40" />
      </div>
    </div>
  )
}

export function About() {
  useTitle('about')

  return (
    <div className="flex min-h-(--screen) flex-col border-b-2">
      <section aria-labelledby="about-title" className="flex flex-1 flex-col">
        <PageHeading id="about-title" level="h1">
          about
        </PageHeading>
        <div className="mx-auto flex w-full max-w-3xl flex-1 items-center px-6 py-8">
          <Printed>
            <IdCard />
          </Printed>
        </div>
      </section>

      <section aria-label="stack" className="flex border-t-2 max-sm:flex-col">
        <h2 className="flex items-center px-4 py-3 font-display text-3xl leading-none max-sm:border-b-2 sm:border-r-2 sm:px-6">
          stack
        </h2>
        <ul className="grid flex-1 grid-cols-2 gap-px bg-ink sm:grid-cols-4">
          {stack.map((name) => (
            <li key={name} className="bg-paper px-4 py-5 font-display text-2xl leading-none sm:px-6">
              {name}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
