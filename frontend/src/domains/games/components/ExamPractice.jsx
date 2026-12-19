import React, { useContext, useEffect, useMemo, useState } from "react";
import { examQuestions } from "../startersExamData";
import { ANIMALS, EXAM_IMAGES, FOODS, SEA_ANIMALS } from "../examImages";
import Recorder from "../../shadowing/Recorder";
import { isSpellingCorrect, speakWord, toLetterTiles } from "../vocabGameUtils";
import { useGameReward } from "../rewards/useGameReward";
import RewardSummary from "../rewards/RewardSummary";
import GameIcon from "../ui/GameIcon";
import Confetti from "./Confetti";
import VoiceTip from "./VoiceTip";
import "./VocabGames.css";
import "./ExamPractice.css";

// Đề có `art` thì dùng tranh cảnh của đề đó thay cho hình icon cùng tên.
const ArtContext = React.createContext({});

const PLACE_WORDS = { on: "on the chair", under: "under the chair", next: "next to the chair" };

export const describePicture = ({ img, n, place, holds, than }) => {
  if (than) return `a big ${img} and a small ${than}`;
  if (place) return `${img} ${PLACE_WORDS[place]}`;
  if (holds) return `${img} with a ${holds}`;
  return n > 1 ? `${n} × ${img}` : img;
};

const Picture = ({ spec, plain }) => {
  const { img, n = 1, place, holds, than } = spec;
  const art = useContext(ArtContext);
  // Tranh vẽ đúng cả câu mô tả (vd "ball under the chair") được ưu tiên; hỏi số lượng thì lặp tranh của từ.
  // Chưa có tranh cho vị trí / đồ cầm tay / so sánh thì ghép icon như cũ, để không sai đáp án.
  const scene = art[describePicture(spec)] || (!place && !holds && !than && art[img]);
  if (scene) {
    const count = art[describePicture(spec)] ? 1 : n;
    return (
      <span className="sx-picture sx-picture--art" role="img" aria-label={describePicture(spec)}>
        <span className={`sx-tiles sx-tiles--${count}`}>
          {Array.from({ length: count }, (_, i) => <img key={i} src={scene} alt="" draggable="false" />)}
        </span>
      </span>
    );
  }
  const image = (name, className) => <img className={className} src={EXAM_IMAGES[name]} alt="" draggable="false" />;
  let content;
  if (than) {
    content = (
      <span className="sx-scene sx-scene--compare">
        {image(img, "sx-scene__big")}
        {image(than, "sx-scene__small")}
      </span>
    );
  } else if (place) {
    content = (
      <span className={`sx-scene sx-scene--${place}`}>
        {image("chair", "sx-scene__chair")}
        {image(img, "sx-scene__thing")}
      </span>
    );
  } else if (holds) {
    content = (
      <span className="sx-scene sx-scene--holds">
        {image(img, "sx-scene__person")}
        {image(holds, "sx-scene__held")}
      </span>
    );
  } else {
    content = (
      <span className={`sx-many sx-many--${n}`}>
        {Array.from({ length: n }, (_, i) => <React.Fragment key={i}>{image(img)}</React.Fragment>)}
      </span>
    );
  }
  // plain: cùng một nền cho mọi hình, để phông không làm lộ đáp án "hình khác loại".
  const scenery = plain ? "plain" : SEA_ANIMALS.includes(img) ? "sea" : ANIMALS.includes(img) ? "grass" : FOODS.includes(img) ? "table" : "room";
  return <span className={`sx-picture sx-picture--${scenery}`} role="img" aria-label={describePicture(spec)}>{content}</span>;
};

const Spell = ({ word, done, onAnswer }) => {
  const tiles = useMemo(() => toLetterTiles(word), [word]);
  const [placed, setPlaced] = useState([]);
  const letters = placed.map((id) => tiles.find((tile) => tile.id === id).letter);

  const place = (id) => {
    const next = [...placed, id];
    setPlaced(next);
    if (next.length === tiles.length) {
      onAnswer(isSpellingCorrect(word, next.map((i) => tiles.find((tile) => tile.id === i).letter)));
    }
  };

  return (
    <div className="sx-spell">
      <div className="sx-spell__answer" aria-label="Your word">
        {tiles.map((tile, i) => (
          <button
            key={tile.id}
            type="button"
            className="sx-letter sx-letter--slot"
            disabled={done || !letters[i]}
            onClick={() => setPlaced(placed.filter((_, at) => at !== i))}
          >
            {letters[i] || ""}
          </button>
        ))}
      </div>
      <div className="sx-spell__tiles">
        {tiles.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="sx-letter"
            disabled={done || placed.includes(tile.id)}
            onClick={() => place(tile.id)}
          >
            {tile.letter}
          </button>
        ))}
      </div>
    </div>
  );
};

