export default function HourChart({ values, label, hours, format = (v) => Math.round(v) + "°", rain = false }) {
  const readings = values.filter(Number.isFinite);
  if (!readings.length) return <p>Hourly readings unavailable.</p>;
  const n = values.length;
  const low = Math.min(...readings), high = Math.max(...readings);
  const pad = (high - low || Math.abs(high) * .1 || 1) * .15;
  const min = low - pad, max = high + pad;
  const W = rain ? n * 56 - 4 : 480, H = rain ? 100 : 140;
  const left = rain ? 0 : 40, top = 10, bottom = 10;
  const col = (W - left) / n;
  const x = i => rain ? i * 56 + 26 : left + (i + .5) * col;
  const y = v => top + (max - v) * (H - top - bottom) / (max - min);
  const ticks = high === low ? [low] : [0, 1, 2, 3].map(k => low + (high - low) * k / 3);
  const showRain = rain && hours.some(h => (h.rain_chance ?? 0) > 0);
  return <svg className={rain ? "hour-chart" : "detail-chart"} viewBox={`0 0 ${W} ${H}`}
    preserveAspectRatio={rain ? "xMinYMin meet" : "none"} role="img" aria-label={label}>
    {ticks.map((t, k) => <g key={k}>
      <line x1={left} x2={W} y1={y(t)} y2={y(t)} stroke="#ffffff26" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
      <text x={rain ? 4 : 2} y={y(t) - 3} fontSize="10" fill="#ffffffaa">{format(t)}</text>
    </g>)}
    {showRain && hours.map((h, i) => {
      const hh = (h.rain_chance ?? 0) * (H - top - bottom) / 100;
      return <rect key={h.time} x={i * 56 + 10} y={H - bottom - hh} width="32" height={hh} rx="4" fill="#72caff" opacity=".55" />;
    })}
    {values.map((v, i) => v != null && <g key={i}>
      <title>{hours[i]?.time?.slice(11, 16)} · {format(v)}</title>
      {i > 0 && values[i - 1] != null &&
        <line x1={x(i - 1)} y1={y(values[i - 1])} x2={x(i)} y2={y(v)} stroke="#ffe08b" strokeWidth="3" vectorEffect="non-scaling-stroke" />}
      <circle cx={x(i)} cy={y(v)} r={rain ? 4 : 2.5} fill="white" />
    </g>)}
  </svg>;
}
