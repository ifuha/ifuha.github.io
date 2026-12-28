import picture from './landscape.webp'

/**
 * ASCII landscape that covers its box. A picture of the text in art.txt: as live SVG text, its
 * thousands of tinted glyphs took WebKit some 700 MB, enough for phones to kill the page.
 */
export function Landscape({ className = '' }: { className?: string }) {
  return <img src={picture} alt="" className={`object-cover ${className}`} />
}
