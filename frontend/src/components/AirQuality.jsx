// US EPA AQI categories, inclusive upper bounds.
const bands = [
  [50, "Good", "#00e400"], [100, "Moderate", "#ffff00"],
  [150, "Unhealthy for sensitive groups", "#ff7e00"], [200, "Unhealthy", "#ff0000"],
  [300, "Very unhealthy", "#8f3f97"], [Infinity, "Hazardous", "#7e0023"],
];

export default function AirQuality({ air, pollenOnly }) {
  const aqi = air?.us_aqi;
  const band = aqi == null ? null : bands.find(([limit]) => aqi <= limit);
  const pollen = Object.entries(air?.pollen ?? {});
  return !pollenOnly ?
    <div className="widget">
      <h2>US AQI</h2>
      {band ? <>
        {aqi}
        <div className="air-label"><i style={{ background: band[2] }} />{band[1]}</div>
      </> : <small>{air ? "Unavailable" : "Loading…"}</small>}
      <a className="air-credit" href="https://open-meteo.com/en/docs/air-quality-api">CAMS · Open-Meteo</a>
    </div>
    : pollen.length > 0 && <div className="widget pollen">
      <h2>Pollen · grains/m³</h2>
      {pollen.map(([plant, count]) => <div key={plant}>{plant} <b>{count}</b></div>)}
    </div>;
}
