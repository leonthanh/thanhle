import React, { useCallback, useEffect, useRef, useState } from "react";
import GameIcon from "../../shared/components/GameIcon";
import Recorder from "./Recorder";
import Sentence from "./Sentence";
import { fetchAudioUrl } from "./shadowingApi";
import { findActive, formatTime, sentenceRange } from "./shadowingUtils";

const SPEEDS = [0.75, 1];
const REPEAT_GAP_MS = 1000;

// Trang nghe một track. Component cha đổi `key` khi đổi track.
const TrackPlayer = ({ track }) => {
  const { sentences } = track;
  const audioRef = useRef(null);
  const rangeRef = useRef(null); // khoảng đang phát: {start, end, loop, onEnd}
  const timerRef = useRef(null);
  const resumeRef = useRef(null);
  const sentenceRefs = useRef([]);
  const [src, setSrc] = useState("");
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [selected, setSelected] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const [ab, setAb] = useState(null); // null | {a} | {a, b}
  const [hidden, setHidden] = useState(false);
  const [openWord, setOpenWord] = useState(null); // {sentence, word}
  const [translated, setTranslated] = useState(null);

  const loadSrc = useCallback(async () => {
    try {
      setSrc(await fetchAudioUrl(track.id));
      setError("");
    } catch {
      setError("Không tải được file nghe.");
    }
  }, [track.id]);

  useEffect(() => {
    loadSrc();
    return () => clearTimeout(timerRef.current);
  }, [loadSrc]);

  // Vé nghe có hạn: lỗi giữa chừng thì xin vé mới một lần rồi giữ nguyên vị trí
  const handleAudioError = () => {
    if (resumeRef.current !== null) {
      setError("Không phát được file nghe.");
      return;
    }
    resumeRef.current = audioRef.current?.currentTime || 0;
    loadSrc();
  };

  const handleLoaded = () => {
    const audio = audioRef.current;
    audio.playbackRate = speed;
    if (resumeRef.current !== null) audio.currentTime = resumeRef.current;
    resumeRef.current = null;
  };

  const play = () => audioRef.current?.play()?.catch?.(() => {});

  const stopRange = () => {
    clearTimeout(timerRef.current);
    rangeRef.current = null;
  };

  const playRange = useCallback((range) => {
    const audio = audioRef.current;
    if (!audio) return;
    clearTimeout(timerRef.current);
    rangeRef.current = range;
    audio.currentTime = range.start;
    setTime(range.start);
    audio.play()?.catch?.(() => {});
  }, []);

  // Cập nhật theo từng khung hình để chữ chạy mượt và dừng đúng cuối câu
  const tick = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setTime(audio.currentTime);
    const range = rangeRef.current;
    if (!range || audio.paused || audio.currentTime < range.end) return;
    rangeRef.current = null;
    audio.pause();
    if (range.loop) timerRef.current = setTimeout(() => playRange(range), REPEAT_GAP_MS);
    else range.onEnd?.();
  }, [playRange]);

  useEffect(() => {
    if (!playing) return undefined;
    let frame;
    const loop = () => {
      tick();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [playing, tick]);

  const active = findActive(sentences, time);

  // Tự cuộn theo câu đang đọc
  useEffect(() => {
    if (!playing || active.sentence < 0) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    sentenceRefs.current[active.sentence]?.scrollIntoView?.({ block: "center", behavior: reduced ? "auto" : "smooth" });
  }, [active.sentence, playing]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    clearTimeout(timerRef.current);
    if (audio.paused) play();
    else audio.pause();
  };

  const seek = (value) => {
    stopRange();
    audioRef.current.currentTime = value;
    setTime(value);
  };

  const changeSpeed = (value) => {
    setSpeed(value);
    if (audioRef.current) audioRef.current.playbackRate = value;
  };

  const playSentence = (index) => {
    setSelected(index);
    // Đang chọn A-B: chạm ▶ lần một là câu A, lần hai là câu B
    if (ab && ab.b === undefined) {
      if (ab.a === null) {
        setAb({ a: index });
        playRange(sentenceRange(sentences, index));
      } else {
        const range = sentenceRange(sentences, ab.a, index);
        setAb({ a: range.first, b: range.last });
        playRange({ ...range, loop: true });
      }
      return;
    }
    setAb(null);
    playRange({ ...sentenceRange(sentences, index), loop: repeat });
  };

  const toggleRepeat = () => {
    setRepeat(!repeat);
    setAb(null);
    clearTimeout(timerRef.current);
    if (!repeat) playRange({ ...sentenceRange(sentences, selected), loop: true });
    else if (rangeRef.current) rangeRef.current = { ...rangeRef.current, loop: false };
  };

  const toggleAb = () => {
    setRepeat(false);
    stopRange();
    if (ab) setAb(null);
    else {
      audioRef.current?.pause();
      setAb({ a: null });
    }
  };

  const tapWord = (sentence, word) => {
    setTranslated(null);
    setOpenWord(openWord?.sentence === sentence && openWord.word === word ? null : { sentence, word });
    stopRange();
    audioRef.current?.pause();
  };

  const holdSentence = (index) => {
    setOpenWord(null);
    setTranslated(translated === index ? null : index);
  };

  let abHint = "";
  if (ab && ab.b === undefined) abHint = ab.a === null ? "Chạm ▶ ở câu bắt đầu (A)." : "Chạm ▶ ở câu kết thúc (B).";
  else if (ab) abHint = `Đang lặp câu ${ab.a + 1}–${ab.b + 1}.`;

  const duration = track.duration || 0;

  return (
    <>
      <audio
        ref={audioRef}
        src={src || undefined}
        preload="auto"
        onLoadedMetadata={handleLoaded}
        onError={src ? handleAudioError : undefined}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={tick}
        aria-label="File nghe"
      />
      {error && <p className="sh-card sh-error" role="alert">{error}</p>}

      {sentences.length > 0 && (
        <section className="sh-card">
          <div className="sh-row sh-row--top">
            <button type="button" className="sh-chip" aria-pressed={hidden} onClick={() => setHidden(!hidden)}>
              {hidden ? "Hiện transcript" : "Ẩn transcript"}
            </button>
          </div>
          {hidden ? (
            <p className="sh-hint">Transcript đang ẩn. Câu đang chọn: {selected + 1}/{sentences.length}.</p>
          ) : (
            <>
              <p className="sh-hint">Chạm từ để xem nghĩa · giữ câu để xem bản dịch. Bản chép lời do máy tạo, có thể sai.</p>
              <ol className="sh-transcript">
                {sentences.map((sentence, index) => (
                  <Sentence
                    key={sentence.start}
                    ref={(node) => { sentenceRefs.current[index] = node; }}
                    sentence={sentence}
                    index={index}
                    isActive={active.sentence === index}
                    activeWord={active.sentence === index ? active.word : -1}
                    isSelected={Boolean(ab) && ab.a !== null && index >= ab.a && index <= (ab.b ?? ab.a)}
                    openWord={openWord?.sentence === index ? openWord.word : null}
                    showTranslation={translated === index}
                    onPlay={playSentence}
                    onWord={tapWord}
                    onHold={holdSentence}
                  />
                ))}
              </ol>
            </>
          )}
        </section>
      )}

      <div className="sh-bar">
        <div className="sh-bar__seek">
          <span>{formatTime(time)}</span>
          <input
            type="range"
            min="0"
            max={duration}
            step="0.1"
            value={Math.min(time, duration)}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Vị trí nghe"
          />
          <span>{formatTime(duration)}</span>
        </div>
        <div className="sh-bar__buttons">
          <button type="button" className="sh-btn sh-btn--primary sh-btn--play" onClick={toggle} disabled={!src}>
            {playing ? "Dừng" : <><GameIcon name="play" size={18} /> Phát</>}
          </button>
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              className={`sh-chip${speed === value ? " is-active" : ""}`}
              aria-pressed={speed === value}
              onClick={() => changeSpeed(value)}
            >
              {value}×
            </button>
          ))}
          <button type="button" className={`sh-chip${repeat ? " is-active" : ""}`} aria-pressed={repeat} onClick={toggleRepeat}>
            Lặp câu
          </button>
          <button type="button" className={`sh-chip${ab ? " is-active" : ""}`} aria-pressed={Boolean(ab)} onClick={toggleAb}>
            A-B
          </button>
          <Recorder
            key={selected}
            sentenceNumber={selected + 1}
            onStart={() => {
              stopRange();
              audioRef.current?.pause();
            }}
            onPlayOriginal={(onEnd) => playRange({ ...sentenceRange(sentences, selected), onEnd })}
          />
        </div>
        {abHint && <p className="sh-hint" role="status">{abHint}</p>}
      </div>
    </>
  );
};

export default TrackPlayer;
