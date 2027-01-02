const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { Op, fn, col } = require('sequelize');

const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const WritingTest = require('../models/WritingTests');
const ReadingTest = require('../models/ReadingTest');
const ListeningTest = require('../models/ListeningTest');
const Submission = require('../models/Submission');             // writing
const ReadingSubmission = require('../models/ReadingSubmission');
const ListeningSubmission = require('../models/ListeningSubmission');
const CambridgeListening = require('../models/CambridgeListening');
const CambridgeReading = require('../models/CambridgeReading');
const CambridgeSubmission = require('../models/CambridgeSubmission');
const GatewayListening = require('../models/GatewayListening');
const GatewayReading = require('../models/GatewayReading');
const GatewaySubmission = require('../models/GatewaySubmission');
const GeneralListening = require('../models/GeneralListening');
const GeneralReading = require('../models/GeneralReading');
const GeneralSubmission = require('../models/GeneralSubmission');
const ExamLevel = require('../models/ExamLevel');
const ExamLevelTest = require('../models/ExamLevelTest');
const ExamLevelSubmission = require('../models/ExamLevelSubmission');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { logError } = require('../logger');
const { normalizeAttemptLimit, countFinalizedAttempts } = require('../utils/attemptLimit');
const RetakeGrant = require('../models/RetakeGrant');
const { summarizeGameActivity } = require('../utils/gameActivity');
const { buildLiveLearners } = require('../utils/liveLearners');
const { loadCampusIpMap } = require('../utils/campusIps');

const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';
const VIETNAM_OFFSET_MINUTES = 7 * 60;
const LIVE_ACTIVITY_WINDOW_MINUTES = 15;
const CAMBRIDGE_LEVEL_KEYS = ['ket', 'pet', 'flyers', 'movers', 'starters'];

const getCambridgeLevelKey = (testType) => {
  const levelKey = String(testType || '').trim().toLowerCase().split('-')[0];
  return CAMBRIDGE_LEVEL_KEYS.includes(levelKey) ? levelKey : null;
};

const createCambridgeLevelCounts = () =>
  Object.fromEntries(CAMBRIDGE_LEVEL_KEYS.map((levelKey) => [levelKey, 0]));

const createCambridgeLevelSets = () =>
  Object.fromEntries(CAMBRIDGE_LEVEL_KEYS.map((levelKey) => [levelKey, new Set()]));

const toPlain = (record) => (record && typeof record.toJSON === 'function' ? record.toJSON() : record);

const getCountValue = (row) => Number(row?.count ?? row?.dataValues?.count ?? 0);

const buildCountMap = (rows = [], keyBuilder) =>
  rows.reduce((map, row) => {
    map.set(String(keyBuilder(row)), getCountValue(row));
    return map;
  }, new Map());

const getIxStatus = (test = {}) => (test.isArchived ? 'archived' : 'published');
const isIxHiddenFromStudents = (test = {}) => Boolean(test.isArchived);
const getCambridgeStatus = (test = {}) => String(test.status || 'draft').trim().toLowerCase() || 'draft';
const isCambridgeHiddenFromStudents = (test = {}) => getCambridgeStatus(test) !== 'published';

const formatIxWritingTitle = (test = {}) => `IX Writing ${test.index || test.id}`;
const formatIxListeningTitle = (test = {}) => `IX Listening ${test.id}`;

const formatCambridgeTypeLabel = (testType = '', category = '') => {
  const normalizedType = String(testType || '').trim().toLowerCase();
  if (normalizedType === 'pet-writing') return 'PET Writing';

  const [level = 'cambridge', skill = category || 'reading'] = normalizedType.split('-');
  const levelLabel = level.toUpperCase();
  const skillLabel = skill.charAt(0).toUpperCase() + skill.slice(1);
  return `${levelLabel} ${skillLabel}`;
};

const formatCambridgeWritingTitle = (test = {}) => `${formatCambridgeTypeLabel(test.testType, 'writing')} ${test.index || test.id}`;

const buildWritingTestPayload = (test, submissionCount = 0, scope = 'ix-writing') => ({
  id: test.id,
  title: formatIxWritingTitle(test),
  classCode: test.classCode || '',
  teacherName: test.teacherName || '',
  testType: test.testType || 'writing',
  index: test.index || null,
  createdAt: test.createdAt,
  updatedAt: test.updatedAt,
  submissionCount,
  status: getIxStatus(test),
  hiddenFromStudents: isIxHiddenFromStudents(test),
  deleteScope: scope,
});

const buildReadingTestPayload = (test, submissionCount = 0) => ({
  id: test.id,
  title: test.title || `IX Reading ${test.id}`,
  classCode: test.classCode || '',
  teacherName: test.teacherName || '',
  createdAt: test.createdAt,
  updatedAt: test.updatedAt,
  submissionCount,
  status: getIxStatus(test),
  hiddenFromStudents: isIxHiddenFromStudents(test),
  deleteScope: 'ix-reading',
});

const buildListeningTestPayload = (test, submissionCount = 0) => ({
  id: test.id,
  title: formatIxListeningTitle(test),
  classCode: test.classCode || '',
  teacherName: test.teacherName || '',
  createdAt: test.createdAt,
  updatedAt: test.updatedAt,
  submissionCount,
  status: getIxStatus(test),
  hiddenFromStudents: isIxHiddenFromStudents(test),
  deleteScope: 'ix-listening',
});

const buildCambridgeTestPayload = (test, submissionCount = 0, category = 'reading') => ({
  id: test.id,
  title: test.title || formatCambridgeTypeLabel(test.testType, category),
  classCode: test.classCode || '',
  teacherName: test.teacherName || '',
  testType: test.testType || '',
  category,
  status: getCambridgeStatus(test),
  totalQuestions: test.totalQuestions || 0,
  createdAt: test.createdAt,
  updatedAt: test.updatedAt,
  submissionCount,
  hiddenFromStudents: isCambridgeHiddenFromStudents(test),
  deleteScope: `cambridge-${category}`,
  typeLabel: formatCambridgeTypeLabel(test.testType, category),
});

const buildGatewayTestPayload = (test, submissionCount = 0, category = 'reading') => ({
  ...buildCambridgeTestPayload(test, submissionCount, category),
  deleteScope: `gateway-${category}`,
  typeLabel: `Gateway ${category === 'listening' ? 'Listening' : 'Reading-Writing'}`,
});

const buildGeneralTestPayload = (test, submissionCount = 0, category = 'reading') => ({
  ...buildCambridgeTestPayload(test, submissionCount, category),
  deleteScope: `general-${category}`,
  typeLabel: `General ${category === 'listening' ? 'Listening' : 'Reading'}`,
});

const resolveAdminTestScope = (scope) => {
  switch (String(scope || '').toLowerCase()) {
    case 'ix-writing':
      return {
        Model: WritingTest,
        label: 'đề IX Writing',
        extraGuard: (test) => String(test.testType || '').toLowerCase() !== 'pet-writing',
        visibilityField: 'isArchived',
      };
    case 'ix-reading':
      return {
        Model: ReadingTest,
        label: 'đề IX Reading',
        visibilityField: 'isArchived',
      };
    case 'ix-listening':
      return {
        Model: ListeningTest,
        label: 'đề IX Listening',
        visibilityField: 'isArchived',
      };
    case 'cambridge-writing':
      return {
        Model: WritingTest,
        label: 'đề Cambridge Writing',
        extraGuard: (test) => String(test.testType || '').toLowerCase() === 'pet-writing',
        visibilityField: 'isArchived',
      };
    case 'cambridge-reading':
      return {
        Model: CambridgeReading,
        label: 'đề Cambridge Reading',
        visibilityField: 'status',
      };
    case 'cambridge-listening':
      return {
        Model: CambridgeListening,
        label: 'đề Cambridge Listening',
        visibilityField: 'status',
      };
    case 'gateway-reading':
      return {
        Model: GatewayReading,
        label: 'đề Gateway Reading-Writing',
        visibilityField: 'status',
      };
    case 'gateway-listening':
      return {
        Model: GatewayListening,
        label: 'đề Gateway Listening',
        visibilityField: 'status',
      };
    case 'general-reading':
      return {
        Model: GeneralReading,
        label: 'đề General Reading',
        visibilityField: 'status',
      };
    case 'general-listening':
      return {
        Model: GeneralListening,
        label: 'đề General Listening',
        visibilityField: 'status',
      };
    case 'prepare-reading-writing':
    case 'prepare-listening': {
      const skill = String(scope).toLowerCase() === 'prepare-listening' ? 'listening' : 'reading-writing';
      return {
        Model: ExamLevelTest,
        label: skill === 'listening' ? 'đề Prepare Listening' : 'đề Prepare Reading & Writing',
        extraGuard: async (test) => {
          const prepareLevel = await ExamLevel.findOne({
            where: { code: 'prepare' },
            attributes: ['id'],
            raw: true,
          });
          return Number(prepareLevel?.id) === Number(test.levelId) && test.skill === skill;
        },
        visibilityField: 'status',
      };
    }
    default:
      return null;
  }
};

const getDayRangeWithOffset = (baseDate = new Date(), offsetMinutes = VIETNAM_OFFSET_MINUTES) => {
  const offsetMs = offsetMinutes * 60 * 1000;
  const shifted = new Date(baseDate.getTime() + offsetMs);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth();
  const day = shifted.getUTCDate();

  const startMs = Date.UTC(year, month, day, 0, 0, 0, 0) - offsetMs;
  const endMs = startMs + 24 * 60 * 60 * 1000 - 1;

  return {
    start: new Date(startMs),
    end: new Date(endMs),
    dateLabel: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  };
};

const getMonthRangeWithOffset = (baseDate = new Date(), offsetMinutes = VIETNAM_OFFSET_MINUTES) => {
  const offsetMs = offsetMinutes * 60 * 1000;
  const shifted = new Date(baseDate.getTime() + offsetMs);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth();
  const startMs = Date.UTC(year, month, 1, 0, 0, 0, 0) - offsetMs;

  return {
    start: new Date(startMs),
    monthLabel: `${year}-${String(month + 1).padStart(2, '0')}`,
  };
};

const isDateInRange = (value, start, end) => {
  const timestamp = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(timestamp) && timestamp >= start.getTime() && timestamp <= end.getTime();
};

