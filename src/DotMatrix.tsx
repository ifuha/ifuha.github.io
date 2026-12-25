/** The ASCII bits of a value as a square matrix, one column of 8 bits per character, repeated to fill. */
export function DotMatrix({ value, className }: { value: string; className?: string }) {
  // Characters are stacked in bands 8 bits tall, enough of them to hold the whole value.
  const bands = Math.max(1, Math.ceil(Math.sqrt(value.length / 8)))
  const size = bands * 8
  let ones = ''
  let zeros = ''
  for (let slot = 0; slot < size * bands; slot++) {
    const code = value.charCodeAt(slot % value.length)
    const x = slot % size
    const top = Math.floor(slot / size) * 8
    for (let bit = 0; bit < 8; bit++) {
      if ((code >> (7 - bit)) & 1) ones += `M${x + 0.08} ${top + bit + 0.08}h.84v.84h-.84z`
      else zeros += `M${x + 0.5} ${top + bit + 0.5}h0`
    }
  }
  const pad = size * 0.12
  const arm = size * 0.16
  const [low, high] = [-pad, size + pad]
  return (
    <svg
      viewBox={`${low - 0.5} ${low - 0.5} ${high - low + 1} ${high - low + 1}`}
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
    >
      <path d={ones} fill="currentColor" stroke="none" />
      <path d={zeros} strokeWidth="0.28" strokeLinecap="round" />
      <path
        d={`M${low} ${low + arm}v-${arm}h${arm}M${high - arm} ${low}h${arm}v${arm}M${high} ${high - arm}v${arm}h-${arm}M${low + arm} ${high}h-${arm}v-${arm}`}
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
