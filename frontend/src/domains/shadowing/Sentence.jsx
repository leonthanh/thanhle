import React, { useEffect, useRef } from "react";
import GameIcon from "../../shared/components/GameIcon";

const HOLD_MS = 500;
const MOVE_TOLERANCE = 10;

// Một câu: nút phát, các từ chạm được, giữ lâu để xem bản dịch.
const Sentence = React.forwardRef(({
  sentence, index, activeWord, isActive, isSelected, openWord, showTranslation,
  onPlay, onWord, onHold,
}, ref) => {
  const timerRef = useRef(null);
  const startRef = useRef(null);
  const heldRef = useRef(false);

  const cancel = () => clearTimeout(timerRef.current);
  useEffect(() => cancel, []);

  const press = (event) => {
    heldRef.current = false;
    startRef.current = { x: event.clientX, y: event.clientY };
    cancel();
    timerRef.current = setTimeout(() => {
      heldRef.current = true;
      onHold(index);
    }, HOLD_MS);
  };

  // Đang cuộn trang thì không tính là giữ
  const move = (event) => {
    const start = startRef.current;
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > MOVE_TOLERANCE) cancel();
  };

  const tapWord = (position) => {
    if (heldRef.current) {
      heldRef.current = false;
      return;
    }
    onWord(index, position);
  };

  const word = openWord === null ? null : sentence.words[openWord];

  return (
    <li ref={ref} className={`sh-sentence${isActive ? " is-active" : ""}${isSelected ? " is-selected" : ""}`}>
      <button type="button" className="sh-sentence__play" onClick={() => onPlay(index)} aria-label={`Nghe câu ${index + 1}`}>
        <GameIcon name="play" size={16} />
      </button>
      <div
        className="sh-sentence__body"
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(event) => event.preventDefault()}
      >
        <p>
          {sentence.words.map((item, position) => (
            <React.Fragment key={`${item.start}-${position}`}>
              <button
                type="button"
                className={`sh-word${activeWord === position ? " is-spoken" : ""}${openWord === position ? " is-open" : ""}`}
                onClick={() => tapWord(position)}
              >
                {item.w}
              </button>{" "}
            </React.Fragment>
          ))}
        </p>
        {word && (
          <p className="sh-meaning" role="status">
            <strong>{word.w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")}</strong>
            {word.vi ? `: ${word.vi}` : ": chưa có nghĩa"}
          </p>
        )}
        {showTranslation && (
          <p className="sh-meaning sh-meaning--sentence" role="status">
            {sentence.vi || "Chưa có bản dịch."}
          </p>
        )}
      </div>
    </li>
  );
});

export default Sentence;
