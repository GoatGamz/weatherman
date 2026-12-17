export default function HourChart({ values, label, hours, format = (v) => Math.round(v), rain = false }) {
  const readings = values.filter(Number.isFinite);
  if (!readings.length) return <p>Hourly readings unavailable.</p>;
  const low = Math.min(...readings);
  const high = Math.max(...readings);
  const pad = (high - low || Math.abs(high) * .1 || 1) * .15;
  const min = low - pad, max = high + pad;
  const colWidth = 52;
  const step = rain ? colWidth : 20;
  const height = rain ? 100 : 140;
  const width = rain ? values.length * 56 - 4 : 480;
  const left = rain ? 0 : 40;
  const x = i => i * step + step / 2;
  const y = value => height - 10 - (value - min) * (height - 20) / (max - min);
  return <svg className={rain ? "hour-chart" : "detail-chart"} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio={rain ? undefined : "none"} role="img" aria-label={label}>
    {rain && values.some((_, i) => (hours[i]?.rain_chance ?? 0) > 0) && hours.map((hour, i) => <rect key={hour.time} x={i * 56 + 10}
      y={100 - (hour.rain_chance ?? 0)} width="32" height={hour.rain_chance ?? 0} rx="4" fill="#72caff" />)}
    {[0, 1, 2, 3].map(i => {
      const gridY = 10 + i * (height - 20) / 3;
      const gridValue = max - i * (max - min) / 3;
      return <g key={"grid" + i}>
        <line x1={left} x2={width} y1={gridY} y2={gridY} stroke="#ffffff26"
          strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        {!rain && <text x="2" y={gridY - 2} fill="#ffffffb0" fontSize="9">{format(gridValue)}</text>}
      </g>;
    })}
    {values.map((value, i) => value != null && <g key={i}>
      {!rain && <title>{hours[i].time.slice(11, 16)} · {format(value)}</title>}
      {i > 0 && values[i - 1] != null &&
        <line x1={x(i - 1)} y1={y(values[i - 1])} x2={x(i)} y2={y(value)} stroke="#ffe08b" strokeWidth="3" vectorEffect="non-scaling-stroke" />}
      <circle cx={x(i)} cy={y(value)} r={rain ? 4 : 3} fill="white" />
    </g>)}
  </svg>;
}
