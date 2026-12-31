// Gom người đang làm bài / chơi game trong cửa sổ live thành danh sách chi tiết cho admin.
const { getGameIdFromPath, classifyGameId } = require('./gameActivity');

const text = (value) => String(value ?? '').trim();

const normalizeIp = (value = '') => text(value).replace(/^::ffff:/i, '').slice(0, 64);

// CAMPUS_IPS="1.2.3.4=Cơ sở 1;5.6.7.8=Cơ sở 2" (public IP của mạng wifi từng cơ sở).
const parseCampusIps = (raw = process.env.CAMPUS_IPS) => {
  const map = new Map();
  text(raw)
    .split(/[;\n]/)
    .forEach((entry) => {
      const [ip, ...labelParts] = entry.split('=');
      const label = text(labelParts.join('='));
      const cleanIp = normalizeIp(ip);
      if (cleanIp && label) map.set(cleanIp, label);
    });
  return map;
};

const resolveLocation = (ip, campusIps) => {
  if (!ip) return { type: 'unknown', label: 'Unknown' };
  const campus = campusIps.get(ip);
  return campus
    ? { type: 'campus', label: campus }
    : { type: 'remote', label: 'Outside campus (home)' };
};

// testGroups: [{ label, records }]; events: analytics events có userId, sessionId, pagePath, createdAt, meta.
const buildLiveLearners = ({ testGroups = [], events = [], users = [], buildIdentityKey, campusIps = parseCampusIps() }) => {
  const usersById = new Map((users || []).map((user) => [Number(user.id), user]));
  const entries = new Map();

  const getEntry = (key, seed = {}) => {
    if (!entries.has(key)) {
      entries.set(key, {
        key,
        userId: null,
        name: '',
        phone: '',
        tests: {},
        attempts: 0,
        games: new Set(),
        ip: '',
        lastSeen: null,
        ...seed,
      });
    }
    return entries.get(key);
  };

  testGroups.forEach(({ label, records }) => {
    (Array.isArray(records) ? records : []).forEach((record) => {
      const entry = getEntry(buildIdentityKey(record, label));
      const userId = Number(record?.userId);
      if (Number.isFinite(userId) && userId > 0) entry.userId = userId;
      entry.name = entry.name || text(record?.userName || record?.studentName);
      entry.phone = entry.phone || text(record?.userPhone || record?.studentPhone);
      entry.tests[label] = (entry.tests[label] || 0) + 1;
      entry.attempts += 1;
    });
  });

  const latestIpByUser = new Map();
  (events || []).forEach((event) => {
    const userId = Number(event?.userId);
    const hasUser = Number.isFinite(userId) && userId > 0;
    const sessionId = text(event?.sessionId);
    const key = hasUser ? `uid:${userId}` : sessionId ? `sid:${sessionId}` : '';
    if (!key) return;

    const createdAt = event?.createdAt ? new Date(event.createdAt) : null;
    const time = createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt : null;
    const ip = normalizeIp(event?.meta?.ip);

    const gameInfo = classifyGameId(getGameIdFromPath(text(event?.pagePath).split('?')[0]));
    const existing = entries.get(key);
    if (!existing && !gameInfo) return;

    const entry = existing || getEntry(key, hasUser ? { userId } : {});
    if (gameInfo) entry.games.add(getGameIdFromPath(text(event.pagePath).split('?')[0]));
    if (time && (!entry.lastSeen || time > entry.lastSeen)) {
      entry.lastSeen = time;
      if (ip) entry.ip = ip;
    }
    if (ip && !latestIpByUser.has(key)) latestIpByUser.set(key, ip);
  });

  return Array.from(entries.values())
    .map((entry) => {
      const user = usersById.get(Number(entry.userId));
      const ip = entry.ip || latestIpByUser.get(entry.key) || '';
      const location = resolveLocation(ip, campusIps);
      return {
        key: entry.key,
        userId: entry.userId,
        name: text(user?.name) || entry.name || (entry.key.startsWith('sid:') ? 'Guest' : 'Unknown'),
        phone: text(user?.phone) || entry.phone,
        inTest: entry.attempts > 0,
        attempts: entry.attempts,
        tests: Object.entries(entry.tests).map(([label, count]) => ({ label, count })),
        inGame: entry.games.size > 0,
        games: Array.from(entry.games),
        ip,
        locationType: location.type,
        location: location.label,
        lastSeen: entry.lastSeen ? entry.lastSeen.toISOString() : null,
      };
    })
    .sort((a, b) => String(b.lastSeen || '').localeCompare(String(a.lastSeen || '')));
};

module.exports = { buildLiveLearners, parseCampusIps, normalizeIp };
