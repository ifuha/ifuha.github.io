import type { ReactNode } from 'react'
import { Barcode } from './Barcode.tsx'
import { works } from './works.ts'

const stack = ['.NET', 'C#', 'React', 'TypeScript']

function Cross({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 15 15"
      aria-hidden="true"
      className={`pointer-events-none absolute size-[15px] ${className}`}
    >
      <path d="M7.5 0v15M0 7.5h15" stroke="currentColor" />
    </svg>
  )
}

function Section({ no, title, children }: { no: string; title: string; children: ReactNode }) {
  return (
    <section className="grid border-t border-line md:grid-cols-[10rem_1fr]">
      <h2 className="flex gap-3 px-4 py-4 font-mono text-micro uppercase tracking-wider">
        <span className="text-dim">{no}</span>
        {title}
      </h2>
      <div className="md:border-l md:border-line">{children}</div>
    </section>
  )
}

export default function App() {
  return (
    <div className="p-4 sm:p-8">
      <div className="relative mx-auto max-w-6xl border border-line">
        <Cross className="-top-2 -left-2" />
        <Cross className="-top-2 -right-2" />
        <Cross className="-bottom-2 -left-2" />
        <Cross className="-right-2 -bottom-2" />

        <header>
          <dl className="grid grid-cols-2 gap-y-3 px-4 py-4 font-mono text-micro uppercase tracking-wider sm:grid-cols-4">
            {[
              ['Site', 'ifuha.github.io'],
              ['Rev', __COMMIT__],
              ['Updated', __UPDATED__],
              ['Works', String(works.length).padStart(2, '0')],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-dim">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div
            aria-hidden="true"
            className="h-2 bg-[repeating-linear-gradient(90deg,var(--color-line)_0_1px,transparent_1px_8px)]"
          />

          <div className="relative border-t border-line px-4 pt-10 pb-6 sm:pt-16">
            <h1
              aria-label="ifuha"
              className="text-[clamp(6rem,31vw,23rem)] leading-[0.8] font-bold tracking-[-0.07em]"
            >
              if<span className="text-accent">u</span>ha
            </h1>
            <p className="mt-10 flex items-center gap-2 font-mono text-micro sm:mt-16">
              <span aria-hidden="true" className="size-2 bg-accent" />
              Sometimes there's a “u” sometimes there isn't
            </p>
          </div>
        </header>

        <main>
          <Section no="01" title="Works">
            <ol>
              {works.map((work, i) => (
                <li key={work.name} className="border-line not-first:border-t max-md:border-t">
                  <a
                    href={work.url}
                    className="grid grid-cols-[2rem_1fr_auto] gap-x-3 px-4 py-5 hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper focus-visible:outline-none"
                  >
                    <span className="pt-1.5 font-mono text-micro">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">{work.name}</h3>
                      <p className="mt-1 text-sm">{work.description}</p>
                      <p className="mt-3 font-mono text-micro tracking-wider uppercase">
                        {work.stack}
                      </p>
                    </div>
                    <div className="flex flex-col items-end justify-between font-mono text-micro">
                      <span>{work.created}</span>
                      <span aria-hidden="true" className="text-base leading-none">
                        ↗
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ol>
          </Section>

          <Section no="02" title="Stack">
            <ul className="grid grid-cols-2 gap-px bg-line max-md:border-t max-md:border-line sm:grid-cols-4">
              {stack.map((name) => (
                <li key={name} className="bg-paper px-4 py-5 text-sm font-medium">
                  {name}
                </li>
              ))}
            </ul>
          </Section>

          <Section no="03" title="Link">
            <a
              href="https://github.com/ifuha"
              className="flex justify-between border-line px-4 py-5 text-sm hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper focus-visible:outline-none max-md:border-t"
            >
              <span className="font-medium">GitHub</span>
              <span className="font-mono text-micro">@ifuha ↗</span>
            </a>
          </Section>
        </main>

        <footer className="flex items-end justify-between gap-6 border-t border-line px-4 py-6 font-mono text-micro">
          <div>
            <Barcode value={__COMMIT__} className="h-10 w-[286px] max-w-full" />
            <p className="mt-2 tracking-[0.3em] uppercase">{__COMMIT__}</p>
          </div>
          <a
            href={`https://github.com/ifuha/ifuha.github.io/commit/${__COMMIT__}`}
            className="underline underline-offset-4 hover:no-underline"
          >
            Source
          </a>
        </footer>
      </div>
    </div>
  )
}