const Choices = ({ item, chosen, onChoose, pictures }) => (
  <div className={pictures ? `sx-pictures sx-pictures--${item.options.length}` : "sx-choices"}>
    {item.options.map((option, index) => {
      const answered = chosen !== null;
      const state = !answered ? "" : index === item.answer ? " is-right" : index === chosen ? " is-wrong" : " is-dim";
      return (
        <button
          key={index}
          type="button"
          className={`sx-choice${state}`}
          disabled={answered}
          onClick={() => onChoose(index)}
          aria-label={pictures ? `Picture ${"ABCD"[index]}: ${describePicture(option)}` : undefined}
        >
          {pictures ? <><Picture spec={option} plain={item.part?.id === "odd"} /><b>{"ABCD"[index]}</b></> : option}
        </button>
      );
    })}
  </div>
);

// Speaking không chấm điểm: nghe câu hỏi, tự trả lời, thu âm nghe lại rồi so với câu mẫu.
const Speak = ({ item, done, onDone }) => {
  const [showModel, setShowModel] = useState(false);
  return (
    <div className="sx-speak">
      <Recorder label="Record my answer" />
      {showModel || done ? (
        <button type="button" className="sx-model" onClick={() => speakWord(item.model, 0.8)}>
          <GameIcon name="sound" size={18} /> {item.model}
        </button>
      ) : (
        <button type="button" className="sx-model" onClick={() => { setShowModel(true); speakWord(item.model, 0.8); }}>
          Show a sample answer
        </button>
      )}
      {!done && <button type="button" className="sx-listen" onClick={onDone}>I said it!</button>}
    </div>
  );
};

const Question = ({ item, onResult }) => {
  const [chosen, setChosen] = useState(null);
  const [right, setRight] = useState(null); // null: chưa trả lời
  const [noSound, setNoSound] = useState(false);
  const art = useContext(ArtContext);
  const done = right !== null;
  const type = item.part.id;
  const listening = type === "tick" || type === "note" || type === "speak";

  const play = () => setNoSound(!speakWord(item.say, 0.8));

  useEffect(() => {
    if (item.say) setNoSound(!speakWord(item.say, 0.8));
    return () => window.speechSynthesis?.cancel();
  }, [item]);

  const answer = (correct) => {
    setRight(correct);
    onResult(correct);
  };

  const choose = (index) => {
    setChosen(index);
    answer(type === "yesno" ? (index === 0) === item.answer : index === item.answer);
  };

  return (
    <div className="sx-question">
      {listening && (
        <>
          <button type="button" className="sx-listen" onClick={play}>
            <GameIcon name="sound" size={24} /> Listen
          </button>
          <p className="sx-question__text">{item.question}</p>
          {type !== "speak" && (done || noSound) && <p className="sx-script">{item.say}</p>}
        </>
      )}
      {type === "odd" && <p className="sx-question__text">Which one is different?</p>}
      {(type === "tick" || type === "odd") && <Choices item={item} chosen={chosen} onChoose={choose} pictures />}
      {type === "odd" && done && <p className="sx-script">{item.why}</p>}
      {(type === "define" || type === "gap") && (
        <>
          <p className="sx-question__text">{item.text}</p>
          <Choices item={item} chosen={chosen} onChoose={choose} />
          {/* Trả lời xong thì hiện hình của từ đúng (nếu có) để học sinh nhớ từ. */}
          {done && (art[item.options[item.answer]] || EXAM_IMAGES[item.options[item.answer]]) && (
            <div className="sx-stage"><Picture spec={{ img: item.options[item.answer] }} /></div>
          )}
        </>
      )}
      {type === "note" && (
        <>
          <div className="sx-stage"><Picture spec={item.picture} /></div>
          <Choices item={item} chosen={chosen} onChoose={choose} />
        </>
      )}
      {type === "yesno" && (
        <>
          <div className="sx-stage"><Picture spec={item.picture} /></div>
          <p className="sx-question__text">{item.text}</p>
          <Choices item={{ options: ["Yes", "No"], answer: item.answer ? 0 : 1 }} chosen={chosen} onChoose={choose} />
        </>
      )}
      {type === "spell" && (
        <>
          <div className="sx-stage"><Picture spec={item.picture} /></div>
          <Spell word={item.word} done={done} onAnswer={answer} />
        </>
      )}
      {type === "speak" && (
        <>
          <div className="sx-stage"><Picture spec={item.picture} /></div>
          <Speak item={item} done={done} onDone={() => answer(true)} />
        </>
      )}
      {done && (
        <p className={`sx-feedback ${right ? "is-right" : "is-wrong"}`} role="status">
          <GameIcon name={right ? "check-circle" : "x-circle"} size={22} />
          {type === "speak" ? "Good speaking!" : right ? "Well done!" : type === "spell" ? `The word is “${item.word}”.` : "Not quite. Look at the green answer."}
        </p>
      )}
    </div>
  );
};

