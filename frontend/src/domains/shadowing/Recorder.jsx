import React, { useEffect, useRef, useState } from "react";

// Thu âm giọng đọc của mình để nghe lại. Bản thu chỉ nằm trong bộ nhớ trình duyệt.
const BAD_RECORDING = "Không thu được tiếng. Kiểm tra micro, và mở trang bằng Chrome, Edge hoặc Safari (không dùng trình duyệt trong VS Code).";

const Recorder = ({ sentenceNumber, label, onStart, onPlayOriginal }) => {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const recorderRef = useRef(null);
  const playbackRef = useRef(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    };
  }, []);

  // Giải phóng bản thu cũ khi có bản mới hoặc khi rời câu này
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const start = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError("Trình duyệt này không hỗ trợ thu âm.");
      return;
    }
    onStart?.();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const stopStream = () => stream.getTracks().forEach((track) => track.stop());
      // Đã chuyển câu trong lúc chờ cấp quyền micro
      if (!aliveRef.current) {
        stopStream();
        return;
      }
      const chunks = [];
      const recorder = new window.MediaRecorder(stream);
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => {
        stopStream();
        if (!aliveRef.current) return;
        setRecording(false);
        const blob = new Blob(chunks, { type: recorder.mimeType });
        if (!blob.size) {
          setError(BAD_RECORDING);
          return;
        }
        setUrl(URL.createObjectURL(blob));
      };
      recorderRef.current = recorder;
      recorder.start();
      setUrl("");
      setRecording(true);
    } catch {
      setError("Chưa dùng được micro. Hãy cho phép trang này dùng micro rồi thử lại.");
    }
  };

  // Nghe bản gốc trước, hết câu thì phát bản thu của mình
  const compare = () => {
    const player = playbackRef.current;
    setError("");
    // iPhone chỉ cho phát tiếng khi có chạm tay: "mở khóa" bản thu ngay lúc bấm
    if (player) {
      player.muted = true;
      const unlock = () => {
        player.pause();
        player.muted = false;
      };
      const started = player.play();
      if (started?.then) started.then(unlock, () => { player.muted = false; });
      else unlock();
    }
    onPlayOriginal(() => {
      const mine = playbackRef.current;
      if (!aliveRef.current || !mine) return;
      mine.currentTime = 0;
      mine.muted = false;
      mine.play()?.catch?.((err) => setError(
        err?.name === "NotAllowedError" ? "Bấm ▶ trên bản thu để nghe giọng mình." : BAD_RECORDING,
      ));
    });
  };

  return (
    <div className="sh-recorder">
      <button
        type="button"
        className={`sh-btn sh-btn--record${recording ? " is-recording" : ""}`}
        onClick={recording ? () => recorderRef.current?.stop() : start}
      >
        <span className="sh-recorder__dot" aria-hidden="true" />
        {recording ? "Dừng thu" : label || `Thu câu ${sentenceNumber}`}
      </button>
      {url && (
        <>
          <audio ref={playbackRef} controls src={url} onError={() => setError(BAD_RECORDING)} aria-label="Bản thu của mình" />
          {onPlayOriginal && (
            <button type="button" className="sh-chip" onClick={compare}>Nghe gốc rồi nghe mình</button>
          )}
        </>
      )}
      {error && <p className="sh-error" role="alert">{error}</p>}
    </div>
  );
};

export default Recorder;
