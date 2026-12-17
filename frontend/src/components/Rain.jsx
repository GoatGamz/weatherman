import { useEffect, useState } from "react";
import { getRain } from "../services/weatherApi.js";

export default function Rain({ heading, place }) {
  const [bins, setBins] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    getRain(place, controller.signal).then(setBins).catch(() => {
      if (!controller.signal.aborted) setBins([]);
    });
    return () => controller.abort();
  }, [place]);
  const valid = bins?.length === 4 && bins.every(Number.isFinite);
  const first = bins?.findIndex(value => value > 0);
  return <div className="widget rain">
    {heading(valid ? bins.reduce((sum, mm) => sum + mm, 0) : null)}
    {!valid ? (bins ? "Unavailable" : "Loading…") : <>
      <div className="rainbars">{bins.map((mm, i) =>
        <i key={i} title={`${i * 15}–${i * 15 + 15} min · ${mm} mm`}
          style={{ height: 2 + 36 * mm / Math.max(0.1, ...bins) }} />)}</div>
      {first < 0 ? "No rain next hour" : first === 0 ? "Rain in the next 15 min" : `Rain starting in ~${first * 15} min`}
    </>}
  </div>;
}
