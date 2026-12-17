import { useState } from "react";
import { particleCount } from "../utils/weatherScene.js";

function Particles({ code, count }) {
  const snow = [71, 73, 75, 77, 85, 86].includes(code);
  const hail = code === 96 || code === 99;
  const light = code < 60;
  const [layers] = useState(() => [0.6, 1].map(depth =>
    Array.from({ length: count / 2 }, () => {
      const pellet = hail && Math.random() < .55;
      const size = depth * (2 + Math.random() * 5);
      const seconds = (snow ? 8 : light ? 2 : 1) * (.72 + Math.random() * .66) / depth;
      return {
        className: pellet ? "pellet" : snow ? "flake" : "drop",
        style: {
          left: (Math.random() * 116 - 6) + "%",
          width: (snow || pellet ? size : depth * 1.6) + "px",
          height: (snow || pellet ? size : size * (light ? 2 : 5)) + "px",
          opacity: depth * (.3 + Math.random() * .6),
          animationDuration: seconds + "s",
          animationDelay: -Math.random() * seconds + "s",
          "--sway": (Math.random() * 110 - 55) + "px",
        },
      };
    })
  ));
  return layers.map((layer, i) => <div key={i} className="particles">
    {layer.map((props, j) => <i key={j} {...props} />)}
  </div>);
}

export default function Sky({ effect, code }) {
  const count = particleCount(code);
  return <div aria-hidden="true" className={"sky " + (effect ?? "")}>
    {effect === "night" && <svg className="crescent" viewBox="0 0 80 80">
      <path fill="#fff7d9" d="M45 5A35 35 0 1 0 74 51A31 31 0 0 1 45 5Z" />
    </svg>}
    {count > 0 && <Particles key={code} code={code} count={count} />}
  </div>;
}
