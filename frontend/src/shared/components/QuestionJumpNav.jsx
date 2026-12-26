import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./QuestionJumpNav.css";

// Thanh số câu ghim trên đầu màn hình, hiện ra khi bảng tóm tắt đã cuộn khuất.
// items: [{ number, label, bg, color, isCorrect, text }] (text: chữ hiện thay cho số, vd "W")
export default function QuestionJumpNav({ items, activeNumber, onJump, anchorRef }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(anchor);
    return () => observer.disconnect();
  }, [anchorRef]);

  if (!visible) return null;

  const wrong = items.filter((item) => !item.isCorrect).map((item) => item.number);
  const previousWrong = [...wrong].reverse().find((number) => number < activeNumber);
  const nextWrong = wrong.find((number) => activeNumber == null || number > activeNumber);

  return createPortal(
    <nav className="qjump" aria-label="Chuyển nhanh đến câu hỏi">
      <div className="qjump__numbers">
        {items.map((item, index) => (
          <button
            key={`${item.number}-${index}`}
            type="button"
            className={`qjump__number ${item.number === activeNumber ? "is-active" : ""}`}
            style={{ backgroundColor: item.bg, color: item.color }}
            title={`Question ${item.number}: ${item.label}`}
            onClick={() => onJump(item.number)}
          >
            {item.text || item.number}
          </button>
        ))}
      </div>
      <div className="qjump__actions">
        <button type="button" disabled={previousWrong == null} onClick={() => onJump(previousWrong)}>
          ‹ Câu sai
        </button>
        <button type="button" disabled={nextWrong == null} onClick={() => onJump(nextWrong)}>
          Câu sai ›
        </button>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          ↑ Đầu trang
        </button>
      </div>
    </nav>,
    document.body
  );
}
