import React, { useEffect, useState } from "react";
import AdminNavbar from "../../shared/components/AdminNavbar";
import { clearTracks, loadTracks, replaceTracks } from "./audioStore";
import TrackPlayer from "./TrackPlayer";
import {
  loadTranscripts,
  saveTranscripts,
  sortTracks,
  toTracks,
  transcriptNumber,
} from "./shadowingUtils";
import "./ShadowingPage.css";

const STEPS = [
  "Nghe cả bài 1–2 lần, chưa nói, để hiểu nội dung.",
  "Mở transcript, nghe từng đoạn và để ý chỗ nhấn, chỗ nối âm.",
  "Đọc đuổi: nói theo, chậm hơn người đọc khoảng nửa giây.",
  "Đóng transcript và đọc đuổi lại.",
  "Thu giọng của mình, so với bản gốc, lặp lại đoạn còn khác.",
];

const Transcript = ({ track }) => {
  const [transcripts, setTranscripts] = useState(loadTranscripts);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const text = transcripts[track.name] || "";
  const number = transcriptNumber(track.name);

  const update = (value) => {
    const next = { ...transcripts, [track.name]: value };
    setTranscripts(next);
    setError(saveTranscripts(next) ? "" : "Không lưu được vào trình duyệt, tải lại trang sẽ mất.");
  };

  return (
    <section className="sh-card">
      <button type="button" className="sh-chip" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Đóng transcript" : "Mở transcript"}
      </button>
      {open && (
        <label className="sh-field sh-transcript">
          <span>Transcript{number ? ` ${number} (sách giáo viên)` : ""}</span>
          <textarea
            rows={10}
            value={text}
            onChange={(event) => update(event.target.value)}
            placeholder="Dán lời bài nghe vào đây. Bài tự lưu trong trình duyệt này."
          />
        </label>
      )}
      {error && <p className="sh-error" role="alert">{error}</p>}
    </section>
  );
};

const Picker = ({ onPick }) => {
  const handle = (event) => {
    onPick(event.target.files);
    event.target.value = "";
  };
  return (
    <>
      <label className="sh-field">
        <span>Chọn thư mục file nghe</span>
        <input type="file" webkitdirectory="" multiple onChange={handle} />
      </label>
      <label className="sh-field">
        <span>Hoặc chọn từng file (điện thoại)</span>
        <input type="file" accept="audio/*" multiple onChange={handle} />
      </label>
    </>
  );
};

const ShadowingPage = () => {
  const [tracks, setTracks] = useState(null);
  const [activeId, setActiveId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.title = "Shadowing | Mindset 1";
    let alive = true;
    loadTracks()
      .then((saved) => sortTracks(saved))
      .catch(() => [])
      .then((saved) => {
        if (!alive) return;
        setTracks(saved);
        setActiveId(saved[0]?.id || "");
      });
    return () => { alive = false; };
  }, []);

  const pick = async (files) => {
    const next = toTracks(files);
    if (!next.length) {
      setMessage("Không thấy file âm thanh nào.");
      return;
    }
    setTracks(next);
    setActiveId(next[0].id);
    setMessage("");
    try {
      await replaceTracks(next);
    } catch {
      setMessage("Không lưu được file vào trình duyệt, lần sau cần chọn lại.");
    }
  };

  const forget = async () => {
    if (!window.confirm("Xóa các file nghe đã lưu trong trình duyệt? File trên máy không bị xóa.")) return;
    await clearTracks().catch(() => {});
    setTracks([]);
    setActiveId("");
  };

  const index = tracks?.findIndex((track) => track.id === activeId) ?? -1;
  const active = index >= 0 ? tracks[index] : null;

  return (
    <>
      <AdminNavbar />
      <main className="sh-page">
        <header className="sh-hero">
          <h1>Shadowing</h1>
          <p>Mindset for IELTS 1 · chỉ admin</p>
        </header>

        <details className="sh-card sh-steps">
          <summary>Cách luyện (5 bước)</summary>
          <ol>
            {STEPS.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="sh-hint">Nên đeo tai nghe để bản thu không lẫn tiếng bài nghe.</p>
        </details>

        {message && <p className="sh-card sh-error" role="alert">{message}</p>}

        {tracks?.length === 0 && (
          <section className="sh-card">
            <Picker onPick={pick} />
            <p className="sh-hint">File chỉ lưu trong trình duyệt này, không tải lên máy chủ.</p>
          </section>
        )}

        {active && (
          <>
            <section className="sh-card">
              <div className="sh-row sh-row--end">
                <button
                  type="button"
                  className="sh-chip"
                  aria-label="Track trước"
                  disabled={index === 0}
                  onClick={() => setActiveId(tracks[index - 1].id)}
                >
                  ‹
                </button>
                <label className="sh-field sh-field--grow">
                  <span>Track ({tracks.length})</span>
                  <select value={activeId} onChange={(event) => setActiveId(event.target.value)}>
                    {tracks.map((track) => (
                      <option key={track.id} value={track.id}>{track.name}</option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="sh-chip"
                  aria-label="Track sau"
                  disabled={index === tracks.length - 1}
                  onClick={() => setActiveId(tracks[index + 1].id)}
                >
                  ›
                </button>
              </div>
              <TrackPlayer key={active.id} track={active} />
            </section>

            <Transcript key={active.name} track={active} />

            <details className="sh-card sh-add">
              <summary>Đổi file nghe</summary>
              <Picker onPick={pick} />
              <button type="button" className="sh-chip" onClick={forget}>Xóa file đã lưu</button>
            </details>
          </>
        )}
      </main>
    </>
  );
};

export default ShadowingPage;
