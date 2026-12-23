const { classifyGameId, getGameIdFromPath, summarizeGameActivity } = require('../utils/gameActivity');

const key = (e) => (e.userId ? `uid:${e.userId}` : null);

describe('gameActivity', () => {
  test('reads the game id from the page path', () => {
    expect(getGameIdFromPath('/games/pr3-spelling?x=1')).toBe('pr3-spelling');
    expect(getGameIdFromPath('/select-test')).toBe('');
  });

  test('classifies game ids by level', () => {
    expect(classifyGameId('ix35-vocab-match')).toEqual({ category: 'ix' });
    expect(classifyGameId('ms2-grammar')).toEqual({ category: 'ix' });
    expect(classifyGameId('gwb1-spelling')).toEqual({ category: 'gateway' });
    expect(classifyGameId('pr4-gap-fill')).toEqual({ category: 'prepare', prepareLevel: '4' });
    expect(classifyGameId('omv-grammar')).toEqual({ category: 'orange', orangeLevel: 'movers' });
    expect(classifyGameId('ket-exam')).toEqual({ category: 'orange', orangeLevel: 'ket' });
    expect(classifyGameId('something-new')).toEqual({ category: 'other' });
  });

  test('counts each person once per category', () => {
    const result = summarizeGameActivity(
      [
        { userId: 1, pagePath: '/games/pr3-spelling' },
        { userId: 1, pagePath: '/games/pr3-grammar' },
        { userId: 2, pagePath: '/games/pr5-grammar' },
        { userId: 3, pagePath: '/games/ost-grammar' },
        { userId: 4, pagePath: '/games' },
        { userId: 5, pagePath: '/select-test' },
      ],
      key
    );
    expect(result.players).toBe(3);
    expect(result.inLibrary).toBe(1);
    expect(result.byCategory.prepare).toBe(2);
    expect(result.prepareByLevel['3']).toBe(1);
    expect(result.orangeByLevel.starters).toBe(1);
    expect(result.byCategory.ix).toBe(0);
  });
});
