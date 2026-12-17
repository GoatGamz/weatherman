export const defaults = ["Character", "Last year", "Hourly", "10-day", "Feels like", "UV index",
  "Wind", "Humidity", "Sunrise & sunset", "Visibility", "Pressure", "Rain", "Air quality", "Pollen", "What to wear"];

export function readLayout() {
  try {
    const layout = JSON.parse(localStorage.getItem("home-layout"));
    if (Array.isArray(layout?.order) && Array.isArray(layout.hidden) &&
        defaults.every(name => layout.order.includes(name)) && layout.order.length === defaults.length) return layout;
  } catch { /* Use defaults if storage is unavailable. */ }
  return { order: defaults, hidden: [] };
}

export default function LayoutEditor({ layout, update, navigate }) {
  function move(index, offset) {
    const order = [...layout.order];
    order.splice(index + offset, 0, ...order.splice(index, 1));
    update({ ...layout, order });
  }
  return <main className="preferences">
    <h1>Edit home page</h1>
    <button onClick={() => update({ order: defaults, hidden: [] })}>Reset to default</button>
    <button onClick={() => navigate("home")}>Done</button>
    {layout.order.map((name, index) => {
      const hidden = layout.hidden.includes(name);
      return <div className="pref-row" key={name}>
        <label><input type="checkbox" checked={!hidden} onChange={() => update({ ...layout,
          hidden: hidden ? layout.hidden.filter(item => item !== name) : [...layout.hidden, name] })} /> {name}</label>
        <button disabled={!index} aria-label={"Move " + name + " up"} onClick={() => move(index, -1)}>↑</button>
        <button disabled={index === defaults.length - 1} aria-label={"Move " + name + " down"} onClick={() => move(index, 1)}>↓</button>
      </div>;
    })}
  </main>;
}
