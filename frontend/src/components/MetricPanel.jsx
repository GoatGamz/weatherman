import { useEffect, useRef } from "react";
import { metric } from "../utils/metric.js";
import HourChart from "./HourChart.jsx";

export default function MetricPanel({ name, nextHour, weather, daily, air, hourly, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const { hours, values, format, value, range, explanation, wind, gusts } = metric(name, weather, daily, air, hourly);
  const available = values.filter(Number.isFinite);
  return <dialog ref={ref} role="dialog" aria-labelledby="metric-name" className="metric-panel"
    onKeyDown={event => {
      // The close button is the only focusable control inside this sheet.
      if (event.key === "Tab") event.preventDefault();
    }}
    onCancel={close} onClick={event => { if (event.target === ref.current) close(); }}>
    <div>
      <button aria-label="Close details" onClick={close}>×</button>
      <h2 id="metric-name">{name === "Air quality" ? "US AQI" : name}</h2>
      <strong>{value}</strong>
      {nextHour != null && <p>Next hour · {nextHour.toFixed(2)} mm</p>}
      {name === "Wind" && <p>From {wind} · Gusts {gusts}</p>}
      <p>{name === "Sunrise & sunset"
        ? "Sunrise " + (daily?.sunrise?.slice(11, 16) ?? "—") + " · Sunset " + (daily?.sunset?.slice(11, 16) ?? "—")
        : "Today · " + range}</p>
      <h3>Next 24 hours</h3>
      {available.length > 0 && <small>{format(Math.min(...available))} – {format(Math.max(...available))}</small>}
      <HourChart values={values} hours={hours} label={name + " over 24 hours"} format={format} />
      <div className="axis">{hours.map((hour, i) => i % 6 === 0 || i === 23 ?
        <time key={i}>{hour.time.slice(11, 16)}</time> : null)}</div>
      <p>{explanation}</p>
    </div>
  </dialog>;
}
