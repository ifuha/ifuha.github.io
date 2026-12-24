export type PrintPhase = 'waiting' | 'printing' | 'done'

/** The mouth of the printer: a moving head while it works, and a lamp. */
export function PrinterSlot({ phase, className = '' }: { phase: PrintPhase; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative z-1 flex h-4 items-center justify-end overflow-hidden bg-ink px-2 ${className}`}
    >
      {phase === 'printing' && (
        <span className="absolute inset-y-1 w-8 -translate-x-1/2 animate-sweep bg-paper [animation-duration:350ms]" />
      )}
      <span
        className={`relative size-1.5 rounded-full ${phase === 'done' ? 'bg-paper' : 'animate-blink bg-signal'}`}
      />
    </div>
  )
}
