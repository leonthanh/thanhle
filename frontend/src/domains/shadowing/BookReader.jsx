// "Sách mini" trên điện thoại: mỗi màn hình một trang sách, nhớ trang đang đọc.
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import GameIcon from "../../shared/components/GameIcon";
import { loadReadingPage, saveReading } from "./lessonStore";
import { fetchAudioUrl, fetchPageBlob } from "./shadowingApi";
import { trackLabel } from "./shadowingUtils";
import "./Reader.css";

const SWIPE_PX = 60;

const PageImage = ({ book, page, alt }) => {
  const [state, setState] = useState({});
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    let alive = true;
    let url;
    fetchPageBlob(book, page).then(
      (blob) => {
        if (!alive) return;
        url = URL.createObjectURL(blob);
        setState({ url });
      },
      () => alive && setState({ failed: true }),
    );
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [book, page]);

  if (state.failed) return <p className="sh-card sh-error" role="alert">Không tải được trang này. Kiểm tra mạng rồi thử lại.</p>;
  if (!state.url) return <p className="rd-loading" role="status">Đang tải trang…</p>;
  return (
    <div className={`rd-sheet${zoom ? " rd-sheet--zoom" : ""}`}>
      <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? "Thu nhỏ trang" : "Phóng to trang"}>
        <img src={state.url} alt={alt} />
      </button>
    </div>
  );
};

const TrackAudio = ({ id }) => {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  const open = () => fetchAudioUrl(id).then(setUrl, () => setFailed(true));

  return (
    <div className="rd-audio">
      {url ? (
        <audio controls autoPlay src={url} aria-label={trackLabel(id)} />
      ) : (
        <button type="button" className="rd-btn" onClick={open}>
          <GameIcon name="play" size={16} /> Nghe {trackLabel(id)}
        </button>
      )}
      <Link className="rd-more" to={`/admin/shadowing/track/${id}`}>Lời và nghĩa</Link>
      {failed && <span role="alert">Không mở được audio.</span>}
    </div>
  );
};

const BookReader = ({ lesson, unitPath }) => {
  const { pages, book, answers = [] } = lesson;
  const clamp = (value) => Math.min(Math.max(value, 0), pages.length - 1);
  const [index, setIndex] = useState(() => clamp(loadReadingPage(lesson.id)));
  const [panel, setPanel] = useState(null); // "toc" | "answers" | null
  const top = useRef(null);
  const touch = useRef(null);
  const current = pages[index];

  useEffect(() => {
    saveReading(lesson, index);
  }, [lesson, index]);

  const go = (value) => {
    setIndex(clamp(value));
    setPanel(null);
    top.current?.scrollIntoView?.({ block: "start" });
  };

  // Vuốt ngang để lật trang; đang phóng to thì để yên cho kéo xem
  const startSwipe = (event) => {
    const zoomed = event.target.closest(".rd-sheet--zoom");
    const point = event.touches.length === 1 && !zoomed ? event.touches[0] : null;
    touch.current = point && { x: point.clientX, y: point.clientY };
  };
  const endSwipe = (event) => {
    if (!touch.current) return;
    const dx = event.changedTouches[0].clientX - touch.current.x;
    const dy = event.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 2) go(index + (dx < 0 ? 1 : -1));
  };

  const toggle = (name) => setPanel(panel === name ? null : name);

  // Trên máy tính: lật trang bằng phím mũi tên
  useEffect(() => {
    const flip = (event) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target.closest?.("audio, input, textarea, .rd-sheet--zoom")) return;
      go(index + step);
    };
    window.addEventListener("keydown", flip);
    return () => window.removeEventListener("keydown", flip);
  });

  const reading = panel !== "answers";

  // Điện thoại: một cột, thanh nút ở đáy. Máy tính: trang sách bên trái, bảng điều khiển bên phải.
  return (
    <div className="rd" ref={top}>
      <aside className="rd-side">
        <div className="rd-head">
          <strong>{current.title}</strong>
          <span>Trang {index + 1}/{pages.length}</span>
          <div className="rd-progress" aria-hidden="true">
            <span style={{ width: `${((index + 1) / pages.length) * 100}%` }} />
          </div>
        </div>

        <nav className="rd-bar" aria-label="Lật trang">
          <button type="button" className="rd-btn rd-btn--prev" onClick={() => go(index - 1)} disabled={index === 0}>‹ Trước</button>
          <button type="button" className="rd-btn rd-btn--light rd-btn--toc" aria-pressed={panel === "toc"} onClick={() => toggle("toc")}>Mục lục</button>
          {answers.length > 0 && (
            <button type="button" className="rd-btn rd-btn--light rd-btn--answers" aria-pressed={panel === "answers"} onClick={() => toggle("answers")}>Đáp án</button>
          )}
          <button type="button" className="rd-btn rd-btn--next" onClick={() => go(index + 1)} disabled={index === pages.length - 1}>Sau ›</button>
        </nav>

        {reading && current.tracks && (
          <div className="rd-tracks">
            {current.tracks.map((id) => <TrackAudio key={`${current.page}-${id}`} id={id} />)}
          </div>
        )}

        <ol className={`sh-card rd-toc${panel === "toc" ? " rd-toc--open" : ""}`} aria-label="Mục lục">
          {pages.map((page, i) => (
            <li key={page.page}>
              <button type="button" aria-current={i === index ? "page" : undefined} onClick={() => go(i)}>
                <span>{i + 1}</span> {page.title}
              </button>
            </li>
          ))}
        </ol>

        {reading && current.notes && (
          <details className="sh-card rd-notes" open>
            <summary>Ghi chú tiếng Việt</summary>
            <ul>
              {current.notes.map((note) => <li key={note}>{note}</li>)}
            </ul>
            <small>Ghi chú do AI soạn, chưa kiểm tra.</small>
          </details>
        )}

        <Link className="rd-unitlink" to={unitPath}>
          <GameIcon name="play" size={16} /> Bài nghe và bài luyện của unit
        </Link>
      </aside>

      <div className="rd-main" onTouchStart={startSwipe} onTouchEnd={endSwipe}>
        {reading ? (
          <PageImage key={current.page} book={book} page={current.page} alt={`Trang ${index + 1}: ${current.title}`} />
        ) : (
          <>
            <p className="rd-hint">Đáp án trong sách. Tìm mục Unit {lesson.unit}.</p>
            {answers.map((page) => <PageImage key={page} book={book} page={page} alt="Trang đáp án" />)}
          </>
        )}
      </div>
    </div>
  );
};

export default BookReader;
