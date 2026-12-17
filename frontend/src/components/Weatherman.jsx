import { weatherScene } from "../utils/weatherScene.js";

const coats = {
  mild: "#b5df76", cool: "#4692ec", freezing: "#817af4", warm: "#38d7cb", rain: "#ffca39", snow: "#ff7452",
  cold: "#70c7ff", hot: "#ff917b", night: "#a89bff",
};

export default function Weatherman({ weather }) {
  const { outfit } = weatherScene(weather);
  const winter = outfit === "freezing" || outfit === "cold" || outfit === "snow";
  const sleepy = outfit === "night";
  const hot = outfit === "hot";
  const rain = outfit === "rain";
  const coat = coats[outfit];
  return (
    <svg className="weatherman" viewBox="0 0 240 260" role="img" aria-label={`Weatherman · ${outfit} outfit`}>
      <ellipse cx="120" cy="243" rx="63" ry="7" fill="#082452" opacity=".17" />
      <g className="pilot" stroke="#162d53" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#223c64" d="M84 192h72l-4 39h-26l-6-25-6 25H88Z" />
        <path fill="#f9fcff" d="M115 223v14H74q-4-15 16-15zM125 223v14h41q4-15-16-15z" />
        <path fill={coat} d="M91 139Q62 139 43 177q-3 16 16 18l33-27M148 141q25 10 41-19l20 15q-18 48-56 38" />
        <path fill="#fff" d="M45 175q-20 16-2 25 13 6 20-12ZM188 125l-5-11q-1-9 9-4l5-11q12-9 17 6 8 18-8 30Z" />
        <path fill={coat} d="M96 133q-19 12-20 62 44 13 88 0-2-50-21-62Z" />
        <path stroke="#fff" opacity=".65" d="M84 189q36 9 72 0" />
        <path d="M120 148v43" strokeWidth="3" />
        <circle cx="141" cy="168" r="10" fill="#fff" strokeWidth="2" />
        <path d="M143 161l-7 8h5l-2 6 8-9h-5Z" stroke="none" fill="#ed652e" />
        <path fill="#e6f5ff" d="M70 139C17 139 21 74 61 74 68 15 153 8 171 65 220 61 229 138 171 139Z" />
        <rect x="55" y="72" width="130" height="65" rx="32" fill="#fff" stroke="none" />
        {winter ? <>
          <path fill={coat} d="M57 76q10-62 65-60 56 4 61 60Z" />
          <circle cx="121" cy="15" r="11" fill="white" />
          <rect x="51" y="62" width="138" height="19" rx="9" fill={coat} />
          <path fill="#ffb437" d="M91 143l-15 39 22 4 11-39" />
          <rect x="73" y="132" width="94" height="20" rx="10" fill="#ffce59" />
        </> : sleepy ? <>
          <path fill={coat} d="M60 73Q95-14 196 51q-22-4-29 19Z" />
          <circle cx="198" cy="51" r="10" fill="#ffe989" />
          <path d="M88 46l12 12m0-12L88 58" stroke="#fff" />
        </> : <>
          <path fill={rain ? coat : hot ? "#ffe18c" : "#ff725b"} d="M65 67Q66 23 115 22q51-3 58 40l20 9Q128 62 45 78Z" />
          <path d="M116 22q22 7 26 36" fill="none" strokeWidth="3" />
          <path fill="#fff" stroke="none" d="M92 53q-4-9 6-10 6-16 17-3 11-2 9 10Z" />
        </>}
        {outfit === "warm" ? <g fill="#15345b">
          <path d="M69 88h44q0 25-23 24-17 0-21-24m58 0h44q-4 24-21 24-23 1-23-24m-14 4h14" />
          <path stroke="#99e2ff" d="M80 95h10m48 0h10" />
        </g> : sleepy || hot ? <path d="M81 98q10 10 20 0m38 0q10 10 20 0" fill="none" />
          : <path d="M92 94v8m56-8v8" strokeWidth="9" />}
        <path stroke="#ffa998" strokeWidth="7" d="M73 111h9m76 0h9" />
        {hot || sleepy ? <ellipse cx="120" cy="118" rx="6" ry="7" fill="#653c52" />
          : <path d={winter ? "M109 119l6-4 6 4 6-4 5 4" : rain ? "M110 119q10-8 20 0" : "M108 116q12 14 24 0"} fill="none" />}
        {outfit === "freezing" && <g fill="#ff7761">
          <ellipse cx="60" cy="93" rx="10" ry="18" />
          <ellipse cx="180" cy="93" rx="10" ry="18" />
        </g>}
        {outfit === "cool" && <path fill="#fff" d="M85 138l35 10-21 16Zm70 0-35 10 21 16Z" />}
        {hot && <path fill="#66d7ff" strokeWidth="2" d="M169 82q-15 22 0 22t0-22Z" />}
        {outfit === "snow" && <path stroke="white" d="M26 50v28M14 57l24 14M14 71l24-14" />}
        {rain && <path stroke="#ceefff" d="M36 43l-6 13m16-28-5 11m169 14-6 13" />}
      </g>
    </svg>
  );
}
