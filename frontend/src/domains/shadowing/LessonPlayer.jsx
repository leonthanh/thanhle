import React, { useState } from "react";
import GameIcon from "../../shared/components/GameIcon";
import Recorder from "./Recorder";
import { fetchAudioUrl } from "./shadowingApi";
import { checkAnswer, countWords, shuffle } from "./lessonUtils";
import { loadDraft, loadLessonState, saveDraft, saveLessonState } from "./lessonStore";

// Lựa chọn ngắn xếp ngang: A/B/C một hàng, True/False... hai ba cột
const rowClass = (options) => {
  const longest = Math.max(...options.map((option) => option.length));
  if (longest <= 3) return " ls-options--row";
  return longest <= 11 ? " ls-options--grid" : "";
};

// Một câu hỏi: "choice" chạm là chấm ngay, "multi" chọn xong bấm Kiểm tra, "order" xếp đủ ô rồi chấm
const Question = ({ item, onAnswer, answered }) => {
  // keepOrder: A/B/C, True/False... giữ nguyên thứ tự cho dễ nhìn
  const [options] = useState(() => {
    if (item.type === "order") return [];
    return item.keepOrder ? item.options : shuffle(item.options);
  });
  const [tiles] = useState(() => (item.type === "order" ? shuffle(item.tiles) : []));
  const [picked, setPicked] = useState([]); // choice, multi: [đáp án], order: [vị trí ô]
  const done = answered !== null;

  const choose = (option) => {
    setPicked([option]);
    onAnswer(checkAnswer(item, option));
  };

  const toggle = (option) => setPicked(
    picked.includes(option) ? picked.filter((other) => other !== option) : [...picked, option],
  );

  const place = (position) => {
    const next = [...picked, position];
    setPicked(next);
    if (next.length === tiles.length) {
      onAnswer(checkAnswer(item, next.map((index) => tiles[index]).join(item.join)));
    }
  };

  return (
    <>
      {item.image && <img className="ls-image" src={item.image} alt="Hình của câu hỏi" />}
      <p className="ls-prompt">{item.prompt}</p>
      {item.type === "multi" ? (
        <>
          <div className="ls-options">
            {options.map((option) => {
              let state = picked.includes(option) ? " is-picked" : "";
              if (done && item.answer.includes(option)) state = " is-right";
              else if (done && picked.includes(option)) state = " is-wrong";
              return (
                <button
                  type="button"
                  key={option}
                  className={`ls-option${state}`}
                  aria-pressed={picked.includes(option)}
                  disabled={done}
                  onClick={() => toggle(option)}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {!done && (
            <button
              type="button"
              className="sh-btn sh-btn--primary ls-check"
              disabled={!picked.length}
              onClick={() => onAnswer(checkAnswer(item, picked))}
            >
              Kiểm tra
            </button>
          )}
        </>
      ) : item.type === "choice" ? (
        <div className={`ls-options${item.keepOrder ? rowClass(options) : ""}`}>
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
          <div className={`ls-answer${item.block ? " ls-answer--block" : ""}`} aria-label="Câu trả lời">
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
          <div className={`ls-bank${item.block ? " ls-bank--block" : ""}`}>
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

const AudioClip = ({ id, label }) => {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  const open = () => {
    setFailed(false);
    fetchAudioUrl(id).then(setUrl, () => setFailed(true));
  };

  return (
    <div className="ls-audio">
      {url ? (
        <audio controls autoPlay src={url} aria-label={label} />
      ) : (
        <button type="button" className="sh-btn sh-btn--primary" onClick={open}>
          <GameIcon name="play" size={16} /> {label}
        </button>
      )}
      {failed && <span className="sh-error" role="alert">Không mở được audio.</span>}
    </div>
  );
};

const Lines = ({ text }) => text.split("\n").map((line, index) => (
  // eslint-disable-next-line react/no-array-index-key
  <p key={index} className={/^[A-G] /.test(line) && line.length < 60 ? "ls-passage__head" : undefined}>{line}</p>
));

// Audio, bài đọc, lời bài nghe và hình đi kèm cả bài, giữ nguyên khi chuyển câu
const Material = ({ exercise }) => {
  const images = exercise.images || (exercise.image ? [exercise.image] : []);
  const { passage, script, audio = [] } = exercise;
  if (!passage && !script && !audio.length && !images.length) return null;
  return (
    <div className="ls-material">
      {audio.map((clip) => <AudioClip key={clip.id} id={clip.id} label={clip.label} />)}
      {images.length > 0 && (
        <div className="ls-images">
          {images.map((src, index) => (
            <img key={src} className="ls-image ls-image--wide" src={src} alt={`Hình của bài ${index + 1}`} />
          ))}
        </div>
      )}
      {passage && (
        <details className="ls-passage" open>
          <summary>Bài đọc</summary>
          <div className="ls-passage__text" tabIndex={0}>
            <Lines text={passage} />
          </div>
        </details>
      )}
      {script && (
        <details className="ls-passage">
          <summary>Lời bài nghe (nghe trước, xem sau)</summary>
          <div className="ls-passage__text" tabIndex={0}>
            <Lines text={script} />
          </div>
        </details>
      )}
    </div>
  );
};

// Bài viết và bài nói không chấm điểm; bản nháp viết lưu trên máy đang học, bản thu không lưu
const OpenTask = ({ exercise, draftKey, onExit }) => {
  const [text, setText] = useState(() => loadDraft(draftKey));
  const [showModel, setShowModel] = useState(false);

  const change = (event) => {
    setText(event.target.value);
    saveDraft(draftKey, event.target.value);
  };

  return (
    <section className="sh-card ls-card">
      <div className="ls-top">
        <button type="button" className="sh-chip" onClick={onExit}>Thoát</button>
        <strong>{exercise.title}</strong>
      </div>
      <p className="sh-hint">{exercise.instruction}</p>
      <Material exercise={exercise} />
      <ul className="ls-notes">
        {(exercise.notes || []).map((note) => <li key={note}>{note}</li>)}
      </ul>
      {exercise.type === "speak" ? (
        <Recorder label="Thu bài nói" />
      ) : (
        <>
          <textarea
            className="ls-writing"
            rows={10}
            aria-label="Bài viết của bạn"
            placeholder="Viết bằng tiếng Anh ở đây..."
            value={text}
            onChange={change}
          />
          <p className="sh-hint">{countWords(text)} từ · tự lưu trên máy này</p>
        </>
      )}
      {exercise.model && (
        <>
          <button type="button" className="sh-btn" aria-expanded={showModel} onClick={() => setShowModel(!showModel)}>
            {showModel ? "Ẩn bài mẫu" : "Xem bài mẫu"}
          </button>
          {showModel && <p className="ls-model">{exercise.model}</p>}
        </>
      )}
    </section>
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
  let model = item.answer;
  if (item.type === "order") model = item.answers.join(" / ");
  if (item.type === "multi") model = item.answer.join(" + ");

  return (
    <section className={`sh-card ls-card${exercise.passage ? " ls-card--reading" : ""}`}>
      <div className="ls-top">
        <button type="button" className="sh-chip" onClick={onExit}>Thoát</button>
        <progress className="ls-progress" max={queue.length} value={step} aria-label="Tiến độ" />
        <span>{step + 1}/{queue.length}</span>
      </div>
      <p className="sh-hint">{exercise.instruction}</p>
      <Material exercise={exercise} />
      <div className="ls-work">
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
      </div>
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

  const draftKey = (index) => `lesson:${lesson.id}:draft:${index}`;

  if (open !== null && ["write", "speak"].includes(lesson.exercises[open].type)) {
    return <OpenTask key={open} exercise={lesson.exercises[open]} draftKey={draftKey(open)} onExit={() => setOpen(null)} />;
  }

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
        {lesson.exercises.map((exercise, index) => {
          let summary;
          let complete = false;
          if (exercise.type === "speak") {
            summary = "Bài nói · thu âm";
          } else if (exercise.type === "write") {
            const words = countWords(loadDraft(draftKey(index)));
            summary = words ? `Đã viết ${words} từ` : "Bài viết";
            complete = words > 0;
          } else {
            const best = state.best[index];
            summary = best === undefined ? `${exercise.items.length} câu` : `Cao nhất ${best}/${exercise.items.length}`;
            complete = best === exercise.items.length;
          }
          // Báo trước bài nào có tiếng để nghe
          if (exercise.audio) summary = `Có audio · ${summary}`;
          return (
            <li key={exercise.title}>
              <button type="button" className="sh-card sh-item ls-pick" onClick={() => setOpen(index)}>
                <span className="sh-badge">{index + 1}</span>
                <span className="sh-item__text">
                  <strong>{exercise.title}</strong>
                  <small>{summary}</small>
                </span>
                <GameIcon name={complete ? "check-circle" : "arrow-right"} size={20} />
              </button>
            </li>
          );
        })}
      </ul>
      {state.flags.length > 0 && (
        <p className="sh-card sh-hint">Câu nghi sai (bài.câu): {state.flags.join(", ")}</p>
      )}
    </>
  );
};

export default LessonPlayer;
