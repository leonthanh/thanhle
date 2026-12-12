// Shadowing: chỉ admin. Audio và transcript (có bản quyền) nằm trong thư mục riêng,
// ngoài repo và ngoài thư mục domain, nên chỉ lấy được qua các route này.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');

const { requireAuth, requireRole } = require('../middlewares/auth');
const { AppError } = require('../utils/AppError');

const router = express.Router();

const TICKET_TTL_SECONDS = 3 * 60 * 60;
const TRACK_ID = /^[A-Za-z0-9_-]+$/;
// Khóa riêng cho vé nghe, để vé không bao giờ dùng được như token đăng nhập
const TICKET_KEY = () => `shadowing-audio:${process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'dev-secret-change-me'}`;

// Mặc định: thư mục `shadowing-data` nằm cạnh thư mục chứa cả dự án
const dataDir = () => process.env.SHADOWING_DIR || path.resolve(__dirname, '..', '..', '..', 'shadowing-data');

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
};

const requireTrackId = (id) => {
  if (!TRACK_ID.test(String(id))) throw AppError.notFound('Track not found');
  return id;
};

const loadTrack = (id) => {
  const track = readJson(path.join(dataDir(), 'tracks', `${requireTrackId(id)}.json`));
  if (!track) throw AppError.notFound('Track not found');
  return track;
};

const listTrackIds = () => {
  try {
    return fs.readdirSync(path.join(dataDir(), 'tracks'))
      .filter((name) => name.endsWith('.json'))
      .map((name) => name.slice(0, -5))
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
};

// Bài luyện (soạn từ sách, có bản quyền) nằm trong `lessons/` cạnh dữ liệu shadowing
const listLessons = () => {
  const dir = path.join(dataDir(), 'lessons');
  try {
    return fs.readdirSync(dir)
      .filter((name) => name.endsWith('.json'))
      .sort()
      .map((name) => readJson(path.join(dir, name)))
      .map(({ id, book, unit, title, kind, pages }) => ({ id, book, unit, title, kind, pages: pages?.length }));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
};

const signTicket = (id, expires) =>
  crypto.createHmac('sha256', TICKET_KEY()).update(`${id}:${expires}`).digest('base64url');

const isValidTicket = (id, ticket) => {
  const [expires, signature] = String(ticket || '').split('.');
  if (!signature || !(Number(expires) > Date.now() / 1000)) return false;
  const expected = Buffer.from(signTicket(id, expires));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
};

// Mỗi sách một file danh sách unit; track thuộc sách nào nhận theo tên file MP3 gốc.
// Mindset 1 vẫn dùng units.json và nhận cả các track không khớp sách nào khác.
const BOOKS = [
  { id: 'foundation', file: 'units-foundation.json', pattern: /^MindsetIELTS_Foundation_/ },
  { id: 'mindset1', file: 'units.json' },
  { id: 'mindset2', file: 'units-mindset2.json', pattern: /^Mindset_L2_/ },
  { id: 'mindset3', file: 'units-mindset3.json', pattern: /^MindsetIELTS_L3_/ },
];

const bookIdOf = (trackId) => BOOKS.find((book) => book.pattern?.test(trackId))?.id || 'mindset1';

const adminOnly = [requireAuth, requireRole('admin')];

router.get('/books', adminOnly, (_req, res) => {
  const summaries = new Map(listTrackIds().map((id) => {
    const track = loadTrack(id);
    return [id, {
      id,
      duration: track.duration,
      preview: track.sentences?.slice(0, 3).map((sentence) => sentence.text).join(' ') || '',
    }];
  }));

  const lessons = listLessons();
  const books = BOOKS.map(({ id, file }) => {
    const manifest = readJson(path.join(dataDir(), file));
    const units = (manifest?.units || []).map((unit) => ({
      number: unit.number,
      title: unit.title,
      tracks: unit.tracks.filter((trackId) => summaries.has(trackId)).map((trackId) => summaries.get(trackId)),
      lessons: lessons
        .filter((lesson) => lesson.book === id && lesson.unit === unit.number)
        .map(({ id: lessonId, title, kind, pages }) => ({ id: lessonId, title, kind, pages })),
    }));
    const listed = new Set(units.flatMap((unit) => unit.tracks.map((track) => track.id)));
    const others = [...summaries.values()].filter((track) => bookIdOf(track.id) === id && !listed.has(track.id));
    if (others.length) units.push({ number: 0, title: 'Khác', tracks: others });
    return { id, units };
  });

  res.json({ books });
});

router.get('/lessons/:id', adminOnly, (req, res) => {
  const lesson = readJson(path.join(dataDir(), 'lessons', `${requireTrackId(req.params.id)}.json`));
  if (!lesson) throw AppError.notFound('Lesson not found');
  res.json(lesson);
});

// Trang sách (ảnh) cho trình đọc: pages/<sách>/<số trang>.jpg
router.get('/pages/:book/:page', adminOnly, (req, res, next) => {
  const { book, page } = req.params;
  if (!BOOKS.some((entry) => entry.id === book) || !/^\d{1,4}$/.test(page)) throw AppError.notFound('Page not found');
  res.sendFile(`${page}.jpg`, {
    root: path.join(dataDir(), 'pages', book),
    cacheControl: false,
    headers: { 'Cache-Control': 'private, max-age=86400' },
  }, (err) => {
    if (!err || res.headersSent) return;
    next(err.statusCode === 404 || err.code === 'ENOENT' ? AppError.notFound('Page not found') : err);
  });
});

router.get('/tracks/:id', adminOnly, (req, res) => {
  res.json(loadTrack(req.params.id));
});

// Thẻ <audio> không gửi được header đăng nhập, nên admin xin "vé" có hạn rồi gắn vào URL
router.post('/tracks/:id/ticket', adminOnly, (req, res) => {
  const id = requireTrackId(req.params.id);
  const expires = Math.floor(Date.now() / 1000) + TICKET_TTL_SECONDS;
  res.json({
    url: `/api/shadowing/audio/${id}?ticket=${expires}.${signTicket(id, expires)}`,
    expiresIn: TICKET_TTL_SECONDS,
  });
});

router.get('/audio/:id', (req, res, next) => {
  const id = requireTrackId(req.params.id);
  if (!isValidTicket(id, req.query.ticket)) throw AppError.unauthorized('Invalid or expired audio ticket');

  // sendFile tự xử lý header Range (206) để trình duyệt tua được
  res.sendFile(`${id}.mp3`, {
    root: path.join(dataDir(), 'audio'),
    cacheControl: false,
    headers: { 'Cache-Control': 'private, max-age=3600' },
  }, (err) => {
    if (!err || res.headersSent) return;
    next(err.statusCode === 404 || err.code === 'ENOENT' ? AppError.notFound('Audio not found') : err);
  });
});

module.exports = router;
