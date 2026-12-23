// Gom lượt mở trang game (/games/<gameId>) theo mục: IX, Gateway, Prepare, Orange, General.
// Trang game đã được gửi heartbeat sẵn (analytics_events.pagePath) nên không cần bảng mới.

const ORANGE_BY_PREFIX = { ost: 'starters', omv: 'movers', ofl: 'flyers', oke: 'ket', ope: 'pet' };
const ORANGE_BY_EXAM = {
  'starters-exam': 'starters',
  'movers-exam': 'movers',
  'flyers-exam': 'flyers',
  'ket-exam': 'ket',
  'pet-exam': 'pet',
  'christmas-i-spy': 'starters',
  'monster-body-parts': 'starters',
  'snowy-memory-game': 'starters',
  'weather-memory-match': 'starters',
};

const GAME_PATH = /^\/games\/([a-z0-9-]+)/i;

const getGameIdFromPath = (pagePath = '') => {
  const match = GAME_PATH.exec(String(pagePath || '').split('?')[0]);
  return match ? match[1].toLowerCase() : '';
};

// Trả về { category, orangeLevel?, prepareLevel? } hoặc null nếu không phải game.
const classifyGameId = (gameId = '') => {
  const id = String(gameId || '').toLowerCase();
  if (!id) return null;
  if (id === 'ielts-sentence-builder') return { category: 'ix' };
  if (ORANGE_BY_EXAM[id]) return { category: 'orange', orangeLevel: ORANGE_BY_EXAM[id] };

  const prefix = id.split('-')[0];
  if (/^(ix\d+|ms\d)$/.test(prefix)) return { category: 'ix' };
  if (prefix === 'gwb1') return { category: 'gateway' };
  if (/^pr[1-5]$/.test(prefix)) return { category: 'prepare', prepareLevel: prefix.slice(2) };
  if (ORANGE_BY_PREFIX[prefix]) return { category: 'orange', orangeLevel: ORANGE_BY_PREFIX[prefix] };
  if (prefix === 'gen' || prefix === 'general') return { category: 'general' };
  return { category: 'other' };
};

const GAME_CATEGORY_KEYS = ['ix', 'gateway', 'prepare', 'orange', 'general'];
const ORANGE_LEVEL_KEYS = ['ket', 'pet', 'flyers', 'movers', 'starters'];
const PREPARE_LEVEL_KEYS = ['1', '2', '3', '4', '5'];

// events: [{ userId, sessionId, pagePath }] -> số người khác nhau theo mục.
const summarizeGameActivity = (events = [], buildKey) => {
  const sets = {
    total: new Set(),
    other: new Set(),
    library: new Set(),
    categories: Object.fromEntries(GAME_CATEGORY_KEYS.map((key) => [key, new Set()])),
    orange: Object.fromEntries(ORANGE_LEVEL_KEYS.map((key) => [key, new Set()])),
    prepare: Object.fromEntries(PREPARE_LEVEL_KEYS.map((key) => [key, new Set()])),
  };

  (events || []).forEach((event) => {
    const path = String(event?.pagePath || '').split('?')[0];
    const key = buildKey(event);
    if (!key) return;

    if (/^\/games\/?$/i.test(path)) {
      sets.library.add(key);
      return;
    }
    const info = classifyGameId(getGameIdFromPath(path));
    if (!info) return;

    sets.total.add(key);
    if (info.category === 'other') {
      sets.other.add(key);
      return;
    }
    sets.categories[info.category].add(key);
    if (info.orangeLevel) sets.orange[info.orangeLevel].add(key);
    if (info.prepareLevel) sets.prepare[info.prepareLevel].add(key);
  });

  const size = (group) => Object.fromEntries(Object.entries(group).map(([k, v]) => [k, v.size]));
  return {
    players: sets.total.size,
    inLibrary: sets.library.size,
    byCategory: size(sets.categories),
    orangeByLevel: size(sets.orange),
    prepareByLevel: size(sets.prepare),
  };
};

module.exports = {
  getGameIdFromPath,
  classifyGameId,
  summarizeGameActivity,
  GAME_CATEGORY_KEYS,
  ORANGE_LEVEL_KEYS,
  PREPARE_LEVEL_KEYS,
};
