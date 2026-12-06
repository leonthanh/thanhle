import React from "react";
import { MONSTER_IMAGES } from "../monsterImages";
import { BEHIND_PARTS, BODY_TRANSFORM, FRONT_PARTS, PARTS, drawAll } from "../monsterLogic";

// Kho hình dùng chung (<use href="#mon-i-...">); đặt một lần trong khung game.
export const MonsterDefs = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
    <defs>
      {Object.entries(MONSTER_IMAGES).map(([key, { src, aspect }]) => (
        <image key={key} id={`mon-i-${key}`} width="100" height={aspect * 100} href={src} />
      ))}
    </defs>
  </svg>
);

const PartGroup = ({ id, items, pop, popAll, highlighted, index }) => (
  <g
    key={`${id}-${pop || 0}-${popAll || 0}`}
    className={`mon-part${pop || popAll ? " is-pop" : ""}${highlighted ? " is-hl" : ""}`}
    data-part={id}
    style={popAll ? { animationDelay: `${index * 70}ms` } : undefined}
  >
    {items.map((item, i) => (
      <g key={i} transform={item.gt || undefined}>
        <use href={`#mon-i-${item.k}`} transform={item.t} />
      </g>
    ))}
  </g>
);

// pops: { [partId]: số lần để chạy lại hiệu ứng }, popAll: số lần bật hiệu ứng cho cả quái vật.
export const MonsterSvg = ({ counts, pops = {}, popAll = 0, highlight = null, jump = 0 }) => {
  const drawn = drawAll(counts);
  const group = (id) => (
    <PartGroup
      key={id}
      id={id}
      items={drawn[id]}
      pop={pops[id]}
      popAll={popAll}
      highlighted={highlight === id}
      index={PARTS.findIndex((part) => part.id === id)}
    />
  );
  return (
    <svg viewBox="-15 40 430 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Your monster">
      <ellipse cx="200" cy={drawn.shadowY} rx="130" ry="13" fill="#000" opacity=".12" />
      <g key={jump} className={`mon-monster${jump ? " is-jump" : ""}`}>
        {group("ears")}
        {BEHIND_PARTS.map(group)}
        <g>
          <use href="#mon-i-body" transform={BODY_TRANSFORM} />
        </g>
        {FRONT_PARTS.map(group)}
      </g>
    </svg>
  );
};

const SKIN = "#ffd6a5";
const SKIN_LINE = "#d9a066";
const HL = "#ff6a3d";
const skin = { fill: SKIN, stroke: SKIN_LINE, strokeWidth: 2 };

// Bạn nhỏ minh hoạ, bộ phận đang nói tới được tô cam.
const HIGHLIGHT = {
  head: <circle cx="50" cy="30" r="24" fill={HL} fillOpacity=".4" stroke={HL} strokeWidth="5" />,
  shoulders: <><circle cx="30" cy="58" r="9" fill={HL} /><circle cx="70" cy="58" r="9" fill={HL} /></>,
  knees: <><circle cx="42" cy="128" r="8" fill={HL} /><circle cx="58" cy="128" r="8" fill={HL} /></>,
  toes: <><circle cx="36" cy="158" r="7" fill={HL} /><circle cx="64" cy="158" r="7" fill={HL} /></>,
  arm: <><rect x="19" y="56" width="11" height="46" rx="5.5" fill={HL} /><rect x="70" y="56" width="11" height="46" rx="5.5" fill={HL} /></>,
  hand: <><circle cx="24.5" cy="104" r="8" fill={HL} /><circle cx="75.5" cy="104" r="8" fill={HL} /></>,
  leg: <><rect x="36" y="108" width="12" height="46" rx="6" fill={HL} /><rect x="52" y="108" width="12" height="46" rx="6" fill={HL} /></>,
  eyes: <><circle cx="42" cy="31" r="6" fill={HL} /><circle cx="58" cy="31" r="6" fill={HL} /></>,
  mouth: <path d="M42 43 Q50 51 58 43" fill="none" stroke={HL} strokeWidth="5" strokeLinecap="round" />,
  ears: <><circle cx="27" cy="33" r="8" fill={HL} /><circle cx="73" cy="33" r="8" fill={HL} /></>,
  nose: <circle cx="50" cy="37" r="5.5" fill={HL} />,
};

export const BoyIcon = ({ partId }) => (
  <svg viewBox="0 0 100 170" aria-hidden="true" focusable="false">
    <rect x="19" y="56" width="11" height="46" rx="5.5" {...skin} />
    <rect x="70" y="56" width="11" height="46" rx="5.5" {...skin} />
    <rect x="36" y="108" width="12" height="46" rx="6" {...skin} />
    <rect x="52" y="108" width="12" height="46" rx="6" {...skin} />
    <ellipse cx="40" cy="157" rx="10" ry="5.5" {...skin} />
    <ellipse cx="60" cy="157" rx="10" ry="5.5" {...skin} />
    <rect x="31" y="52" width="38" height="58" rx="10" {...skin} />
    <rect x="31" y="92" width="38" height="20" rx="6" fill="#3a6fd8" />
    <circle cx="27" cy="33" r="6.5" {...skin} />
    <circle cx="73" cy="33" r="6.5" {...skin} />
    <circle cx="50" cy="30" r="22" {...skin} />
    <path d="M28 27 Q30 6 50 6 Q70 6 72 27 Q62 15 50 17 Q38 15 28 27Z" fill="#7a4a2b" />
    <circle cx="42" cy="31" r="2.2" fill="#333" />
    <circle cx="58" cy="31" r="2.2" fill="#333" />
    <circle cx="50" cy="37" r="1.7" fill="#c98a5a" />
    <path d="M43 43 Q50 49 57 43" fill="none" stroke="#a85a3a" strokeWidth="2" strokeLinecap="round" />
    {HIGHLIGHT[partId]}
  </svg>
);