const isBooleanTrue = (value) =>
  value === true || value === 1 || value === '1' || String(value).toLowerCase() === 'true';

const isBooleanFalse = (value) =>
  value === false || value === 0 || value === '0' || String(value).toLowerCase() === 'false';

const buildWritingSubmissionWhere = (start, end) => ({
  [Op.and]: [
    { [Op.or]: [{ isDraft: false }, { isDraft: null }] },
    {
      [Op.or]: [
        { submittedAt: { [Op.between]: [start, end] } },
        {
          [Op.and]: [
            { submittedAt: null },
            { createdAt: { [Op.between]: [start, end] } },
          ],
        },
      ],
    },
  ],
});

const buildFinishedSubmissionWhere = (start, end) => ({
  createdAt: { [Op.between]: [start, end] },
  [Op.or]: [{ finished: true }, { finished: null }],
});

const buildPrepareSubmissionWhere = (levelId, start, end) => ({
  levelId,
  status: { [Op.ne]: 'archived' },
  finished: true,
  [Op.or]: [
    { submittedAt: { [Op.between]: [start, end] } },
    {
      [Op.and]: [
        { submittedAt: null },
        { createdAt: { [Op.between]: [start, end] } },
      ],
    },
  ],
});

const normalizeIdentityText = (value = '') => String(value || '').trim().toLowerCase();

const buildIdentityKey = (record = {}, fallbackPrefix = 'anon') => {
  const userId = Number(record?.userId);
  if (Number.isFinite(userId) && userId > 0) {
    return `uid:${userId}`;
  }

  const phone = normalizeIdentityText(record?.userPhone || record?.studentPhone || record?.phone);
  if (phone) {
    return `phone:${phone}`;
  }

  const name = normalizeIdentityText(record?.userName || record?.studentName || record?.name);
  if (name) {
    return `name:${name}`;
  }

  const rowId = String(record?.id || '').trim();
  return rowId ? `${fallbackPrefix}:id:${rowId}` : `${fallbackPrefix}:unknown`;
};

const addRecordsToIdentitySet = (targetSet, records = [], fallbackPrefix = 'anon') => {
  (Array.isArray(records) ? records : []).forEach((record) => {
    targetSet.add(buildIdentityKey(record, fallbackPrefix));
  });
};

const countRows = (rows = []) => (Array.isArray(rows) ? rows.length : 0);

const DAY_MS = 24 * 60 * 60 * 1000;

const toDateKeyWithOffset = (value, offsetMinutes = VIETNAM_OFFSET_MINUTES) => {
  const date = value instanceof Date ? value : new Date(value);
  const shifted = new Date(date.getTime() + offsetMinutes * 60 * 1000);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseMonthRange = (monthValue = '') => {
  const normalized = String(monthValue || '').trim();
  const match = normalized.match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
    return null;
  }

  const offsetMs = VIETNAM_OFFSET_MINUTES * 60 * 1000;
  const startMs = Date.UTC(year, month - 1, 1, 0, 0, 0, 0) - offsetMs;
  const endMs = Date.UTC(year, month, 1, 0, 0, 0, 0) - offsetMs - 1;
  const dayCount = new Date(Date.UTC(year, month, 0)).getUTCDate();

  return {
    start: new Date(startMs),
    end: new Date(endMs),
    dayCount,
    month: normalized,
    mode: 'month',
  };
};

const parseDateToken = (value = '') => {
  const normalized = String(value || '').trim();
  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return null;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day, normalized };
};

const parseCustomDateRange = ({ startDate, endDate } = {}) => {
  const startToken = parseDateToken(startDate);
  const endToken = parseDateToken(endDate);
  if (!startToken || !endToken) return null;

  const offsetMs = VIETNAM_OFFSET_MINUTES * 60 * 1000;
  const startMs = Date.UTC(startToken.year, startToken.month - 1, startToken.day, 0, 0, 0, 0) - offsetMs;
  const endStartMs = Date.UTC(endToken.year, endToken.month - 1, endToken.day, 0, 0, 0, 0) - offsetMs;
  const endMs = endStartMs + DAY_MS - 1;

  if (endMs < startMs) return null;

  const dayCount = Math.floor((endStartMs - startMs) / DAY_MS) + 1;
  if (!Number.isFinite(dayCount) || dayCount < 1 || dayCount > 180) {
    return null;
  }

  return {
    start: new Date(startMs),
    end: new Date(endMs),
    dayCount,
    mode: 'custom',
    startDate: startToken.normalized,
    endDate: endToken.normalized,
  };
};

const parseRecentDaysRange = (rawDays, baseDate = new Date()) => {
  const parsed = Number.parseInt(String(rawDays || ''), 10);
  const normalizedDays = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 1), 180) : 7;
  const { start: todayStart, end: todayEnd } = getDayRangeWithOffset(baseDate);
  return {
    start: new Date(todayStart.getTime() - (normalizedDays - 1) * DAY_MS),
    end: todayEnd,
    dayCount: normalizedDays,
    days: normalizedDays,
    mode: 'days',
  };
};

const buildDateKeyList = (startDate, dayCount) => {
  const keys = [];
  for (let index = 0; index < dayCount; index += 1) {
    const current = new Date(startDate.getTime() + index * DAY_MS);
    keys.push(toDateKeyWithOffset(current));
  }
  return keys;
};

const buildAnalyticsUserKey = (event = {}) => {
  const userId = Number(event?.userId);
  if (Number.isFinite(userId) && userId > 0) return `uid:${userId}`;

  const sessionId = String(event?.sessionId || '').trim();
  if (sessionId) return `sid:${sessionId}`;

  return null;
};

const buildAnalyticsSessionKey = (event = {}) => {
  const sessionId = String(event?.sessionId || '').trim();
  if (sessionId) return `sid:${sessionId}`;

  const userId = Number(event?.userId);
  if (Number.isFinite(userId) && userId > 0) return `uid:${userId}`;

  return null;
};

// ─────────────────────────────────────────────────────────
//  USERS
// ─────────────────────────────────────────────────────────

