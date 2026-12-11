const fs = require('fs');
const os = require('os');
const path = require('path');
const express = require('express');
const request = require('supertest');

const shadowingRoutes = require('../routes/shadowing');
const { errorHandler } = require('../middlewares/errorHandler');
const { signAccessToken } = require('../utils/tokens');

const app = express();
app.use('/api/shadowing', shadowingRoutes);
app.use(errorHandler);

let dir;
const bearer = (role) => `Bearer ${signAccessToken({ userId: 1, role })}`;
const asAdmin = (req) => req.set('Authorization', bearer('admin'));

beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shadowing-'));
  process.env.SHADOWING_DIR = dir;
  fs.mkdirSync(path.join(dir, 'tracks'));
  fs.mkdirSync(path.join(dir, 'audio'));
  const track = (id) => JSON.stringify({ id, duration: 3, sentences: [{ start: 0, end: 1, text: 'Hello.', words: [] }] });
  fs.writeFileSync(path.join(dir, 'tracks', 'T_2.json'), track('T_2'));
  fs.writeFileSync(path.join(dir, 'tracks', 'T_10.json'), track('T_10'));
  fs.writeFileSync(path.join(dir, 'audio', 'T_2.mp3'), '0123456789');
  fs.writeFileSync(path.join(dir, 'units.json'), JSON.stringify({ units: [{ number: 1, title: 'One', tracks: ['T_2'] }] }));
});

afterAll(() => {
  delete process.env.SHADOWING_DIR;
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('quyền truy cập', () => {
  test.each(['/units', '/tracks/T_2'])('%s: chỉ admin', async (url) => {
    await request(app).get(`/api/shadowing${url}`).expect(401);
    await request(app).get(`/api/shadowing${url}`).set('Authorization', bearer('teacher')).expect(403);
    await request(app).get(`/api/shadowing${url}`).set('Authorization', bearer('student')).expect(403);
  });

  test('học sinh không xin được vé nghe', async () => {
    await request(app).post('/api/shadowing/tracks/T_2/ticket').set('Authorization', bearer('student')).expect(403);
  });
});

test('gom track theo unit, track chưa xếp vào "Khác"', async () => {
  const { body } = await asAdmin(request(app).get('/api/shadowing/units')).expect(200);
  expect(body.units.map((unit) => [unit.title, unit.tracks.map((t) => t.id)])).toEqual([
    ['One', ['T_2']],
    ['Khác', ['T_10']],
  ]);
});

test('audio cần vé đúng và hỗ trợ Range', async () => {
  const { body } = await asAdmin(request(app).post('/api/shadowing/tracks/T_2/ticket')).expect(200);

  const part = await request(app).get(body.url).set('Range', 'bytes=2-5').expect(206);
  expect(part.headers['content-range']).toBe('bytes 2-5/10');
  expect(part.headers['content-type']).toBe('audio/mpeg');

  await request(app).get('/api/shadowing/audio/T_2').expect(401);
  await request(app).get(body.url.replace('T_2', 'T_10')).expect(401);
  await request(app).get(`${body.url}x`).expect(401);
});

test('vé không dùng được như token đăng nhập', async () => {
  const { body } = await asAdmin(request(app).post('/api/shadowing/tracks/T_2/ticket'));
  const ticket = new URL(body.url, 'http://x').searchParams.get('ticket');
  await request(app).get('/api/shadowing/units').set('Authorization', `Bearer ${ticket}`).expect(401);
});

test('không đọc được file ngoài thư mục', async () => {
  await asAdmin(request(app).get('/api/shadowing/tracks/..%2Funits')).expect(404);
});
