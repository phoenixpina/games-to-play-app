const { normalizeStatus } = require('./server');

describe('normalizeStatus', () => {
  test('keeps the currently-playing status', () => {
    expect(normalizeStatus('currently-playing')).toBe('currently-playing');
  });

  test('defaults unknown or missing statuses to want-to-play', () => {
    expect(normalizeStatus('finished')).toBe('want-to-play');
    expect(normalizeStatus()).toBe('want-to-play');
  });
});
