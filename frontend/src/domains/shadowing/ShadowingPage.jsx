import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AdminNavbar from "../../shared/components/AdminNavbar";
import GameIcon from "../../shared/components/GameIcon";
import BookReader from "./BookReader";
import LessonPlayer from "./LessonPlayer";
import { loadLastReading, loadReadingPage } from "./lessonStore";
import TrackPlayer from "./TrackPlayer";
import { fetchBooks, fetchLesson, fetchTrack } from "./shadowingApi";
import { formatTime, trackLabel } from "./shadowingUtils";
// Dùng lại kiểu card của trang Games
import "../games/pages/GamesPage.css";
import "./ShadowingPage.css";
import "./Lesson.css";
import "./Dark.css";

// `id` phải khớp BOOKS ở backend/routes/shadowing.js
const BOOKS = [
  { id: "foundation", title: "Mindset Foundation", level: "Foundation", icon: "sprout", accent: "teal" },
  { id: "mindset1", title: "Mindset for IELTS 1", level: "Level 1", icon: "notebook", accent: "violet" },
  { id: "mindset2", title: "Mindset for IELTS 2", level: "Level 2", icon: "rocket", accent: "amber" },
  { id: "mindset3", title: "Mindset for IELTS 3", level: "Level 3", icon: "crown", accent: "rose" },
];

// Icon line theo chủ đề unit (đoán từ tên unit, không khớp thì dùng icon sách)
const UNIT_ICONS = [
  [/leisure|hobb/i, "ball"], [/transport/i, "train"], [/relationship/i, "users"], [/place|building/i, "building"],
  [/education|employment/i, "graduation"], [/job|work/i, "briefcase"], [/food/i, "utensils"],
  [/consumer|shop/i, "bag"], [/fame|media/i, "film"], [/natur|animal/i, "paw"],
  [/daily/i, "clock"], [/house|home/i, "home"], [/travel|holiday/i, "plane"],
  [/health|medic/i, "heart"], [/language/i, "globe"],
  [/science|techno/i, "bulb"],
];
const unitIcon = (title = "") => UNIT_ICONS.find(([pattern]) => pattern.test(title))?.[1] || "book";

const bookPath = (bookId) => `/admin/shadowing/book/${bookId}`;
const lessonPath = (lessonId) => `/admin/shadowing/lesson/${lessonId}`;
const readerOf = (unit) => unit.lessons?.find((lesson) => lesson.kind === "reader");
const countTracks = (units) => units.reduce((total, unit) => total + unit.tracks.length, 0);
const countLessons = (units) => units.reduce((total, unit) => total + (unit.lessons?.length || 0), 0);

const STEPS = [
  "Nghe cả bài 1–2 lần, chưa nói, để hiểu nội dung.",
  "Mở transcript, nghe từng câu và để ý chỗ nhấn, chỗ nối âm.",
  "Đọc đuổi: nói theo, chậm hơn người đọc khoảng nửa giây.",
  "Ẩn transcript và đọc đuổi lại.",
  "Thu giọng của mình, nghe xen kẽ với bản gốc, lặp lại câu còn khác.",
];

