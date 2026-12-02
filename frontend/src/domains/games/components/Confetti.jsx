import React from "react";

// Pháo giấy bằng hình khối CSS (không emoji). Vị trí cố định để render ổn định.
// [hình, x, kích thước, thời gian rơi, độ trễ, màu]
const PIECES = [
  ["sq", "6%", "12px", "5.5s", "0s", "#fde047"], ["dot", "14%", "10px", "6.5s", "1.2s", "#34d399"],
  ["star", "22%", "18px", "5s", "0.6s", "#ffffff"], ["tri", "31%", "14px", "7s", "2s", "#fb7185"],
  ["sq", "40%", "10px", "5.8s", "0.3s", "#38bdf8"], ["dot", "49%", "14px", "6.2s", "1.6s", "#fde047"],
  ["star", "58%", "16px", "5.2s", "2.4s", "#fb923c"], ["tri", "66%", "12px", "6.8s", "0.9s", "#34d399"],
  ["sq", "74%", "14px", "5.6s", "1.9s", "#ffffff"], ["dot", "82%", "10px", "6.4s", "0.4s", "#fb7185"],
  ["star", "90%", "18px", "5.9s", "1.4s", "#fde047"], ["tri", "96%", "12px", "7.2s", "2.8s", "#38bdf8"],
];

const Confetti = () => (
  <div className="vocab-confetti" aria-hidden="true">
    {PIECES.map(([shape, x, size, duration, delay, color], index) => (
      <i
        key={index}
        className={`vocab-confetti__piece vocab-confetti__piece--${shape}`}
        style={{ "--x": x, "--s": size, "--d": duration, "--delay": delay, "--c": color }}
      />
    ))}
  </div>
);

export default Confetti;