// Học từ trước khi làm đề: chạm vào hình để nghe.
const Words = ({ words, art, onStart }) => (
  <>
    <h2 className="sx-part">Learn the words</h2>
    <p className="sx-instruction">Tap a picture. Listen and say the word.</p>
    <VoiceTip />
    <ul className="sx-words">
      {words.map((word) => (
        <li key={word}>
          <button type="button" className="sx-word" onClick={() => speakWord(word, 0.75)}>
            <img src={art[word] || EXAM_IMAGES[word]} alt="" draggable="false" />
            <b>{word}</b>
          </button>
        </li>
      ))}
    </ul>
    <button type="button" className="sx-next" onClick={onStart}>
      Start the test <GameIcon name="arrow-right" size={18} />
    </button>
  </>
);

const ExamPractice = ({ gameId, title, level, intro, tests, parts }) => {
  const [test, setTest] = useState(null);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState([]);
  const [finished, setFinished] = useState(false);
  const [learning, setLearning] = useState(false);
  const { reward, status, report, reset } = useGameReward(gameId);
  const questions = useMemo(() => (test ? examQuestions(test, parts) : []), [test, parts]);

  const start = (next) => {
    reset();
    setTest(next);
    setIndex(0);
    setResults([]);
    setFinished(false);
    setLearning(true);
  };

  // Phần Speaking không tính vào điểm.
  const score = results.filter((r) => r.correct && r.part !== "speak").length;
  const scored = questions.filter((q) => !q.part.unscored).length;

  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      return;
    }
    setFinished(true);
    report({ correct: score, total: scored });
  };

  const scoreOf = (partId) => results.filter((r) => r.part === partId && r.correct).length;

  let body;
  if (!test) {
    body = (
      <>
        <p className="vocab-game__intro">{intro} <small>({level})</small></p>
        <VoiceTip />
        <div className="vocab-game__units">
          {tests.map((item) => (
            <button key={item.id} type="button" className="vocab-game__unit" onClick={() => start(item)}>
              <span className="vocab-game__unitIcon" aria-hidden="true"><GameIcon name="file-check" size={30} /></span>
              <b>{item.title}</b>
              <small>{item.words.length} words + {examQuestions(item, parts).length} questions</small>
            </button>
          ))}
        </div>
      </>
    );
  } else if (learning) {
    body = (
      <div className="sx-card">
        <header className="sx-head">
          <button type="button" className="sx-back" onClick={() => setTest(null)}>Tests</button>
          <span>{test.title}</span>
        </header>
        <Words words={test.words} art={test.art || {}} onStart={() => setLearning(false)} />
      </div>
    );
  } else if (finished) {
    body = (
      <div className="sx-card sx-card--result">
        <Confetti />
        <h2>{test.title}: {score} / {scored}</h2>
        <ul className="sx-scores">
          {parts.filter((part) => !part.unscored).map((part) => (
            <li key={part.id}><span>{part.title}</span><b>{scoreOf(part.id)} / {test[part.id].length}</b></li>
          ))}
        </ul>
        <RewardSummary reward={reward} status={status} />
        <div className="sx-actions">
          <button type="button" className="sx-next" onClick={() => start(test)}><GameIcon name="replay" size={18} /> Play again</button>
          <button type="button" className="sx-next sx-next--ghost" onClick={() => setTest(null)}>Choose a test</button>
        </div>
      </div>
    );
  } else {
    const item = questions[index];
    const answered = results.length > index;
    body = (
      <div className="sx-card">
        <header className="sx-head">
          <button type="button" className="sx-back" onClick={() => setTest(null)}>Tests</button>
          <span>{test.title} · {index + 1} / {questions.length}</span>
        </header>
        <div className="sx-progress" aria-hidden="true"><i style={{ width: `${(index / questions.length) * 100}%` }} /></div>
        <h2 className="sx-part">{item.part.title}</h2>
        <p className="sx-instruction">{item.part.instruction}</p>
        <Question
          key={`${test.id}-${index}`}
          item={item}
          onResult={(correct) => setResults((list) => [...list, { part: item.part.id, correct }])}
        />
        {answered && (
          <button type="button" className="sx-next" onClick={next}>
            {index + 1 < questions.length ? "Next" : "See my score"} <GameIcon name="arrow-right" size={18} />
          </button>
        )}
      </div>
    );
  }

  return (
    <ArtContext.Provider value={test?.art || {}}>
      <section className={`vocab-game sx${test?.art ? " sx--art" : ""}`} aria-label={title}>
        <h1 className="vocab-game__title">{title}</h1>
        {body}
      </section>
    </ArtContext.Provider>
  );
};

export default ExamPractice;
