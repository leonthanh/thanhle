import React, { useState } from "react";
import GameIcon from "../../shared/components/GameIcon";
import { checkAnswer, shuffle } from "./lessonUtils";
import { loadLessonState, saveLessonState } from "./lessonStore";

// Một câu hỏi: "choice" chạm là chấm ngay, "order" xếp đủ ô rồi chấm
const Question = ({ item, onAnswer, answered }) => {
  const [options] = useState(() => (item.type === "choice" ? shuffle(item.options) : []));
  const [tiles] = useState(() => (item.type === "order" ? shuffle(item.tiles) : []));
  const [picked, setPicked] = useState([]); // choice: [đáp án], order: [vị trí ô]
  const done = answered !== null;

  const choose = (option) => {
    setPicked([option]);
    onAnswer(checkAnswer(item, option));
  };

  const place = (position) => {
    const next = [...picked, position];
    setPicked(next);
    if (next.length === tiles.length) {
      onAnswer(checkAnswer(item, next.map((index) => tiles[index]).join(item.join)));
    }
  };

  return (
    <>
      <p className="ls-prompt">{item.prompt}</p>
      {item.type === "choice" ? (
        <div className="ls-options">
          {options.map((option) => {
            let state = "";
            if (done && option === item.answer) state = " is-right";
            else if (done && picked[0] === option) state = " is-wrong";
            return (
              <button type="button" key={option} className={`ls-option${state}`} disabled={done} onClick={() => choose(option)}>
                {option}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="ls-answer" aria-label="Câu trả lời">
            {picked.map((index) => (
              <button
                type="button"
                key={index}
                className="ls-tile"
                disabled={done}
                onClick={() => setPicked(picked.filter((other) => other !== index))}
              >
                {tiles[index]}
              </button>
            ))}
          </div>
          <div className="ls-bank">
            {tiles.map((tile, index) => (
              <button
                type="button"
                // eslint-disable-next-line react/no-array-index-key
                key={index}
                className="ls-tile"
                disabled={done || picked.includes(index)}
                onClick={() => place(index)}
              >
                {tile}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
};

// Làm lần lượt từng câu; xong thì hiện điểm và cho làm lại câu sai
const Exercise = ({ exercise, exerciseIndex, flags, onFlag, onFinish, onExit }) => {
  const [queue, setQueue] = useState(() => exercise.items.map((_, index) => index));
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [wrong, setWrong] = useState([]);
  const finished = step >= queue.length;

  const answer = (correct) => {
    setAnswered(correct);
    if (!correct) setWrong((list) => [...list, queue[step]]);
  };

  const next = () => {
    if (step + 1 === queue.length && round === 0) onFinish(queue.length - wrong.length);
    setStep(step + 1);
    setAnswered(null);
  };

  const retry = () => {
    setQueue(wrong);
    setWrong([]);
    setStep(0);
    setRound(round + 1);
  };

  if (finished) {
    return (
      <section className="sh-card ls-card ls-result">
        <GameIcon name={wrong.length ? "target" : "trophy"} size={44} />
        <p className="ls-score">{queue.length - wrong.length}/{queue.length}</p>
        <p className="sh-hint">{wrong.length ? "Làm lại những câu sai để nhớ lâu hơn." : "Đúng hết!"}</p>
        <div className="sh-row">
          {wrong.length > 0 && (
            <button type="button" className="sh-btn sh-btn--primary" onClick={retry}>Làm lại câu sai</button>
          )}
          <button type="button" className="sh-btn" onClick={onExit}>Chọn bài khác</button>
        </div>
      </section>
    );
  }

  const itemIndex = queue[step];
  const item = exercise.items[itemIndex];
  const key = `${exerciseIndex + 1}.${itemIndex + 1}`;
  const model = item.type === "order" ? item.answers.join(" / ") : item.answer;

  return (
    <section className="sh-card ls-card">
      <div className="ls-top">
        <button type="button" className="sh-chip" onClick={onExit}>Thoát</button>
        <progress className="ls-progress" max={queue.length} value={step} aria-label="Tiến độ" />
        <span>{step + 1}/{queue.length}</span>
      </div>
      <p className="sh-hint">{exercise.instruction}</p>
      <Question key={`${round}-${itemIndex}`} item={item} answered={answered} onAnswer={answer} />
      {answered !== null && (
        <div className={`ls-feedback${answered ? " is-right" : " is-wrong"}`} role="status">
          <strong>{answered ? "Đúng" : `Chưa đúng. Đáp án: ${model}`}</strong>
          {item.vi && <p>{item.vi}</p>}
          {!answered && exercise.tip && <p>{exercise.tip}</p>}
          <div className="ls-feedback__actions">
            <button type="button" className="sh-chip" aria-pressed={flags.includes(key)} onClick={() => onFlag(key)}>
              {flags.includes(key) ? "Đã đánh dấu" : "Nghi đáp án sai"}
            </button>
            <button type="button" className="sh-btn sh-btn--primary" onClick={next}>Tiếp</button>
          </div>
        </div>
      )}
    </section>
  );
};

const LessonPlayer = ({ lesson }) => {
  const [state, setState] = useState(() => loadLessonState(lesson.id));
  const [open, setOpen] = useState(null);

  const update = (change) => {
    setState((current) => {
      const next = { ...current, ...change(current) };
      saveLessonState(lesson.id, next);
      return next;
    });
  };

  if (open !== null) {
    return (
      <Exercise
        key={open}
        exercise={lesson.exercises[open]}
        exerciseIndex={open}
        flags={state.flags}
        onFlag={(key) => update(({ flags }) => ({
          flags: flags.includes(key) ? flags.filter((item) => item !== key) : [...flags, key],
        }))}
        onFinish={(score) => update(({ best }) => ({ best: { ...best, [open]: Math.max(score, best[open] || 0) } }))}
        onExit={() => setOpen(null)}
      />
    );
  }

  return (
    <>
      <ul className="sh-list">
        {lesson.exercises.map((exercise, index) => (
          <li key={exercise.title}>
            <button type="button" className="sh-card sh-item ls-pick" onClick={() => setOpen(index)}>
              <span className="sh-badge">{index + 1}</span>
              <span className="sh-item__text">
                <strong>{exercise.title}</strong>
                <small>
                  {state.best[index] === undefined
                    ? `${exercise.items.length} câu`
                    : `Cao nhất ${state.best[index]}/${exercise.items.length}`}
                </small>
              </span>
              <GameIcon name={state.best[index] === exercise.items.length ? "check-circle" : "arrow-right"} size={20} />
            </button>
          </li>
        ))}
      </ul>
      {state.flags.length > 0 && (
        <p className="sh-card sh-hint">Câu nghi sai (bài.câu): {state.flags.join(", ")}</p>
      )}
    </>
  );
};

export default LessonPlayer;
