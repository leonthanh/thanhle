jest.mock('../models/User', () => ({ findByPk: jest.fn() }));
jest.mock('../models/Submission', () => ({ count: jest.fn() }));
jest.mock('../models/ReadingSubmission', () => ({ count: jest.fn() }));
jest.mock('../models/ListeningSubmission', () => ({ count: jest.fn() }));
jest.mock('../models/CambridgeSubmission', () => ({ count: jest.fn() }));
jest.mock('../models/GatewaySubmission', () => ({ count: jest.fn() }));
jest.mock('../models/GeneralSubmission', () => ({ count: jest.fn() }));
jest.mock('../models/RetakeGrant', () => ({ count: jest.fn() }));

const User = require('../models/User');
const ReadingSubmission = require('../models/ReadingSubmission');
const RetakeGrant = require('../models/RetakeGrant');
const { enforceAttemptLimitForNewSubmission } = require('../utils/attemptLimit');

describe('retake grants', () => {
  beforeEach(() => {
    User.findByPk.mockResolvedValue({ id: 1, role: 'student', maxAttemptsPerTest: 1 });
    ReadingSubmission.count.mockResolvedValue(1);
  });

  it('blocks a second attempt without a grant', async () => {
    RetakeGrant.count.mockResolvedValue(0);
    await expect(
      enforceAttemptLimitForNewSubmission({ userId: 1, scope: 'ix-reading', testId: 5 })
    ).rejects.toMatchObject({ code: 'ATTEMPT_LIMIT_REACHED' });
  });

  it('allows exactly one extra attempt with one grant', async () => {
    RetakeGrant.count.mockResolvedValue(1);
    await expect(
      enforceAttemptLimitForNewSubmission({ userId: 1, scope: 'ix-reading', testId: 5 })
    ).resolves.toMatchObject({ allowedAttempts: 2 });

    ReadingSubmission.count.mockResolvedValue(2);
    await expect(
      enforceAttemptLimitForNewSubmission({ userId: 1, scope: 'ix-reading', testId: 5 })
    ).rejects.toMatchObject({ code: 'ATTEMPT_LIMIT_REACHED' });
  });
});
