import { Barcode } from '../Barcode.tsx'
import { CardStage } from '../card/CardStage.tsx'
import { HalftoneSphere } from '../HalftoneSphere.tsx'
import { Contour, Cross, Globe, Levels, RingCode } from '../marks.tsx'
import { reducedMotion } from '../motion.ts'
import { PageHeading } from '../PageHeading.tsx'
import { profile } from '../profile.ts'
import { Printed } from '../Printed.tsx'
import { useTitle } from '../useTitle.ts'
import { WarpGrid } from '../WarpGrid.tsx'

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
            className="aspect-square w-full rounded-full border-2 border-ink object-cover"
          />
          <Globe className="mx-auto mt-4 size-16 sm:hidden" />
        </div>
        <div className="relative flex flex-col justify-center gap-4 px-4 py-6 sm:px-8">
          <p className="font-dot text-xl leading-none font-extrabold sm:text-2xl">{profile.greeting}</p>
          <h2 className="font-display text-6xl leading-none sm:text-8xl">IFUHA</h2>
          <p className="font-dot text-xl leading-tight font-extrabold sm:text-2xl">
            {profile.role}
          </p>
          <Globe className="absolute top-4 right-4 size-20 max-sm:hidden" />
          <Cross className="right-3 bottom-3" />
        </div>
      </div>

      <section aria-labelledby="stack-title" className="border-t-2">
        <h3
          id="stack-title"
          className="border-b px-4 py-1.5 font-mono text-xs text-dim sm:px-6"
        >
          STACK
        </h3>
        <ul className="grid grid-cols-2 gap-px bg-ink sm:grid-cols-4">
          {profile.stack.map((name) => (
            <li key={name} className="bg-card px-4 py-3 font-display text-2xl leading-none sm:px-6">
              {name}
            </li>
          ))}
        </ul>
      </section>

      <dl className="grid grid-cols-2 border-t-2 font-mono text-xs *:px-4 *:py-3 sm:*:px-6">
        <div className="border-r">
          <dt className="text-dim">GITHUB</dt>
          <dd className="mt-1">@{profile.name}</dd>
        </div>
        <div>
          <dt className="text-dim">GITHUB SINCE</dt>
          <dd className="mt-1">{profile.since}</dd>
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

function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-25 select-none **:[vector-effect:non-scaling-stroke]"
    >
      <Contour
        motion="sway"
        value={__COMMIT__}
        className="absolute -bottom-[20%] -left-[12%] size-[min(90vw,44rem)]"
      />
      <RingCode
        value={`ifuha${__COMMIT__}`}
        tick={2}
        className="absolute -top-[18%] -right-[10%] size-[min(80vw,40rem)] motion-safe:animate-turn"
      />
      <WarpGrid
        live={!reducedMotion()}
        className="absolute right-[7%] bottom-[5%] size-64 max-sm:hidden"
      />
      <HalftoneSphere
        live={!reducedMotion()}
        className="absolute top-[7%] left-[10%] size-52 max-sm:hidden"
      />
      <Levels className="absolute top-[52%] right-[6%] h-20 w-40 max-lg:hidden" />
      <div className="hatch absolute top-[38%] left-[4%] h-40 w-10 max-lg:hidden" />
      <div className="hatch absolute right-0 bottom-0 h-6 w-2/5" />
      <div className="ticks-x absolute inset-x-0 bottom-0 h-3" />
      <Cross className="top-[8%] left-[32%]" />
      <Cross className="top-[70%] left-[30%]" />
      <Cross className="top-[30%] right-[30%]" />
      <Cross className="right-[34%] bottom-[8%]" />
      <Barcode value={__COMMIT__} className="absolute top-[82%] left-[22%] h-12 w-56 max-lg:hidden" />
    </div>
  )
}

export function About() {
  useTitle('about')

  return (
    <section
      aria-labelledby="about-title"
      className="flex h-(--screen) flex-col border-b-2"
    >
      <PageHeading id="about-title" level="h1">
        about
      </PageHeading>
      <div className="relative isolate min-h-0 flex-1">
        <Backdrop />
        <CardStage
          fallback={
            <div className="mx-auto flex size-full max-w-3xl items-center px-6 py-8">
              <Printed>
                <IdCard />
              </Printed>
            </div>
          }
        >
          <IdCard />
        </CardStage>
      </div>
    </section>
  )
}
