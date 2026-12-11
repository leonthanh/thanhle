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

const signTicket = (id, expires) =>
  crypto.createHmac('sha256', TICKET_KEY()).update(`${id}:${expires}`).digest('base64url');

const isValidTicket = (id, ticket) => {
  const [expires, signature] = String(ticket || '').split('.');
  if (!signature || !(Number(expires) > Date.now() / 1000)) return false;
  const expected = Buffer.from(signTicket(id, expires));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
};

const adminOnly = [requireAuth, requireRole('admin')];

router.get('/units', adminOnly, (_req, res) => {
  const summaries = new Map(listTrackIds().map((id) => {
    const track = loadTrack(id);
    return [id, {
      id,
      duration: track.duration,
      preview: track.sentences?.slice(0, 3).map((sentence) => sentence.text).join(' ') || '',
    }];
  }));

  const manifest = readJson(path.join(dataDir(), 'units.json'));
  const units = (manifest?.units || []).map((unit) => ({
    number: unit.number,
    title: unit.title,
    tracks: unit.tracks.filter((id) => summaries.has(id)).map((id) => summaries.get(id)),
  }));
  const listed = new Set(units.flatMap((unit) => unit.tracks.map((track) => track.id)));
  const others = [...summaries.values()].filter((track) => !listed.has(track.id));
  if (others.length) units.push({ number: 0, title: 'Khác', tracks: others });

  res.json({ units });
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
