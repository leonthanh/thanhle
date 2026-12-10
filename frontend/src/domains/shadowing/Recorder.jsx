import React, { useEffect, useRef, useState } from "react";

// Thu âm giọng đọc của mình để nghe lại. Bản thu chỉ nằm trong bộ nhớ trình duyệt.
const Recorder = () => {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const recorderRef = useRef(null);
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
        setUrl(URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })));
      };
      recorderRef.current = recorder;
      recorder.start();
      setUrl("");
      setRecording(true);
    } catch {
      setError("Chưa dùng được micro. Hãy cho phép trang này dùng micro rồi thử lại.");
    }
  };

  return (
    <div className="sh-recorder">
      <button
        type="button"
        className={`sh-btn sh-btn--record${recording ? " is-recording" : ""}`}
        onClick={recording ? () => recorderRef.current?.stop() : start}
      >
        <span className="sh-recorder__dot" aria-hidden="true" />
        {recording ? "Dừng thu" : "Thu giọng của mình"}
      </button>
      {url && <audio controls src={url} aria-label="Bản thu của mình" />}
      {error && <p className="sh-error" role="alert">{error}</p>}
    </div>
  );
};

export default Recorder;
