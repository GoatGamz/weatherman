import { useEffect, useLayoutEffect, useRef } from "react";
import { metric } from "../utils/metric.js";
import HourChart from "./HourChart.jsx";

export default function MetricPanel({ name, nextHour, trigger, weather, daily, air, hourly, close }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const rect = trigger.getBoundingClientRect();
    const width = 340, height = Math.min(dialog.scrollHeight, innerHeight - 16), gap = 10;
    let left = rect.right + gap, top = rect.top, origin = "left top";
    if (left + width > innerWidth - 8) { left = rect.left - width - gap; origin = "right top"; }
    if (left < 8) { left = Math.min(Math.max(8, rect.left), innerWidth - width - 8); top = rect.bottom + gap; origin = "center top"; }
    top = Math.min(Math.max(8, top), innerHeight - height - 8);
    dialog.style.left = left + "px";
    dialog.style.top = top + "px";
    dialog.style.setProperty("--pop-origin", origin);
    return () => dialog.close();
  }, [trigger]);
  const { hours, values, format, value, current, high, low, peakTime, explanation, wind, gusts } = metric(name, weather, daily, air, hourly);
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

      <h3>Next 24 hours</h3>

      <HourChart values={values} hours={hours} label={name + " over 24 hours"} format={format} />
      <div className="axis-labels"><span>{available.length ? format(Math.min(...available)) : "—"}</span>
        <span>{available.length ? format(Math.max(...available)) : "—"}</span></div>
      <div className="axis">{hours.map((hour, i) => i % 6 === 0 || i === 23 ?
        <time key={i}>{hour.time.slice(11, 16)}</time> : null)}</div>
      <div className="metric-stats">
        <div><small>Now</small><strong>{current}</strong></div>
        <div><small>Today’s high</small><strong>{high}</strong></div>
        <div><small>Today’s low</small><strong>{low}</strong></div>
        <div><small>Peak at</small><strong>{peakTime}</strong></div>
        {name === "Wind" && <div><small>Direction · gusts</small><strong>{wind} · {gusts}</strong></div>}
      </div>
      <p>{explanation}</p>
    </div>
  </dialog>;
}
