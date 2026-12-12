/** Decorative barcode derived from a string; same input, same bars. */
export function Barcode({
  value,
  className,
  height = 32,
}: {
  value: string;
  className?: string;
  height?: number;
}) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const char of value) {
    const code = char.charCodeAt(0);
    for (let bit = 0; bit < 4; bit++) {
      const width = ((code >> (bit * 2)) & 3) + 1;
      if (bit % 2 === 0) bars.push({ x, w: width });
      x += width;
    }
    x += 1;
  }

  return (
    <svg
      className={className}
      viewBox={`0 0 ${x} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {bars.map((bar) => (
        <rect
          key={bar.x}
          x={bar.x}
          y={0}
          width={bar.w}
          height={height}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}
