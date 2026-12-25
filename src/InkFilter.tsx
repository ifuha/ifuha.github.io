/** Makes black look printed on uncoated stock. Apply with the class `[filter:url(#ink)]`. */
export function InkFilter() {
  return (
    // Not display:none, which stops some browsers from resolving the filter.
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <filter id="ink" colorInterpolationFilters="sRGB">
        {/* Ragged edges: the ink bleeds into the fibres by under half a pixel. */}
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" result="grain" />
        <feDisplacementMap
          in="SourceGraphic"
          in2="grain"
          scale="0.8"
          xChannelSelector="R"
          yChannelSelector="G"
          result="bleed"
        />
        {/* Only partly mixed in: WebKit displaces by whole pixels, too rough on its own. */}
        <feComposite
          in="SourceGraphic"
          in2="bleed"
          operator="arithmetic"
          k2="0.65"
          k3="0.35"
          result="rough"
        />
        {/* Specks: only the highest peaks of the noise, kept faint, get cut out of the ink. */}
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="11" />
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 0 0 0 -3.7" result="specks" />
        <feComposite in="rough" in2="specks" operator="out" />
      </filter>
    </svg>
  )
}
