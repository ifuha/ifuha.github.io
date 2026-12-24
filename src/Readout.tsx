import { useEffect, useState } from 'react'

const clock = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', timeStyle: 'medium' })

const read = () => `${innerWidth}×${innerHeight} / JST ${clock.format(new Date())}`

/** Live viewport size and Japan time. */
export function Readout() {
  const [text, setText] = useState(read)

  useEffect(() => {
    const update = () => setText(read())
    const timer = setInterval(update, 1000)
    addEventListener('resize', update)
    return () => {
      clearInterval(timer)
      removeEventListener('resize', update)
    }
  }, [])

  return <span className="tabular-nums">{text}</span>
}
