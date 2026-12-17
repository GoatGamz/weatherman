export default function HourChart({ values, label, hours, format, rain = false }) {
  const readings = values.filter(Number.isFinite);
  if (!readings.length) return <p>Hourly readings unavailable.</p>;
  const low = Math.min(...readings);
  const high = Math.max(...readings);
  const pad = (high - low || Math.abs(high) * .1 || 1) * .15;
  const min = low - pad, max = high + pad;
  const colWidth = 52;
  const step = rain ? colWidth : 20;
  const x = i => i * colWidth + colWidth / 2;
  const y = value => 130 - (value - min) * 110 / (max - min);
  return <svg className={rain ? "hour-chart" : "detail-chart"} viewBox={`0 0 ${24 * step} 150`} role="img" aria-label={label}>
    {rain && values.some((_, i) => (hours[i]?.rain_chance ?? 0) > 0) && hours.map((hour, i) => <rect key={hour.time} x={i * 52 + 8}
      y={100 - (hour.rain_chance ?? 0)} width="32" height={hour.rain_chance ?? 0} rx="4" fill="#72caff" />)}
    {values.map((value, i) => value != null && <g key={i}>
      {!rain && <title>{hours[i].time.slice(11, 16)} · {format(value)}</title>}
      {i > 0 && values[i - 1] != null &&
        <line x1={x(i - 1)} y1={y(values[i - 1])} x2={x(i)} y2={y(value)} stroke="#ffe08b" strokeWidth="3" />}
      <circle cx={x(i)} cy={y(value)} r={rain ? 4 : 3} fill="white" />
    </g>)}
  </svg>;
}
