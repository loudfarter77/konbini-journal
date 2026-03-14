interface Props {
  width?: number
  height?: number
  seed?: number
}

export function Barcode({ width = 40, height = 10, seed = 1 }: Props) {
  const rng = (n: number) => { let h = n * 2654435761; h ^= h >> 16; return (h & 0xffff) / 0xffff }
  const bars: { x: number; w: number }[] = []
  let x = 0

  for (let i = 0; i < 28; i++) {
    const w = Math.max(1, Math.round(rng(seed + i * 7) * 3))
    const g = Math.round(rng(seed + i * 13) * 2)
    if (i % 2 === 0) bars.push({ x, w })
    x += w + g
  }

  const scale = width / x

  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {bars.map((b, i) => (
        <rect key={i} x={b.x * scale} y={0} width={Math.max(0.5, b.w * scale)} height={height} fill="#1a1a1a" opacity="0.65" />
      ))}
    </svg>
  )
}
