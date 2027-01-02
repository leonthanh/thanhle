const { buildLiveLearners } = require('../utils/liveLearners');

const build = (testGroups, events) => buildLiveLearners({
  testGroups,
  events,
  buildIdentityKey: (record) => `uid:${record.userId}`,
  campusIps: new Map([['1.2.3.4', 'Cơ sở 1']]),
});

describe('live learners', () => {
  test('reads the IP when the database returns meta as a JSON string', () => {
    const [learner] = build(
      [{ label: 'Cambridge', records: [{ userId: 7, testType: 'movers-reading' }] }],
      [{ userId: 7, pagePath: '/cambridge/movers-reading/27', createdAt: new Date(), meta: '{"ip":"::ffff:1.2.3.4"}' }]
    );

    expect(learner.ip).toBe('1.2.3.4');
    expect(learner.location).toBe('Cơ sở 1');
  });

  test('treats the IPv6 loopback address as 127.0.0.1', () => {
    const [learner] = build(
      [{ label: 'Reading', records: [{ userId: 7 }] }],
      [{ userId: 7, createdAt: new Date(), meta: { ip: '::1' } }]
    );

    expect(learner.ip).toBe('127.0.0.1');
  });

  test('keeps the test details shown in the Test column', () => {
    const testInfo = { level: 'MOVERS', skill: 'Reading', title: 'Movers Test 1', classCode: '2006', teacherName: 'Thanh' };
    const [learner] = build([{ label: 'Cambridge', records: [{ userId: 7, testId: 27, testType: 'movers-reading', testInfo }] }], []);

    expect(learner.tests).toEqual([{ label: 'Movers - Reading & Writing', count: 1, testId: 27, ...testInfo }]);
  });

  test.each([
    ['Cambridge', { testType: 'movers-reading' }, 'Movers - Reading & Writing'],
    ['Cambridge', { testType: 'ket-listening' }, 'KET - Listening'],
    ['Reading', {}, 'IX - Reading'],
    ['Writing', { testType: 'pet-writing' }, 'PET - Writing'],
    ['General', { testType: 'general-reading' }, 'General - Reading'],
    ['Prepare', { skill: 'listening', testType: 'gateway-listening' }, 'Prepare - Listening'],
  ])('labels a %s session with level and skill', (label, record, expected) => {
    const [learner] = build([{ label, records: [{ userId: 1, ...record }] }], []);

    expect(learner.tests).toEqual([{ label: expected, count: 1, testId: null }]);
  });
});
