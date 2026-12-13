import React from "react";
import "./SnowOverlay.css";

// Số "ngẫu nhiên" cố định theo chỉ số: bông tuyết rải tự nhiên mà render vẫn ổn định.
const scatter = (index, salt) => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const FLAKES = Array.from({ length: 60 }, (_, i) => {
  const duration = 6 + scatter(i, 3) * 7;
  return {
    left: `${(scatter(i, 1) * 100).toFixed(2)}%`,
    size: `${(4 + scatter(i, 2) * 7).toFixed(1)}px`,
    duration: `${duration.toFixed(2)}s`,
    delay: `${(-scatter(i, 4) * duration).toFixed(2)}s`,
  };
});

// Tuyết rơi phủ lên khung cha (khung cha cần position: relative và overflow ẩn).
const SnowOverlay = () => (
  <div className="snow-overlay" data-testid="snow-overlay" aria-hidden="true">
    {FLAKES.map((flake, i) => (
      <span key={i} className="snow-overlay__flake" style={{ left: flake.left, animationDuration: flake.duration, animationDelay: flake.delay }}>
        <i style={{ width: flake.size, height: flake.size }} />
      </span>
    ))}
  </div>
);

export default SnowOverlay;
