// Resolves design tokens (which may use modern syntax such as `rgb(0 0 0 / 0.05)`) into
// plain `rgba()` strings that the chart's canvas renderer is guaranteed to understand.

let probe: CanvasRenderingContext2D | null = null;

function toRgba(color: string, alpha = 1) {
  probe ??= document.createElement('canvas').getContext('2d', {
    willReadFrequently: true,
  });
  if (!probe) return color;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#000';
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  return `rgba(${r}, ${g}, ${b}, ${(((a ?? 255) / 255) * alpha).toFixed(3)})`;
}

const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export type ChartTheme = ReturnType<typeof readChartTheme>;

export function readChartTheme() {
  const positive = token('--positive');
  const negative = token('--negative');
  return {
    text: toRgba(token('--muted')),
    grid: toRgba(token('--chart-grid')),
    border: toRgba(token('--border')),
    crosshair: toRgba(token('--subtle')),
    labelBackground: toRgba(token('--surface-raised')),
    positive: toRgba(positive),
    negative: toRgba(negative),
    positiveArea: [toRgba(positive, 0.28), toRgba(positive, 0)] as const,
    negativeArea: [toRgba(negative, 0.28), toRgba(negative, 0)] as const,
    positiveVolume: toRgba(positive, 0.28),
    negativeVolume: toRgba(negative, 0.28),
  };
}