// Tải dữ liệu theo `key`, trả về { data, failed }
const useLoad = (load, key) => {
  const [state, setState] = useState({ key: null });
  useEffect(() => {
    let alive = true;
    load().then(
      (data) => alive && setState({ key, data }),
      () => alive && setState({ key, failed: true }),
    );
    return () => { alive = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return state.key === key ? state : {};
};

const Status = ({ data, failed }) => {
  if (failed) {
    return <p className="sh-card sh-error" role="alert">Không tải được dữ liệu. Kiểm tra máy chủ rồi tải lại trang.</p>;
  }
  return data ? null : <p className="sh-card sh-hint" role="status">Đang tải…</p>;
};

const BackLink = ({ to, children }) => (
  <Link className="sh-back" to={to}>
    <GameIcon name="arrow-right" size={16} className="sh-flip" /> {children}
  </Link>
);

const BookCard = ({ book, units }) => {
  const tracks = countTracks(units);
  // Sách chưa có track nghe nhưng đã có bài luyện/sách mini vẫn phải mở được
  const ready = tracks > 0 || countLessons(units) > 0;
  const content = (
    <>
      <div className={`game-card__imageWrap game-card__imageWrap--${book.accent}`}>
        <div className="game-card__placeholder">
          <span className="game-card__shape game-card__shape--a" aria-hidden="true" />
          <span className="game-card__shape game-card__shape--b" aria-hidden="true" />
          <span className="game-card__shape game-card__shape--c" aria-hidden="true" />
          <span className="game-card__badge" aria-hidden="true"><GameIcon name={book.icon} size={40} /></span>
          <span className="game-card__caption">{book.level}</span>
        </div>
      </div>
      <div className="game-card__content">
        <div className="game-card__titleRow">
          <h2 className="sh-book__title">{book.title}</h2>
          {ready && (
            <span className="game-card__arrow" aria-hidden="true"><GameIcon name="arrow-up-right" size={18} /></span>
          )}
        </div>
        <div className="game-card__meta">
          <span className="game-card__metaItem">
            {ready ? `${units.filter((unit) => unit.number).length} unit${tracks > 0 ? ` · ${tracks} track` : ""}` : "Sắp có"}
          </span>
        </div>
      </div>
    </>
  );

  return (
    <article className={`game-card${ready ? "" : " sh-book--empty"}`}>
      {ready
        ? <Link className="game-card__link" to={bookPath(book.id)}>{content}</Link>
        : <div className="game-card__link">{content}</div>}
    </article>
  );
};

// Mở thẳng trang sách đang đọc dở
const ContinueReading = () => {
  const last = loadLastReading();
  if (!last) return null;
  return (
    <Link className="sh-card sh-item ls-link" to={lessonPath(last.id)}>
      <span className="sh-badge"><GameIcon name="book" size={20} /></span>
      <span className="sh-item__text">
        <strong>Học tiếp</strong>
        <small>{BOOKS.find((book) => book.id === last.book)?.title} · Unit {last.unit} · trang {last.index + 1}</small>
      </span>
      <GameIcon name="arrow-right" size={20} />
    </Link>
  );
};

const BookList = () => {
  const { data: books, failed } = useLoad(fetchBooks, "books");

  return (
    <>
      <header className="sh-hero">
        <h1>Shadowing</h1>
        <p>Chọn sách · chỉ admin</p>
      </header>
      <ContinueReading />
      <details className="sh-card sh-steps">
        <summary>Cách luyện (5 bước)</summary>
        <ol>
          {STEPS.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <p className="sh-hint">Nên đeo tai nghe để bản thu không lẫn tiếng bài nghe.</p>
      </details>
      <Status data={books} failed={failed} />
      {books && (
        <div className="games-grid sh-books">
          {BOOKS.map((book) => (
            <BookCard key={book.id} book={book} units={books.find((item) => item.id === book.id)?.units || []} />
          ))}
        </div>
      )}
    </>
  );
};

// Unit có sách: bấm là đọc tiếp, nút bên cạnh mở bài nghe và bài luyện
const UnitRow = ({ bookId, unit }) => {
  const reader = readerOf(unit);
  const unitPath = `${bookPath(bookId)}/unit/${unit.number}`;
  const exercises = (unit.lessons?.length || 0) - (reader ? 1 : 0);

  return (
    <li className={reader ? "sh-unitrow" : undefined}>
      <Link className="sh-card sh-item" to={reader ? lessonPath(reader.id) : unitPath}>
        <span className="sh-badge" aria-hidden="true"><GameIcon name={unit.number ? unitIcon(unit.title) : "book"} size={24} /></span>
        <span className="sh-item__text">
          {unit.number > 0 && <span className="sh-unitno">Unit {unit.number}</span>}
          <strong>{unit.title}</strong>
          <small>
            {reader && `Trang ${Math.min(loadReadingPage(reader.id) + 1, reader.pages)}/${reader.pages} · `}
            {unit.tracks.length} track
            {exercises > 0 && ` · ${exercises} bài luyện`}
          </small>
        </span>
        {!reader && <GameIcon name="arrow-right" size={20} />}
      </Link>
      {reader && (
        <Link className="sh-card sh-unitrow__more" to={unitPath} aria-label={`Bài nghe và bài luyện: ${unit.title}`}>
          <GameIcon name="play" size={18} />
        </Link>
      )}
    </li>
  );
};

const UnitList = ({ bookId }) => {
  const { data: books, failed } = useLoad(fetchBooks, "books");
  const units = books && (books.find((item) => item.id === bookId)?.units || []);

  return (
    <>
      <BackLink to="/admin/shadowing">Chọn sách</BackLink>
      <header className="sh-hero">
        <h1>{BOOKS.find((book) => book.id === bookId)?.title || "Sách"}</h1>
      </header>
      <Status data={books} failed={failed} />
      {units?.length === 0 && (
        <p className="sh-card sh-hint">Chưa có dữ liệu cho sách này trong thư mục shadowing-data trên máy chủ.</p>
      )}
      <ul className="sh-list sh-units">
        {units?.map((unit) => <UnitRow key={unit.number} bookId={bookId} unit={unit} />)}
      </ul>
    </>
  );
};

const UnitTracks = ({ bookId, number }) => {
  const { data: books, failed } = useLoad(fetchBooks, "books");
  const unit = books?.find((item) => item.id === bookId)?.units.find((item) => String(item.number) === number);

  return (
    <>
      <BackLink to={bookPath(bookId)}>Các unit</BackLink>
      <header className="sh-hero">
        <h1>{unit ? unit.title : "Unit"}</h1>
      </header>
      <Status data={books} failed={failed} />
      <ul className="sh-list">
        {unit?.lessons?.map((lesson) => (
          <li key={lesson.id}>
            <Link className="sh-card sh-item ls-link" to={lessonPath(lesson.id)}>
              <span className="sh-badge"><GameIcon name={lesson.kind === "reader" ? "book" : "pencil"} size={18} /></span>
              <span className="sh-item__text">
                <strong>{lesson.title}</strong>
                <small>{lesson.kind === "reader" ? `${lesson.pages} trang` : "Bài luyện"}</small>
              </span>
              <GameIcon name="arrow-right" size={20} />
            </Link>
          </li>
        ))}
        {unit?.tracks.map((track) => (
          <li key={track.id}>
            <Link className="sh-card sh-item" to={`/admin/shadowing/track/${track.id}`}>
              <span className="sh-badge"><GameIcon name="play" size={18} /></span>
              <span className="sh-item__text">
                <strong>{trackLabel(track.id)} · {formatTime(track.duration)}</strong>
                <small className="sh-item__preview">{track.preview}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};

const TrackView = ({ id }) => {
  const { data: track, failed } = useLoad(() => fetchTrack(id), id);
  const { data: books } = useLoad(fetchBooks, "books");
  const hasTrack = (unit) => unit.tracks.some((entry) => entry.id === id);
  const book = books?.find((item) => item.units.some(hasTrack));
  const unit = book?.units.find(hasTrack);
  const index = unit?.tracks.findIndex((entry) => entry.id === id) ?? -1;
  const previous = unit?.tracks[index - 1];
  const next = unit?.tracks[index + 1];

  return (
    <>
      <BackLink to={unit ? `${bookPath(book.id)}/unit/${unit.number}` : "/admin/shadowing"}>
        {unit ? unit.title : "Chọn sách"}
      </BackLink>
      <div className="sh-trackhead">
        {previous && <Link className="sh-chip" to={`/admin/shadowing/track/${previous.id}`} aria-label="Track trước">‹</Link>}
        <h1>{trackLabel(id)}</h1>
        {next && <Link className="sh-chip" to={`/admin/shadowing/track/${next.id}`} aria-label="Track sau">›</Link>}
      </div>
      <Status data={track} failed={failed} />
      {track && <TrackPlayer key={track.id} track={track} />}
    </>
  );
};

const LessonView = ({ id }) => {
  const { data: lesson, failed } = useLoad(() => fetchLesson(id), id);
  const isReader = lesson?.kind === "reader";
  const unitPath = lesson ? `${bookPath(lesson.book)}/unit/${lesson.unit}` : "/admin/shadowing";

  return (
    <>
      <BackLink to={isReader ? bookPath(lesson.book) : unitPath}>
        {!lesson ? "Chọn sách" : isReader ? "Các unit" : `Unit ${lesson.unit}`}
      </BackLink>
      <header className={`sh-hero${isReader ? " sh-hero--small" : ""}`}>
        <h1>{isReader ? `Unit ${lesson.unit} · ${lesson.unitTitle}` : lesson?.title || "Bài luyện"}</h1>
      </header>
      <Status data={lesson} failed={failed} />
      {isReader && <BookReader key={lesson.id} lesson={lesson} unitPath={unitPath} />}
      {lesson && !isReader && <LessonPlayer key={lesson.id} lesson={lesson} />}
    </>
  );
};

// Một trang cho mọi đường dẫn: sách → unit → track hoặc bài luyện
const ShadowingPage = () => {
  const { book, unit, trackId, lessonId } = useParams();

  useEffect(() => {
    document.title = "Shadowing | Mindset";
  }, []);

  let content = <BookList />;
  if (trackId) content = <TrackView id={trackId} />;
  else if (unit) content = <UnitTracks bookId={book} number={unit} />;
  else if (book) content = <UnitList bookId={book} />;
  else if (lessonId) content = <LessonView id={lessonId} />;

  return (
    <>
      <AdminNavbar />
      <main className="sh-page">{content}</main>
    </>
  );
};

export default ShadowingPage;
