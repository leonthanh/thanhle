import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AdminNavbar from "../../shared/components/AdminNavbar";
import GameIcon from "../../shared/components/GameIcon";
import TrackPlayer from "./TrackPlayer";
import { fetchTrack, fetchUnits } from "./shadowingApi";
import { formatTime, trackLabel } from "./shadowingUtils";
import "./ShadowingPage.css";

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

const UnitList = () => {
  const { data: units, failed } = useLoad(fetchUnits, "units");

  return (
    <>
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
      <Status data={units} failed={failed} />
      {units?.length === 0 && (
        <p className="sh-card sh-hint">Chưa có dữ liệu trong thư mục shadowing-data trên máy chủ.</p>
      )}
      <ul className="sh-list">
        {units?.map((unit) => (
          <li key={unit.number}>
            <Link className="sh-card sh-item" to={`/admin/shadowing/unit/${unit.number}`}>
              <span className="sh-badge">{unit.number || <GameIcon name="book" size={20} />}</span>
              <span className="sh-item__text">
                <strong>{unit.title}</strong>
                <small>{unit.tracks.length} track</small>
              </span>
              <GameIcon name="arrow-right" size={20} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};

const UnitTracks = ({ number }) => {
  const { data: units, failed } = useLoad(fetchUnits, "units");
  const unit = units?.find((item) => String(item.number) === number);

  return (
    <>
      <BackLink to="/admin/shadowing">Các unit</BackLink>
      <header className="sh-hero">
        <h1>{unit ? unit.title : "Unit"}</h1>
      </header>
      <Status data={units} failed={failed} />
      <ul className="sh-list">
        {unit?.tracks.map((track) => (
          <li key={track.id}>
            <Link className="sh-card sh-item" to={`/admin/shadowing/track/${track.id}`} state={{ unit: number }}>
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
  const { data: units } = useLoad(fetchUnits, "units");
  const unit = units?.find((item) => item.tracks.some((entry) => entry.id === id));
  const index = unit?.tracks.findIndex((entry) => entry.id === id) ?? -1;
  const previous = unit?.tracks[index - 1];
  const next = unit?.tracks[index + 1];

  return (
    <>
      <BackLink to={unit ? `/admin/shadowing/unit/${unit.number}` : "/admin/shadowing"}>
        {unit ? unit.title : "Các unit"}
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

// Một trang cho cả ba đường dẫn: danh sách unit → track của unit → trang nghe
const ShadowingPage = () => {
  const { unit, trackId } = useParams();

  useEffect(() => {
    document.title = "Shadowing | Mindset 1";
  }, []);

  let content = <UnitList />;
  if (trackId) content = <TrackView id={trackId} />;
  else if (unit) content = <UnitTracks number={unit} />;

  return (
    <>
      <AdminNavbar />
      <main className="sh-page">{content}</main>
    </>
  );
};

export default ShadowingPage;
