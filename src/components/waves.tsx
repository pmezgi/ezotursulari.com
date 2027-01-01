const LINES = Array.from({ length: 6 }, (_, line) => {
  const points = Array.from({ length: 37 }, (_, step) => {
    const x = step * 40
    const y = 150 + line * 20 + (30 - line * 3) * Math.sin((x / 1440) * 2 * Math.PI)
    return `${x} ${y.toFixed(1)}`
  })
  return { d: `M${points.join(' L')}`, opacity: (8 - line) / 100 }
})

/** "Tüm Ürünler" başlığının arkasındaki dalga deseni. */
export function Waves() {
  return (
    <svg
      viewBox="0 0 1440 400"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full bg-secondary"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1">
        {LINES.map(({ d, opacity }) => (
          <path key={d} d={d} opacity={opacity} />
        ))}
      </g>
    </svg>
  )
}
