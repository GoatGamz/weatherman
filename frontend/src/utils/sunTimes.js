// Open-Meteo times are already local to the destination.
export function clock(time, minutes = false) {
  if (!time) return "—";
  const hour = Number(time.slice(11, 13));
  return (hour % 12 || 12) + (minutes ? time.slice(13, 16) : "") + (hour < 12 ? " AM" : " PM");
}

function duration(ms) {
  const minutes = Math.ceil(ms / 60000);
  return Math.floor(minutes / 60) + "h " + minutes % 60 + "m";
}

export function sunTimes(days, timeZone, now) {
  if (!days?.length || !timeZone) return null;
  const local = new Intl.DateTimeFormat("sv-SE", { timeZone, dateStyle: "short", timeStyle: "medium" });
  const today = local.format(now).slice(0, 10);
  const day = days.find(row => row.date === today);
  if (!day?.sunrise || !day.sunset) return null;

  // Resolve the destination's UTC offset at each event, including across DST changes.
  function instant(time) {
    const wall = Date.parse(time + "Z");
    let result = wall;
    for (let i = 0; i < 2; i++) {
      result += wall - Date.parse(local.format(result).replace(" ", "T") + "Z");
    }
    return result;
  }
  const rise = instant(day.sunrise);
  const set = instant(day.sunset);
  const hour = 3600000;
  const tomorrow = days.find(row => row.date > today);
  const nextRise = tomorrow?.sunrise && instant(tomorrow.sunrise);
  const next = now < rise ? rise : now < set ? set : nextRise;
  return {
    rise: clock(day.sunrise, true),
    set: clock(day.sunset, true),
    length: duration(set - rise),
    morning: clock(day.sunrise, true) + " – " + clock(local.format(rise + hour), true),
    evening: clock(local.format(set - hour), true) + " – " + clock(day.sunset, true),
    next: next ? (next === set ? "Sunset" : "Sunrise") + " in " + duration(next - now) : "Next sunrise unavailable",
  };
}
