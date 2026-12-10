import React, { useCallback, useEffect, useRef, useState } from "react";
import GameIcon from "../../shared/components/GameIcon";
import Recorder from "./Recorder";
import { segmentBlob } from "./segmentAudio";
import { formatTime } from "./shadowingUtils";

const SPEEDS = [0.7, 0.85, 1];
// Khoảng ngừng tối thiểu để cắt: càng nhỏ thì đoạn càng ngắn
const LENGTHS = [
  { id: "short", label: "Đoạn ngắn", pause: 0.25 },
  { id: "medium", label: "Vừa", pause: 0.45 },
  { id: "long", label: "Dài", pause: 0.8 },
];
const REPEAT_GAP_MS = 1200;

// Phát một track: nghe từng đoạn, lặp, chỉnh tốc độ, thu giọng mình.
// Component cha đổi `key` khi đổi track.
const TrackPlayer = ({ track }) => {
  const audioRef = useRef(null);
  const activeRef = useRef(null); // đoạn đang phát
  const repeatTimerRef = useRef(null);
  const [url, setUrl] = useState("");
  const [speed, setSpeed] = useState(1);
  const [length, setLength] = useState(LENGTHS[1]);
  const [segments, setSegments] = useState(null);
  const [index, setIndex] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const repeatRef = useRef(repeat);
  repeatRef.current = repeat;

  const stopSegment = useCallback(() => {
    activeRef.current = null;
    clearTimeout(repeatTimerRef.current);
  }, []);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(track.blob);
    setUrl(objectUrl);
    return () => {
      stopSegment();
      URL.revokeObjectURL(objectUrl);
    };
  }, [track, stopSegment]);

  useEffect(() => {
    let alive = true;
    stopSegment();
    setSegments(null);
    setIndex(0);
    segmentBlob(track.blob, length.pause).then((result) => {
      if (alive) setSegments(result);
    });
    return () => { alive = false; };
  }, [track, length, stopSegment]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed, url]);

  const playSegment = useCallback((segment) => {
    const audio = audioRef.current;
    if (!audio || !segment) return;
    clearTimeout(repeatTimerRef.current);
    activeRef.current = segment;
    audio.currentTime = segment.start;
    audio.play()?.catch?.(() => {});
  }, []);

  // `timeupdate` quá thưa nên tự kiểm tra mỗi 50 ms để dừng đúng cuối đoạn
  useEffect(() => {
    const timer = setInterval(() => {
      const audio = audioRef.current;
      const segment = activeRef.current;
      if (!audio || !segment || audio.paused || audio.currentTime < segment.end) return;
      // Người dùng đã tự tua đi chỗ khác thì thôi
      const jumped = audio.currentTime > segment.end + 1;
      activeRef.current = null;
      if (jumped) return;
      audio.pause();
      if (repeatRef.current) {
        repeatTimerRef.current = setTimeout(() => playSegment(segment), REPEAT_GAP_MS);
      }
    }, 50);
    return () => clearInterval(timer);
  }, [playSegment]);

  const go = (next) => {
    setIndex(next);
    playSegment(segments[next]);
  };

  const total = segments?.length || 0;
  const current = total ? segments[index] : null;

  return (
    <div className="sh-player">
      <audio
        ref={audioRef}
        controls
        src={url || undefined}
        onLoadedMetadata={() => { audioRef.current.playbackRate = speed; }}
        aria-label={`File nghe ${track.name}`}
      />

      <div className="sh-row">
        {SPEEDS.map((value) => (
          <button
            key={value}
            type="button"
            className={`sh-chip${speed === value ? " is-active" : ""}`}
            aria-pressed={speed === value}
            onClick={() => setSpeed(value)}
          >
            {value}×
          </button>
        ))}
      </div>

      {segments === null && <p className="sh-hint" role="status">Đang cắt đoạn…</p>}
      {segments?.length === 0 && <p className="sh-hint">Không cắt đoạn được, hãy dùng thanh phát ở trên.</p>}
      {current && (
        <>
          <p className="sh-count">
            Đoạn {index + 1}/{total} · {formatTime(current.start)}
          </p>
          <div className="sh-row">
            <button type="button" className="sh-btn" onClick={() => go(index - 1)} disabled={index === 0}>
              <GameIcon name="arrow-right" size={18} className="sh-flip" /> Trước
            </button>
            <button type="button" className="sh-btn sh-btn--primary" onClick={() => playSegment(current)}>
              <GameIcon name="play" size={18} /> Nghe đoạn
            </button>
            <button type="button" className="sh-btn" onClick={() => go(index + 1)} disabled={index === total - 1}>
              Sau <GameIcon name="arrow-right" size={18} />
            </button>
          </div>
        </>
      )}

      <div className="sh-row">
        {LENGTHS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`sh-chip${length.id === option.id ? " is-active" : ""}`}
            aria-pressed={length.id === option.id}
            onClick={() => setLength(option)}
          >
            {option.label}
          </button>
        ))}
        <button
          type="button"
          className={`sh-chip${repeat ? " is-active" : ""}`}
          aria-pressed={repeat}
          onClick={() => {
            if (repeat) clearTimeout(repeatTimerRef.current);
            setRepeat(!repeat);
          }}
        >
          Lặp đoạn
        </button>
      </div>

      <Recorder key={index} />
    </div>
  );
};

export default TrackPlayer;