// GET /api/admin/users?search=&role=
router.get('/users', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { search = '', role } = req.query;
    const where = {};
    if (role) where.role = role;
    if (search.trim()) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search.trim()}%` } },
        { phone: { [Op.like]: `%${search.trim()}%` } },
        { email: { [Op.like]: `%${search.trim()}%` } },
      ];
    }
    const users = await User.findAll({
      where,
      attributes: ['id', 'name', 'phone', 'email', 'role', 'canManageTests', 'maxAttemptsPerTest', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });
    res.json(users);
  } catch (err) {
    logError('Lỗi lấy danh sách user', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// GET /api/admin/users/:id/profile — load full profile data for admin profile review
router.get('/users/:id/profile', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });

    const payload = user.toJSON();
    delete payload.password;

    res.json({ user: payload });
  } catch (err) {
    logError('Lỗi tải hồ sơ user cho admin', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// PATCH /api/admin/users/:id — update name / email / phone / role / canManageTests / maxAttemptsPerTest
router.patch('/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const isSelfEdit = String(req.params.id) === String(req.user.id);
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });

    const { name, email, phone, role, canManageTests, maxAttemptsPerTest } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (email !== undefined) {
      const nextEmail = String(email).trim() || null;
      const currentEmail = String(user.email || '').trim() || null;
      const normalizedNextEmail = nextEmail ? nextEmail.toLowerCase() : null;
      const normalizedCurrentEmail = currentEmail ? currentEmail.toLowerCase() : null;
      updates.email = nextEmail;
      if (normalizedNextEmail !== normalizedCurrentEmail) {
        updates.emailVerifiedAt = null;
      }
    }
    if (phone !== undefined) {
      const trimmedPhone = String(phone).trim();
      if (trimmedPhone !== user.phone) {
        const existing = await User.findOne({ where: { phone: trimmedPhone } });
        if (existing) return res.status(409).json({ message: 'Số điện thoại đã tồn tại.' });
      }
      updates.phone = trimmedPhone;
    }
    if (role !== undefined && ['student', 'teacher', 'admin'].includes(role) && !isSelfEdit) {
      updates.role = role;
    }
    if (canManageTests !== undefined && !isSelfEdit) updates.canManageTests = !!canManageTests;
    if (maxAttemptsPerTest !== undefined) {
      const parsedLimit = Number.parseInt(String(maxAttemptsPerTest), 10);
      if (!Number.isFinite(parsedLimit) || parsedLimit < 1) {
        return res.status(400).json({ message: 'So lan lam bai toi da phai la so nguyen >= 1.' });
      }
      updates.maxAttemptsPerTest = normalizeAttemptLimit(parsedLimit);
    }

    await user.update(updates);
    const updated = user.toJSON();
    delete updated.password;
    res.json({ message: 'Cập nhật thành công.', user: updated });
  } catch (err) {
    logError('Lỗi cập nhật user', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// PATCH /api/admin/users/:id/password — admin đặt lại mật khẩu cho user
router.patch('/users/:id/password', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });

    user.password = newPassword; // beforeUpdate hook in User.js will hash it
    await user.save();

    // Huỷ tất cả refresh token cũ → bắt buộc đăng nhập lại
    await RefreshToken.destroy({ where: { userId: user.id } });

    res.json({ message: `Đã đặt lại mật khẩu cho "${user.name}".` });
  } catch (err) {
    logError('Lỗi đổi mật khẩu', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// Giáo viên chỉ được dùng công cụ học sinh khi admin đã bật quyền (kiểm tra trực tiếp trong DB).
// key: 'canResetPasswords' | 'canManageAttempts' | null (chỉ cần một trong hai quyền).
const requireStudentTool = (key = null) => async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      req.studentTools = { canResetPasswords: true, canManageAttempts: true };
      return next();
    }
    const teacher = await User.findOne({
      where: { id: req.user.id, role: 'teacher' },
      attributes: ['id', 'canResetStudentPasswords', 'canManageStudentAttempts'],
    });
    const tools = {
      canResetPasswords: Boolean(teacher?.canResetStudentPasswords),
      canManageAttempts: Boolean(teacher?.canManageStudentAttempts),
    };
    const allowed = key ? tools[key] : tools.canResetPasswords || tools.canManageAttempts;
    if (!allowed) {
      return res.status(403).json({ message: 'Bạn chưa được cấp quyền thực hiện thao tác này.' });
    }
    req.studentTools = tools;
    return next();
  } catch (err) {
    logError('Lỗi kiểm tra quyền công cụ học sinh', err);
    return res.status(500).json({ message: 'Lỗi server.' });
  }
};

// GET /api/admin/students?search= — tìm học sinh (admin hoặc giáo viên được cấp ít nhất một quyền)
router.get('/students', requireAuth, requireRole('admin', 'teacher'), requireStudentTool(), async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const where = { role: 'student' };
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }
    const students = await User.findAll({
      where,
      attributes: ['id', 'name', 'phone', 'email', 'maxAttemptsPerTest', 'createdAt'],
      order: [['name', 'ASC']],
      limit: 50,
    });
    res.json({ students, permissions: { ...req.studentTools, isAdmin: req.user.role === 'admin' } });
  } catch (err) {
    logError('Lỗi tìm học sinh', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// PATCH /api/admin/students/:id/max-attempts — đổi số lần làm bài tối đa của học sinh
router.patch('/students/:id/max-attempts', requireAuth, requireRole('admin', 'teacher'), requireStudentTool('canManageAttempts'), async (req, res) => {
  try {
    const parsedLimit = Number.parseInt(String(req.body?.maxAttemptsPerTest), 10);
    if (!Number.isFinite(parsedLimit) || parsedLimit < 1) {
      return res.status(400).json({ message: 'Số lần làm bài tối đa phải là số nguyên >= 1.' });
    }
    const user = await User.findOne({ where: { id: req.params.id, role: 'student' } });
    if (!user) return res.status(404).json({ message: 'Không tìm thấy học sinh.' });

    await user.update({ maxAttemptsPerTest: normalizeAttemptLimit(parsedLimit) });
    res.json({
      message: `Đã cập nhật số lần làm bài cho "${user.name}".`,
      id: user.id,
      maxAttemptsPerTest: user.maxAttemptsPerTest,
    });
  } catch (err) {
    logError('Lỗi cập nhật số lần làm bài của học sinh', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// GET /api/admin/students/:id/attempts — các bài đã làm của học sinh + số lượt "làm lại" đã cấp
router.get('/students/:id/attempts', requireAuth, requireRole('admin', 'teacher'), requireStudentTool('canManageAttempts'), async (req, res) => {
  try {
    const student = await User.findOne({
      where: { id: req.params.id, role: 'student' },
      attributes: ['id', 'name', 'maxAttemptsPerTest'],
    });
    if (!student) return res.status(404).json({ message: 'Không tìm thấy học sinh.' });
    const userId = student.id;
    const notDraft = { [Op.or]: [{ finished: true }, { finished: null }] };

    const [writing, reading, listening, cambridge, gateway, general, grants] = await Promise.all([
      Submission.findAll({
        where: { userId, [Op.or]: [{ isDraft: false }, { isDraft: null, submittedAt: { [Op.not]: null } }] },
        attributes: ['testId', 'submittedAt', 'bandOverall'],
      }),
      ReadingSubmission.findAll({ where: { userId, ...notDraft }, attributes: ['testId', 'correct', 'total', 'createdAt'] }),
      ListeningSubmission.findAll({ where: { userId, ...notDraft, total: { [Op.gt]: 0 } }, attributes: ['testId', 'correct', 'total', 'createdAt'] }),
      CambridgeSubmission.findAll({ where: { userId, ...notDraft }, attributes: ['testId', 'testType', 'testTitle', 'score', 'totalQuestions', 'submittedAt'] }),
      GatewaySubmission.findAll({ where: { userId, ...notDraft }, attributes: ['testId', 'testType', 'testTitle', 'score', 'totalQuestions', 'submittedAt'] }),
      GeneralSubmission.findAll({ where: { userId, ...notDraft }, attributes: ['testId', 'testType', 'testTitle', 'score', 'totalQuestions', 'submittedAt'] }),
      RetakeGrant.findAll({ where: { userId }, attributes: ['id', 'scope', 'testId', 'testType'], order: [['id', 'DESC']] }),
    ]);

    const readingIds = [...new Set(reading.map((r) => Number(r.testId)).filter(Number.isFinite))];
    const readingTests = readingIds.length
      ? await ReadingTest.findAll({ where: { id: readingIds }, attributes: ['id', 'title', 'classCode', 'teacherName'] })
      : [];
    const readingTitles = new Map(readingTests.map((t) => [Number(t.id), t]));

    // Lấy chi tiết bài test (tên, lớp, giáo viên) để giáo viên nhận ra đúng bài.
    const metaByKey = new Map();
    const loadMeta = async (Model, ids, keyOf, attributes) => {
      if (!ids.length) return;
      const rows = await Model.findAll({ where: { id: ids }, attributes });
      rows.forEach((row) => metaByKey.set(keyOf(row), row));
    };
    const ids = (pred) => [...new Set([...writing.map((s) => ({ scope: 'ix-writing', id: s.testId })), ...listening.map((s) => ({ scope: 'ix-listening', id: s.testId })), ...[...cambridge, ...gateway, ...general].map((s) => ({ scope: 'cambridge', id: s.testId, testType: String(s.testType || '').toLowerCase() }))].filter(pred).map((x) => Number(x.id)))];
    const cambridgeTypes = [...new Set([...cambridge, ...gateway, ...general].map((s) => String(s.testType || '').toLowerCase()))];
    await Promise.all([
      loadMeta(WritingTest, ids((x) => x.scope === 'ix-writing'), (r) => `ix-writing:${r.id}:`, ['id', 'index', 'testType', 'classCode', 'teacherName']),
      loadMeta(ListeningTest, ids((x) => x.scope === 'ix-listening'), (r) => `ix-listening:${r.id}:`, ['id', 'classCode', 'teacherName']),
      ...cambridgeTypes.map((type) =>
        loadMeta(
          cambridgeModelFor(type),
          ids((x) => x.scope === 'cambridge' && x.testType === type),
          (r) => `cambridge:${r.id}:${type}`,
          ['id', 'title', 'classCode', 'teacherName']
        )
      ),
    ]);

    const groups = new Map();
    const add = (scope, testId, testType, title, lastAt, result) => {
      const normalizedType = scope === 'cambridge' ? String(testType || '').toLowerCase() : '';
      const key = `${scope}:${testId}:${normalizedType}`;
      const entry = groups.get(key) || { scope, testId: Number(testId), testType: normalizedType, title, used: 0, lastAt: null, lastResult: '', grants: 0, latestGrantId: null };
      entry.used += 1;
      if (title) entry.title = title;
      if (!entry.lastAt || (lastAt && new Date(lastAt) > new Date(entry.lastAt))) {
        entry.lastAt = lastAt;
        entry.lastResult = result;
      }
      groups.set(key, entry);
    };
    const ratio = (a, b) => (b ? `${a}/${b}` : '');

    writing.forEach((s) => add('ix-writing', s.testId, '', `Writing #${s.testId}`, s.submittedAt, s.bandOverall != null ? `Band ${s.bandOverall}` : ''));
    reading.forEach((s) => add('ix-reading', s.testId, '', readingTitles.get(Number(s.testId))?.title || `Reading #${s.testId}`, s.createdAt, ratio(s.correct, s.total)));
    listening.forEach((s) => add('ix-listening', s.testId, '', `Listening #${s.testId}`, s.createdAt, ratio(s.correct, s.total)));
    [...cambridge, ...gateway, ...general].forEach((s) =>
      add('cambridge', s.testId, s.testType, s.testTitle || `${s.testType} #${s.testId}`, s.submittedAt, ratio(s.score, s.totalQuestions))
    );

    grants.forEach((g) => {
      const key = `${g.scope}:${g.testId}:${g.scope === 'cambridge' ? g.testType : ''}`;
      const entry = groups.get(key);
      if (!entry) return;
      entry.grants += 1;
      if (!entry.latestGrantId) entry.latestGrantId = g.id;
    });

    const maxAttempts = normalizeAttemptLimit(student.maxAttemptsPerTest);
    const describe = (e) => {
      if (e.scope === 'ix-reading') {
        const t = readingTitles.get(e.testId);
        return { skill: 'Reading', level: 'IX', title: t?.title || `Reading #${e.testId}`, classCode: t?.classCode, teacherName: t?.teacherName };
      }
      if (e.scope === 'ix-listening') {
        const t = metaByKey.get(`ix-listening:${e.testId}:`);
        return { skill: 'Listening', level: 'IX', title: `Listening #${e.testId}`, classCode: t?.classCode, teacherName: t?.teacherName };
      }
      if (e.scope === 'ix-writing') {
        const t = metaByKey.get(`ix-writing:${e.testId}:`);
        return { skill: 'Writing', level: 'IX', title: `Writing #${t?.index ?? e.testId}`, classCode: t?.classCode, teacherName: t?.teacherName, subtype: t?.testType };
      }
      const t = metaByKey.get(`cambridge:${e.testId}:${e.testType}`);
      const parts = e.testType.split('-');
      const skill = e.testType.includes('listening') ? 'Listening' : e.testType.includes('reading') ? 'Reading' : 'Writing';
      return { skill, level: parts.filter((p) => !['reading', 'listening'].includes(p)).join(' ').toUpperCase(), title: t?.title || e.title, classCode: t?.classCode, teacherName: t?.teacherName };
    };
    const tests = [...groups.values()]
      .map((e) => ({ ...e, ...describe(e), allowed: maxAttempts + e.grants, canRetake: e.used >= maxAttempts + e.grants }))
      .sort((a, b) => new Date(b.lastAt || 0) - new Date(a.lastAt || 0));

    res.json({ student: { id: student.id, name: student.name }, maxAttempts, tests });
  } catch (err) {
    logError('Lỗi lấy danh sách bài đã làm của học sinh', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// POST /api/admin/students/:id/retake — cho học sinh làm lại đúng 1 bài (thêm 1 lượt)
router.post('/students/:id/retake', requireAuth, requireRole('admin', 'teacher'), requireStudentTool('canManageAttempts'), async (req, res) => {
  try {
    const scope = String(req.body?.scope || '').trim().toLowerCase();
    const testId = Number.parseInt(String(req.body?.testId), 10);
    const testType = scope === 'cambridge' ? String(req.body?.testType || '').trim().toLowerCase() : '';
    if (!['ix-reading', 'ix-listening', 'ix-writing', 'cambridge'].includes(scope) || !Number.isFinite(testId) || testId <= 0 || (scope === 'cambridge' && !testType)) {
      return res.status(400).json({ message: 'Thông tin bài test không hợp lệ.' });
    }
    const student = await User.findOne({ where: { id: req.params.id, role: 'student' }, attributes: ['id', 'name'] });
    if (!student) return res.status(404).json({ message: 'Không tìm thấy học sinh.' });

    const [used, extra] = await Promise.all([
      countFinalizedAttempts({ scope, userId: student.id, testId, testType }),
      RetakeGrant.count({ where: { userId: student.id, scope, testId, testType } }),
    ]);
    const maxAttempts = normalizeAttemptLimit((await User.findByPk(student.id, { attributes: ['maxAttemptsPerTest'] })).maxAttemptsPerTest);
    if (used < maxAttempts + extra) {
      return res.status(409).json({ message: 'Học sinh vẫn còn lượt làm bài này, chưa cần cấp thêm.' });
    }

    await RetakeGrant.create({ userId: student.id, scope, testId, testType, grantedByUserId: req.user.id });
    res.status(201).json({ message: `Đã cho "${student.name}" làm lại bài này 1 lần.` });
  } catch (err) {
    logError('Lỗi cấp lượt làm lại', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// DELETE /api/admin/students/:id/retake — thu hồi lượt làm lại chưa dùng
router.delete('/students/:id/retake', requireAuth, requireRole('admin', 'teacher'), requireStudentTool('canManageAttempts'), async (req, res) => {
  try {
    const scope = String(req.body?.scope || req.query.scope || '').trim().toLowerCase();
    const testId = Number.parseInt(String(req.body?.testId ?? req.query.testId), 10);
    const testType = scope === 'cambridge' ? String(req.body?.testType || req.query.testType || '').trim().toLowerCase() : '';
    const userId = Number(req.params.id);
    const [used, extra] = await Promise.all([
      countFinalizedAttempts({ scope, userId, testId, testType }),
      RetakeGrant.count({ where: { userId, scope, testId, testType } }),
    ]);
    const user = await User.findOne({ where: { id: userId, role: 'student' }, attributes: ['maxAttemptsPerTest'] });
    if (!user) return res.status(404).json({ message: 'Không tìm thấy học sinh.' });
    if (extra < 1 || used >= normalizeAttemptLimit(user.maxAttemptsPerTest) + extra) {
      return res.status(409).json({ message: 'Không có lượt làm lại chưa dùng để thu hồi.' });
    }
    const grant = await RetakeGrant.findOne({ where: { userId, scope, testId, testType }, order: [['id', 'DESC']] });
    await grant.destroy();
    res.json({ message: 'Đã thu hồi lượt làm lại.' });
  } catch (err) {
    logError('Lỗi thu hồi lượt làm lại', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// PATCH /api/admin/students/:id/password — reset mật khẩu học sinh (chỉ role student)
router.patch('/students/:id/password', requireAuth, requireRole('admin', 'teacher'), requireStudentTool('canResetPasswords'), async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }
    const user = await User.findOne({ where: { id: req.params.id, role: 'student' } });
    if (!user) return res.status(404).json({ message: 'Không tìm thấy học sinh.' });

    user.password = newPassword;
    await user.save();
    await RefreshToken.destroy({ where: { userId: user.id } });

    res.json({ message: `Đã đặt lại mật khẩu cho "${user.name}".` });
  } catch (err) {
    logError('Lỗi reset mật khẩu học sinh', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// DELETE /api/admin/users/bulk — xóa nhiều user cùng lúc
router.delete('/users/bulk', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ message: 'Thiếu danh sách ids.' });
    // Không cho xóa chính mình
    const safeIds = ids.filter((id) => String(id) !== String(req.user.id)).map(Number);
    if (safeIds.length === 0) return res.status(400).json({ message: 'Không thể xóa tài khoản của chính mình.' });

    await RefreshToken.destroy({ where: { userId: safeIds } });
    await Submission.update({ userId: null }, { where: { userId: safeIds } });
    await ReadingSubmission.destroy({ where: { userId: safeIds } });
    await ListeningSubmission.destroy({ where: { userId: safeIds } });
    await CambridgeSubmission.destroy({ where: { userId: safeIds } });
    await GatewaySubmission.destroy({ where: { userId: safeIds } });
    await GeneralSubmission.destroy({ where: { userId: safeIds } });
    const deleted = await User.destroy({ where: { id: safeIds } });

    res.json({ message: `Đã xóa ${deleted} người dùng và toàn bộ dữ liệu liên quan.`, deleted });
  } catch (err) {
    logError('Lỗi xóa bulk user', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// DELETE /api/admin/submissions/bulk — xóa nhiều bài làm cùng lúc
// body: { items: [{type: 'reading', id: 5}, ...] }
router.delete('/submissions/bulk', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Thiếu danh sách items.' });
    const modelMap = {
      writing: Submission,
      reading: ReadingSubmission,
      listening: ListeningSubmission,
      cambridge: CambridgeSubmission,
      gateway: GatewaySubmission,
      general: GeneralSubmission,
    };
    let deleted = 0;
    for (const { type, id } of items) {
      const Model = modelMap[type];
      if (!Model) continue;
      deleted += await Model.destroy({ where: { id } });
    }
    res.json({ message: `Đã xóa ${deleted} bài làm.`, deleted });
  } catch (err) {
    logError('Lỗi xóa bulk submission', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// DELETE /api/admin/users/:id — xóa user + toàn bộ dữ liệu liên quan
router.delete('/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const targetId = parseInt(req.params.id, 10);
    if (targetId === req.user.id) {
      return res.status(400).json({ message: 'Không thể tự xóa tài khoản của chính mình.' });
    }
    const user = await User.findByPk(targetId);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });

    // Xóa cascade thủ công
    await RefreshToken.destroy({ where: { userId: targetId } });
    await Submission.update({ userId: null }, { where: { userId: targetId } }); // giữ bài writing (SET NULL)
    await ReadingSubmission.destroy({ where: { userId: targetId } });
    await ListeningSubmission.destroy({ where: { userId: targetId } });
    await CambridgeSubmission.destroy({ where: { userId: targetId } });
    await GatewaySubmission.destroy({ where: { userId: targetId } });
    await GeneralSubmission.destroy({ where: { userId: targetId } });

    const userName = user.name;
    await user.destroy();

    res.json({ message: `Đã xóa người dùng "${userName}" và toàn bộ dữ liệu liên quan.` });
  } catch (err) {
    logError('Lỗi xóa user', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// GET /api/admin/users/duplicates — tìm user có tên giống nhau
router.get('/users/duplicates', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'phone', 'email', 'role', 'createdAt'],
      order: [['name', 'ASC']],
    });
    // Nhóm theo tên (trim, lowercase)
    const groups = {};
    for (const u of users) {
      const key = u.name.trim().toLowerCase();
      if (!groups[key]) groups[key] = [];
      groups[key].push(u.toJSON());
    }
    const duplicates = Object.values(groups).filter((g) => g.length > 1);
    res.json(duplicates);
  } catch (err) {
    logError('Lỗi tìm trùng', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// GET /api/admin/usage-overview — lightweight usage snapshot for staff decision-making
router.get('/usage-overview', requireAuth, requireRole('admin', 'teacher'), async (_req, res) => {
  try {
    const now = new Date();
    const liveWindowStart = new Date(now.getTime() - LIVE_ACTIVITY_WINDOW_MINUTES * 60 * 1000);
    const { start: todayStart, end: todayEnd, dateLabel } = getDayRangeWithOffset(now);
    const { start: monthStart, monthLabel } = getMonthRangeWithOffset(now);
    const prepareLevel = await ExamLevel.findOne({
      where: { code: 'prepare' },
      attributes: ['id'],
      raw: true,
    });
    const prepareLevelId = Number(prepareLevel?.id) || null;

    const liveWritingDraftWhere = {
      isDraft: true,
      [Op.or]: [
        { draftEndAt: { [Op.gte]: now } },
        { draftSavedAt: { [Op.gte]: liveWindowStart } },
      ],
    };

    const liveRuntimeWhere = {
      finished: false,
      [Op.or]: [
        { expiresAt: { [Op.gte]: now } },
        { lastSavedAt: { [Op.gte]: liveWindowStart } },
      ],
    };

    const monthActivityWhere = {
      updatedAt: { [Op.between]: [monthStart, now] },
    };

    const [
      liveWritingDrafts,
      liveReadingSessions,
      liveListeningSessions,
      liveCambridgeSessions,
      liveGatewaySessions,
      liveGeneralSessions,
      livePrepareSessions,
      liveVisitorEvents,
      monthWritingActivity,
      monthReadingActivity,
      monthListeningActivity,
      monthCambridgeActivity,
      monthGatewayActivity,
      monthGeneralActivity,
      monthPrepareActivity,
      todayVisitorEvents,
      todayWritingSubmissions,
      todayReadingSubmissions,
      todayListeningSubmissions,
      todayCambridgeSubmissions,
      todayGatewaySubmissions,
      todayGeneralSubmissions,
      todayPrepareSubmissions,
      monthWritingSubmissions,
      monthReadingSubmissions,
      monthListeningSubmissions,
      monthCambridgeSubmissions,
      monthGatewaySubmissions,
      monthGeneralSubmissions,
      monthPrepareSubmissions,
      todayNewStudents,
      monthGameEvents,
    ] = await Promise.all([
      Submission.findAll({
        where: liveWritingDraftWhere,
        attributes: ['id', 'userId', 'userPhone', 'userName', 'testId'],
        raw: true,
      }),
      ReadingSubmission.findAll({
        where: liveRuntimeWhere,
        attributes: ['id', 'userId', 'userName', 'testId'],
        raw: true,
      }),
      ListeningSubmission.findAll({
        where: liveRuntimeWhere,
        attributes: ['id', 'userId', 'userName', 'testId'],
        raw: true,
      }),
      CambridgeSubmission.findAll({
        where: liveRuntimeWhere,
        attributes: ['id', 'userId', 'studentPhone', 'studentName', 'testType', 'testId'],
        raw: true,
      }),
      GatewaySubmission.findAll({
        where: liveRuntimeWhere,
        attributes: ['id', 'userId', 'studentPhone', 'studentName', 'testType', 'testId'],
        raw: true,
      }),
      GeneralSubmission.findAll({
        where: liveRuntimeWhere,
        attributes: ['id', 'userId', 'studentPhone', 'studentName', 'testType', 'testId'],
        raw: true,
      }),
      prepareLevelId
        ? ExamLevelSubmission.findAll({
            where: { ...liveRuntimeWhere, levelId: prepareLevelId },
            attributes: ['id', 'userId', 'studentPhone', 'studentName', 'skill', 'testType', 'testId'],
            raw: true,
          })
        : Promise.resolve([]),
      AnalyticsEvent.findAll({
        where: {
          createdAt: { [Op.gte]: liveWindowStart },
          eventType: { [Op.in]: ['page_view', 'heartbeat'] },
        },
        attributes: ['userId', 'sessionId', 'eventType', 'pagePath', 'createdAt', 'meta'],
        raw: true,
      }),
      Submission.findAll({
        where: monthActivityWhere,
        attributes: ['id', 'userId', 'userPhone', 'userName', 'isDraft', 'submittedAt', 'createdAt', 'updatedAt'],
        raw: true,
      }),
      ReadingSubmission.findAll({
        where: monthActivityWhere,
        attributes: ['id', 'userId', 'userName', 'finished', 'createdAt', 'updatedAt'],
        raw: true,
      }),
      ListeningSubmission.findAll({
        where: monthActivityWhere,
        attributes: ['id', 'userId', 'userName', 'finished', 'createdAt', 'updatedAt'],
        raw: true,
      }),
      CambridgeSubmission.findAll({
        where: monthActivityWhere,
        attributes: ['id', 'userId', 'studentPhone', 'studentName', 'testType', 'finished', 'createdAt', 'updatedAt'],
        raw: true,
      }),
      GatewaySubmission.findAll({
        where: monthActivityWhere,
        attributes: ['id', 'userId', 'studentPhone', 'studentName', 'finished', 'createdAt', 'updatedAt'],
        raw: true,
      }),
      GeneralSubmission.findAll({
        where: monthActivityWhere,
        attributes: ['id', 'userId', 'studentPhone', 'studentName', 'finished', 'createdAt', 'updatedAt'],
        raw: true,
      }),
      prepareLevelId
        ? ExamLevelSubmission.findAll({
            where: { ...monthActivityWhere, levelId: prepareLevelId },
            attributes: ['id', 'userId', 'studentPhone', 'studentName', 'finished', 'status', 'submittedAt', 'createdAt', 'updatedAt'],
            raw: true,
          })
        : Promise.resolve([]),
      AnalyticsEvent.findAll({
        where: {
          createdAt: { [Op.between]: [todayStart, todayEnd] },
          eventType: { [Op.in]: ['page_view', 'heartbeat'] },
        },
        attributes: ['userId', 'sessionId', 'eventType', 'pagePath'],
        raw: true,
      }),
      Submission.count({
        where: buildWritingSubmissionWhere(todayStart, todayEnd),
      }),
      ReadingSubmission.count({
        where: buildFinishedSubmissionWhere(todayStart, todayEnd),
      }),
      ListeningSubmission.count({
        where: buildFinishedSubmissionWhere(todayStart, todayEnd),
      }),
      CambridgeSubmission.count({
        where: buildFinishedSubmissionWhere(todayStart, todayEnd),
      }),
      GatewaySubmission.count({
        where: buildFinishedSubmissionWhere(todayStart, todayEnd),
      }),
      GeneralSubmission.count({
        where: buildFinishedSubmissionWhere(todayStart, todayEnd),
      }),
      prepareLevelId
        ? ExamLevelSubmission.count({
            where: buildPrepareSubmissionWhere(prepareLevelId, todayStart, todayEnd),
          })
        : Promise.resolve(0),
      Submission.count({
        where: buildWritingSubmissionWhere(monthStart, now),
      }),
      ReadingSubmission.count({
        where: buildFinishedSubmissionWhere(monthStart, now),
      }),
      ListeningSubmission.count({
        where: buildFinishedSubmissionWhere(monthStart, now),
      }),
      CambridgeSubmission.count({
        where: buildFinishedSubmissionWhere(monthStart, now),
      }),
      GatewaySubmission.count({
        where: buildFinishedSubmissionWhere(monthStart, now),
      }),
      GeneralSubmission.count({
        where: buildFinishedSubmissionWhere(monthStart, now),
      }),
      prepareLevelId
        ? ExamLevelSubmission.count({
            where: buildPrepareSubmissionWhere(prepareLevelId, monthStart, now),
          })
        : Promise.resolve(0),
      User.count({
        where: {
          role: 'student',
          createdAt: { [Op.between]: [todayStart, todayEnd] },
        },
      }),
      AnalyticsEvent.findAll({
        where: {
          createdAt: { [Op.between]: [monthStart, now] },
          eventType: { [Op.in]: ['page_view', 'heartbeat'] },
          pagePath: { [Op.like]: '/games/%' },
        },
        attributes: ['userId', 'sessionId', 'eventType', 'pagePath'],
        raw: true,
      }),
    ]);

    const liveTestGroups = await attachLiveTestInfo([
      { label: 'Writing', records: liveWritingDrafts },
      { label: 'Reading', records: liveReadingSessions },
      { label: 'Listening', records: liveListeningSessions },
      { label: 'Cambridge', records: liveCambridgeSessions },
      { label: 'Gateway', records: liveGatewaySessions },
      { label: 'General', records: liveGeneralSessions },
      { label: 'Prepare', records: livePrepareSessions },
    ]);
    const liveUserIds = new Set();
    [...liveTestGroups.flatMap((group) => group.records || []), ...(liveVisitorEvents || [])].forEach((row) => {
      const id = Number(row?.userId);
      if (Number.isFinite(id) && id > 0) liveUserIds.add(id);
    });
    const liveUserRows = liveUserIds.size
      ? await User.findAll({
          where: { id: { [Op.in]: Array.from(liveUserIds) } },
          attributes: ['id', 'name', 'phone'],
          raw: true,
        })
      : [];
    const liveLearners = buildLiveLearners({
      testGroups: liveTestGroups,
      events: liveVisitorEvents,
      users: liveUserRows,
      campusIps: await loadCampusIpMap().catch(() => new Map()),
      buildIdentityKey,
    });

    const liveUsers = new Set();
    addRecordsToIdentitySet(liveUsers, liveWritingDrafts, 'writing-draft');
    addRecordsToIdentitySet(liveUsers, liveReadingSessions, 'reading-runtime');
    addRecordsToIdentitySet(liveUsers, liveListeningSessions, 'listening-runtime');
    addRecordsToIdentitySet(liveUsers, liveCambridgeSessions, 'cambridge-runtime');
    addRecordsToIdentitySet(liveUsers, liveGatewaySessions, 'gateway-runtime');
    addRecordsToIdentitySet(liveUsers, liveGeneralSessions, 'general-runtime');
    addRecordsToIdentitySet(liveUsers, livePrepareSessions, 'prepare-runtime');

    const activityGroups = [
      {
        key: 'writing',
        records: monthWritingActivity,
        fallbackPrefix: 'writing-activity',
        isSubmitted: (record) => !isBooleanTrue(record?.isDraft),
        getSubmissionDate: (record) => record?.submittedAt || record?.createdAt,
      },
      {
        key: 'reading',
        records: monthReadingActivity,
        fallbackPrefix: 'reading-activity',
        isSubmitted: (record) => !isBooleanFalse(record?.finished),
        getSubmissionDate: (record) => record?.createdAt,
      },
      {
        key: 'listening',
        records: monthListeningActivity,
        fallbackPrefix: 'listening-activity',
        isSubmitted: (record) => !isBooleanFalse(record?.finished),
        getSubmissionDate: (record) => record?.createdAt,
      },
      {
        key: 'cambridge',
        records: monthCambridgeActivity,
        fallbackPrefix: 'cambridge-activity',
        isSubmitted: (record) => !isBooleanFalse(record?.finished),
        getSubmissionDate: (record) => record?.createdAt,
      },
      {
        key: 'gateway',
        records: monthGatewayActivity,
        fallbackPrefix: 'gateway-activity',
        isSubmitted: (record) => !isBooleanFalse(record?.finished),
        getSubmissionDate: (record) => record?.createdAt,
      },
      {
        key: 'general',
        records: monthGeneralActivity,
        fallbackPrefix: 'general-activity',
        isSubmitted: (record) => !isBooleanFalse(record?.finished),
        getSubmissionDate: (record) => record?.createdAt,
      },
      {
        key: 'prepare',
        records: monthPrepareActivity,
        fallbackPrefix: 'prepare-activity',
        isSubmitted: (record) => isBooleanTrue(record?.finished) && record?.status !== 'archived',
        getSubmissionDate: (record) => record?.submittedAt || record?.createdAt,
      },
    ];

    const todayUsers = new Set();
    const monthUsers = new Set();
    const todaySubmitters = new Set();
    const monthSubmitters = new Set();
    const todayUsersByType = {};
    const monthUsersByType = {};
    const todayCambridgeUsersByLevel = createCambridgeLevelSets();
    const monthCambridgeUsersByLevel = createCambridgeLevelSets();
    const todayCambridgeSubmissionsByLevel = createCambridgeLevelCounts();
    const monthCambridgeSubmissionsByLevel = createCambridgeLevelCounts();
    activityGroups.forEach(({ key, records, fallbackPrefix, isSubmitted, getSubmissionDate }) => {
      const usersTodayByType = new Set();
      const usersMonthByType = new Set();
      (Array.isArray(records) ? records : []).forEach((record) => {
        const identity = buildIdentityKey(record, fallbackPrefix);
        const cambridgeLevelKey = key === 'cambridge'
          ? getCambridgeLevelKey(record?.testType)
          : null;
        if (isDateInRange(record?.updatedAt, monthStart, now)) {
          monthUsers.add(identity);
          usersMonthByType.add(identity);
          if (cambridgeLevelKey) {
            monthCambridgeUsersByLevel[cambridgeLevelKey].add(identity);
          }
        }
        if (isDateInRange(record?.updatedAt, todayStart, todayEnd)) {
          todayUsers.add(identity);
          usersTodayByType.add(identity);
          if (cambridgeLevelKey) {
            todayCambridgeUsersByLevel[cambridgeLevelKey].add(identity);
          }
        }

        if (!isSubmitted(record)) return;
        const submissionDate = getSubmissionDate(record);
        if (isDateInRange(submissionDate, monthStart, now)) {
          monthSubmitters.add(identity);
          if (cambridgeLevelKey) {
            monthCambridgeSubmissionsByLevel[cambridgeLevelKey] += 1;
          }
        }
        if (isDateInRange(submissionDate, todayStart, todayEnd)) {
          todaySubmitters.add(identity);
          if (cambridgeLevelKey) {
            todayCambridgeSubmissionsByLevel[cambridgeLevelKey] += 1;
          }
        }
      });
      todayUsersByType[key] = usersTodayByType.size;
      monthUsersByType[key] = usersMonthByType.size;
    });

    const liveVisitors = new Set();
    (liveVisitorEvents || []).forEach((event) => {
      const key = buildAnalyticsUserKey(event);
      if (key) liveVisitors.add(key);
    });

    const todayVisitors = new Set();
    let todayPageViews = 0;
    let todayHeartbeats = 0;
    (todayVisitorEvents || []).forEach((event) => {
      const key = buildAnalyticsUserKey(event);
      if (key) todayVisitors.add(key);

      if (String(event?.eventType || '').toLowerCase() === 'page_view') {
        todayPageViews += 1;
      }
      if (String(event?.eventType || '').toLowerCase() === 'heartbeat') {
        todayHeartbeats += 1;
      }
    });

    const liveSessionsByType = {
      writingDrafts: countRows(liveWritingDrafts),
      reading: countRows(liveReadingSessions),
      listening: countRows(liveListeningSessions),
      cambridge: countRows(liveCambridgeSessions),
      gateway: countRows(liveGatewaySessions),
      general: countRows(liveGeneralSessions),
      prepare: countRows(livePrepareSessions),
    };
    const liveCambridgeSessionsByLevel = createCambridgeLevelCounts();
    (Array.isArray(liveCambridgeSessions) ? liveCambridgeSessions : []).forEach((record) => {
      const levelKey = getCambridgeLevelKey(record?.testType);
      if (levelKey) {
        liveCambridgeSessionsByLevel[levelKey] += 1;
      }
    });

    const submissionsByType = {
      writing: Number(todayWritingSubmissions || 0),
      reading: Number(todayReadingSubmissions || 0),
      listening: Number(todayListeningSubmissions || 0),
      cambridge: Number(todayCambridgeSubmissions || 0),
      gateway: Number(todayGatewaySubmissions || 0),
      general: Number(todayGeneralSubmissions || 0),
      prepare: Number(todayPrepareSubmissions || 0),
    };
    const monthSubmissionsByType = {
      writing: Number(monthWritingSubmissions || 0),
      reading: Number(monthReadingSubmissions || 0),
      listening: Number(monthListeningSubmissions || 0),
      cambridge: Number(monthCambridgeSubmissions || 0),
      gateway: Number(monthGatewaySubmissions || 0),
      general: Number(monthGeneralSubmissions || 0),
      prepare: Number(monthPrepareSubmissions || 0),
    };

    const activeTestSessions = Object.values(liveSessionsByType).reduce(
      (sum, value) => sum + Number(value || 0),
      0
    );
    const todaySubmissionTotal = Object.values(submissionsByType).reduce(
      (sum, value) => sum + Number(value || 0),
      0
    );
    const monthSubmissionTotal = Object.values(monthSubmissionsByType).reduce(
      (sum, value) => sum + Number(value || 0),
      0
    );

    return res.json({
      generatedAt: now.toISOString(),
      timezone: VIETNAM_TIMEZONE,
      live: {
        activeUsersInTests: liveUsers.size,
        activeTestSessions,
        activeVisitors: liveVisitors.size,
        activityWindowMinutes: LIVE_ACTIVITY_WINDOW_MINUTES,
        sessionsByType: liveSessionsByType,
        cambridgeSessionsByLevel: liveCambridgeSessionsByLevel,
        games: summarizeGameActivity(liveVisitorEvents, buildAnalyticsUserKey),
        learners: liveLearners,
      },
      today: {
        date: dateLabel,
        activeUsers: todayVisitors.size,
        usersInTests: todayUsers.size,
        usersByType: todayUsersByType,
        cambridgeUsersByLevel: Object.fromEntries(
          CAMBRIDGE_LEVEL_KEYS.map((levelKey) => [levelKey, todayCambridgeUsersByLevel[levelKey].size])
        ),
        submitters: todaySubmitters.size,
        submissions: todaySubmissionTotal,
        submissionsByType,
        cambridgeSubmissionsByLevel: todayCambridgeSubmissionsByLevel,
        pageViews: todayPageViews,
        games: summarizeGameActivity(todayVisitorEvents, buildAnalyticsUserKey),
        heartbeats: todayHeartbeats,
        newStudentAccounts: Number(todayNewStudents || 0),
      },
      month: {
        date: monthLabel,
        usersInTests: monthUsers.size,
        usersByType: monthUsersByType,
        cambridgeUsersByLevel: Object.fromEntries(
          CAMBRIDGE_LEVEL_KEYS.map((levelKey) => [levelKey, monthCambridgeUsersByLevel[levelKey].size])
        ),
        submitters: monthSubmitters.size,
        submissions: monthSubmissionTotal,
        submissionsByType: monthSubmissionsByType,
        cambridgeSubmissionsByLevel: monthCambridgeSubmissionsByLevel,
        games: summarizeGameActivity(monthGameEvents, buildAnalyticsUserKey),
      },
    });
  } catch (err) {
    logError('Lỗi lấy usage overview cho admin', err);
    return res.status(500).json({ message: 'Không thể tải thống kê truy cập lúc này.' });
  }
});

// GET /api/admin/usage-trend?days=7 or ?month=2026-08 or ?startDate=2026-09-01&endDate=2026-09-06
router.get('/usage-trend', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const now = new Date();
    const customStartDate = String(req.query?.startDate || '').trim();
    const customEndDate = String(req.query?.endDate || '').trim();
    const hasCustomRange = Boolean(customStartDate || customEndDate);
    const customRange = hasCustomRange
      ? parseCustomDateRange({ startDate: customStartDate, endDate: customEndDate })
      : null;
    const monthQuery = String(req.query?.month || '').trim();
    const monthRange = monthQuery ? parseMonthRange(monthQuery) : null;

    if (hasCustomRange && !customRange) {
      return res.status(400).json({
        message: 'Invalid custom date range. Use startDate/endDate in YYYY-MM-DD (max 180 days).',
      });
    }

    if (monthQuery && !monthRange) {
      return res.status(400).json({
        message: 'Invalid month format. Use YYYY-MM.',
      });
    }

    const range = customRange || monthRange || parseRecentDaysRange(req.query?.days, now);
    const dayKeys = buildDateKeyList(range.start, range.dayCount);

    const events = await AnalyticsEvent.findAll({
      where: {
        createdAt: { [Op.between]: [range.start, range.end] },
        eventType: { [Op.in]: ['page_view', 'heartbeat'] },
      },
      attributes: ['eventType', 'userId', 'sessionId', 'createdAt'],
      raw: true,
    });

    const dailyMap = new Map(
      dayKeys.map((dateKey) => [
        dateKey,
        {
          date: dateKey,
          pageViews: 0,
          heartbeats: 0,
          totalEvents: 0,
          userSet: new Set(),
          sessionSet: new Set(),
        },
      ])
    );

    const summaryUsers = new Set();
    const summarySessions = new Set();

    (events || []).forEach((event) => {
      const dateKey = toDateKeyWithOffset(event?.createdAt);
      const bucket = dailyMap.get(dateKey);
      if (!bucket) return;

      const userKey = buildAnalyticsUserKey(event);
      if (userKey) {
        bucket.userSet.add(userKey);
        summaryUsers.add(userKey);
      }

      const sessionKey = buildAnalyticsSessionKey(event);
      if (sessionKey) {
        bucket.sessionSet.add(sessionKey);
        summarySessions.add(sessionKey);
      }

      const eventType = String(event?.eventType || '').toLowerCase();
      if (eventType === 'page_view') {
        bucket.pageViews += 1;
      } else if (eventType === 'heartbeat') {
        bucket.heartbeats += 1;
      }

      bucket.totalEvents += 1;
    });

    const daily = dayKeys.map((dateKey) => {
      const row = dailyMap.get(dateKey);
      return {
        date: dateKey,
        uniqueUsers: row.userSet.size,
        uniqueSessions: row.sessionSet.size,
        pageViews: row.pageViews,
        heartbeats: row.heartbeats,
        totalEvents: row.totalEvents,
      };
    });

    const summary = daily.reduce(
      (acc, row) => {
        acc.pageViews += row.pageViews;
        acc.heartbeats += row.heartbeats;
        acc.totalEvents += row.totalEvents;
        return acc;
      },
      {
        uniqueUsers: summaryUsers.size,
        uniqueSessions: summarySessions.size,
        pageViews: 0,
        heartbeats: 0,
        totalEvents: 0,
      }
    );

    return res.json({
      generatedAt: now.toISOString(),
      timezone: VIETNAM_TIMEZONE,
      mode: range.mode,
      month: range.month || null,
      range: {
        start: range.start.toISOString(),
        end: range.end.toISOString(),
        days: range.dayCount,
        startDate: range.startDate || toDateKeyWithOffset(range.start),
        endDate: range.endDate || toDateKeyWithOffset(range.end),
      },
      summary,
      daily,
    });
  } catch (err) {
    logError('Lỗi lấy usage trend cho admin', err);
    return res.status(500).json({ message: 'Không thể tải usage trend lúc này.' });
  }
});

// ─────────────────────────────────────────────────────────
//  SUBMISSIONS
// ─────────────────────────────────────────────────────────

// GET /api/admin/tests — consolidated test management payload for admin UI
router.get('/tests', requireAuth, requireRole('admin'), async (_req, res) => {
  try {
    const [
      writingTests,
      readingTests,
      listeningTests,
      cambridgeReadingTests,
      cambridgeListeningTests,
      gatewayReadingTests,
      gatewayListeningTests,
      generalReadingTests,
      generalListeningTests,
      prepareTests,
      writingSubmissionCounts,
      readingSubmissionCounts,
      listeningSubmissionCounts,
      cambridgeSubmissionCounts,
      gatewaySubmissionCounts,
      generalSubmissionCounts,
    ] = await Promise.all([
      WritingTest.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'index', 'testType', 'classCode', 'teacherName', 'isArchived', 'createdAt', 'updatedAt'],
      }),
      ReadingTest.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'title', 'classCode', 'teacherName', 'isArchived', 'createdAt', 'updatedAt'],
      }),
      ListeningTest.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'classCode', 'teacherName', 'isArchived', 'createdAt', 'updatedAt'],
      }),
      CambridgeReading.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'title', 'classCode', 'teacherName', 'testType', 'totalQuestions', 'status', 'createdAt', 'updatedAt'],
      }),
      CambridgeListening.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'title', 'classCode', 'teacherName', 'testType', 'totalQuestions', 'status', 'createdAt', 'updatedAt'],
      }),
      GatewayReading.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'title', 'classCode', 'teacherName', 'testType', 'totalQuestions', 'status', 'createdAt', 'updatedAt'],
      }),
      GatewayListening.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'title', 'classCode', 'teacherName', 'testType', 'totalQuestions', 'status', 'createdAt', 'updatedAt'],
      }),
      GeneralReading.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'title', 'classCode', 'teacherName', 'testType', 'totalQuestions', 'status', 'createdAt', 'updatedAt'],
      }),
      GeneralListening.findAll({
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'title', 'classCode', 'teacherName', 'testType', 'totalQuestions', 'status', 'createdAt', 'updatedAt'],
      }),
      ExamLevel.findOne({
        where: { code: 'prepare' },
        attributes: ['id'],
        raw: true,
      }).then((level) => level
        ? ExamLevelTest.findAll({
            where: { levelId: level.id },
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'levelId', 'skill', 'title', 'classCode', 'teacherName', 'testType', 'totalQuestions', 'status', 'createdAt', 'updatedAt'],
          })
        : []),
      Submission.findAll({
        attributes: ['testId', [fn('COUNT', col('id')), 'count']],
        where: {
          testId: { [Op.ne]: null },
          [Op.or]: [{ isDraft: false }, { isDraft: null }],
        },
        group: ['testId'],
        raw: true,
      }),
      ReadingSubmission.findAll({
        attributes: ['testId', [fn('COUNT', col('id')), 'count']],
        group: ['testId'],
        raw: true,
      }),
      ListeningSubmission.findAll({
        attributes: ['testId', [fn('COUNT', col('id')), 'count']],
        group: ['testId'],
        raw: true,
      }),
      CambridgeSubmission.findAll({
        attributes: ['testId', 'testType', [fn('COUNT', col('id')), 'count']],
        group: ['testId', 'testType'],
        raw: true,
      }),
      GatewaySubmission.findAll({
        attributes: ['testId', 'testType', [fn('COUNT', col('id')), 'count']],
        group: ['testId', 'testType'],
        raw: true,
      }),
      GeneralSubmission.findAll({
        attributes: ['testId', 'testType', [fn('COUNT', col('id')), 'count']],
        group: ['testId', 'testType'],
        raw: true,
      }),
    ]);

    const writingCountMap = buildCountMap(writingSubmissionCounts, (row) => row.testId);
    const readingCountMap = buildCountMap(readingSubmissionCounts, (row) => row.testId);
    const listeningCountMap = buildCountMap(listeningSubmissionCounts, (row) => row.testId);
    const cambridgeCountMap = buildCountMap(
      cambridgeSubmissionCounts,
      (row) => `${String(row.testType || '').toLowerCase()}:${row.testId}`
    );
    const gatewayCountMap = buildCountMap(
      gatewaySubmissionCounts,
      (row) => `${String(row.testType || '').toLowerCase()}:${row.testId}`
    );
    const generalCountMap = buildCountMap(
      generalSubmissionCounts,
      (row) => `${String(row.testType || '').toLowerCase()}:${row.testId}`
    );
    const prepareLevelId = Number(prepareTests[0]?.levelId);
    const prepareSubmissionCounts = prepareLevelId
      ? await ExamLevelSubmission.findAll({
          attributes: ['testId', 'testType', [fn('COUNT', col('id')), 'count']],
          where: { levelId: prepareLevelId },
          group: ['testId', 'testType'],
          raw: true,
        })
      : [];
    const prepareCountMap = buildCountMap(
      prepareSubmissionCounts,
      (row) => `${String(row.testType || '').toLowerCase()}:${row.testId}`
    );

    const plainWritingTests = writingTests.map(toPlain);
    const ixWriting = plainWritingTests
      .filter((test) => String(test.testType || '').toLowerCase() !== 'pet-writing')
      .map((test) => buildWritingTestPayload(test, writingCountMap.get(String(test.id)) || 0, 'ix-writing'));

    const cambridgeWriting = plainWritingTests
      .filter((test) => String(test.testType || '').toLowerCase() === 'pet-writing')
      .map((test) => ({
        ...buildWritingTestPayload(test, writingCountMap.get(String(test.id)) || 0, 'cambridge-writing'),
        title: formatCambridgeWritingTitle(test),
        category: 'writing',
        typeLabel: 'PET Writing',
        totalQuestions: 0,
      }));

    const ixReading = readingTests
      .map(toPlain)
      .map((test) => buildReadingTestPayload(test, readingCountMap.get(String(test.id)) || 0));

    const ixListening = listeningTests
      .map(toPlain)
      .map((test) => buildListeningTestPayload(test, listeningCountMap.get(String(test.id)) || 0));

    const cambridge = [
      ...cambridgeWriting,
      ...cambridgeReadingTests.map(toPlain).map((test) =>
        buildCambridgeTestPayload(
          test,
          cambridgeCountMap.get(`${String(test.testType || '').toLowerCase()}:${test.id}`) || 0,
          'reading'
        )
      ),
      ...cambridgeListeningTests.map(toPlain).map((test) =>
        buildCambridgeTestPayload(
          test,
          cambridgeCountMap.get(`${String(test.testType || '').toLowerCase()}:${test.id}`) || 0,
          'listening'
        )
      ),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const gateway = [
      ...gatewayReadingTests.map(toPlain).map((test) =>
        buildGatewayTestPayload(
          test,
          gatewayCountMap.get(`${String(test.testType || '').toLowerCase()}:${test.id}`) || 0,
          'reading'
        )
      ),
      ...gatewayListeningTests.map(toPlain).map((test) =>
        buildGatewayTestPayload(
          test,
          gatewayCountMap.get(`${String(test.testType || '').toLowerCase()}:${test.id}`) || 0,
          'listening'
        )
      ),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const general = [
      ...generalReadingTests.map(toPlain).map((test) =>
        buildGeneralTestPayload(
          test,
          generalCountMap.get(`${String(test.testType || '').toLowerCase()}:${test.id}`) || 0,
          'reading'
        )
      ),
      ...generalListeningTests.map(toPlain).map((test) =>
        buildGeneralTestPayload(
          test,
          generalCountMap.get(`${String(test.testType || '').toLowerCase()}:${test.id}`) || 0,
          'listening'
        )
      ),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const prepare = prepareTests
      .map(toPlain)
      .filter((test) => ['reading-writing', 'listening'].includes(String(test.skill || '').toLowerCase()))
      .map((test) => ({
        id: test.id,
        title: test.title,
        classCode: test.classCode || '',
        teacherName: test.teacherName || '',
        testType: test.testType || '',
        skill: test.skill,
        totalQuestions: test.totalQuestions || 0,
        status: getCambridgeStatus(test),
        createdAt: test.createdAt,
        updatedAt: test.updatedAt,
        submissionCount: prepareCountMap.get(`${String(test.testType || '').toLowerCase()}:${test.id}`) || 0,
        hiddenFromStudents: getCambridgeStatus(test) !== 'published',
        deleteScope: `prepare-${test.skill}`,
        typeLabel: `Prepare ${test.skill === 'listening' ? 'Listening' : 'Reading & Writing'}`,
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ ixWriting, ixReading, ixListening, cambridge, gateway, general, prepare });
  } catch (err) {
    logError('Lỗi lấy danh sách đề thi admin', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// PATCH /api/admin/tests/:scope/:id/visibility — hide/show a test from student lists without deleting data
router.patch('/tests/:scope/:id/visibility', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { scope } = req.params;
    const testId = Number(req.params.id);
    const hidden = req.body?.hidden;

    if (!Number.isFinite(testId) || testId <= 0) {
      return res.status(400).json({ message: 'ID đề thi không hợp lệ.' });
    }

    if (typeof hidden !== 'boolean') {
      return res.status(400).json({ message: 'Thiếu trạng thái ẩn/hiện hợp lệ.' });
    }

    const target = resolveAdminTestScope(scope);
    if (!target) {
      return res.status(400).json({ message: 'Loại đề thi không hợp lệ.' });
    }

    const test = await target.Model.findByPk(testId);
    if (!test || (typeof target.extraGuard === 'function' && !(await target.extraGuard(test)))) {
      return res.status(404).json({ message: 'Không tìm thấy đề thi.' });
    }

    if (target.visibilityField === 'status') {
      await test.update({ status: hidden ? 'archived' : 'published' });
    } else {
      await test.update({ isArchived: hidden });
    }

    const normalizedStatus = target.visibilityField === 'status'
      ? getCambridgeStatus(test)
      : getIxStatus(test);

    res.json({
      message: hidden
        ? `${target.label} đã được ẩn khỏi danh sách học sinh.`
        : `${target.label} đã hiển thị lại cho học sinh.`,
      test: {
        id: testId,
        deleteScope: scope,
        hiddenFromStudents: hidden,
        status: normalizedStatus,
      },
    });
  } catch (err) {
    logError('Lỗi cập nhật trạng thái hiển thị đề thi admin', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// DELETE /api/admin/tests/:scope/:id — delete a test by admin-only scope
router.delete('/tests/:scope/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { scope } = req.params;
    const testId = Number(req.params.id);
    if (!Number.isFinite(testId) || testId <= 0) {
      return res.status(400).json({ message: 'ID đề thi không hợp lệ.' });
    }

    const target = resolveAdminTestScope(scope);
    if (!target) {
      return res.status(400).json({ message: 'Loại đề thi không hợp lệ.' });
    }

    const test = await target.Model.findByPk(testId);
    if (!test || (typeof target.extraGuard === 'function' && !(await target.extraGuard(test)))) {
      return res.status(404).json({ message: 'Không tìm thấy đề thi.' });
    }

    await test.destroy();

    res.json({
      message: `Đã xóa ${target.label}.`,
      deletedId: testId,
      scope,
    });
  } catch (err) {
    logError('Lỗi xóa đề thi admin', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

const cambridgeModelFor = (testType) => {
  const isListening = testType.includes('listening');
  if (testType.startsWith('gateway-')) return isListening ? GatewayListening : GatewayReading;
  if (testType.startsWith('general-')) return isListening ? GeneralListening : GeneralReading;
  return isListening ? CambridgeListening : CambridgeReading;
};

// Chi tiết bài test (tên, cấp độ, lớp, giáo viên) cho danh sách bài làm.
const loadTestDetails = async ({ writing = [], reading = [], listening = [], cambridge = [] }) => {
  const uniq = (list) => [...new Set(list.map(Number).filter(Number.isFinite))];
  const details = new Map();
  const byId = async (Model, ids, attributes) => (ids.length ? Model.findAll({ where: { id: ids }, attributes }) : []);
  const typeOf = (s) => String(s.testType || '').toLowerCase();
  const cambridgeTypes = [...new Set(cambridge.map(typeOf))];

  const [writingRows, readingRows, listeningRows, ...cambridgeRows] = await Promise.all([
    byId(WritingTest, uniq(writing.map((s) => s.testId)), ['id', 'index', 'testType', 'classCode', 'teacherName']),
    byId(ReadingTest, uniq(reading.map((s) => s.testId)), ['id', 'title', 'classCode', 'teacherName']),
    byId(ListeningTest, uniq(listening.map((s) => s.testId)), ['id', 'classCode', 'teacherName']),
    ...cambridgeTypes.map((type) =>
      byId(cambridgeModelFor(type), uniq(cambridge.filter((s) => typeOf(s) === type).map((s) => s.testId)), ['id', 'title', 'classCode', 'teacherName'])
    ),
  ]);

  writingRows.forEach((t) => details.set(`ix-writing:${t.id}:`, { skill: 'Writing', level: 'IX', title: `Writing #${t.index ?? t.id}`, subtype: t.testType, classCode: t.classCode, teacherName: t.teacherName }));
  readingRows.forEach((t) => details.set(`ix-reading:${t.id}:`, { skill: 'Reading', level: 'IX', title: t.title || `Reading #${t.id}`, classCode: t.classCode, teacherName: t.teacherName }));
  listeningRows.forEach((t) => details.set(`ix-listening:${t.id}:`, { skill: 'Listening', level: 'IX', title: `Listening #${t.id}`, classCode: t.classCode, teacherName: t.teacherName }));
  cambridgeTypes.forEach((type, index) => {
    const parts = type.split('-');
    const skill = type.includes('listening') ? 'Listening' : type.includes('reading') ? 'Reading' : 'Writing';
    const level = parts.filter((p) => !['reading', 'listening'].includes(p)).join(' ').toUpperCase();
    cambridgeRows[index].forEach((t) => details.set(`cambridge:${t.id}:${type}`, { skill, level, title: t.title || `${type} #${t.id}`, classCode: t.classCode, teacherName: t.teacherName }));
  });
  return details;
};

// Gắn thông tin đề vào từng phiên đang làm để cột Test hiển thị giống bảng Retake.
const attachLiveTestInfo = async (groups) => {
  const recordsOf = (...labels) => groups.filter((g) => labels.includes(g.label)).flatMap((g) => g.records || []);
  const prepareIds = recordsOf('Prepare').map((r) => r.testId).filter(Boolean);

  // Lỗi tra đề không được làm hỏng cả trang thống kê: khi đó cột Test chỉ hiện "Level - Skill".
  const [details, prepareTests] = await Promise.all([
    loadTestDetails({
      writing: recordsOf('Writing'),
      reading: recordsOf('Reading'),
      listening: recordsOf('Listening'),
      cambridge: recordsOf('Cambridge', 'Gateway', 'General'),
    }),
    prepareIds.length
      ? ExamLevelTest.findAll({ where: { id: prepareIds }, attributes: ['id', 'title', 'classCode', 'teacherName'] })
      : [],
  ]).catch((err) => {
    logError('Lỗi lấy thông tin đề đang làm', err);
    return [new Map(), []];
  });
  const prepareById = new Map(prepareTests.map((test) => [Number(test.id), test]));

  const infoFor = (label, record) => {
    if (label === 'Prepare') {
      const test = prepareById.get(Number(record.testId));
      if (!test) return null;
      const skill = record.skill === 'listening' ? 'Listening' : 'Reading & Writing';
      return { level: 'PREPARE', skill, title: test.title, classCode: test.classCode, teacherName: test.teacherName };
    }
    const scope = ['Writing', 'Reading', 'Listening'].includes(label) ? `ix-${label.toLowerCase()}` : 'cambridge';
    const type = scope === 'cambridge' ? String(record.testType || '').toLowerCase() : '';
    return details.get(`${scope}:${record.testId}:${type}`) || null;
  };

  return groups.map(({ label, records }) => ({
    label,
    records: (records || []).map((record) => {
      const testInfo = infoFor(label, record);
      // Writing dùng chung cho IX và PET nên lấy loại đề để ghi đúng nhãn.
      return { ...record, testType: record.testType || testInfo?.subtype, testInfo };
    }),
  }));
};

// GET /api/admin/submissions?userId=123
router.get('/submissions', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ message: 'Thiếu userId.' });
    const uid = parseInt(userId, 10);

    const [writing, reading, listening, cambridge, gateway, general] = await Promise.all([
      Submission.findAll({
        where: {
          userId: uid,
          [Op.or]: [{ isDraft: false }, { isDraft: null }],
        },
        order: [['createdAt', 'DESC']],
        limit: 100,
        attributes: ['id', 'userName', 'userPhone', 'testId', 'feedback', 'createdAt'],
      }),
      ReadingSubmission.findAll({
        where: { userId: uid },
        order: [['createdAt', 'DESC']],
        limit: 100,
        attributes: ['id', 'userName', 'testId', 'correct', 'total', 'band', 'createdAt'],
      }),
      ListeningSubmission.findAll({
        where: { userId: uid },
        order: [['createdAt', 'DESC']],
        limit: 100,
        attributes: ['id', 'userName', 'testId', 'correct', 'total', 'band', 'createdAt'],
      }),
      CambridgeSubmission.findAll({
        where: { userId: uid },
        order: [['createdAt', 'DESC']],
        limit: 100,
        attributes: ['id', 'studentName', 'testId', 'testType', 'score', 'totalQuestions', 'percentage', 'createdAt'],
      }),
      GatewaySubmission.findAll({
        where: { userId: uid },
        order: [['createdAt', 'DESC']],
        limit: 100,
        attributes: ['id', 'studentName', 'testId', 'testType', 'score', 'totalQuestions', 'percentage', 'createdAt'],
      }),
      GeneralSubmission.findAll({
        where: { userId: uid },
        order: [['createdAt', 'DESC']],
        limit: 100,
        attributes: ['id', 'studentName', 'testId', 'testType', 'score', 'totalQuestions', 'percentage', 'createdAt'],
      }),
    ]);

    const details = await loadTestDetails({ writing, reading, listening, cambridge: [...cambridge, ...gateway, ...general] });
    const withInfo = (rows, scope) => rows.map((row) => {
      const plain = row.toJSON();
      const type = scope === 'cambridge' ? String(plain.testType || '').toLowerCase() : '';
      return { ...plain, testInfo: details.get(`${scope}:${plain.testId}:${type}`) || null };
    });

    res.json({
      writing: withInfo(writing, 'ix-writing'),
      reading: withInfo(reading, 'ix-reading'),
      listening: withInfo(listening, 'ix-listening'),
      cambridge: withInfo(cambridge, 'cambridge'),
      gateway: withInfo(gateway, 'cambridge'),
      general: withInfo(general, 'cambridge'),
    });
  } catch (err) {
    logError('Lỗi lấy submissions', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// DELETE /api/admin/submissions/writing/:id
router.delete('/submissions/writing/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const n = await Submission.destroy({ where: { id: req.params.id } });
    if (!n) return res.status(404).json({ message: 'Không tìm thấy bài làm.' });
    res.json({ message: 'Đã xóa bài làm Writing.' });
  } catch (err) {
    logError('Lỗi xóa writing submission', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// DELETE /api/admin/submissions/reading/:id
router.delete('/submissions/reading/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const n = await ReadingSubmission.destroy({ where: { id: req.params.id } });
    if (!n) return res.status(404).json({ message: 'Không tìm thấy bài làm.' });
    res.json({ message: 'Đã xóa bài làm Reading.' });
  } catch (err) {
    logError('Lỗi xóa reading submission', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// DELETE /api/admin/submissions/listening/:id
router.delete('/submissions/listening/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const n = await ListeningSubmission.destroy({ where: { id: req.params.id } });
    if (!n) return res.status(404).json({ message: 'Không tìm thấy bài làm.' });
    res.json({ message: 'Đã xóa bài làm Listening.' });
  } catch (err) {
    logError('Lỗi xóa listening submission', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

// DELETE /api/admin/submissions/cambridge/:id
router.delete('/submissions/cambridge/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const n = await CambridgeSubmission.destroy({ where: { id: req.params.id } });
    if (!n) return res.status(404).json({ message: 'Không tìm thấy bài làm.' });
    res.json({ message: 'Đã xóa bài làm Cambridge.' });
  } catch (err) {
    logError('Lỗi xóa cambridge submission', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

router.delete('/submissions/gateway/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const n = await GatewaySubmission.destroy({ where: { id: req.params.id } });
    if (!n) return res.status(404).json({ message: 'Không tìm thấy bài làm.' });
    res.json({ message: 'Đã xóa bài làm Gateway.' });
  } catch (err) {
    logError('Lỗi xóa Gateway submission', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

router.delete('/submissions/general/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const n = await GeneralSubmission.destroy({ where: { id: req.params.id } });
    if (!n) return res.status(404).json({ message: 'Không tìm thấy bài làm.' });
    res.json({ message: 'Đã xóa bài làm General.' });
  } catch (err) {
    logError('Lỗi xóa General submission', err);
    res.status(500).json({ message: 'Lỗi server.' });
  }
});

module.exports = router;
